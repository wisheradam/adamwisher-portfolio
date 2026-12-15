import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

const root = mkdtempSync(join(tmpdir(), 'admin-release-plan-'));
after(() => rmSync(root, { recursive: true, force: true }));
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const ledger = join(root, 'ledger.json');

function plan(rows, candidate = sha, media = []) {
  writeFileSync(ledger, JSON.stringify(rows));
  const result = spawnSync(process.execPath, [
    'scripts/plan-admin-release.mjs', candidate, ledger, ...media,
  ], { encoding: 'utf8' });
  if (result.error) throw result.error;
  return { status: result.status, report: result.stdout && JSON.parse(result.stdout) };
}

const baseline = plan([]);
assert.equal(baseline.status, 0);
const migrations = baseline.report.pending;
assert.ok(migrations.length > 1);

test('empty ledger lists pending migrations from the exact SHA', () => {
  assert.equal(baseline.report.candidate, sha);
  assert.deepEqual(baseline.report.applied, []);
});

test('matching ledger skips already applied migrations', () => {
  const { status, report } = plan(migrations);
  assert.equal(status, 0);
  assert.deepEqual(report.applied, migrations);
  assert.deepEqual(report.pending, []);
});

test('ledger gaps fail closed', () => assert.equal(plan([migrations[1]]).status, 2));
test('changed checksums fail closed', () => {
  assert.equal(plan([{ ...migrations[0], checksum: '0'.repeat(64) }]).status, 2);
});
test('legacy entries require reconciliation', () => {
  const { status, report } = plan([{ ...migrations[0], checksum: null }]);
  assert.equal(status, 1);
  assert.deepEqual(report.legacyUnpinned, [migrations[0]]);
});
test('abbreviated candidates fail closed', () => assert.equal(plan([], sha.slice(0, 8)).status, 2));

const source = join(root, 'source.json');
const target = join(root, 'target.json');
const media = [source, target];
const asset = {
  key: '12345678-abcd-abcd-abcd-123456789abc.pdf',
  bytes: 12,
  sha256: 'a'.repeat(64),
  versionId: 'synthetic-v1',
};
const remoteAsset = { ...asset, encryption: 'AES256', latest: true };
writeFileSync(source, JSON.stringify([{ ...asset, active: true }]));

test('matching versioned media passes', () => {
  writeFileSync(target, JSON.stringify([remoteAsset]));
  assert.equal(plan([], sha, media).report.media.match, true);
});
test('changed media version requires reconciliation', () => {
  writeFileSync(target, JSON.stringify([{ ...remoteAsset, versionId: 'synthetic-v2' }]));
  const { status, report } = plan([], sha, media);
  assert.equal(status, 1);
  assert.equal(report.media.versionMismatch, 1);
});

test('strict rollback requires both media manifests', () => {
  assert.equal(plan([], sha, ['--require-media-versions']).status, 2);
});

test('strict rollback rejects missing expected version IDs even when bytes match', () => {
  const unversionedSource = join(root, 'unversioned-source.json');
  const { versionId, ...unversioned } = asset;
  writeFileSync(unversionedSource, JSON.stringify([{ ...unversioned, active: true }]));
  writeFileSync(target, JSON.stringify([remoteAsset]));
  assert.equal(plan([], sha, [unversionedSource, target]).status, 0);
  assert.equal(plan([], sha, [unversionedSource, target, '--require-media-versions']).status, 2);
});

test('strict rollback accepts the exact expected version and rejects a replacement', () => {
  const strict = [...media, '--require-media-versions'];
  writeFileSync(target, JSON.stringify([remoteAsset]));
  assert.equal(plan([], sha, strict).status, 0);
  writeFileSync(target, JSON.stringify([{ ...remoteAsset, versionId: 'synthetic-v2' }]));
  assert.equal(plan([], sha, strict).status, 1);
});
