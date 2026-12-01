import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { createPrfDqiEvidenceVerifierV1, type PrfDqiEvidenceKind } from '../src/deployment/prf-evidence-adapter';
import { operationApprovalRoot, operationInvalidationRoot, operationQualificationRoot, operationResumeReconciliationRoot } from '../src/deployment/operation-policies';

const prfRepositoryPath = process.env.PRF_DQI_TEST_REPOSITORY;
const prfCommit = process.env.PRF_DQI_TEST_COMMIT ?? '01570a2cf6ae78b49b7379d14a5ac636ae6530c2';
const qualificationBody = {
  schema: 'dependency-operation-qualification.v1',
  profileId: 'fixture-profile', operation: 'FUND' as const, pendingOperation: null, observationBundleRoot: `0x${'66'.repeat(32)}`,
  dependencyId: 'fixture-dependency',
  policyRoot: `0x${'22'.repeat(32)}`,
  result: 'QUALIFIED',
  blockNumber: 10,
  canonical: true,
  chainId: 84532,
  releaseRoot: `0x${'33'.repeat(32)}`,
  deploymentId: 'fixture-deployment',
  sessionId: 'fixture-session',
  evidenceRoot: `0x${'44'.repeat(32)}`,
  baselineRoot: `0x${'55'.repeat(32)}`,
};
const qualificationRoot = operationQualificationRoot(qualificationBody);
const qualification = { ...qualificationBody, qualificationRoot };
const qualificationBundle = {
  bundleRoot: 'sha256:f45876513545be70aa2d8e28889b98dd9f7426ea39723d4534480ce5d3811029',
  bundlePath: `${__dirname}/fixtures/prf-dqi-attestation-bundle-v2`,
};
const identity = { chainId: 84532, releaseRoot: `0x${'33'.repeat(32)}`, deploymentId: 'fixture-deployment', sessionId: 'fixture-session' };
const invalidationBody = {
  schema: 'dependency-invalidation.v1', dependencyId: 'fixture-dependency', blockedOperations: ['FUND'], result: 'CHANGED',
  baselineRoot: `0x${'11'.repeat(32)}`, policyRoot: `0x${'22'.repeat(32)}`, observationRoot: `0x${'33'.repeat(32)}`,
  findings: [], changes: [], affectedOperations: ['FUND'], supersedes: null,
};
const invalidationRoot = operationInvalidationRoot(invalidationBody);
const invalidation = { ...invalidationBody, invalidationRoot };
const approvalBody = {
  kind: 'fund-operation-approval', operation: 'FUND', ...identity, evidenceRoot: `0x${'77'.repeat(32)}`, authorityRoot: `0x${'66'.repeat(32)}`,
};
const approvalRoot = operationApprovalRoot(approvalBody);
const approval = { ...approvalBody, approvalRoot };
const resumeBody = {
  schema: 'operation-resume-reconciliation.v1', pendingOperation: 'FUND', ...identity,
  observedBlock: { number: '10', hash: `0x${'88'.repeat(32)}` }, canonical: true, result: 'safe-to-continue',
  nextActionId: 'next/fund', transactionEvidenceRoots: [], stateEvidenceRoot: `0x${'99'.repeat(32)}`,
};
const reconciliationRoot = operationResumeReconciliationRoot(resumeBody);
const reconciliation = { ...resumeBody, reconciliationRoot };
const authorityBundle = {
  bundleRoot: 'sha256:f0e31afc3239e8d811b9df6ce7f6cd616b985a9e9af498fb8cc3e0a1d49846c8',
  bundlePath: `${__dirname}/fixtures/prf-dqi-attestation-bundle-v3`,
};
const authorityEvidenceRoots = ['sha256:dc25c076384b6a165a374895f9e54783b6d72822a454c459d7a83e2bfb0bf02a', 'sha256:b5a9a37d94ba4ed67775c1961fc71d5df178a77f77f2c3d75365e85291db922f'];
const baseConfig = {
  prfRepositoryPath: prfRepositoryPath ?? '/missing/prf-repository',
  expectedPrfCommit: prfCommit,
  trustedAttestorRegistryHashes: authorityEvidenceRoots,
  trustedEvidenceAttestorIds: ['dqi-reviewer'],
  trustedAuthorityAttestors: { [approval.authorityRoot]: ['dqi-reviewer'] },
  resolveBundle: (kind: PrfDqiEvidenceKind, root: string) => {
    if (kind === 'qualification' && root === qualificationRoot) return qualificationBundle;
    if (kind === 'invalidation' && root === invalidationRoot) return authorityBundle;
    if (kind === 'approval' && root === approvalRoot) return authorityBundle;
    if (kind === 'resume-reconciliation' && root === reconciliationRoot) return authorityBundle;
    return undefined;
  },
};

