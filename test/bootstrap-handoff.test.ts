import { describe, expect, it } from 'vitest';
import { encodeFunctionData, keccak256, stringToHex, type Address, type Hex, type Transaction } from 'viem';
import { verifyBootstrapAuthorityHandoff } from '../src/deployment/bootstrap-handoff';
import type { ResolvedBootstrapAction, ResolvedBootstrapAssertion, ResolvedContract } from '../src/canonical';
import type { BootstrapActionRecord } from '../src/deployment/record';
import type { TransactionReceipt } from 'viem';
import { FakeTransport, abiWord, fakeSigner } from './fake-chain';

const DEPLOYER = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266' as Address;
const GOVERNANCE = '0x00000000000000000000000000000000000000dd' as Address;
const SUCCESSOR = '0x00000000000000000000000000000000000000bb' as Address;
const VAULT = '0x00000000000000000000000000000000000000aa' as Address;
const TIMELOCK = '0x00000000000000000000000000000000000000cc' as Address;
const ROLE = `0x${'11'.repeat(32)}` as Hex;
const PREDECESSOR = `0x${'00'.repeat(32)}` as Hex;
const SALT = `0x${'22'.repeat(32)}` as Hex;
const canonicalHash = `0x${'ff'.repeat(32)}` as Hex;

const vaultAbi = [
  { type: 'function', name: 'hasRole', stateMutability: 'view', inputs: [{ name: 'role', type: 'bytes32' }, { name: 'account', type: 'address' }], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'revokeRole', stateMutability: 'nonpayable', inputs: [{ name: 'role', type: 'bytes32' }, { name: 'account', type: 'address' }], outputs: [] },
  { type: 'function', name: 'setMinDisputeEscrowValue', stateMutability: 'nonpayable', inputs: [{ name: 'value', type: 'uint256' }], outputs: [] },
] as const;
const timelockAbi = [
  { type: 'function', name: 'hasRole', stateMutability: 'view', inputs: [
    { name: 'role', type: 'bytes32' }, { name: 'account', type: 'address' },
  ], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'schedule', stateMutability: 'nonpayable', inputs: [
    { name: 'target', type: 'address' }, { name: 'value', type: 'uint256' }, { name: 'data', type: 'bytes' },
    { name: 'predecessor', type: 'bytes32' }, { name: 'salt', type: 'bytes32' }, { name: 'delay', type: 'uint256' },
  ], outputs: [] },
  { type: 'function', name: 'execute', stateMutability: 'payable', inputs: [
    { name: 'target', type: 'address' }, { name: 'value', type: 'uint256' }, { name: 'data', type: 'bytes' },
    { name: 'predecessor', type: 'bytes32' }, { name: 'salt', type: 'bytes32' },
  ], outputs: [] },
] as const;

function contract(logicalId: string, addressFqn: string, abi: readonly unknown[]): ResolvedContract {
  return {
    logicalId, scope: 'sew', artifactSource: 'test', artifactName: logicalId,
    artifact: { source: 'test', package: 'test', version: '1', sourceRepo: 'test', sourceCommit: '0'.repeat(40),
      artifactName: logicalId, fullyQualifiedName: addressFqn, artifactPath: '', fileSha256: '', abiSha256: '',
      creationBytecodeSha256: '', deployedBytecodeSha256: '', abi: [...abi] },
    parameters: [], relationships: [], deploymentOrder: 0, deploymentKind: 'deployment', governedByGroups: [],
  };
}

class HandoffTransport extends FakeTransport {
  readonly transactions = new Map<string, Transaction>();
  readonly receipts = new Map<string, TransactionReceipt>();
  currentCanonicalHash = canonicalHash;
  roleReads = new Map<string, boolean>();
  override async getBlock(blockNumber?: bigint) { return { number: blockNumber ?? 5n, hash: this.currentCanonicalHash }; }
  override async getTransaction(hash: Hex) { return this.transactions.get(hash.toLowerCase()) ?? null; }
  override async getTransactionReceipt(hash: Hex) { return this.receipts.get(hash.toLowerCase()) ?? null; }
  override async call(request: { data?: Hex }) { return abiWord(this.roleReads.get(request.data?.toLowerCase() ?? '') ?? true); }
}

