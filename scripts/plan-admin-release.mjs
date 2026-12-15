import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { verifyMediaInventory } from "./verify-media-inventory.mjs";

function git(...args) {
  return execFileSync("git",args,{stdio:["ignore","pipe","ignore"]});
}

function plan(candidate,ledger) {
  if (!/^[0-9a-f]{40}$/.test(candidate)) throw new Error("Use a full candidate SHA");
  if (git("rev-parse",`${candidate}^{commit}`).toString().trim()!==candidate) {
    throw new Error("Candidate SHA does not resolve to an exact commit");
  }
  const migrations = git("ls-tree","-r","--name-only",candidate,"lib/admin/migrations")
    .toString().trim().split("\n").filter(path=>/^lib\/admin\/migrations\/\d+_[a-z0-9_-]+\.sql$/.test(path)).sort()
    .map(path=>({
      version:path.split("/").at(-1).slice(0,-4),
      checksum:createHash("sha256").update(git("show",`${candidate}:${path}`)).digest("hex"),
    }));
  if (!migrations.length || !Array.isArray(ledger)) throw new Error("No candidate migrations or invalid ledger");
  const known = new Map(migrations.map(row=>[row.version,row.checksum]));
  const recorded = new Map();
  for (const row of ledger) {
    if (!row || !known.has(row.version) || recorded.has(row.version)) throw new Error("Ledger has an unknown or duplicate version");
    if (row.checksum!==null && row.checksum!==known.get(row.version)) throw new Error(`Checksum mismatch: ${row.version}`);
    recorded.set(row.version,row.checksum);
  }
  if (migrations.slice(0,recorded.size).some(row=>!recorded.has(row.version))) {
    throw new Error("Ledger is not a contiguous migration prefix");
  }
  return {
    candidate,
    applied:migrations.filter(row=>recorded.get(row.version)===row.checksum),
    legacyUnpinned:migrations.filter(row=>recorded.get(row.version)===null),
    pending:migrations.filter(row=>!recorded.has(row.version)),
  };
}

try {
  const args = process.argv.slice(2);
  const requireMediaVersions = args.at(-1) === "--require-media-versions";
  if (requireMediaVersions) args.pop();
  const [candidate,ledgerPath,sourcePath,targetPath] = args;
  if (![2,4].includes(args.length) || args.some(arg => !arg) || (requireMediaVersions && args.length !== 4)) {
    throw new Error("Usage: node scripts/plan-admin-release.mjs SHA ledger.json [media-source.json media-target.json [--require-media-versions]]");
  }
  const read = name=>JSON.parse(readFileSync(name,"utf8"));
  const ledger = plan(candidate,read(ledgerPath));
  const source = sourcePath ? read(sourcePath) : null;
  const media = sourcePath ? verifyMediaInventory(source,read(targetPath)) : null;
  if (requireMediaVersions && source.some(entry => entry.versionId === undefined)) {
    throw new Error("Same-bucket rollback requires a version ID for each expected media object");
  }
  console.log(JSON.stringify({...ledger,media},null,2));
  if (ledger.legacyUnpinned.length || media?.match===false) process.exitCode=1;
} catch (error) {
  console.error(error instanceof SyntaxError ? "Evidence contains invalid JSON" : error.code ? "Unable to read candidate or evidence" : error.message);
  process.exitCode=2;
}
