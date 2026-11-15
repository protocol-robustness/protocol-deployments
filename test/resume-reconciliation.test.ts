import { describe, expect, it } from 'vitest';
import type { Transaction } from 'viem';
import { emptyRecord } from '../src/deployment/record';
import { reconcileDeploymentJournalForResumeV1, resumeExpectationsRootV1, resumeStateExpectationRootV1 } from '../src/deployment/resume-reconciliation';

const hash = `0x${'11'.repeat(32)}` as `0x${string}`;
const identity = { chainId: 84532, releaseRoot: `0x${'22'.repeat(32)}`, deploymentId: 'deployment-1', sessionId: 'session-1' };
const checks = [{ id: 'next-action-state', kind: 'call' as const, to: `0x${'33'.repeat(20)}` as `0x${string}`, data: '0x1234' as `0x${string}`, expected: '0xabcd' as `0x${string}` }];
function observedTransaction(hash: `0x${string}`): Transaction {
  return { hash, chainId: 84532, from: `0x${'55'.repeat(20)}`, nonce: 0, to: `0x${'44'.repeat(20)}`,
    input: '0x', value: 1n, blockNumber: 90n } as unknown as Transaction;
}

function fixture(overrides: Record<string, unknown> = {}) {
  const record = emptyRecord({ specHash: 'spec', environment: 'base-sepolia', chainId: 84532 });
  record.deploymentId = identity.deploymentId;
  record.sessionId = identity.sessionId;
  record.executionSpecHash = 'execution-spec';
  record.execution['contract/A'] = { status: 'planned' };
  const transport = {
    getChainId: async () => 84532,
    getBlock: async () => ({ number: 100n, hash }),
    callAtBlockHash: async () => '0xabcd',
    assertCanonicalBlock: async () => true,
    getTransactionReceipt: async () => null,
    getTransaction: async () => null,
  };
  return {
    record,
    transport,
    input: {
      record, transport: transport as never, rpcSourceId: 'unit-test-rpc', identity, expectedExecutionSpecHash: 'execution-spec', pendingOperation: 'FUND' as const,
      nextActionId: 'contract/A', expectedContractIds: ['contract/A'], expectedCompletedContractIds: [],
      expectedBootstrapActionIds: [], expectedCompletedBootstrapActionIds: [], expectedStateChecks: checks,
      expectedStateRoot: resumeStateExpectationRootV1(checks),
      ...overrides,
    },
  };
}

