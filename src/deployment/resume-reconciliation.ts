import { createHash } from 'crypto';
import { keccak256, type Address, type Hex } from 'viem';
import { dependencyCommitment } from './dependency-qualification';
import { operationResumeReconciliationRoot, type OperationName, type OperationResumeReconciliationV1 } from './operation-policies';
import type { DeploymentRecord } from './record';
import type { RpcTransport } from '../runtime/transport';

export type ResumeStateCheckV1 =
  | { id: string; kind: 'code'; address: Address; hash: 'keccak256' | 'sha256'; expected: Hex }
  | { id: string; kind: 'storage'; address: Address; slot: bigint; expected: Hex }
  | { id: string; kind: 'call'; to: Address; data: Hex; expected: Hex };

type ResumeIdentityV1 = { chainId: number; releaseRoot: string; deploymentId: string; sessionId: string };
type JournalTx = { id: string; kind: 'deployment' | 'bootstrap'; status: string; hash: Hex; attemptIndex: number; replacesTransactionHash?: Hex };

export function resumeStateExpectationRootV1(checks: ResumeStateCheckV1[]): string {
  const ordered = [...checks].sort((a, b) => a.id.localeCompare(b.id));
  return dependencyCommitment('prf-resume-state-expectations:v1:', ordered.map((check) => ({ ...check, ...(check.kind === 'storage' ? { slot: check.slot.toString() } : {}) })));
}

/** Commitment for the complete plan-bound expectation package consumed by the read-only resume CLI. */
export function resumeExpectationsRootV1(expectations: Record<string, unknown>): string {
  return dependencyCommitment('prf-dqi-resume-expectations:v1:', expectations);
}

