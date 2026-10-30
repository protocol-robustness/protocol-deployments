#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const evidenceRoot = path.join(root, 'config/sew-core/observations/artifact-rebuild-20261030');
const pinnedRoot = path.join(root, 'fixtures/releases/sew-core-0.1.2/packages/@sew/deployables');
const contexts = ['generic-a', 'generic-b', 'openzeppelin-a', 'openzeppelin-b'];

function fail(message) {
  throw new Error(message);
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}: ${canonical(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function readSet(name) {
  const dir = path.join(evidenceRoot, name);
  const manifest = readJson(path.join(dir, 'manifest.json'));
  const { bundleRoot, ...body } = manifest;
  const calculatedRoot = sha256(canonical(body));
  if (calculatedRoot !== bundleRoot) fail(`${name}: manifest root mismatch (${calculatedRoot} != ${bundleRoot})`);

  const artifacts = {};
  const sourceDigests = {};
  const compilerSettings = {};
  for (const [artifactName, record] of Object.entries(manifest.artifacts)) {
    if (!record.artifactFile.startsWith('artifacts/') || record.artifactFile.includes('..')) {
      fail(`${name}/${artifactName}: unsafe artifact file path`);
    }
    const artifactPath = path.join(dir, record.artifactFile);
    const bytes = fs.readFileSync(artifactPath);
    const actualFileHash = sha256(bytes);
    if (actualFileHash !== record.fileSha256) fail(`${name}/${artifactName}: file digest mismatch`);
    const artifact = JSON.parse(bytes);
    const creationHash = sha256(artifact.bytecode.replace(/^0x/i, '').toLowerCase());
    const runtimeHash = sha256(artifact.deployedBytecode.replace(/^0x/i, '').toLowerCase());
    if (creationHash !== record.creationBytecodeSha256) fail(`${name}/${artifactName}: creation bytecode digest mismatch`);
    if (runtimeHash !== record.runtimeBytecodeSha256) fail(`${name}/${artifactName}: runtime bytecode digest mismatch`);
    const metadata = JSON.parse(Buffer.from(artifact.metadata, 'base64').toString('utf8'));
    compilerSettings[artifactName] = {
      compiler: metadata.compiler,
      settings: metadata.settings,
    };
    for (const [sourcePath, source] of Object.entries(metadata.sources ?? {})) {
      if (sourceDigests[sourcePath] && sourceDigests[sourcePath] !== source.keccak256) {
        fail(`${name}: conflicting source digest for ${sourcePath}`);
      }
      sourceDigests[sourcePath] = source.keccak256;
    }
    artifacts[artifactName] = { bytes, record };
  }
  return { dir, manifest, artifacts, sourceDigests, compilerSettings };
}

const sets = Object.fromEntries(contexts.map((name) => [name, readSet(name)]));
const names = Object.keys(sets['generic-a'].artifacts).sort();
if (names.length !== 13) fail(`expected 13 artifacts, found ${names.length}`);

const pinned = readJson(path.join(pinnedRoot, 'manifest.json'));
const pinnedArtifacts = path.join(pinnedRoot, 'artifacts');
const comparisons = {};
for (const [left, right] of [['generic-a', 'generic-b'], ['openzeppelin-a', 'openzeppelin-b']]) {
  const pair = {};
  for (const name of names) {
    const a = sets[left].artifacts[name];
    const b = sets[right].artifacts[name];
    const same = a.bytes.equals(b.bytes);
    pair[name] = { identical: same, sha256: sha256(a.bytes) };
    if (!same) fail(`${left} and ${right} differ for ${name}`);
  }
  if (canonical(sets[left].sourceDigests) !== canonical(sets[right].sourceDigests)) {
    fail(`${left} and ${right} have different Solidity source path/digest inventories`);
  }
  if (canonical(sets[left].compilerSettings) !== canonical(sets[right].compilerSettings)) {
    fail(`${left} and ${right} have different per-artifact compiler settings`);
  }
  comparisons[`${left}==${right}`] = pair;
}

const chosen = {};
for (const name of names) {
  const source = name === 'TimelockController' ? 'openzeppelin-a' : 'generic-a';
  const retained = sets[source].artifacts[name];
  const expectedPath = path.join(pinnedArtifacts, `${name}.json`);
  const expectedBytes = fs.readFileSync(expectedPath);
  const same = retained.bytes.equals(expectedBytes);
  chosen[name] = { build: source, exactPinnedFile: same, sha256: sha256(retained.bytes) };
  if (!same) fail(`${source}/${name} differs from pinned artifact ${expectedPath}`);
}

// The pinned release combines the generic build manifest with the Timelock
// record from the OpenZeppelin-specific build context.
const { bundleRoot: _genericRoot, ...combinedBody } = sets['generic-a'].manifest;
combinedBody.artifacts = { ...combinedBody.artifacts };
combinedBody.artifacts.TimelockController = sets['openzeppelin-a'].manifest.artifacts.TimelockController;
const reconstructedRoot = sha256(canonical(combinedBody));
if (reconstructedRoot !== pinned.bundleRoot) {
  fail(`combined root mismatch (${reconstructedRoot} != ${pinned.bundleRoot})`);
}
const { bundleRoot: _pinnedRoot, ...pinnedBody } = pinned;
if (canonical(combinedBody) !== canonical(pinnedBody)) fail('reconstructed manifest body differs from pinned manifest');

const report = {
  schema: 'sew-artifact-rebuild-verification.v1',
  result: 'PASS',
  sourceCommit: sets['generic-a'].manifest.source.commit,
  pinnedBundleRoot: pinned.bundleRoot,
  independentlyReconstructedBundleRoot: reconstructedRoot,
  artifactCount: names.length,
  contexts: Object.fromEntries(contexts.map((name) => [name, {
    bundleRoot: sets[name].manifest.bundleRoot,
    sourceCommit: sets[name].manifest.source.commit,
    sourceDigests: sets[name].sourceDigests,
    compilerSettings: sets[name].compilerSettings,
    artifactDigests: Object.fromEntries(names.map((artifactName) => [artifactName, {
      fileSha256: sets[name].artifacts[artifactName].record.fileSha256,
      creationBytecodeSha256: sets[name].artifacts[artifactName].record.creationBytecodeSha256,
      runtimeBytecodeSha256: sets[name].artifacts[artifactName].record.runtimeBytecodeSha256,
    }])),
  }])),
  repeatedBuildComparisons: comparisons,
  pinnedArtifactSelection: chosen,
};

process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
