import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { dependencyCommitment, evaluateDependencyQualificationV1 } from '../src/deployment/dependency-qualification';
import { verifyBaseProRataObservationBundle } from '../src/deployment/base-pro-rata-observer';
import { assertOperationReplayPackageV1, operationReplayPackageRootV1, operationReplayResolverV1, operationReplayTrustRootV1, type OperationReplayTrustV1 } from '../src/deployment/operation-replay-package';

const packageBody = {
  schema: 'dqi-operation-replay-package.v1' as const,
  profileId: 'protected-pro-rata-base-sepolia',
  operation: 'FUND' as const,
  identity: { chainId: 84532, releaseRoot: `0x${'11'.repeat(32)}`, deploymentId: 'deployment-a', sessionId: 'session-a' },
  currentBlock: 53979368,
  observationBundle: { bundleRoot: `0x${'22'.repeat(32)}` },
  qualificationComparisons: [], invalidations: [], approvals: [],
};

const trust: OperationReplayTrustV1 = {
  schema: 'dqi-operation-replay-trust.v1',
  prfRepositoryPath: '../prf-clean', expectedPrfCommit: 'a'.repeat(40),
  trustedAttestorRegistryHashes: [`sha256:${'33'.repeat(32)}`],
  trustedEvidenceAttestorIds: ['reviewer-a'], trustedAuthorityAttestors: {},
  evidenceBundles: [{ kind: 'qualification', recordRoot: `0x${'44'.repeat(32)}`, bundleRoot: `sha256:${'55'.repeat(32)}`, bundlePath: 'evidence/qualification-a' }],
};

