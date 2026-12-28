#!/usr/bin/env node
/* Build output -> integrity-committed local-only fixture package. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
require('ts-node/register/transpile-only');
const { canonicalJson } = require('../src/canonical-json');

const repo = process.cwd();
const source = path.join(repo, 'fixtures/local-stable6/StableToken6.sol');
const forgeArtifact = path.join(repo, 'fixtures/local-stable6/out/StableToken6.sol/StableToken6.json');
const packageDir = path.join(repo, 'fixtures/releases/sew-dr-v3-0.3.5/packages/@sew/local-fixtures-6dec');
const output = path.join(packageDir, 'artifacts/StableToken6.json');
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
const bytecodeHash = (value) => sha256(value.replace(/^0x/, '').toLowerCase());

if (!fs.existsSync(source) || !fs.existsSync(forgeArtifact)) throw new Error('fixture source or Forge output missing; run forge build in fixtures/local-stable6 first');
const built = JSON.parse(fs.readFileSync(forgeArtifact, 'utf8'));
const creation = built.bytecode.object.startsWith('0x') ? built.bytecode.object : `0x${built.bytecode.object}`;
const runtime = built.deployedBytecode.object.startsWith('0x') ? built.deployedBytecode.object : `0x${built.deployedBytecode.object}`;
const artifact = {
  name: 'StableToken6', contractName: 'StableToken6',
  fullyQualifiedName: 'fixtures/local-stable6/StableToken6.sol:StableToken6',
  sourcePath: 'fixtures/local-stable6/StableToken6.sol', origin: 'local-fixture', scopeHint: 'sew', category: 'local-fixture',
  abi: built.abi, bytecode: creation, deployedBytecode: runtime,
  linkReferences: built.bytecode.linkReferences ?? {},
  deployedLinkReferences: built.deployedBytecode.linkReferences ?? {},
  immutableReferences: built.deployedBytecode.immutableReferences ?? {},
  metadata: typeof built.metadata === 'string' ? built.metadata : JSON.stringify(built.metadata),
};
fs.mkdirSync(path.dirname(output), { recursive: true });
const artifactBytes = `${JSON.stringify(artifact, null, 2)}\n`;
fs.writeFileSync(output, artifactBytes);
const manifest = {
  schemaVersion: 1, packageName: '@sew/local-fixtures-6dec', bundleVersion: '0.1.0',
  source: { repository: 'Sew-Protocol/protocol-deployments', commit: 'local-source-candidate', commitSource: 'local-fixture', commitOverride: false, dirty: true },
  build: { artifactSource: 'forge', profile: 'default', compiler: { name: 'solc', version: built.metadata.compiler.version },
    settings: { evmVersion: built.metadata.settings.evmVersion, optimizerRuns: built.metadata.settings.optimizer.runs, viaIR: built.metadata.settings.viaIR } },
  artifacts: { StableToken6: {
    contractName: artifact.contractName, fullyQualifiedName: artifact.fullyQualifiedName, sourcePath: artifact.sourcePath,
    origin: 'local-fixture', scopeHint: 'sew', category: 'local-fixture', artifactFile: 'artifacts/StableToken6.json',
    abiSha256: sha256(canonicalJson(artifact.abi)), creationBytecodeSha256: bytecodeHash(creation), runtimeBytecodeSha256: bytecodeHash(runtime),
    fileSha256: sha256(artifactBytes), hasLinkReferences: false, hasDeployedLinkReferences: false,
  } },
};
manifest.bundleRoot = sha256(canonicalJson(manifest));
fs.writeFileSync(path.join(packageDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
process.stdout.write(`${JSON.stringify({ packageDir, bundleRoot: manifest.bundleRoot, compiler: manifest.build.compiler.version, artifactSha256: manifest.artifacts.StableToken6.fileSha256 }, null, 2)}\n`);
