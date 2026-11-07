import * as fs from 'fs';
import * as path from 'path';
import { z } from 'zod';
import type { Address, Hex } from 'viem';
import { ConfigError } from '../errors';
import type { ResolvedContract } from '../canonical';

export interface ArtifactIdentity {
  source: string;
  package: string;
  version: string;
  artifactName: string;
  abiSha256: string;
  creationBytecodeSha256: string;
  runtimeBytecodeSha256: string;
}

export interface ExternalContractObservationV1 {
  logicalId: string;
  address: Address;
  artifact: ArtifactIdentity;
  observedRuntimeCodeKeccak256: string;
  observedAt: { blockNumber: string; blockHash: Hex };
}

/** Immutable outcomes of repeated external dependency checks. */
export interface ExternalContractVerificationAttemptV1 {
  attemptId: string;
  result: 'passed' | 'failed';
  observations: ExternalContractObservationV1[];
  failure?: { code: string; message: string; details?: Record<string, unknown> };
}

export interface ContractDeploymentFact {
  kind: 'deployment';
  logicalId: string;
  artifact: ArtifactIdentity;
  address: Address;
  transactionHash: Hex;
  blockNumber: string;
  mode: 'create' | 'create2';
  /**
   * The resolved parameter values that were applied at deployment time.
   * This is an immutable deployment fact: a later governance change to the
   * same parameter is a separate observation recorded elsewhere and never
   * overwrites this original value.
   */
  deployedParameters: Record<string, string | number | boolean>;
}

export interface TransactionAttemptRecord {
  status: 'prepared' | 'submitted' | 'confirmed' | 'verified';
  transactionHash: Hex;
  signedTransaction: Hex;
  preparedAtBlock: string;
  maxFeePerGas: string;
  maxPriorityFeePerGas: string;
  replacesTransactionHash?: Hex;
  blockNumber?: string;
}

export interface ExecutionStepRecord {
  status: 'planned' | 'prepared' | 'submitted' | 'confirmed' | 'verified' | 'failed';
  transactionHash?: Hex;
  /** Exact signed bytes, persisted before broadcast so resume never re-signs an uncertain nonce. */
  signedTransaction?: Hex;
  /** Head block when the signed intent was journaled; bounds replacement discovery. */
  preparedAtBlock?: string;
  blockNumber?: string;
  address?: Address;
  error?: string;
  /** Append-only signed attempts. Top-level fields continue to identify the latest attempt. */
  attempts?: TransactionAttemptRecord[];
}

export interface BootstrapActionRecord {
  id: string;
  status: 'planned' | 'prepared' | 'submitted' | 'confirmed' | 'verified' | 'pending' | 'failed';
  transactionHash?: Hex;
  /** Exact signed bootstrap bytes, persisted before broadcast for safe resume. */
  signedTransaction?: Hex;
  preparedAtBlock?: string;
  blockNumber?: string;
  observedAtBlock?: string;
  observedAtBlockHash?: Hex;
  verification?: string;
  /** Append-only signed attempts. Top-level fields continue to identify the latest attempt. */
  attempts?: TransactionAttemptRecord[];
}

export interface FinalAssertionRecord {
  id: string;
  status: 'passed' | 'failed';
  verifiedAt: string;
  detail?: string;
}

export interface DeploymentRecord {
  schemaVersion: 1;
  /** Stable run identity; records are durable working evidence, not a registry. */
  deploymentId?: string;
  /** Stable identity for this deployment and later qualification/resume attempts. */
  sessionId?: string;
  specHash: string;
  executionSpecHash?: string;
  environment: string;
  chainId: number;
  status: 'complete' | 'partial';
  deployer?: Address;
  blockNumber?: string;
  /** Identity of `blockNumber`, recorded so a manifest can be re-checked later. */
  blockHash?: Hex;
  deployedAt?: string;
  contracts: Record<string, ContractDeploymentFact>;
  /** Verified external dependencies are observations, not deployment facts. */
  externalContracts?: ExternalContractObservationV1[];
  /** Retain failed, repeated and superseded external qualification attempts. */
  externalVerificationAttempts?: ExternalContractVerificationAttemptV1[];
  /** Durable transition history for deploy steps; used for reconciliation/resume. */
  execution: Record<string, ExecutionStepRecord>;
  /** Bootstrap-only calls; later protocol governance is intentionally out of scope. */
  bootstrapActions: BootstrapActionRecord[];
  finalAssertions: FinalAssertionRecord[];
}

