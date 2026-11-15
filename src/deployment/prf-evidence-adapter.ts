import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import * as path from 'node:path';
import {
  operationApprovalRoot,
  operationInvalidationRoot,
  operationQualificationRoot,
  operationResumeReconciliationRoot,
  type OperationGateInput,
} from './operation-policies';

export type PrfDqiEvidenceKind = 'qualification' | 'invalidation' | 'approval' | 'resume-reconciliation';
export type PrfBundleReferenceV1 = { bundleRoot: string; bundlePath: string };
export type PrfEvidenceBundleResolver = (kind: PrfDqiEvidenceKind, recordRoot: string) => PrfBundleReferenceV1 | undefined;
export type PrfEvidenceVerificationReference = {
  verified: true;
  bundleRoot: string;
  attestationId: string;
  attestorId: string;
  verifierCommit: string;
  bundleStatus: 'fully-verified';
  verificationMode: 'prf-attestation-record.v1';
};

export type PrfEvidenceAdapterConfigV1 = {
  /** Clean checkout of the PRF repository. Its exact source commit is pinned here. */
  prfRepositoryPath: string;
  expectedPrfCommit: string;
  trustedAttestorRegistryHashes: string[];
  /** Review/observation signers, configured independently of the evidence bundle. */
  trustedEvidenceAttestorIds: string[];
  /** Operation authority root -> PRF attestor IDs. Empty until separately approved. */
  trustedAuthorityAttestors: Record<string, string[]>;
  resolveBundle: PrfEvidenceBundleResolver;
  clojureCommand?: string;
  timeoutMs?: number;
};

type PrfBundleAttestation = { id: string; subjectHash: string; subjectKind: string; claimResult: string; attestorId: string; signatureStatus: string | null; integrityStatus: string | null };
type PrfBundleResult = { bundleRoot: string; bundleStatus: string; verified: boolean; valid: boolean; registryTrusted: boolean; manifestRootValid: boolean; objectIntegrity: Array<{ objectHash: string; status: string; reason?: string }>; attestations: PrfBundleAttestation[]; checks: Array<{ id: string; status: string; reason?: string }> };
type GateEvidenceInput = Parameters<NonNullable<OperationGateInput['verifyEvidence']>>[0];

const rootByKind: Record<PrfDqiEvidenceKind, (record: Record<string, unknown>) => string> = {
  qualification: operationQualificationRoot,
  invalidation: operationInvalidationRoot,
  approval: operationApprovalRoot,
  'resume-reconciliation': operationResumeReconciliationRoot,
};

function rootField(kind: PrfDqiEvidenceKind): string {
  return ({ qualification: 'qualificationRoot', invalidation: 'invalidationRoot', approval: 'approvalRoot', 'resume-reconciliation': 'reconciliationRoot' } as const)[kind];
}

function expectedClaim(kind: PrfDqiEvidenceKind): string {
  return kind === 'approval' ? 'approved' : 'verified';
}

function subjectFor(kind: PrfDqiEvidenceKind, root: string): string {
  return `dqi:${kind}:${root}`;
}

function validRoot(value: unknown): value is string {
  return typeof value === 'string' && /^0x[0-9a-f]{64}$/.test(value);
}

function readJujutsuSnapshot(repository: string, timeoutMs: number): string {
  const status = execFileSync('jj', ['status'], { cwd: repository, encoding: 'utf8', timeout: timeoutMs }).trim();
  if (!status.startsWith('The working copy has no changes.')) throw new Error('PRF_CHECKOUT_DIRTY');
  const empty = execFileSync('jj', ['log', '--no-graph', '-r', '@', '-T', 'empty'], {
    cwd: repository, encoding: 'utf8', timeout: timeoutMs,
  }).trim();
  if (empty !== 'true' && empty !== 'false') throw new Error('PRF_JJ_WORKING_COPY_STATE_INVALID');
  const revision = empty === 'true' ? '@-' : '@';
  const commit = execFileSync('jj', ['log', '--no-graph', '-r', revision, '-T', 'commit_id'], {
    cwd: repository, encoding: 'utf8', timeout: timeoutMs,
  }).trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('PRF_JJ_COMMIT_ID_INVALID');
  return commit;
}

function assertRuntime(config: PrfEvidenceAdapterConfigV1): string {
  if (!/^[0-9a-f]{40}$/.test(config.expectedPrfCommit)) throw new Error('PRF_EXPECTED_COMMIT_INVALID');
  if (!config.trustedAttestorRegistryHashes.length) throw new Error('PRF_TRUSTED_REGISTRY_ROOTS_MISSING');
  if (config.trustedAttestorRegistryHashes.some((root) => !/^sha256:[0-9a-f]{64}$/.test(root))) throw new Error('PRF_TRUSTED_REGISTRY_ROOT_INVALID');
  const repository = path.resolve(config.prfRepositoryPath);
  if (!existsSync(path.join(repository, 'deps.edn'))) throw new Error('PRF_REPOSITORY_NOT_FOUND');
  const timeoutMs = config.timeoutMs ?? 30_000;
  const isJujutsuWorkspace = existsSync(path.join(repository, '.jj'));
  const commit = isJujutsuWorkspace
    ? readJujutsuSnapshot(repository, timeoutMs)
    : execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repository, encoding: 'utf8', timeout: timeoutMs }).trim();
  if (commit !== config.expectedPrfCommit) throw new Error(`PRF_COMMIT_MISMATCH:${config.expectedPrfCommit}:${commit}`);
  if (!isJujutsuWorkspace) {
    const dirty = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repository, encoding: 'utf8', timeout: timeoutMs }).trim();
    if (dirty) throw new Error('PRF_CHECKOUT_DIRTY');
  }
  return commit;
}