describe('independent operation replay package', () => {
  it('recomputes a stable package commitment and rejects altered retained inputs', () => {
    const packageRoot = operationReplayPackageRootV1(packageBody);
    const parsed = assertOperationReplayPackageV1({ ...packageBody, packageRoot });
    expect(parsed.packageRoot).toBe(packageRoot);
    expect(() => assertOperationReplayPackageV1({ ...packageBody, packageRoot, currentBlock: packageBody.currentBlock + 1 })).toThrow('REPLAY_PACKAGE_ROOT_MISMATCH');
  });

  it('binds the replay trust configuration to an independently supplied root', () => {
    const root = operationReplayTrustRootV1(trust);
    expect(operationReplayTrustRootV1({ ...trust, trustedEvidenceAttestorIds: ['reviewer-b'] })).not.toBe(root);
  });

  it('resolves evidence bundles relative to the retained trust file and rejects duplicate record mappings', () => {
    const resolve = operationReplayResolverV1(trust, '/evidence/run/trust.json');
    expect(resolve('qualification', `0x${'44'.repeat(32)}`)).toEqual({ bundleRoot: `sha256:${'55'.repeat(32)}`, bundlePath: '/evidence/run/evidence/qualification-a' });
    expect(() => operationReplayResolverV1({ ...trust, evidenceBundles: [...trust.evidenceBundles, ...trust.evidenceBundles] }, '/evidence/run/trust.json')).toThrow('REPLAY_TRUST_DUPLICATE_EVIDENCE_REFERENCE');
  });

  it('preserves the historical observation bundle and requires its explicitly superseding capability rescore', () => {
    const root = path.resolve(__dirname, '..');
    const previous = JSON.parse(fs.readFileSync(path.join(root, 'observations/base-pro-rata-dependency-qualification-v1-corrected.json'), 'utf8'));
    const historicalRescore = JSON.parse(fs.readFileSync(path.join(root, 'observations/base-pro-rata-dependency-qualification-v1-capability-rescored.json'), 'utf8'));
    const current = JSON.parse(fs.readFileSync(path.join(root, 'observations/base-pro-rata-dependency-qualification-v1-fund-scoped.json'), 'utf8'));
    expect(verifyBaseProRataObservationBundle(previous)).toBe(false);
    expect(verifyBaseProRataObservationBundle(historicalRescore)).toBe(false);
    expect(historicalRescore.supersession.supersedesBundleRoot).toBe(previous.bundleRoot);
    expect(verifyBaseProRataObservationBundle(current)).toBe(true);
    expect(current).toMatchObject({ operation: 'FUND', pendingOperation: null });
    expect(current.supersession).toMatchObject({ supersedesBundleRoot: historicalRescore.bundleRoot, observationsPreserved: true, liveObservationPerformed: false, canonicalityRechecked: false, operationScopeRescored: true, previousOperation: 'PLAN', operation: 'FUND' });
    expect(current.observations).toEqual(historicalRescore.observations);
    expect(current.decisions.some((decision: any) => decision.result === 'UNRESOLVED')).toBe(true);
    const { bundleRoot: _historicalRoot, ...historicalBody } = historicalRescore;
    const evaluations = historicalRescore.evaluations.map((evaluation: any) => ({ ...evaluation, operation: 'FUND', pendingOperation: null }));
    const decisions = evaluations.map((evaluation: any) => {
      const decision = evaluateDependencyQualificationV1({ ...evaluation, currentBlock: BigInt(evaluation.currentBlock) });
      const previousDecision = historicalRescore.decisions.find((candidate: any) => candidate.dependencyId === evaluation.observation.dependencyId);
      return { ...decision, unresolvedInputs: previousDecision.unresolvedInputs, selectedKind: previousDecision.selectedKind };
    });
    const expectedBody = { ...historicalBody, operation: 'FUND', pendingOperation: null, evaluations, decisions, supersession: current.supersession };
    expect(current).toEqual({ ...expectedBody, bundleRoot: dependencyCommitment('prf-base-dependency-observation-bundle:v1:', expectedBody) });
  });

  it.skipIf(!process.env.PRF_DQI_TEST_REPOSITORY)('independently replays the retained Base bundle and deterministically reports its blocked state', () => {
    const root = path.resolve(__dirname, '..');
    const profileFile = path.join(root, 'config/pro-rata-v2-entitlement/base-sepolia.profile.json');
    const profile = JSON.parse(fs.readFileSync(profileFile, 'utf8'));
    const observationBundle = JSON.parse(fs.readFileSync(path.join(root, 'observations/base-pro-rata-dependency-qualification-v1-fund-scoped.json'), 'utf8'));
    const body = { ...packageBody, profileId: profile.profileId, identity: { ...packageBody.identity, releaseRoot: profile.artifactBundle.bundleRoot }, currentBlock: Number(observationBundle.observedBlock.number), observationBundle };
    const replayPackage = { ...body, packageRoot: operationReplayPackageRootV1(body) };
    const trustConfig: OperationReplayTrustV1 = {
      ...trust,
      prfRepositoryPath: process.env.PRF_DQI_TEST_REPOSITORY!,
      expectedPrfCommit: process.env.PRF_DQI_TEST_COMMIT ?? '01570a2cf6ae78b49b7379d14a5ac636ae6530c2',
      evidenceBundles: [],
    };
    const trustRoot = operationReplayTrustRootV1(trustConfig);
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dqi2f-replay-'));
    try {
      const packageFile = path.join(directory, 'package.json');
      const trustFile = path.join(directory, 'trust.json');
      fs.writeFileSync(packageFile, JSON.stringify(replayPackage));
      fs.writeFileSync(trustFile, JSON.stringify(trustConfig));
      const args = ['-r', 'ts-node/register/transpile-only', path.join(root, 'src/cli/verify-pro-rata-operation-qualification.ts'), '--profile', profileFile, '--package', packageFile, '--trust', trustFile, '--trusted-root', trustRoot];
      const firstOutput = path.join(directory, 'first.json');
      const secondOutput = path.join(directory, 'second.json');
      expect(verifyBaseProRataObservationBundle(replayPackage.observationBundle)).toBe(true);
      execFileSync(process.execPath, [...args, '--out', firstOutput], { cwd: root, encoding: 'utf8' });
      execFileSync(process.execPath, [...args, '--out', secondOutput], { cwd: root, encoding: 'utf8' });
      const first = fs.readFileSync(firstOutput, 'utf8');
      expect(fs.readFileSync(secondOutput, 'utf8')).toBe(first);
      const report = JSON.parse(first);
      expect(report.replayMode).toBe('deterministic-retained-evidence-replay');
      expect(report.liveChainRead).toBe(false);
      expect(report.observationAuthenticity).toBe('not-reverified-by-this-command');
      expect(report.observationCanonicality).toEqual({ claimedByBundle: true, independentlyRechecked: false });
      expect(report.result.result).toBe('BLOCK');
      expect(report.result.findings.some((finding: any) => finding.code === 'DEPENDENCY_UNRESOLVED')).toBe(true);
      expect(report.result.findings.some((finding: any) => finding.code === 'OPERATION_APPROVAL_MISSING')).toBe(true);
      expect(report.result.observationBundleRoot).toBe(observationBundle.bundleRoot);
      expect(report.result.policySetRoot).toBe(profile.operationPolicyTrust.policySetRoot);
      const { qualificationRoot, ...qualificationBody } = report.result;
      expect(qualificationRoot).toBe(dependencyCommitment('prf-base-pro-rata-operation-qualification:v1:', qualificationBody));
      const gate = report.result.gateDecision;
      const { decisionRoot, ...gateBody } = gate;
      expect(decisionRoot).toBe(dependencyCommitment('prf-operation-gate:v1:', gateBody));
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
});
