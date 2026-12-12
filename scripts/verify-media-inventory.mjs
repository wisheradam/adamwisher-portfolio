// Compare operator-produced manifests offline. Output only counts, never object identifiers.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const maxDeliveryBytes = 4 * 1024 * 1024;
const keyPattern = /^[a-f0-9-]{36}\.(png|jpeg|jpg|webp|pdf)$/;
const digestPattern = /^[a-f0-9]{64}$/;

function indexManifest(entries, validEntry) {
  if (!Array.isArray(entries)) throw new Error('Invalid inventory');
  const index = new Map();
  for (const entry of entries) {
    if (!entry || typeof entry.key !== 'string' || !keyPattern.test(entry.key) ||
        !Number.isSafeInteger(entry.bytes) || entry.bytes <= 0 ||
        typeof entry.sha256 !== 'string' || !digestPattern.test(entry.sha256) ||
        !validEntry(entry) || index.has(entry.key)) {
      throw new Error('Invalid or duplicate inventory entry');
    }
    index.set(entry.key, entry);
  }
  return index;
}

const hasVersion = entry => typeof entry.versionId === 'string' && entry.versionId.trim() !== '' && entry.versionId !== 'null';

export function verifyMediaInventory(source, target) {
  const expected = indexManifest(source, entry => typeof entry.active === 'boolean' && (entry.versionId === undefined || hasVersion(entry)));
  const observed = indexManifest(target, entry =>
    hasVersion(entry) && entry.encryption === 'AES256' && typeof entry.latest === 'boolean'
  );
  const result = {
    expected: expected.size,
    observed: observed.size,
    missing: 0,
    unexpected: 0,
    contentMismatch: 0,
    versionMismatch: 0,
    activeNotLatest: 0,
    activeOverDeliveryLimit: 0,
  };
  for (const [key, entry] of expected) {
    if (entry.active && entry.bytes > maxDeliveryBytes) result.activeOverDeliveryLimit++;
    const remote = observed.get(key);
    if (!remote) {
      result.missing++;
      continue;
    }
    if (entry.bytes !== remote.bytes || entry.sha256 !== remote.sha256) result.contentMismatch++;
    if (entry.versionId !== undefined && entry.versionId !== remote.versionId) result.versionMismatch++;
    if (entry.active && !remote.latest) result.activeNotLatest++;
  }
  for (const key of observed.keys()) {
    if (!expected.has(key)) result.unexpected++;
  }
  const { missing, unexpected, contentMismatch, versionMismatch, activeNotLatest, activeOverDeliveryLimit } = result;
  return { ...result, match: !(
    missing || unexpected || contentMismatch || versionMismatch || activeNotLatest || activeOverDeliveryLimit
  ) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [sourcePath, targetPath] = process.argv.slice(2);
  if (process.argv.length !== 4) {
    console.error('Usage: node scripts/verify-media-inventory.mjs source.json target.json');
    process.exitCode = 2;
  } else {
    try {
      const report = verifyMediaInventory(
        JSON.parse(readFileSync(sourcePath, 'utf8')),
        JSON.parse(readFileSync(targetPath, 'utf8'))
      );
      console.log(JSON.stringify(report));
      process.exitCode = report.match ? 0 : 1;
    } catch {
      console.error('Invalid or unreadable media inventory.');
      process.exitCode = 2;
    }
  }
}
