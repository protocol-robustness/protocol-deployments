#!/usr/bin/env ts-node
import * as fs from 'fs';
import * as path from 'path';
import { buildProtectedProRataOperationPolicies, loadValidatedOperationPolicySetV1 } from '../deployment/operation-policies';
import { createPrfDqiEvidenceVerifierV1 } from '../deployment/prf-evidence-adapter';
import { assertOperationReplayPackageV1, operationReplayTrustV1Schema, operationReplayTrustRootV1, operationReplayResolverV1 } from '../deployment/operation-replay-package';
import { evaluateProtectedProRataOperationFromEvidence } from '../deployment/pro-rata-operation-qualification';

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
}

function main(): void {
  const profileFile = arg('profile');
  const packageFile = arg('package');
  const trustFile = arg('trust');
  const expectedTrustRoot = arg('trusted-root');
  const outputFile = arg('out');
  if (!profileFile || !packageFile || !trustFile || !expectedTrustRoot || !outputFile) {
    throw new Error('Usage: verify-pro-rata-operation-qualification.ts --profile <profile.json> --package <replay-package.json> --trust <trusted-replay-config.json> --trusted-root <externally-pinned-trust-root> --out <decision.json>');
  }

  const profile = readJson(profileFile) as any;
  const replayPackage = assertOperationReplayPackageV1(readJson(packageFile));
  const trust = operationReplayTrustV1Schema.parse(readJson(trustFile));
  const actualTrustRoot = operationReplayTrustRootV1(trust);
  if (actualTrustRoot !== expectedTrustRoot) throw new Error(`REPLAY_TRUST_ROOT_MISMATCH:${expectedTrustRoot}:${actualTrustRoot}`);
  if (replayPackage.profileId !== profile.profileId) throw new Error('REPLAY_PROFILE_MISMATCH');
  const releaseRoot = profile.artifactBundle?.bundleRoot;
  const profileTrust = profile.operationPolicyTrust;
  if (!releaseRoot || !profileTrust || profileTrust.chainId !== replayPackage.identity.chainId || profileTrust.releaseRoot !== releaseRoot) throw new Error('REPLAY_PROFILE_POLICY_TRUST_INVALID');

  const policies = buildProtectedProRataOperationPolicies(profile.dependencyInventory.dependencies, profile.contracts, releaseRoot);
  const policySet = loadValidatedOperationPolicySetV1({
    policies,
    inventory: profile.dependencyInventory.dependencies,
    contracts: profile.contracts,
    chainId: profileTrust.chainId,
    releaseRoot,
    trustedPolicySetRoot: profileTrust.policySetRoot,
    trustedApprovalAuthorityRoots: profileTrust.trustedApprovalAuthorityRoots,
  });
  const trustPath = path.resolve(trustFile);
  const verifier = createPrfDqiEvidenceVerifierV1({
    prfRepositoryPath: path.resolve(path.dirname(trustPath), trust.prfRepositoryPath),
    expectedPrfCommit: trust.expectedPrfCommit,
    trustedAttestorRegistryHashes: trust.trustedAttestorRegistryHashes,
    trustedEvidenceAttestorIds: trust.trustedEvidenceAttestorIds,
    trustedAuthorityAttestors: trust.trustedAuthorityAttestors,
    resolveBundle: operationReplayResolverV1(trust, trustPath),
  });
  const result = evaluateProtectedProRataOperationFromEvidence({
    profileId: replayPackage.profileId,
    releaseRoot,
    observationBundle: replayPackage.observationBundle,
    policySet,
    operation: replayPackage.operation,
    identity: replayPackage.identity,
    currentBlock: replayPackage.currentBlock,
    qualificationComparisons: replayPackage.qualificationComparisons as any,
    invalidations: replayPackage.invalidations as any,
    approvals: replayPackage.approvals as any,
    fundingIntent: replayPackage.fundingIntent,
    verifyEvidence: verifier,
    pendingOperation: replayPackage.pendingOperation,
    resumeReconciliation: replayPackage.resumeReconciliation as any,
  });
  const report = {
    schema: 'dqi-independent-operation-replay.v1',
    replayMode: 'deterministic-retained-evidence-replay',
    liveChainRead: false,
    observationAuthenticity: 'not-reverified-by-this-command',
    observationCanonicality: { claimedByBundle: replayPackage.observationBundle.canonicalAtRecheck === true, independentlyRechecked: false },
    replayPackageRoot: replayPackage.packageRoot,
    trustRoot: actualTrustRoot,
    policySetRoot: policySet.policySetRoot,
    result,
  };
  fs.mkdirSync(path.dirname(path.resolve(outputFile)), { recursive: true });
  fs.writeFileSync(path.resolve(outputFile), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
  console.log(`Replay result: ${(result as any).result}`);
  console.log(`  package root: ${replayPackage.packageRoot}`);
  console.log(`  trust root: ${actualTrustRoot}`);
  console.log(`  policy set root: ${policySet.policySetRoot}`);
  console.log(`  qualification root: ${(result as any).qualificationRoot}`);
  for (const finding of (result as any).findings ?? []) console.log(`  ${finding.code}${finding.dependencyId ? ` (${finding.dependencyId})` : ''}`);
}

try { main(); } catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