describe('PRF DQI evidence adapter', () => {
  it('rejects malformed verifier pins before using a repository', () => {
    expect(() => createPrfDqiEvidenceVerifierV1({ ...baseConfig, expectedPrfCommit: 'not-a-commit' })).toThrow(/PRF_EXPECTED_COMMIT_INVALID/);
  });

  const integration = prfRepositoryPath ? it : it.skip;
  integration('fails closed if the expected PRF source commit differs from the clean checkout', () => {
    expect(() => createPrfDqiEvidenceVerifierV1({ ...baseConfig, expectedPrfCommit: '0'.repeat(40) })).toThrow(/PRF_COMMIT_MISMATCH/);
  });

  integration('rejects a dirty PRF checkout before invoking the verifier', () => {
    const marker = path.join(prfRepositoryPath!, '.dqi-dirty-checkout-test-' + process.pid);
    fs.writeFileSync(marker, 'dirty');
    try {
      expect(() => createPrfDqiEvidenceVerifierV1(baseConfig)).toThrow(/PRF_CHECKOUT_DIRTY/);
    } finally {
      fs.rmSync(marker, { force: true });
    }
  });

  integration('verifies the signed DQI record with PRF and returns reproducible evidence references', () => {
    const verify = createPrfDqiEvidenceVerifierV1(baseConfig);
    const context = {
      kind: 'qualification' as const,
      record: qualification,
      operation: 'FUND' as const,
      policyRoot: qualification.policyRoot,
      identity: { chainId: 84532, releaseRoot: qualification.releaseRoot, deploymentId: qualification.deploymentId, sessionId: qualification.sessionId },
      qualificationScope: { profileId: qualification.profileId, operation: 'FUND' as const, pendingOperation: null, observationBundleRoot: qualification.observationBundleRoot },
    };
    const first = verify(context);
    const second = verify(context);
    if (prfCommit === '01570a2cf6ae78b49b7379d14a5ac636ae6530c2') {
      expect(first).toBe(false);
    } else {
      expect(first).toEqual({
        verified: true,
        bundleRoot: qualificationBundle.bundleRoot,
        attestationId: '3ad760f377b7df7705ba815605a588d386dce85b0c29f2703ff943117fa66953',
        attestorId: 'dqi-reviewer',
        verifierCommit: prfCommit,
        bundleStatus: 'fully-verified',
        verificationMode: 'prf-attestation-record.v1',
      });
    }
    expect(second).toEqual(first);
  });

  integration('binds invalidation, approval and resume records to their signed PRF purposes', () => {
    const verify = createPrfDqiEvidenceVerifierV1(baseConfig);
    const context = (kind: PrfDqiEvidenceKind, record: unknown) => ({
      kind, record, operation: 'FUND' as const, policyRoot: qualification.policyRoot,
      identity: { ...identity }, qualificationScope: { profileId: 'fixture-profile', operation: 'FUND' as const, pendingOperation: null, observationBundleRoot: `0x${'66'.repeat(32)}` },
    });
    for (const [kind, record] of [
      ['invalidation', invalidation], ['approval', approval], ['resume-reconciliation', reconciliation],
    ] as const) {
      if (prfCommit === '01570a2cf6ae78b49b7379d14a5ac636ae6530c2') expect(verify(context(kind, record))).toBe(false);
      else expect(verify(context(kind, record))).toMatchObject({ verified: true, bundleRoot: authorityBundle.bundleRoot, attestorId: 'dqi-reviewer', bundleStatus: 'fully-verified' });
    }
    expect(createPrfDqiEvidenceVerifierV1({ ...baseConfig, trustedAuthorityAttestors: {} })(context('approval', approval))).toBe(false);
  });

  integration('rejects an untrusted registry, wrong record root, wrong scope and unapproved attestor', () => {
    const verify = createPrfDqiEvidenceVerifierV1({ ...baseConfig, trustedAttestorRegistryHashes: ['sha256:' + '00'.repeat(32)] });
    const context = {
      kind: 'qualification' as const,
      record: qualification,
      operation: 'FUND' as const,
      policyRoot: qualification.policyRoot,
      identity: { chainId: 84532, releaseRoot: qualification.releaseRoot, deploymentId: qualification.deploymentId, sessionId: qualification.sessionId },
      qualificationScope: { profileId: qualification.profileId, operation: 'FUND' as const, pendingOperation: null, observationBundleRoot: qualification.observationBundleRoot },
    };
    expect(verify(context)).toBe(false);
    const wrongQualificationScope = { ...context, qualificationScope: { ...context.qualificationScope, operation: 'ACTIVATE' as const } };
    expect(createPrfDqiEvidenceVerifierV1(baseConfig)(wrongQualificationScope)).toBe(false);
    const wrongIdentity = { ...context, identity: { ...context.identity, sessionId: 'different-session' } };
    expect(createPrfDqiEvidenceVerifierV1(baseConfig)(wrongIdentity)).toBe(false);
    const wrongAttestor = createPrfDqiEvidenceVerifierV1({ ...baseConfig, trustedEvidenceAttestorIds: ['unapproved-reviewer'] });
    expect(wrongAttestor(context)).toBe(false);
    const wrongRoot = { ...qualification, qualificationRoot: `0x${'99'.repeat(32)}` };
    expect(verify({ ...context, record: wrongRoot })).toBe(false);
  });
});
