#!/usr/bin/env bash
set -euo pipefail
umask 077
export PATH="$(pg_config --bindir):$PATH"
work=$(mktemp -d /tmp/aw-s7.XXXXXX)
cleanup() {
  if [[ -f "$work/pg/postmaster.pid" ]]; then
    pg_ctl -D "$work/pg" -m fast -w stop >/dev/null || return
  fi
  rm -rf -- "$work"
}
trap cleanup EXIT

initdb -U fixture_operator -A trust --no-locale -D "$work/pg" >/dev/null
pg_ctl -D "$work/pg" -l "$work/postgres.log" \
  -o "-c listen_addresses='' -k '$work'" -w start >/dev/null
export PGSERVICEFILE="$work/pg_service.conf"
unset PGSERVICE PGHOST PGHOSTADDR PGPORT PGDATABASE PGUSER PGOPTIONS PGSSLMODE
for service in source target; do
  createdb -h "$work" -U fixture_operator "$service"
  cat >> "$PGSERVICEFILE" <<SERVICE
[$service]
host=$work
port=5432
dbname=$service
user=fixture_operator
SERVICE
done
sql() { psql -XqAt -v ON_ERROR_STOP=1 "$@"; }
sql -d service=source <<'SQL'
CREATE TABLE project (id SERIAL PRIMARY KEY, title TEXT NOT NULL);
CREATE TABLE attachment (project_id INTEGER NOT NULL REFERENCES project(id));
INSERT INTO project(title) VALUES ('synthetic');
INSERT INTO attachment(project_id) VALUES (1);
SQL

age-keygen -o "$work/identity" 2>/dev/null
age-keygen -o "$work/wrong-identity" 2>/dev/null
recipient=$(age-keygen -y "$work/identity")
archive="$work/archive.age"
tool=scripts/admin-recovery.sh

expect_failure() {
  local expected=$1
  shift
  if "$@" >"$work/output" 2>&1 || [[ $(<"$work/output") != *"$expected"* ]]; then
    cat "$work/output" >&2
    return 1
  fi
}

report=$("$tool" backup source "$archive" "$recipient")
digest=${report%% *}
actual=$(shasum -a 256 < "$archive")
[[ "$digest" == "${actual%% *}" ]]
expect_failure 'Usage:' "$tool" backup source "$archive" "$recipient"
expect_failure 'Archive digest mismatch' "$tool" restore target "$archive" "$work/identity" "$(printf '%064d' 0)"
expect_failure 'no identity matched' "$tool" restore target "$archive" "$work/wrong-identity" "$digest"
"$tool" restore target "$archive" "$work/identity" "$digest"
[[ $(sql -d service=target -c 'SELECT title FROM project JOIN attachment ON id=project_id') == synthetic ]]
[[ $(sql -d service=target -c "SELECT nextval('project_id_seq')") == 2 ]]
expect_failure 'violates foreign key constraint' sql -d service=target -c 'INSERT INTO attachment VALUES (99)'
expect_failure 'empty isolated destination' "$tool" restore target "$archive" "$work/identity" "$digest"
echo '8 recovery checks passed: digest, no overwrite, wrong digest, wrong identity, rows, sequence, foreign key, occupied target'