function fixture() {
  const vault = contract('sew/vault', 'contracts/core/EscrowVault.sol:EscrowVault', vaultAbi);
  const timelock = contract('shared/timelock', 'node_modules/@openzeppelin/contracts/governance/TimelockController.sol:TimelockController', timelockAbi);
  const data = encodeFunctionData({ abi: vaultAbi, functionName: 'setMinDisputeEscrowValue', args: [2n] });
  const sharedArgs = [
    { kind: 'contract-address', contract: 'sew/vault' }, { kind: 'literal', value: 0 }, { kind: 'literal', value: data },
    { kind: 'literal', value: PREDECESSOR }, { kind: 'literal', value: SALT },
  ] as const;
  const actions: ResolvedBootstrapAction[] = [
    { id: 'sew/set-successor-role', target: 'sew/vault', function: 'grantRole', args: [
      { kind: 'literal', value: ROLE }, { kind: 'literal', value: SUCCESSOR },
    ] },
    { id: 'gov/schedule-liveness-call', target: 'shared/timelock', function: 'schedule', args: [
      ...sharedArgs, { kind: 'literal', value: 0 },
    ] },
    { id: 'gov/execute-liveness-call', target: 'shared/timelock', function: 'execute', args: [...sharedArgs] },
    { id: 'sew/revoke-deployer-role', target: 'sew/vault', function: 'revokeRole', args: [
      { kind: 'literal', value: ROLE }, { kind: 'deployer' },
    ] },
  ];
  const assertions: ResolvedBootstrapAssertion[] = [{
    id: 'sew/successor-role-readback', target: 'sew/vault', function: 'hasRole', args: [
      { kind: 'literal', value: ROLE }, { kind: 'literal', value: SUCCESSOR },
    ], expected: true,
  }];
  const records: BootstrapActionRecord[] = [
    { id: 'gov/schedule-liveness-call', status: 'verified', transactionHash: `0x${'33'.repeat(32)}` as Hex, blockNumber: '5' },
    { id: 'gov/execute-liveness-call', status: 'verified', transactionHash: `0x${'44'.repeat(32)}` as Hex, blockNumber: '5' },
  ];
  const transport = new HandoffTransport();
  for (const action of actions.slice(1, 3)) {
    const target = action.function === 'schedule' ? TIMELOCK : TIMELOCK;
    const abi = action.function === 'schedule' ? timelockAbi : timelockAbi;
    const args = action.args.map((binding) => binding.kind === 'contract-address' ? VAULT : binding.kind === 'literal' ? binding.value : undefined);
    const data = encodeFunctionData({ abi, functionName: action.function, args } as never);
    const record = records.find((entry) => entry.id === action.id)!;
    transport.transactions.set(record.transactionHash!.toLowerCase(), {
      hash: record.transactionHash, from: GOVERNANCE, to: target, input: data, data, chainId: 31337,
    } as unknown as Transaction);
    transport.receipts.set(record.transactionHash!.toLowerCase(), {
      transactionHash: record.transactionHash, status: 'success', blockNumber: 5n, blockHash: canonicalHash,
    } as TransactionReceipt);
  }
  return { actions, assertions, records, transport, contracts: { 'sew/vault': vault, 'shared/timelock': timelock } };
}

