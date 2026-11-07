import { createHash } from 'crypto';
import * as path from 'path';
import { z } from 'zod';
import { canonicalJson } from '../canonical-json';
import type { PrfDqiEvidenceKind } from './prf-evidence-adapter';
import { fundingIntentV1Schema } from './operation-policies';

export const operationReplayPackageV1Schema = z.object({
  schema: z.literal('dqi-operation-replay-package.v1'),
  profileId: z.string().min(1),
  operation: z.enum(['DEPLOY', 'AUTHORIZE_FUNDING', 'FUND', 'PROPOSE_ACTIVATION', 'ACTIVATE', 'BENEFICIARY_WITHDRAW', 'DEPOSITOR_WITHDRAW', 'RESUME']),
  identity: z.object({ chainId: z.number().int().positive(), releaseRoot: z.string().regex(/^0x[0-9a-f]{64}$/), deploymentId: z.string().min(1), sessionId: z.string().min(1) }).strict(),
  currentBlock: z.number().int().nonnegative(),
  observationBundle: z.record(z.string(), z.unknown()),
  qualificationComparisons: z.array(z.record(z.string(), z.unknown())),
  invalidations: z.array(z.record(z.string(), z.unknown())),
  approvals: z.array(z.record(z.string(), z.unknown())),
  fundingIntent: fundingIntentV1Schema.optional(),
  pendingOperation: z.enum(['DEPLOY', 'AUTHORIZE_FUNDING', 'FUND', 'PROPOSE_ACTIVATION', 'ACTIVATE', 'BENEFICIARY_WITHDRAW', 'DEPOSITOR_WITHDRAW']).optional(),
  resumeReconciliation: z.record(z.string(), z.unknown()).optional(),
  packageRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
}).strict();

export const operationReplayTrustV1Schema = z.object({
  schema: z.literal('dqi-operation-replay-trust.v1'),
  prfRepositoryPath: z.string().min(1),
  expectedPrfCommit: z.string().regex(/^[0-9a-f]{40}$/),
  trustedAttestorRegistryHashes: z.array(z.string().regex(/^sha256:[0-9a-f]{64}$/)).min(1),
  trustedEvidenceAttestorIds: z.array(z.string()),
  trustedAuthorityAttestors: z.record(z.string(), z.array(z.string())),
  evidenceBundles: z.array(z.object({
    kind: z.enum(['qualification', 'invalidation', 'approval', 'resume-reconciliation']),
    recordRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
    bundleRoot: z.string().regex(/^sha256:[0-9a-f]{64}$/),
    bundlePath: z.string().min(1),
  }).strict()),
}).strict();

export type OperationReplayPackageV1 = z.infer<typeof operationReplayPackageV1Schema>;
export type OperationReplayTrustV1 = z.infer<typeof operationReplayTrustV1Schema>;

function root(domain: string, value: unknown): string {
  return `0x${createHash('sha256').update(`${domain}${canonicalJson(value)}`, 'utf8').digest('hex')}`;
}

export function operationReplayPackageRootV1(value: Omit<OperationReplayPackageV1, 'packageRoot'> | OperationReplayPackageV1): string {
  const { packageRoot: _root, ...body } = value as OperationReplayPackageV1;
  return root('prf-dqi-operation-replay-package:v1:', body);
}

/** This digest must be pinned or supplied through a separately trusted channel. */
export function operationReplayTrustRootV1(value: OperationReplayTrustV1): string {
  const { schema: _schema, ...body } = value;
  return `sha256:${createHash('sha256').update(canonicalJson({ schema: value.schema, ...body }), 'utf8').digest('hex')}`;
}

export function operationReplayResolverV1(trust: OperationReplayTrustV1, trustFile: string): (kind: PrfDqiEvidenceKind, recordRoot: string) => { bundleRoot: string; bundlePath: string } | undefined {
  const mapping = new Map<string, { bundleRoot: string; bundlePath: string }>();
  for (const reference of trust.evidenceBundles) {
    const key = `${reference.kind}:${reference.recordRoot}`;
    if (mapping.has(key)) throw new Error(`REPLAY_TRUST_DUPLICATE_EVIDENCE_REFERENCE:${key}`);
    mapping.set(key, { bundleRoot: reference.bundleRoot, bundlePath: path.resolve(path.dirname(trustFile), reference.bundlePath) });
  }
  return (kind, recordRoot) => mapping.get(`${kind}:${recordRoot}`);
}

export function assertOperationReplayPackageV1(value: unknown): OperationReplayPackageV1 {
  const parsed = operationReplayPackageV1Schema.parse(value);
  if (operationReplayPackageRootV1(parsed) !== parsed.packageRoot) throw new Error('REPLAY_PACKAGE_ROOT_MISMATCH');
  return parsed;
}
