#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [aDir, bDir, cleanDir, releaseDir, reportPath] = process.argv.slice(2);
if (!aDir || !bDir || !cleanDir || !releaseDir || !reportPath) {
  throw new Error('usage: node scripts/verify-sew-full-appeal-artifacts.mjs <build-a> <build-b> <independent-clean-build> <release-package> <report.json>');
}
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const list = (root, base = root) => fs.readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(root, entry.name);
  return entry.isDirectory() ? list(full, base) : [path.relative(base, full).split(path.sep).join('/')];
}).sort();
const manifest = (root) => JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const roots = [aDir, bDir, cleanDir, releaseDir];
const files = roots.map((root) => list(root));
if (!files.every((entries) => JSON.stringify(entries) === JSON.stringify(files[0]))) {
  throw new Error('artifact package file sets differ');
}
for (const relative of files[0]) {
  const contents = roots.map((root) => fs.readFileSync(path.join(root, relative)));
  if (!contents.every((bytes) => bytes.equals(contents[0]))) throw new Error(`artifact package mismatch at ${relative}`);
}
const manifests = roots.map(manifest);
const first = manifests[0];
if (!manifests.every((item) => item.bundleRoot === first.bundleRoot)) throw new Error('bundle roots differ');
if (first.source?.dirty !== false || first.source?.commit !== '633baec2c951476483b5469e4d6f6e72f16a0463') throw new Error('source provenance is not the expected clean Sew revision');
if (first.build?.compiler?.version !== '0.8.37+commit.f401782d' || first.build?.settings?.optimizerRuns !== 200 || first.build?.settings?.viaIR !== true || first.build?.settings?.evmVersion !== 'osaka') throw new Error('compiler settings mismatch');
const artifacts = {};
for (const [name, identity] of Object.entries(first.artifacts).sort(([x], [y]) => x.localeCompare(y))) {
  const artifactBytes = fs.readFileSync(path.join(aDir, identity.artifactFile));
  const artifact = JSON.parse(artifactBytes.toString('utf8'));
  if (identity.fullyQualifiedName !== `${identity.sourcePath}:${identity.contractName}` || artifact.fullyQualifiedName !== identity.fullyQualifiedName) {
    throw new Error(`fully qualified identity mismatch for ${name}`);
  }
  const runtimeBytes = artifact.deployedBytecode.replace(/^0x/, '').length / 2;
  artifacts[name] = {
    fullyQualifiedName: identity.fullyQualifiedName,
    artifactFile: identity.artifactFile,
    fileSha256: sha256(artifactBytes),
    abiSha256: identity.abiSha256,
    creationBytecodeSha256: identity.creationBytecodeSha256,
    runtimeBytecodeSha256: identity.runtimeBytecodeSha256,
    runtimeBytes,
    runtimeWithinMonad128KiBLimit: runtimeBytes <= 131072,
  };
}
const report = {
  schema: 'protocol-deployments.sew-full-appeal-artifact-rebuild.v1',
  result: 'passed',
  source: first.source,
  package: { name: first.packageName, version: first.bundleVersion, bundleRoot: first.bundleRoot, artifactCount: Object.keys(artifacts).length },
  build: first.build,
  procedure: {
    sourceCheckout: 'Builds A and B used the primary clean Jujutsu checkout; clean build C used an independently provisioned clean Jujutsu workspace at the same pinned revision with a fresh frozen-lockfile dependency install.',
    setupCommands: [
      'jj workspace add /tmp/sew-full-appeal-clean --name sew-full-appeal-clean --revision 633baec2c951476483b5469e4d6f6e72f16a0463 --sparse-patterns full',
      'cd /tmp/sew-full-appeal-clean && pnpm install --frozen-lockfile',
    ],
    forgeCommands: [
      'forge build --out /tmp/sew-full-appeal-out-a --cache-path /tmp/sew-full-appeal-cache-a <20 paths in config/deployable-allowlist.sew-full-appeal.json>',
      'forge build --out /tmp/sew-full-appeal-out-b --cache-path /tmp/sew-full-appeal-cache-b <same 20 paths>',
      'cd /tmp/sew-full-appeal-clean && forge build --out /tmp/sew-full-appeal-out-clean --cache-path /tmp/sew-full-appeal-cache-clean <20 paths in config/deployable-allowlist.sew-full-appeal.json>',
    ],
    exports: [
      'pnpm deployables:export -- config/deployable-allowlist.sew-full-appeal.json /tmp/sew-full-appeal-export-a --out-dir /tmp/sew-full-appeal-out-a',
      'pnpm deployables:export -- config/deployable-allowlist.sew-full-appeal.json /tmp/sew-full-appeal-export-b --out-dir /tmp/sew-full-appeal-out-b',
      'cd /tmp/sew-full-appeal-clean && pnpm deployables:export -- config/deployable-allowlist.sew-full-appeal.json /tmp/sew-full-appeal-export-clean --out-dir /tmp/sew-full-appeal-out-clean',
    ],
    comparison: 'scripts/verify-sew-full-appeal-artifacts.mjs compares complete relative file sets and bytes across A, B, independent clean build C, and the pinned release; it also checks package root, source provenance, compiler settings, fully qualified names, per-artifact digests, and runtime sizes.',
    reproducibilityLimit: 'The independent workspace shares the same local Jujutsu object store and package registry/cache infrastructure; it has a separate clean checkout and frozen-lockfile dependency installation, but this does not establish hermetic or independently administered infrastructure.',
    sourcePaths: Object.values(first.artifacts).map((item) => item.sourcePath).sort(),
    builds: [
      { id: 'A', workspace: 'primary clean Jujutsu checkout', output: aDir, bundleRoot: manifests[0].bundleRoot },
      { id: 'B', workspace: 'primary clean Jujutsu checkout; separate output/cache', output: bDir, bundleRoot: manifests[1].bundleRoot },
      { id: 'C', workspace: 'independent clean Jujutsu workspace; separate frozen-lockfile install', output: cleanDir, bundleRoot: manifests[2].bundleRoot },
      { id: 'release', workspace: 'pinned deployment package', output: releaseDir, bundleRoot: manifests[3].bundleRoot },
    ],
  },
  artifacts,
};
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Verified ${Object.keys(artifacts).length} pinned artifacts, root ${first.bundleRoot}`);