describe('bootstrap authority handoff guard', () => {
  it('requires observed successor role and a successful canonical Timelock schedule/execute pair before revoking the deployer', async () => {
    const f = fixture();
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions, assertions: f.assertions,
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).resolves.toBeUndefined();
  });

  it('blocks revocation when no successor role readback is declared', async () => {
    const f = fixture();
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions, assertions: [],
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_HANDOFF_SUCCESSOR_AUTHORITY_MISSING' });
  });

  it('does not accept Timelock actions that were carried out by the deployer', async () => {
    const f = fixture();
    for (const tx of f.transport.transactions.values()) tx.from = DEPLOYER;
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions, assertions: f.assertions,
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN' });
  });

  it('requires the current Timelock proposer and executor roles held by the liveness-call actors', async () => {
    for (const roleName of ['PROPOSER_ROLE', 'EXECUTOR_ROLE'] as const) {
      const f = fixture();
      const role = keccak256(stringToHex(roleName));
      const readback = encodeFunctionData({ abi: timelockAbi, functionName: 'hasRole', args: [role, GOVERNANCE] });
      f.transport.roleReads.set(readback.toLowerCase(), false);
      await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions, assertions: f.assertions,
        contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
        transport: f.transport, signer: fakeSigner(DEPLOYER),
      })).rejects.toMatchObject({ code: 'BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN' });
    }
  });

  it('blocks revocation without verified, canonical Timelock liveness receipts', async () => {
    const f = fixture();
    f.records.find((record) => record.id === 'gov/execute-liveness-call')!.status = 'failed';
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions, assertions: f.assertions,
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN' });
  });

  it('skips unrelated Timelock calls whose staged contract bindings are not available yet', async () => {
    const f = fixture();
    const unrelated: ResolvedBootstrapAction = {
      id: 'gov/later-stage-call', target: 'shared/timelock', function: 'execute', args: [
        { kind: 'contract-address', contract: 'sew/not-deployed-yet' },
        { kind: 'literal', value: 0 }, { kind: 'literal', value: '0x' },
        { kind: 'literal', value: PREDECESSOR }, { kind: 'literal', value: SALT },
      ],
    };
    const actions = [f.actions[0]!, f.actions[1]!, f.actions[2]!, unrelated, f.actions[3]!];
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions, assertions: f.assertions,
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).resolves.toBeUndefined();
  });

  it('defers unrelated successor-role assertions that reference contracts from later deployment steps', async () => {
    const f = fixture();
    const unrelatedRole = `0x${'55'.repeat(32)}` as Hex;
    const laterAssertion: ResolvedBootstrapAssertion = {
      id: 'sew/later-contract-role', target: 'sew/vault', function: 'hasRole', args: [
        { kind: 'literal', value: unrelatedRole },
        { kind: 'contract-address', contract: 'sew/not-deployed-yet' },
      ], expected: true,
    };
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions,
      assertions: [...f.assertions, laterAssertion], contracts: f.contracts,
      addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).resolves.toBeUndefined();
  });

  it('reports a reorged Timelock liveness receipt instead of accepting stale proof', async () => {
    const f = fixture();
    f.transport.currentCanonicalHash = `0x${'99'.repeat(32)}` as Hex;
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions, assertions: f.assertions,
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_HANDOFF_LIVENESS_REORGED' });
  });

  it('rejects a revocation action not present in the resolved plan', async () => {
    const f = fixture();
    await expect(verifyBootstrapAuthorityHandoff({ action: f.actions[3]!, actions: f.actions.slice(0, 3), assertions: f.assertions,
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: f.records,
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_HANDOFF_PROOF_INVALID' });
  });

  it('does not gate a role revocation for an account other than the current deployer', async () => {
    const f = fixture();
    const action = { ...f.actions[3]!, args: [{ kind: 'literal', value: ROLE }, { kind: 'literal', value: SUCCESSOR }] } as ResolvedBootstrapAction;
    await expect(verifyBootstrapAuthorityHandoff({ action, actions: [...f.actions.slice(0, 3), action], assertions: [],
      contracts: f.contracts, addresses: { 'sew/vault': VAULT, 'shared/timelock': TIMELOCK }, records: [],
      transport: f.transport, signer: fakeSigner(DEPLOYER),
    })).resolves.toBeUndefined();
  });
});