const hex = z.string().regex(/^0x[0-9a-fA-F]+$/);
const address = z.string().regex(/^0x[0-9a-fA-F]{40}$/);
const uintString = z.string().regex(/^\d+$/);

const artifactSchema = z.object({
  source: z.string(),
  package: z.string(),
  version: z.string(),
  artifactName: z.string(),
  abiSha256: z.string(),
  creationBytecodeSha256: z.string(),
  runtimeBytecodeSha256: z.string(),
});

const contractFactSchema = z.object({
  kind: z.literal('deployment'),
  logicalId: z.string(),
  artifact: artifactSchema,
  address,
  transactionHash: hex,
  blockNumber: uintString,
  mode: z.enum(['create', 'create2']),
  deployedParameters: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});
const externalContractObservationSchema = z.object({
  logicalId: z.string(),
  address,
  artifact: artifactSchema,
  observedRuntimeCodeKeccak256: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
  observedAt: z.object({ blockNumber: uintString, blockHash: hex }),
});
const externalContractVerificationAttemptSchema = z.object({
  attemptId: z.string().regex(/^0x[0-9a-f]{64}$/),
  result: z.enum(['passed', 'failed']),
  observations: z.array(externalContractObservationSchema),
  failure: z.object({ code: z.string(), message: z.string(), details: z.record(z.string(), z.unknown()).optional() }).optional(),
});

const executionStepSchema = z.object({
  status: z.enum(['planned', 'prepared', 'submitted', 'confirmed', 'verified', 'failed']),
  transactionHash: hex.optional(),
  signedTransaction: hex.optional(),
  preparedAtBlock: uintString.optional(),
  blockNumber: uintString.optional(),
  address: address.optional(),
  error: z.string().optional(),
  attempts: z.array(z.object({
    status: z.enum(['prepared', 'submitted', 'confirmed', 'verified']),
    transactionHash: hex,
    signedTransaction: hex,
    preparedAtBlock: uintString,
    maxFeePerGas: uintString,
    maxPriorityFeePerGas: uintString,
    replacesTransactionHash: hex.optional(),
    blockNumber: uintString.optional(),
  })).optional(),
});

const bootstrapActionSchema = z.object({
  id: z.string(),
  status: z.enum(['planned', 'prepared', 'submitted', 'confirmed', 'verified', 'pending', 'failed']),
  transactionHash: hex.optional(),
  signedTransaction: hex.optional(),
  preparedAtBlock: uintString.optional(),
  blockNumber: uintString.optional(),
  observedAtBlock: uintString.optional(),
  observedAtBlockHash: hex.optional(),
  verification: z.string().optional(),
  attempts: z.array(z.object({
    status: z.enum(['prepared', 'submitted', 'confirmed', 'verified']),
    transactionHash: hex,
    signedTransaction: hex,
    preparedAtBlock: uintString,
    maxFeePerGas: uintString,
    maxPriorityFeePerGas: uintString,
    replacesTransactionHash: hex.optional(),
    blockNumber: uintString.optional(),
  })).optional(),
});

export function applyTransactionAttemptTransition<T extends {
  status: 'planned' | 'prepared' | 'submitted' | 'confirmed' | 'verified' | 'failed';
  transactionHash?: Hex;
  signedTransaction?: Hex;
  preparedAtBlock?: string;
  blockNumber?: string;
  attempts?: TransactionAttemptRecord[];
}>(previous: T | undefined, idFields: Record<string, unknown>, transition: {
  status: TransactionAttemptRecord['status'];
  transactionHash: Hex;
  signedTransaction?: Hex;
  preparedAtBlock?: bigint;
  blockNumber?: bigint;
  fees?: { maxFeePerGas: bigint; maxPriorityFeePerGas: bigint };
  replacesTransactionHash?: Hex;
}): T {
  const attempts = [...(previous?.attempts ?? [])];
  const index = attempts.findIndex((attempt) => attempt.transactionHash.toLowerCase() === transition.transactionHash.toLowerCase());
  const prior = index >= 0 ? attempts[index]! : undefined;
  const nextAttempt: TransactionAttemptRecord | undefined = transition.signedTransaction && transition.preparedAtBlock !== undefined && transition.fees
    ? {
        status: transition.status,
        transactionHash: transition.transactionHash,
        signedTransaction: transition.signedTransaction,
        preparedAtBlock: transition.preparedAtBlock.toString(),
        maxFeePerGas: transition.fees.maxFeePerGas.toString(),
        maxPriorityFeePerGas: transition.fees.maxPriorityFeePerGas.toString(),
        ...(transition.replacesTransactionHash ?? prior?.replacesTransactionHash
          ? { replacesTransactionHash: transition.replacesTransactionHash ?? prior?.replacesTransactionHash }
          : {}),
        ...(transition.blockNumber !== undefined ? { blockNumber: transition.blockNumber.toString() } : {}),
      }
    : prior ? { ...prior, status: transition.status, ...(transition.blockNumber !== undefined ? { blockNumber: transition.blockNumber.toString() } : {}) } : undefined;
  if (nextAttempt) {
    if (index >= 0) attempts[index] = nextAttempt;
    else attempts.push(nextAttempt);
  }
  return {
    ...(previous ?? {} as T),
    ...idFields,
    status: transition.status,
    transactionHash: transition.transactionHash,
    signedTransaction: transition.signedTransaction,
    ...(transition.preparedAtBlock !== undefined ? { preparedAtBlock: transition.preparedAtBlock.toString() } : {}),
    ...(transition.blockNumber !== undefined ? { blockNumber: transition.blockNumber.toString() } : {}),
    attempts,
  } as T;
}