describe('read-only deployment journal resume reconciliation', () => {
  it('binds plan expectations canonically, including session and completion inventory', () => {
    const input = { sessionId: 'session-a', expectedContractIds: ['a', 'b'], expectedCompletedContractIds: ['a'] };
    expect(resumeExpectationsRootV1(input)).toBe(resumeExpectationsRootV1({ ...input }));
    expect(resumeExpectationsRootV1(input)).not.toBe(resumeExpectationsRootV1({ ...input, sessionId: 'session-b' }));
    expect(resumeExpectationsRootV1(input)).not.toBe(resumeExpectationsRootV1({ ...input, expectedCompletedContractIds: ['b'] }));
  });

  it('is deterministic for a pinned, unchanged partial deployment and permits only its planned next action', async () => {
    const { input, transport } = fixture();
    const first = await reconcileDeploymentJournalForResumeV1(input);
    const repeated = await reconcileDeploymentJournalForResumeV1(input);
    expect(first).toEqual(repeated);
    expect(first.result).toBe('safe-to-continue');
    expect(first.nextActionId).toBe('contract/A');
    expect(first.findings).toBeUndefined();
    expect((transport as any).sendRawTransaction).toBeUndefined();
  });

  it('blocks when recorded completed outputs do not match the pinned plan expectations', async () => {
    const { input } = fixture({ nextActionId: null, expectedCompletedContractIds: ['contract/A'] });
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('ambiguous');
    expect(result.findings?.map((finding) => finding.code)).toContain('RESUME_COMPLETED_CONTRACT_SET_MISMATCH');
    expect(result.findings?.map((finding) => finding.code)).toContain('RESUME_COMPLETION_NOT_PROVEN');
  });

  it('retains unavailable state reads as a blocking finding', async () => {
    const { input } = fixture();
    (input.transport as any).callAtBlockHash = async () => { throw new Error('EIP-1898 unsupported'); };
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('ambiguous');
    expect(result.findings?.some((finding) => finding.code === 'RESUME_STATE_OBSERVATION_UNAVAILABLE')).toBe(true);
  });

  it('retains unavailable head observations without fabricating a block identity', async () => {
    const { input } = fixture();
    (input.transport as any).getBlock = async () => { throw new Error('RPC unavailable'); };
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('unavailable');
    expect(result.observedBlock).toBeNull();
    expect(result.canonical).toBe(false);
    expect(result.findings?.map((finding) => finding.code)).toContain('RESUME_HEAD_OBSERVATION_UNAVAILABLE');
  });

  it('marks a noncanonical observation as reorged and blocks continuation', async () => {
    const { input } = fixture();
    (input.transport as any).assertCanonicalBlock = async () => false;
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('reorged');
    expect(result.canonical).toBe(false);
    expect(result.nextActionId).toBeNull();
    expect(result.findings?.map((finding) => finding.code)).toContain('RESUME_OBSERVATION_REORGED');
  });

  it('blocks a wrong chain observation and an action absent from the selected plan', async () => {
    const { input } = fixture({ nextActionId: 'not-in-plan', expectedContractIds: ['contract/A'] });
    (input.transport as any).getChainId = async () => 1;
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('ambiguous');
    expect(result.findings?.map((finding) => finding.code)).toContain('JOURNAL_CHAIN_ID_MISMATCH');
    expect(result.findings?.map((finding) => finding.code)).toContain('RESUME_NEXT_ACTION_UNKNOWN_TO_PLAN');
  });

  it('binds reconciliation to the session recorded with the deployment identity', async () => {
    const { input } = fixture({ identity: { ...identity, sessionId: 'other-session' } });
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('ambiguous');
    expect(result.findings?.map((finding) => finding.code)).toContain('JOURNAL_SESSION_ID_MISMATCH');
  });

  it('blocks when a submitted transaction has no receipt or discoverable transaction', async () => {
    const { input, record } = fixture({ expectedBootstrapActionIds: ['setup'] });
    record.bootstrapActions.push({ id: 'setup', status: 'submitted', transactionHash: `0x${'44'.repeat(32)}` as `0x${string}` });
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('ambiguous');
    expect(result.findings?.map((finding) => finding.code)).toContain('TRANSACTION_OUTCOME_UNRESOLVED');
  });

  it('inspects every retained replacement attempt and blocks when an earlier attempt remains unresolved', async () => {
    const { input, record } = fixture({ expectedBootstrapActionIds: ['setup'] });
    const earlierHash = `0x${'44'.repeat(32)}` as `0x${string}`;
    const replacementHash = `0x${'66'.repeat(32)}` as `0x${string}`;
    const attempt = (transactionHash: `0x${string}`, replacesTransactionHash?: `0x${string}`) => ({
      status: 'submitted' as const,
      transactionHash,
      signedTransaction: '0x01' as `0x${string}`,
      preparedAtBlock: '80',
      maxFeePerGas: '2',
      maxPriorityFeePerGas: '1',
      ...(replacesTransactionHash ? { replacesTransactionHash } : {}),
    });
    record.bootstrapActions.push({
      id: 'setup', status: 'verified', transactionHash: replacementHash,
      attempts: [attempt(earlierHash), attempt(replacementHash, earlierHash)],
    });
    const inspected: string[] = [];
    (input.transport as any).getTransactionReceipt = async (transactionHash: string) => {
      inspected.push(transactionHash);
      if (transactionHash === earlierHash) return null;
      return { transactionHash, blockNumber: 90n, blockHash: hash, status: 'success' };
    };
    (input.transport as any).getTransaction = async (transactionHash: `0x${string}`) => {
      if (transactionHash === earlierHash) return null;
      return observedTransaction(transactionHash);
    };

    const result = await reconcileDeploymentJournalForResumeV1(input);

    expect(inspected).toEqual([earlierHash, replacementHash]);
    expect(result.result).toBe('ambiguous');
    expect(result.findings?.map((finding) => finding.code)).toContain('TRANSACTION_OUTCOME_UNRESOLVED');
    expect(result.transactionEvidenceRoots).toHaveLength(2);
  });

  it('reconciles a retained transaction hash against its canonical receipt and chain transaction', async () => {
    const { input, record } = fixture({ expectedBootstrapActionIds: ['setup'] });
    const txHash = `0x${'44'.repeat(32)}` as `0x${string}`;
    record.bootstrapActions.push({ id: 'setup', status: 'verified', transactionHash: txHash });
    (input.transport as any).getTransactionReceipt = async (hash: string) => ({ transactionHash: hash, blockNumber: 90n, blockHash: `0x${'11'.repeat(32)}`, status: 'success' });
    (input.transport as any).getTransaction = async (hash: `0x${string}`) => observedTransaction(hash);
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('safe-to-continue');
    expect(result.findings).toBeUndefined();
    expect(result.transactionEvidenceRoots).toHaveLength(1);
  });

  it('blocks a receipt mined after the captured state-observation head', async () => {
    const { input, record } = fixture({ expectedBootstrapActionIds: ['setup'] });
    const txHash = `0x${'44'.repeat(32)}` as `0x${string}`;
    record.bootstrapActions.push({ id: 'setup', status: 'verified', transactionHash: txHash });
    (input.transport as any).getTransactionReceipt = async () => ({
      transactionHash: txHash,
      blockNumber: 101n,
      blockHash: `0x${'66'.repeat(32)}`,
      status: 'success',
    });
    (input.transport as any).getTransaction = async () => ({ ...observedTransaction(txHash), blockNumber: 101n });

    const result = await reconcileDeploymentJournalForResumeV1(input);

    expect(result.result).toBe('ambiguous');
    expect(result.nextActionId).toBeNull();
    expect(result.findings).toContainEqual({
      code: 'TRANSACTION_AFTER_OBSERVATION_HEAD',
      details: { observationHead: '100', receiptBlock: '101', transactionBlock: '101' },
    });
    expect(result.transactionEvidenceRoots).toHaveLength(1);
  });

  it('blocks unknown outcomes and identifies a reorganized receipt without guessing replacements', async () => {
    const { input, record } = fixture({ expectedBootstrapActionIds: ['setup'] });
    const txHash = `0x${'44'.repeat(32)}` as `0x${string}`;
    record.bootstrapActions.push({ id: 'setup', status: 'submitted', transactionHash: txHash });
    (input.transport as any).getTransactionReceipt = async () => null;
    (input.transport as any).getTransaction = async () => null;
    const unknown = await reconcileDeploymentJournalForResumeV1(input);
    expect(unknown.result).toBe('ambiguous');
    expect(unknown.findings?.map((finding) => finding.code)).toContain('TRANSACTION_OUTCOME_UNRESOLVED');

    (input.transport as any).getTransactionReceipt = async () => ({ transactionHash: txHash, blockNumber: 90n, blockHash: `0x${'55'.repeat(32)}`, status: 'success' });
    (input.transport as any).getTransaction = async () => observedTransaction(txHash);
    (input.transport as any).getBlock = async (number?: bigint) => ({ number: number ?? 100n, hash: number === 90n ? `0x${'66'.repeat(32)}` : hash });
    const reorged = await reconcileDeploymentJournalForResumeV1(input);
    expect(reorged.result).toBe('reorged');
    expect(reorged.findings?.map((finding) => finding.code)).toContain('TRANSACTION_RECEIPT_REORGED');
  });

  it('does not guess a replacement transaction when the retained transaction is unavailable', async () => {
    const { input, record } = fixture({ expectedBootstrapActionIds: ['setup'] });
    record.bootstrapActions.push({ id: 'setup', status: 'submitted', transactionHash: `0x${'44'.repeat(32)}` as `0x${string}` });
    (input.transport as any).getTransactionReceipt = async () => null;
    (input.transport as any).getTransaction = async () => null;
    const result = await reconcileDeploymentJournalForResumeV1(input);
    expect(result.result).toBe('ambiguous');
    expect(result.findings?.map((finding) => finding.code)).toContain('TRANSACTION_OUTCOME_UNRESOLVED');
  });

  it('retains receipt canonicality RPC failure and mismatched receipt transaction identity', async () => {
    const { input, record } = fixture({ expectedBootstrapActionIds: ['setup'] });
    const txHash = `0x${'44'.repeat(32)}` as `0x${string}`;
    record.bootstrapActions.push({ id: 'setup', status: 'submitted', transactionHash: txHash });
    (input.transport as any).getTransactionReceipt = async () => ({ transactionHash: txHash, blockNumber: 90n, blockHash: hash, status: 'success' });
    (input.transport as any).getTransaction = async () => observedTransaction(txHash);
    (input.transport as any).getBlock = async (number?: bigint) => { if (number === 90n) throw new Error('block unavailable'); return { number: 100n, hash }; };
    const unavailable = await reconcileDeploymentJournalForResumeV1(input);
    expect(unavailable.result).toBe('ambiguous');
    expect(unavailable.findings?.map((finding) => finding.code)).toContain('TRANSACTION_OBSERVATION_UNAVAILABLE');

    (input.transport as any).getBlock = async (number?: bigint) => ({ number: number ?? 100n, hash });
    (input.transport as any).getTransactionReceipt = async () => ({ transactionHash: `0x${'fe'.repeat(32)}`, blockNumber: 90n, blockHash: hash, status: 'success' });
    const mismatched = await reconcileDeploymentJournalForResumeV1(input);
    expect(mismatched.result).toBe('ambiguous');
    expect(mismatched.findings?.map((finding) => finding.code)).toContain('TRANSACTION_RECEIPT_HASH_MISMATCH');
  });
});
