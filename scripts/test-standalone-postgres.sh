#!/usr/bin/env bash
# Creates and owns both databases. Never accepts connection details or real data.
set -euo pipefail
umask 077
if [[ "${1:-}" != --isolated ]]; then echo 'Expected --isolated' >&2; exit 2; fi
review=$(mktemp -d /tmp/aw-pg.XXXXXX)
export PATH="$(pg_config --bindir):$PATH"
export PGHOST="$review" PGUSER=operator PGDATABASE=postgres
unset PGSERVICE PGSERVICEFILE PGHOSTADDR PGOPTIONS PGPASSWORD DATABASE_URL
# libpq administrative traffic uses the new private socket. Only synthetic app
# roles connect by TCP, with SCRAM and a locally generated TLS certificate.
cleanup() {
  if [[ -f "$cluster/postmaster.pid" ]]; then pg_ctl -D "$cluster" -m fast -w stop || return; fi
  rm -rf -- "$review"
}
cluster="$review/cluster"
trap cleanup EXIT
PGPORT=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1])')
export PGPORT
start_cluster() {
initdb -U operator -A trust --no-locale -E UTF8 -D "$cluster" >/dev/null
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=synthetic.invalid \
  -addext 'subjectAltName=IP:127.0.0.1' -keyout "$cluster/server.key" \
  -out "$cluster/server.crt" 2>/dev/null
cat >"$cluster/pg_hba.conf" <<'HBA'
local all all trust
hostssl all all 127.0.0.1/32 scram-sha-256
HBA
pg_ctl -D "$cluster" -l "$review/server.log" -o "-h 127.0.0.1 -k '$review' -p $PGPORT -c ssl=on" -w start
}
start_cluster
sql() { psql -XqAt -v ON_ERROR_STOP=1 "$@"; }
password=$(openssl rand -hex 24)
sql <<<"CREATE ROLE reviewer LOGIN PASSWORD '$password'"
createdb -O reviewer synthetic_source
export ADMIN_DATABASE_DRIVER=postgres
export ADMIN_DATABASE_CA_PEM="$(cat "$cluster/server.crt")"
export ADMIN_DATABASE_DIRECT_URL="postgresql://reviewer:$password@127.0.0.1:$PGPORT/synthetic_source?sslmode=verify-full"
export ADMIN_DATABASE_URL="$ADMIN_DATABASE_DIRECT_URL" TEST_POSTGRES_URL="$ADMIN_DATABASE_DIRECT_URL"
# Represent the pre-005 deployment with its original checksum-less ledger.
for migration in lib/admin/migrations/00[1-4]_*.sql; do
  sql -U reviewer -d synthetic_source -f "$migration"
  file=${migration##*/}
  sql -U reviewer -d synthetic_source -v version="${file%.sql}" <<'SQL'
INSERT INTO admin_schema_migrations(version) VALUES (:'version');
SQL
done
sql -U reviewer -d synthetic_source <<'SQL'
INSERT INTO admin_users(id,email,password_hash,role,created_at,updated_at)
VALUES ('legacy-owner','legacy@example.test','synthetic-disabled','SUPER_ADMIN','now','now');
INSERT INTO media_assets(id,storage_key,original_filename,display_name,mime_type,file_size,created_at,updated_at,uploaded_by)
VALUES ('00000000-0000-4000-8000-000000000001','12345678-abcd-abcd-abcd-123456789abc.png','legacy.png','Legacy logo','image/png',4,'now','now','legacy-owner');
INSERT INTO experience(id,company,title,status,visibility,created_at,updated_at,updated_by,company_logo_media_id)
VALUES ('fixture','Synthetic','Public v1','PUBLISHED','PUBLIC','now','now','legacy-owner','00000000-0000-4000-8000-000000000001');
SQL
node scripts/admin-migrate.mjs | tee "$review/migrate"
node scripts/admin-migrate.mjs | tee "$review/replay"
node --input-type=module - "$review/migrate" "$review/replay" <<'JS'
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const results = process.argv.slice(2).map(file => JSON.parse(readFileSync(file,'utf8').split(': ')[1]));
assert.deepEqual(results[0].applied, ['005_publication_snapshots', '006_record_attachments', '007_publication_history', '008_admin_mfa', '009_project_publications', '010_editorial_content', '011_editorial_reconciliation']);
assert.equal(results[0].skipped.length, 4);
assert.deepEqual(results[1].skipped, [...results[0].skipped, ...results[0].applied]);
console.log('Legacy PostgreSQL upgrade: four pre-checksum ledger entries preserved, migrations 005–011 applied and all eleven skipped on replay.');
JS
node scripts/test-postgres-integration.mjs
node scripts/test-publication-runtime.mjs
# A separate runtime role has no schema ownership or CREATE privileges.
runtime_password=$(openssl rand -hex 24)
export ADMIN_TEST_EMAIL=synthetic@example.test ADMIN_BOOTSTRAP_EMAIL=synthetic@example.test
export ADMIN_TEST_PASSWORD="$(openssl rand -hex 24)" ADMIN_SESSION_SECRET="$(openssl rand -hex 32)"
export ADMIN_PASSWORD_HASH="$(node -e "const c=require('crypto'),s=c.randomBytes(16).toString('hex');process.stdout.write('scrypt:'+s+':'+c.scryptSync(process.env.ADMIN_TEST_PASSWORD,s,64).toString('hex'))")"
sql -d synthetic_source <<'SQL'
\getenv bootstrap_hash ADMIN_PASSWORD_HASH
UPDATE admin_users SET email='synthetic@example.test', role='SUPER_ADMIN', password_hash=:'bootstrap_hash'
WHERE id='legacy-owner';
CREATE SEQUENCE public.recovery_probe START 37;
SELECT nextval('public.recovery_probe');
UPDATE experience SET title='Draft v2',status='DRAFT' WHERE id='fixture';
INSERT INTO projects(id,slug,title,status,visibility,attachment_ids,created_at,updated_at,updated_by)
VALUES ('attachment-fixture','attachment-fixture','Synthetic project','PUBLISHED','PUBLIC',
        '["00000000-0000-4000-8000-000000000001"]','now','now','legacy-owner');
INSERT INTO audit_events(id,actor_id,action,entity_type,entity_id,created_at)
SELECT 'audit',id,'PUBLISHED','experience','fixture','now' FROM admin_users;
INSERT INTO admin_sessions(token_hash,user_id,session_version,expires_at,created_at)
SELECT 'synthetic-session',id,1,'2030-01-01','2026-01-01' FROM admin_users;
SQL
node scripts/admin-bootstrap.mjs
[[ $(sql -d synthetic_source -c 'SELECT count(*) FROM admin_users') = 1 ]]
# Source is quiescent throughout. Encrypt directly to the archive, keep the
# private identity separate and authenticate the whole archive before restore.
mkdir "$review/custodian" "$review/archive"
age-keygen -o "$review/custodian/key" 2>/dev/null
recipient=$(age-keygen -y "$review/custodian/key")
pg_dump -Fc --no-owner --no-acl synthetic_source | age -r "$recipient" > "$review/archive/db.age"
manifest() {
  pg_dump -s --no-owner --no-acl "$1" | sed -E '/^\\(un)?restrict /d'
  sql -d "$1" <<'SQL'
SET TIME ZONE 'UTC';
SELECT format('SELECT %L,count(*),encode(sha256(convert_to(coalesce(string_agg(h,'''' ORDER BY h),''''),''UTF8'')),''hex'') FROM (SELECT encode(sha256(convert_to(to_jsonb(t)::text,''UTF8'')),''hex'') h FROM %I.%I t) r',tablename,schemaname,tablename)
FROM pg_tables WHERE schemaname='public' ORDER BY tablename
\gexec
SELECT format('SELECT %L,last_value,is_called FROM %I.%I',sequencename,schemaname,sequencename)
FROM pg_sequences WHERE schemaname='public' ORDER BY sequencename
\gexec
SQL
}
manifest synthetic_source > "$review/source"
pg_ctl -D "$cluster" -m fast -w stop
cluster="$review/restoration"
start_cluster
createdb -T template0 synthetic_restore
started=$(date +%s)
size=$(wc -c < "$review/archive/db.age")
dd if="$review/archive/db.age" of="$review/archive/truncated.age" bs=1 count=$((size - 1)) 2>/dev/null
if age -d -i "$review/custodian/key" "$review/archive/truncated.age" >/dev/null 2>&1; then
  echo 'Truncated archive unexpectedly authenticated' >&2; exit 1
fi
age-keygen -o "$review/custodian/wrong-key" 2>/dev/null
if age -d -i "$review/custodian/wrong-key" "$review/archive/db.age" >/dev/null 2>&1; then
  echo 'Wrong recovery identity unexpectedly authenticated' >&2; exit 1
fi
age -d -i "$review/custodian/key" "$review/archive/db.age" >/dev/null
age -d -i "$review/custodian/key" "$review/archive/db.age" | pg_restore \
  --single-transaction --exit-on-error --no-owner --no-acl -d synthetic_restore
echo "Synthetic archive authentication and restore took $(($(date +%s) - started)) seconds, including corruption check."
pg_ctl -D "$cluster" -l "$review/server.log" -w restart
manifest synthetic_restore > "$review/restored"
cmp "$review/source" "$review/restored"
[[ $(sql -d synthetic_restore -c "SELECT count(*) FROM admin_sessions JOIN admin_users ON user_id=id") = 1 ]]
[[ $(sql -d synthetic_restore -c "SELECT nextval('public.recovery_probe')") = 38 ]]
[[ $(sql -d synthetic_restore -c "SELECT title||'/'||(payload::json->>'title') FROM experience JOIN publication_snapshots ON entity_id=id") = 'Draft v2/Public v1' ]]
[[ $(sql -d synthetic_restore -c "SELECT count(*) FROM admin_schema_migrations WHERE length(checksum)=64") = 11 ]]
[[ $(sql -d synthetic_restore -c "SELECT storage_key FROM publication_snapshots JOIN media_assets ON media_assets.id=payload::json->>'company_logo_media_id'") = '12345678-abcd-abcd-abcd-123456789abc.png' ]]
[[ $(sql -d synthetic_restore -c "SELECT storage_key FROM projects JOIN media_assets ON attachment_ids::jsonb ? media_assets.id WHERE projects.id='attachment-fixture'") = '12345678-abcd-abcd-abcd-123456789abc.png' ]]
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {verifyMediaInventory} from './scripts/verify-media-inventory.mjs';
const key = '12345678-abcd-abcd-abcd-123456789abc.png';
const sha256 = createHash('sha256').update('logo').digest('hex');
const checkpoint = {key, bytes:4, sha256, active:true, versionId:'preserved-v1'};
const restored = {key, bytes:4, sha256, versionId:'preserved-v1', latest:true, encryption:'AES256'};
assert.equal(verifyMediaInventory([checkpoint], [restored]).match, true);
assert.equal(verifyMediaInventory([checkpoint], [{...restored,versionId:'after-cutover'}]).match, false);
assert.equal(verifyMediaInventory([checkpoint], [{...restored,latest:false}]).match, false);
console.log('Restored publication media reference and rollback inventory matched; changed or noncurrent versions rejected (offline fixture).');
JS

sql <<<"CREATE ROLE app_reader_writer LOGIN PASSWORD '$runtime_password'"
sql -d synthetic_restore <<'SQL'
GRANT USAGE ON SCHEMA public TO app_reader_writer;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_reader_writer;
REVOKE ALL ON admin_schema_migrations FROM app_reader_writer;
REVOKE UPDATE, DELETE ON audit_events FROM app_reader_writer;
SQL
export ADMIN_DATABASE_CA_PEM="$(cat "$cluster/server.crt")"
export ADMIN_DATABASE_URL="postgresql://app_reader_writer:$runtime_password@127.0.0.1:$PGPORT/synthetic_restore?sslmode=verify-full"
unset ADMIN_DATABASE_DIRECT_URL TEST_POSTGRES_URL
export CI=1 PUBLIC_CONTENT_SOURCE=database
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import {createPostgresStore} from './lib/admin/postgres-store.mjs';
const db=createPostgresStore();
const wrongHost = createPostgresStore({env: {...process.env, ADMIN_DATABASE_URL: process.env.ADMIN_DATABASE_URL.replace('@127.0.0.1:', '@localhost:')}});
await assert.rejects(wrongHost.query('SELECT 1'), {code:'ERR_TLS_CERT_ALTNAME_INVALID'});
assert.equal((await db.query('SELECT ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()'))[0].ssl,true);
await assert.rejects(db.query('SELECT * FROM admin_schema_migrations'), {code:'42501'});
await assert.rejects(db.query('CREATE TABLE public.denied(id int)'), {code:'42501'});
await assert.rejects(db.query("DELETE FROM audit_events WHERE id='audit'"), {code:'42501'});
await assert.rejects(db.transaction(async q => {
  await q("UPDATE experience SET title='Must roll back' WHERE id='fixture'");
  await assert.rejects(q('SELECT 1 / 0'), {code:'22012'});
}), /did not commit/);
assert.equal((await db.query("SELECT title FROM experience WHERE id='fixture'"))[0].title, 'Draft v2');
JS
npm run test:e2e -- tests/e2e/publishing.spec.ts -g 'apps: UI publication lifecycle'
echo 'Restored schema, rows, audit, sequence, FK relationship, snapshots, restart, TLS, privileges and Admin publication checked.'