const finalAssertionSchema = z.object({
  id: z.string(),
  status: z.enum(['passed', 'failed']),
  verifiedAt: z.string(),
  detail: z.string().optional(),
});

const recordSchema = z.object({
  schemaVersion: z.literal(1),
  deploymentId: z.string().optional(),
  sessionId: z.string().optional(),
  specHash: z.string(),
  executionSpecHash: z.string().optional(),
  environment: z.string(),
  chainId: z.number(),
  status: z.enum(['complete', 'partial']),
  deployer: address.optional(),
  blockNumber: uintString.optional(),
  blockHash: hex.optional(),
  deployedAt: z.string().optional(),
  contracts: z.record(z.string(), contractFactSchema),
  externalContracts: z.array(externalContractObservationSchema).optional(),
  externalVerificationAttempts: z.array(externalContractVerificationAttemptSchema).optional(),
  execution: z.record(z.string(), executionStepSchema),
  bootstrapActions: z.array(bootstrapActionSchema),
  finalAssertions: z.array(finalAssertionSchema),
});

/** A resumed deployment must keep its original session identity. */
export function requireResumeSessionId(record: DeploymentRecord): string {
  if (!record.sessionId) {
    throw new ConfigError('RESUME_SESSION_ID_MISSING', 'Cannot resume a historical deployment record without its original session identity');
  }
  return record.sessionId;
}

export function artifactIdentityOf(contract: ResolvedContract): ArtifactIdentity {
  return {
    source: contract.artifactSource,
    package: contract.artifact.package,
    version: contract.artifact.version,
    artifactName: contract.artifactName,
    abiSha256: contract.artifact.abiSha256,
    creationBytecodeSha256: contract.artifact.creationBytecodeSha256,
    runtimeBytecodeSha256: contract.artifact.deployedBytecodeSha256,
  };
}

export function emptyRecord(opts: { specHash: string; environment: string; chainId: number }): DeploymentRecord {
  return {
    schemaVersion: 1,
    specHash: opts.specHash,
    environment: opts.environment,
    chainId: opts.chainId,
    status: 'partial',
    contracts: {},
    execution: {},
    bootstrapActions: [],
    finalAssertions: [],
  };
}

/**
 * Load a durable deployment record. The record drives `--resume`, so a
 * truncated or hand-edited file must fail closed instead of being cast.
 */
export function loadRecord(recordPath: string): DeploymentRecord | null {
  if (!fs.existsSync(recordPath)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(recordPath, 'utf8'));
  } catch (e) {
    throw new ConfigError('RECORD_UNREADABLE', `Cannot read deployment record ${recordPath}: ${e instanceof Error ? e.message : String(e)}`);
  }
  const parsed = recordSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ConfigError('RECORD_UNREADABLE', `Deployment record ${recordPath} failed schema validation`, { path: recordPath, details: { issues: parsed.error.issues } });
  }
  return parsed.data as DeploymentRecord;
}

export function saveRecord(recordPath: string, record: DeploymentRecord): void {
  fs.mkdirSync(path.dirname(recordPath), { recursive: true });
  const tmp = `${recordPath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(record, null, 2) + '\n');
  fs.renameSync(tmp, recordPath);
}

export function recordPathFor(deploymentsDir: string, environment: string): string {
  return path.join(deploymentsDir, `${environment}.deployment.json`);
}