function quoteClojureString(value: string): string {
  return JSON.stringify(value);
}

function resolveBridgeScript(): string {
  const candidates = [
    path.resolve(__dirname, '../../scripts/verify-prf-attestation-bundle.clj'),
    path.resolve(__dirname, '../../../scripts/verify-prf-attestation-bundle.clj'),
  ];
  const script = candidates.find((candidate) => existsSync(candidate));
  if (!script) throw new Error('PRF_VERIFIER_BRIDGE_NOT_FOUND');
  return script;
}

function runPrfBundleVerifier(config: PrfEvidenceAdapterConfigV1, commit: string, bundle: PrfBundleReferenceV1): PrfBundleResult {
  if (!/^sha256:[0-9a-f]{64}$/.test(bundle.bundleRoot)) throw new Error('PRF_BUNDLE_ROOT_INVALID');
  const bundlePath = path.resolve(bundle.bundlePath);
  if (!existsSync(path.join(bundlePath, 'manifest.edn'))) throw new Error('PRF_BUNDLE_MANIFEST_MISSING');
  const bridgePath = resolveBridgeScript();
  const expression = `(do (load-file ${quoteClojureString(bridgePath)}) (protocol-deployments.prf-attestation-bridge/verify-from-environment))`;
  const output = execFileSync(config.clojureCommand ?? 'clojure', [
    '-M', '-e', expression,
  ], {
    cwd: path.resolve(config.prfRepositoryPath), encoding: 'utf8', timeout: config.timeoutMs ?? 120_000, maxBuffer: 4 * 1024 * 1024,
    env: { ...process.env, PRF_DQI_BUNDLE_PATH: bundlePath, PRF_DQI_TRUSTED_REGISTRY_HASHES: JSON.stringify(config.trustedAttestorRegistryHashes) },
  }).trim();
  let result: PrfBundleResult;
  try { result = JSON.parse(output) as PrfBundleResult; } catch { throw new Error('PRF_VERIFIER_OUTPUT_INVALID'); }
  if (!result || result.bundleRoot !== bundle.bundleRoot || !Array.isArray(result.attestations) || !Array.isArray(result.checks) || !Array.isArray(result.objectIntegrity)) throw new Error('PRF_VERIFIER_RESULT_MISMATCH');
  if (!result.valid || !result.verified || !result.registryTrusted || !result.manifestRootValid || result.bundleStatus !== 'fully-verified') throw new Error(`PRF_BUNDLE_INVALID_OR_UNTRUSTED:${result.bundleStatus}`);
  return result;
}

/**
 * Produces the existing operation-gate verifier callback by invoking PRF's
 * attestation-bundle verifier. A DQI signature/root alone is never accepted:
 * the signed PRF subject must bind the exact typed DQI record root.
 */
export function createPrfDqiEvidenceVerifierV1(config: PrfEvidenceAdapterConfigV1): NonNullable<OperationGateInput['verifyEvidence']> {
  const commit = assertRuntime(config);
  const cache = new Map<string, PrfBundleResult>();
  return (input: GateEvidenceInput): PrfEvidenceVerificationReference | false => {
    try { if (assertRuntime(config) !== commit) return false; } catch { return false; }
    const kind = input.kind;
    const record = input.record as Record<string, unknown>;
    const root = record?.[rootField(kind)];
    if (!validRoot(root) || rootByKind[kind](record) !== root) return false;
    if (record.chainId !== undefined && record.chainId !== input.identity.chainId) return false;
    if (record.releaseRoot !== undefined && record.releaseRoot !== input.identity.releaseRoot) return false;
    if (record.deploymentId !== undefined && record.deploymentId !== input.identity.deploymentId) return false;
    if (record.sessionId !== undefined && record.sessionId !== input.identity.sessionId) return false;
    if (kind === 'qualification') {
      const scope = input.qualificationScope;
      if (!scope || record.profileId !== scope.profileId || record.operation !== scope.operation
        || (record.pendingOperation ?? null) !== scope.pendingOperation
        || record.observationBundleRoot !== scope.observationBundleRoot) return false;
    }
    const reference = config.resolveBundle(kind, root);
    if (!reference) return false;
    const cacheKey = `${reference.bundleRoot}:${path.resolve(reference.bundlePath)}`;
    let verifiedBundle = cache.get(cacheKey);
    try {
      if (!verifiedBundle) {
        verifiedBundle = runPrfBundleVerifier(config, commit, reference);
        cache.set(cacheKey, verifiedBundle);
      }
    } catch { return false; }
    const authorityRoot = kind === 'approval' ? record.authorityRoot : undefined;
    const allowedAttestors = kind === 'approval'
      ? (typeof authorityRoot === 'string' ? config.trustedAuthorityAttestors[authorityRoot] ?? [] : [])
      : config.trustedEvidenceAttestorIds;
    if (!allowedAttestors.length) return false;
    const attestation = verifiedBundle.attestations.find((candidate) => candidate.subjectKind === 'evidence-node'
      && candidate.subjectHash === subjectFor(kind, root)
      && candidate.claimResult === expectedClaim(kind)
      && candidate.signatureStatus === 'pass'
      && candidate.integrityStatus === 'pass'
      && allowedAttestors.includes(candidate.attestorId));
    if (!attestation) return false;
    const failedObjectHashes = verifiedBundle.objectIntegrity.filter((object) => object.status !== 'pass').map((object) => object.objectHash);
    if (verifiedBundle.bundleStatus !== 'fully-verified' || failedObjectHashes.length) return false;
    return { verified: true, bundleRoot: verifiedBundle.bundleRoot, attestationId: attestation.id, attestorId: attestation.attestorId, verifierCommit: commit,
      bundleStatus: 'fully-verified', verificationMode: 'prf-attestation-record.v1' };
  };
}