function recordTransactions(record: DeploymentRecord): JournalTx[] {
  const result: JournalTx[] = [];
  const seen = new Set<string>();
  const append = (entry: Omit<JournalTx, 'attemptIndex'> & { attemptIndex?: number }) => {
    const key = `${entry.kind}:${entry.id}:${entry.hash.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);
    result.push({ ...entry, attemptIndex: entry.attemptIndex ?? 0 });
  };
  for (const [logicalId, step] of Object.entries(record.execution)) {
    for (const [attemptIndex, attempt] of (step.attempts ?? []).entries()) append({ id: logicalId, kind: 'deployment', status: attempt.status, hash: attempt.transactionHash, attemptIndex, replacesTransactionHash: attempt.replacesTransactionHash });
    if (step.transactionHash) append({ id: logicalId, kind: 'deployment', status: step.status, hash: step.transactionHash, attemptIndex: step.attempts?.length ?? 0 });
  }
  for (const action of record.bootstrapActions) {
    for (const [attemptIndex, attempt] of (action.attempts ?? []).entries()) append({ id: action.id, kind: 'bootstrap', status: attempt.status, hash: attempt.transactionHash, attemptIndex, replacesTransactionHash: attempt.replacesTransactionHash });
    if (action.transactionHash) append({ id: action.id, kind: 'bootstrap', status: action.status, hash: action.transactionHash, attemptIndex: action.attempts?.length ?? 0 });
  }
  return result.sort((a, b) => a.id.localeCompare(b.id) || a.attemptIndex - b.attemptIndex || a.hash.localeCompare(b.hash));
}

async function inspectJournalTransaction(input: {
  journal: JournalTx;
  transport: RpcTransport;
  chainId: number;
  observationHead: { number: bigint; hash: Hex };
  expectedDeployer?: Address;
}): Promise<{
  observation: Record<string, unknown>;
  findings: Array<{ code: string; details?: Record<string, unknown> }>;
}> {
  const { journal, transport } = input;
  const finding = (code: string, details?: Record<string, unknown>) => ({ code, ...(details ? { details } : {}) });
  const [receipt, transaction] = await Promise.all([
    transport.getTransactionReceipt(journal.hash),
    transport.getTransaction(journal.hash),
  ]);
  const receiptAfterHead = receipt !== null && receipt.blockNumber > input.observationHead.number;
  const transactionAfterHead = transaction?.blockNumber !== null && transaction?.blockNumber !== undefined && transaction.blockNumber > input.observationHead.number;
  if (receiptAfterHead || transactionAfterHead) {
    return {
      observation: {
        journalId: journal.id,
        kind: journal.kind,
        attemptIndex: journal.attemptIndex,
        replacesTransactionHash: journal.replacesTransactionHash ?? null,
        transactionHash: journal.hash,
        receiptBlock: receipt?.blockNumber.toString() ?? null,
        transactionBlock: transaction?.blockNumber?.toString() ?? null,
        observationHead: { number: input.observationHead.number.toString(), hash: input.observationHead.hash },
        state: 'after-observation-head',
      },
      findings: [finding('TRANSACTION_AFTER_OBSERVATION_HEAD', {
        observationHead: input.observationHead.number.toString(),
        receiptBlock: receiptAfterHead ? receipt!.blockNumber.toString() : null,
        transactionBlock: transactionAfterHead ? transaction!.blockNumber!.toString() : null,
      })],
    };
  }
  if (transaction && transaction.hash.toLowerCase() !== journal.hash.toLowerCase()) {
    return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, observedHash: transaction.hash, state: 'transaction-hash-mismatch' }, findings: [finding('TRANSACTION_OBSERVED_HASH_MISMATCH')] };
  }
  if (transaction?.chainId !== undefined && transaction.chainId !== input.chainId) {
    return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, transactionChainId: transaction.chainId, state: 'wrong-chain' }, findings: [finding('TRANSACTION_CHAIN_MISMATCH', { expected: input.chainId, observed: transaction.chainId })] };
  }
  if (journal.kind === 'deployment' && input.expectedDeployer && transaction && transaction.from.toLowerCase() !== input.expectedDeployer.toLowerCase()) {
    return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, sender: transaction.from, state: 'wrong-signer' }, findings: [finding('TRANSACTION_SENDER_MISMATCH')] };
  }
  if (receipt && receipt.transactionHash.toLowerCase() !== journal.hash.toLowerCase()) {
    return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, receiptTransactionHash: receipt.transactionHash, state: 'receipt-transaction-hash-mismatch' }, findings: [finding('TRANSACTION_RECEIPT_HASH_MISMATCH', { expected: journal.hash, observed: receipt.transactionHash })] };
  }
  const observedHash = receipt?.transactionHash ?? transaction?.hash ?? journal.hash;
  if (!receipt) {
    const state = transaction?.blockNumber === null || transaction?.blockNumber === undefined ? 'pending-or-not-visible' : 'included-without-receipt';
    return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, state }, findings: [finding('TRANSACTION_OUTCOME_UNRESOLVED', { state })] };
  }
  if (!receipt.blockHash) return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, observedHash, state: 'receipt-block-hash-missing' }, findings: [finding('TRANSACTION_RECEIPT_BLOCK_HASH_MISSING')] };
  const block = await transport.getBlock(receipt.blockNumber);
  if (block.hash.toLowerCase() !== receipt.blockHash.toLowerCase()) return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, observedHash, receiptBlock: receipt.blockNumber.toString(), receiptBlockHash: receipt.blockHash, canonicalBlockHash: block.hash, state: 'reorged' }, findings: [finding('TRANSACTION_RECEIPT_REORGED')] };
  if (receipt.status !== 'success') return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, observedHash, receiptBlock: receipt.blockNumber.toString(), receiptBlockHash: receipt.blockHash, state: 'reverted' }, findings: [finding('TRANSACTION_REVERTED')] };
  return { observation: { journalId: journal.id, kind: journal.kind, attemptIndex: journal.attemptIndex, replacesTransactionHash: journal.replacesTransactionHash ?? null, transactionHash: journal.hash, observedHash,
    receiptBlock: receipt.blockNumber.toString(), receiptBlockHash: receipt.blockHash, status: receipt.status, recordedStatus: journal.status, state: 'canonical-success' }, findings: [] };
}

async function observeStateCheck(transport: RpcTransport, check: ResumeStateCheckV1, blockHash: Hex) {
  let observed: string | undefined;
  if (check.kind === 'code') {
    const code = await transport.getCodeAtBlockHash(check.address, blockHash);
    observed = code && code !== '0x' ? (check.hash === 'keccak256' ? keccak256(code) : `0x${createHash('sha256').update(Buffer.from(code.slice(2), 'hex')).digest('hex')}`) : undefined;
  } else if (check.kind === 'storage') observed = await transport.getStorageAtBlockHash(check.address, check.slot, blockHash);
  else observed = await transport.callAtBlockHash({ to: check.to, data: check.data }, blockHash);
  const passed = observed?.toLowerCase() === check.expected.toLowerCase();
  return { id: check.id, kind: check.kind, expected: check.expected, observed: observed ?? null, passed,
    evidenceRoot: dependencyCommitment('prf-resume-state-check:v1:', { id: check.id, kind: check.kind, expected: check.expected, observed: observed ?? null, passed, blockHash }) };
}

/**
 * Read-only bridge from the retained deployment record to the DQI RESUME
 * record. It never signs, broadcasts or mutates the journal. All expected state
 * checks are supplied by the pinned plan and bound by expectedStateRoot.
 */
export async function reconcileDeploymentJournalForResumeV1(input: {
  record: DeploymentRecord;
  transport: RpcTransport;
  rpcSourceId: string;
  identity: ResumeIdentityV1;
  expectedExecutionSpecHash: string;
  pendingOperation: Exclude<OperationName, 'RESUME'>;
  nextActionId: string | null;
  /** Full deployment output inventory from the pinned plan. */
  expectedContractIds: string[];
  /** Exact completed deployment outputs expected by the pinned plan before this resume point. */
  expectedCompletedContractIds: string[];
  /** Exact completed bootstrap actions expected by the pinned plan before this resume point. */
  expectedCompletedBootstrapActionIds: string[];
  /** Full bootstrap action inventory from the pinned plan, including not-yet-run actions. */
  expectedBootstrapActionIds: string[];
  expectedStateChecks: ResumeStateCheckV1[];
  expectedStateRoot: string;
}): Promise<OperationResumeReconciliationV1> {
  const { record, transport } = input;
  const findings: Array<{ code: string; details?: Record<string, unknown> }> = [];
  const push = (code: string, details?: Record<string, unknown>) => findings.push({ code, ...(details ? { details } : {}) });
  let observedChainId: number | undefined;
  try { observedChainId = await transport.getChainId(); }
  catch (error) { push('RESUME_CHAIN_OBSERVATION_UNAVAILABLE', { error: error instanceof Error ? error.message : String(error) }); }
  if (record.chainId !== input.identity.chainId || (observedChainId !== undefined && record.chainId !== observedChainId)) push('JOURNAL_CHAIN_ID_MISMATCH', { record: record.chainId, expected: input.identity.chainId, observed: observedChainId ?? null });
  if (!record.deploymentId || record.deploymentId !== input.identity.deploymentId) push('JOURNAL_DEPLOYMENT_ID_MISMATCH', { record: record.deploymentId ?? null, expected: input.identity.deploymentId });
  if (!record.sessionId || record.sessionId !== input.identity.sessionId) push('JOURNAL_SESSION_ID_MISMATCH', { record: record.sessionId ?? null, expected: input.identity.sessionId });
  if (!record.executionSpecHash || record.executionSpecHash !== input.expectedExecutionSpecHash) push('JOURNAL_EXECUTION_SPEC_MISMATCH', { record: record.executionSpecHash ?? null, expected: input.expectedExecutionSpecHash });
  if (!input.expectedStateChecks.length || new Set(input.expectedStateChecks.map((check) => check.id)).size !== input.expectedStateChecks.length) push('RESUME_STATE_CHECKS_MISSING_OR_DUPLICATE');
  for (const [name, values] of Object.entries({
    expectedCompletedContractIds: input.expectedCompletedContractIds,
    expectedCompletedBootstrapActionIds: input.expectedCompletedBootstrapActionIds,
    expectedBootstrapActionIds: input.expectedBootstrapActionIds,
  })) if (new Set(values).size !== values.length) push('RESUME_PLAN_EXPECTATIONS_DUPLICATED', { set: name });
  const expectedCompletedBootstrap = [...input.expectedCompletedBootstrapActionIds].sort();
  const expectedBootstrap = [...input.expectedBootstrapActionIds].sort();
  const expectedContracts = [...input.expectedContractIds].sort();
  const expectedCompletedContracts = [...input.expectedCompletedContractIds].sort();
  if (new Set(input.expectedContractIds).size !== input.expectedContractIds.length) push('RESUME_PLAN_EXPECTATIONS_DUPLICATED', { set: 'expectedContractIds' });
  if (expectedCompletedContracts.some((id) => !expectedContracts.includes(id))) push('RESUME_PLAN_EXPECTATIONS_CONFLICT', { completedContracts: expectedCompletedContracts, allContracts: expectedContracts });
  if (expectedCompletedBootstrap.some((id) => !expectedBootstrap.includes(id))) push('RESUME_PLAN_EXPECTATIONS_CONFLICT', { completedBootstrap: expectedCompletedBootstrap, allBootstrap: expectedBootstrap });
  const actualContractIds = Object.keys(record.contracts).sort();
  if (JSON.stringify(actualContractIds) !== JSON.stringify(expectedCompletedContracts)) push('RESUME_COMPLETED_CONTRACT_SET_MISMATCH', { expected: expectedCompletedContracts, observed: actualContractIds });
  const actualExecutionIds = Object.keys(record.execution).sort();
  if (JSON.stringify(actualExecutionIds) !== JSON.stringify(expectedContracts)) push('RESUME_EXECUTION_INVENTORY_MISMATCH', { expected: expectedContracts, observed: actualExecutionIds });
  const actualBootstrapIds = record.bootstrapActions.map((action) => action.id).sort();
  if (JSON.stringify(actualBootstrapIds) !== JSON.stringify(expectedBootstrap)) push('RESUME_BOOTSTRAP_INVENTORY_MISMATCH', { expected: expectedBootstrap, observed: actualBootstrapIds });
  if (input.nextActionId && !expectedContracts.includes(input.nextActionId) && !expectedBootstrap.includes(input.nextActionId)) push('RESUME_NEXT_ACTION_UNKNOWN_TO_PLAN', { nextActionId: input.nextActionId });
  for (const id of expectedCompletedContracts) if (record.execution[id]?.status !== 'verified') push('RESUME_COMPLETED_CONTRACT_NOT_VERIFIED', { id, status: record.execution[id]?.status ?? 'missing' });
  for (const id of expectedCompletedBootstrap) {
    const action = record.bootstrapActions.find((candidate) => candidate.id === id);
    if (action?.status !== 'verified') push('RESUME_COMPLETED_BOOTSTRAP_NOT_VERIFIED', { id, status: action?.status ?? 'missing' });
  }
  const computedStateRoot = resumeStateExpectationRootV1(input.expectedStateChecks);
  if (computedStateRoot !== input.expectedStateRoot) push('RESUME_STATE_EXPECTATION_ROOT_MISMATCH', { expected: input.expectedStateRoot, observed: computedStateRoot });

  let startBlock: Awaited<ReturnType<RpcTransport['getBlock']>>;
  try { startBlock = await transport.getBlock(); }
  catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    push('RESUME_HEAD_OBSERVATION_UNAVAILABLE', { error: message });
    const stateEvidenceRoot = dependencyCommitment('prf-resume-state-snapshot:v1:', {
      deploymentId: record.deploymentId ?? null, specHash: record.specHash, executionSpecHash: record.executionSpecHash ?? null,
      expectedExecutionSpecHash: input.expectedExecutionSpecHash, expectedContractIds: [...input.expectedContractIds].sort(),
      expectedCompletedContractIds: [...input.expectedCompletedContractIds].sort(), expectedBootstrapActionIds: [...input.expectedBootstrapActionIds].sort(),
      expectedCompletedBootstrapActionIds: [...input.expectedCompletedBootstrapActionIds].sort(), expectedStateRoot: input.expectedStateRoot,
      rpcSourceId: input.rpcSourceId, observedBlock: null, stateObservations: [], unavailable: message,
    });
    const body = { schema: 'operation-resume-reconciliation.v1' as const, pendingOperation: input.pendingOperation,
      chainId: input.identity.chainId, releaseRoot: input.identity.releaseRoot, deploymentId: input.identity.deploymentId,
      sessionId: input.identity.sessionId, rpcSourceId: input.rpcSourceId, observedBlock: null, canonical: false, result: 'unavailable' as const,
      nextActionId: null, transactionEvidenceRoots: [] as string[], stateEvidenceRoot, findings };
    return { ...body, reconciliationRoot: operationResumeReconciliationRoot(body as unknown as Record<string, unknown>) };
  }
  if (observedChainId === undefined || observedChainId !== input.identity.chainId) push('RESUME_WRONG_CHAIN_OBSERVATION', { expected: input.identity.chainId, observed: observedChainId ?? null });
  const journal = recordTransactions(record);
  const transactionObservations = [] as Array<Record<string, unknown>>;
  for (const entry of journal) {
    let inspected: Awaited<ReturnType<typeof inspectJournalTransaction>>;
    try { inspected = await inspectJournalTransaction({ journal: entry, transport, chainId: input.identity.chainId, observationHead: startBlock, expectedDeployer: entry.kind === 'deployment' ? record.deployer : undefined }); }
    catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      inspected = { observation: { journalId: entry.id, kind: entry.kind, attemptIndex: entry.attemptIndex, replacesTransactionHash: entry.replacesTransactionHash ?? null, transactionHash: entry.hash, state: 'observation-unavailable', error: message }, findings: [{ code: 'TRANSACTION_OBSERVATION_UNAVAILABLE', details: { journalId: entry.id, attemptIndex: entry.attemptIndex, error: message } }] };
    }
    transactionObservations.push({
      ...inspected.observation,
      observationHead: { number: startBlock.number.toString(), hash: startBlock.hash },
    });
    findings.push(...inspected.findings);
  }
  const stateObservations = [] as Array<Record<string, unknown>>;
  for (const check of [...input.expectedStateChecks].sort((a, b) => a.id.localeCompare(b.id))) {
    try {
      const observed = await observeStateCheck(transport, check, startBlock.hash);
      stateObservations.push(observed);
      if (!observed.passed) push('RESUME_STATE_CHECK_FAILED', { id: check.id, expected: check.expected, observed: observed.observed });
    } catch (error) {
      stateObservations.push({ id: check.id, kind: check.kind, passed: false, error: error instanceof Error ? error.message : String(error) });
      push('RESUME_STATE_OBSERVATION_UNAVAILABLE', { id: check.id });
    }
  }
  let canonical = false;
  try { canonical = await transport.assertCanonicalBlock(startBlock.number, startBlock.hash); }
  catch (error) { push('RESUME_OBSERVATION_CANONICALITY_UNAVAILABLE', { message: error instanceof Error ? error.message : String(error) }); }
  if (!canonical) push('RESUME_OBSERVATION_REORGED');

  const nextExecution = input.nextActionId ? record.execution[input.nextActionId] : undefined;
  const nextBootstrap = input.nextActionId ? record.bootstrapActions.find((action) => action.id === input.nextActionId) : undefined;
  if (input.nextActionId && (record.contracts[input.nextActionId] || nextExecution?.transactionHash || nextBootstrap?.transactionHash)) {
    push('RESUME_NEXT_ACTION_ALREADY_HAS_EFFECT_OR_ATTEMPT', { nextActionId: input.nextActionId });
  }
  if (input.nextActionId && nextExecution && nextExecution.status !== 'planned') push('RESUME_NEXT_DEPLOYMENT_NOT_PLANNED', { nextActionId: input.nextActionId, status: nextExecution.status });
  if (input.nextActionId && nextBootstrap && nextBootstrap.status !== 'planned') push('RESUME_NEXT_BOOTSTRAP_NOT_PLANNED', { nextActionId: input.nextActionId, status: nextBootstrap.status });
  if (!input.nextActionId) {
    const allDeploymentFactsVerified = JSON.stringify(expectedCompletedContracts) === JSON.stringify(expectedContracts) && expectedCompletedContracts.every((id) => record.execution[id]?.status === 'verified');
    const allBootstrapVerified = JSON.stringify(expectedBootstrap) === JSON.stringify(expectedCompletedBootstrap) && record.bootstrapActions.every((action) => action.status === 'verified');
    if (!journal.length || !allDeploymentFactsVerified || !allBootstrapVerified) push('RESUME_COMPLETION_NOT_PROVEN', { journalCount: journal.length, allDeploymentFactsVerified, allBootstrapVerified });
  }

  const transactionEvidenceRoots = transactionObservations.map((observation) => dependencyCommitment('prf-resume-transaction-observation:v1:', observation)).sort();
  const stateEvidenceRoot = dependencyCommitment('prf-resume-state-snapshot:v1:', {
    deploymentId: record.deploymentId ?? null, specHash: record.specHash, executionSpecHash: record.executionSpecHash ?? null,
    expectedExecutionSpecHash: input.expectedExecutionSpecHash, expectedContractIds: expectedContracts,
    expectedCompletedContractIds: expectedCompletedContracts, expectedBootstrapActionIds: expectedBootstrap,
    expectedCompletedBootstrapActionIds: expectedCompletedBootstrap, expectedStateRoot: input.expectedStateRoot,
    rpcSourceId: input.rpcSourceId, observedBlock: { number: startBlock.number.toString(), hash: startBlock.hash }, stateObservations,
  });
  let result: OperationResumeReconciliationV1['result'] = 'safe-to-continue';
  if (!canonical || findings.some((finding) => finding.code.includes('REORGED') || finding.code === 'TRANSACTION_RECEIPT_REORGED')) result = 'reorged';
  else if (findings.length) result = 'ambiguous';
  else if (input.nextActionId === null) result = 'already-complete';
  const body = {
    schema: 'operation-resume-reconciliation.v1' as const, pendingOperation: input.pendingOperation,
    chainId: input.identity.chainId, releaseRoot: input.identity.releaseRoot, deploymentId: input.identity.deploymentId, sessionId: input.identity.sessionId,
    rpcSourceId: input.rpcSourceId,
    observedBlock: { number: startBlock.number.toString(), hash: startBlock.hash }, canonical, result,
    nextActionId: result === 'safe-to-continue' ? input.nextActionId : null,
    transactionEvidenceRoots, stateEvidenceRoot,
    ...(findings.length ? { findings } : {}),
  };
  return { ...body, reconciliationRoot: operationResumeReconciliationRoot(body as unknown as Record<string, unknown>) };
}
