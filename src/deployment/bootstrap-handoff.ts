import { encodeFunctionData, keccak256, stringToHex, type Address, type Hex } from 'viem';
import type { ResolvedBootstrapAction, ResolvedBootstrapAssertion, ResolvedContract } from '../canonical';
import { ConfigError } from '../errors';
import type { RpcTransport } from '../runtime/transport';
import type { Signer } from '../runtime/signer';
import type { BootstrapActionRecord } from './record';
import { resolveBindingValueAsync, type BindingScope, type ResolvedBindingValue } from './bindings';
import { assertBootstrap } from './bootstrap';

const TIMELOCK_FQN = 'TimelockController.sol:TimelockController';

function fn(contract: ResolvedContract, name: string) {
  const entry = (contract.artifact.abi as Array<{ type?: string; name?: string }>).find((item) => item.type === 'function' && item.name === name);
  if (!entry) throw new ConfigError('BOOTSTRAP_HANDOFF_PROOF_INVALID', `Pinned ABI for '${contract.logicalId}' has no '${name}' function`);
  return entry as never;
}

function normalize(value: ResolvedBindingValue): string {
  if (Array.isArray(value)) return `[${value.map((item) => normalize(item)).join(',')}]`;
  if (typeof value === 'string' && /^0x[0-9a-f]{40}$/i.test(value)) return value.toLowerCase();
  if (typeof value === 'bigint' || typeof value === 'number') return BigInt(value).toString();
  return String(value);
}

function isExpectedTrue(expected: ResolvedBootstrapAssertion['expected']): boolean {
  return expected === true || (typeof expected === 'object' && expected.kind === 'literal' && expected.value === true);
}

async function materializeAction(action: ResolvedBootstrapAction, scope: BindingScope): Promise<ResolvedBindingValue[]> {
  return Promise.all(action.args.map((arg) => resolveBindingValueAsync(arg, scope)));
}

async function materializeIfAvailable(action: ResolvedBootstrapAction, scope: BindingScope): Promise<ResolvedBindingValue[] | undefined> {
  try {
    return await materializeAction(action, scope);
  } catch (error) {
    // During staged execution, later deployment outputs are intentionally not
    // in scope yet. Ignore unrelated timelock calls until their stage is
    // reached; the required proof still fails closed if it is absent then.
    if (error instanceof ConfigError && ['UNRESOLVED_CONTRACT_ADDRESS', 'UNKNOWN_EXTERNAL_ADDRESS'].includes(error.code)) return undefined;
    throw error;
  }
}

async function verifyReceiptBoundAction(input: {
  action: ResolvedBootstrapAction;
  record: BootstrapActionRecord;
  contract: ResolvedContract;
  address: Address;
  args: ResolvedBindingValue[];
  transport: RpcTransport;
}): Promise<Address> {
  if (input.record.status !== 'verified' || !input.record.transactionHash || !input.record.blockNumber) {
    throw new ConfigError('BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN', `Timelock '${input.action.id}' has no verified transaction record`);
  }
  const abi = [fn(input.contract, input.action.function)];
  const data = encodeFunctionData({ abi, functionName: input.action.function, args: input.args } as never);
  const [receipt, transaction] = await Promise.all([
    input.transport.getTransactionReceipt(input.record.transactionHash as Hex),
    input.transport.getTransaction(input.record.transactionHash as Hex),
  ]);
  if (!receipt || receipt.status !== 'success' || receipt.blockNumber.toString() !== input.record.blockNumber || !receipt.blockHash || !transaction) {
    throw new ConfigError('BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN', `Timelock '${input.action.id}' does not have a successful, receipt-bound transaction`);
  }
  const canonical = await input.transport.getBlock(receipt.blockNumber);
  if (canonical.hash.toLowerCase() !== receipt.blockHash.toLowerCase()) {
    throw new ConfigError('BOOTSTRAP_HANDOFF_LIVENESS_REORGED', `Timelock '${input.action.id}' receipt block is no longer canonical`);
  }
  if (transaction.to?.toLowerCase() !== input.address.toLowerCase() || transaction.input.toLowerCase() !== data.toLowerCase() ||
      transaction.chainId !== await input.transport.getChainId()) {
    throw new ConfigError('BOOTSTRAP_HANDOFF_PROOF_INVALID', `Recorded Timelock '${input.action.id}' transaction does not match its pinned call`);
  }
  return transaction.from;
}

/**
 * Gate a generic AccessControl action that removes the current deployer's role.
 * The handoff is accepted only after a live successor-role readback and a
 * successful, canonical Timelock schedule/execute pair for the exact same call.
 */
export async function verifyBootstrapAuthorityHandoff(input: {
  action: ResolvedBootstrapAction;
  actions: ResolvedBootstrapAction[];
  assertions: ResolvedBootstrapAssertion[];
  contracts: Record<string, ResolvedContract>;
  addresses: Record<string, Address>;
  externalAddresses?: Record<string, Address>;
  records: BootstrapActionRecord[];
  transport: RpcTransport;
  signer: Signer;
}): Promise<void> {
  if (input.action.function !== 'revokeRole' && input.action.function !== 'renounceRole') return;
  const deployer = await input.signer.getAddress();
  const targetAddress = input.addresses[input.action.target];
  const targetContract = input.contracts[input.action.target];
  if (!targetAddress || !targetContract) return;
  const scope: BindingScope = { addresses: input.addresses, externalAddresses: input.externalAddresses, transport: input.transport, deployer };
  const callArgs = await materializeAction(input.action, scope);
  const revokesDeployer = input.action.function === 'renounceRole'
    ? true
    : callArgs.length >= 2 && String(callArgs[1]).toLowerCase() === deployer.toLowerCase();
  if (!revokesDeployer) return;
  if (callArgs.length < 1) throw new ConfigError('BOOTSTRAP_HANDOFF_PROOF_INVALID', 'Role revocation has no role argument');
  const role = callArgs[0]!;

  const successorAssertions: Array<{ assertion: ResolvedBootstrapAssertion; successor: Address }> = [];
  for (const assertion of input.assertions) {
    if (assertion.target !== input.action.target || assertion.function !== 'hasRole' || !isExpectedTrue(assertion.expected) || assertion.args.length !== 2) continue;
    const values = await materializeIfAvailable(assertion, scope);
    // Successor assertions for another role may depend on a contract deployed
    // in a later step. Defer those assertions until their bindings are
    // available; matching-role proofs still fail closed below if unavailable.
    if (!values) continue;
    const successor = String(values[1]) as Address;
    if (normalize(values[0]!) === normalize(role) && successor.toLowerCase() !== deployer.toLowerCase()) {
      successorAssertions.push({ assertion, successor });
    }
  }
  let successorObserved = false;
  for (const { assertion } of successorAssertions) {
    try {
      await assertBootstrap({ ...assertion, contract: targetContract, address: targetAddress,
        addresses: input.addresses, externalAddresses: input.externalAddresses, transport: input.transport, signer: input.signer });
      successorObserved = true;
      break;
    } catch {
      // Try another explicitly declared successor assertion. If none succeeds,
      // fail closed below rather than relying on configured values alone.
    }
  }
  if (!successorObserved) {
    throw new ConfigError('BOOTSTRAP_HANDOFF_SUCCESSOR_AUTHORITY_MISSING',
      `Cannot remove the deployer's role from '${input.action.target}' without a live hasRole readback for a non-deployer successor`);
  }

  const currentIndex = input.actions.findIndex((action) => action.id === input.action.id);
  if (currentIndex < 0) throw new ConfigError('BOOTSTRAP_HANDOFF_PROOF_INVALID', `Bootstrap action '${input.action.id}' is absent from the resolved plan`);
  const timelockExecutions: Array<{ action: ResolvedBootstrapAction; index: number; args: ResolvedBindingValue[]; address: Address }> = [];
  for (let index = 0; index < currentIndex; index += 1) {
    const action = input.actions[index]!;
    const contract = input.contracts[action.target];
    const address = input.addresses[action.target];
    if (action.function !== 'execute' || !contract?.artifact.fullyQualifiedName?.endsWith(TIMELOCK_FQN) || !address) continue;
    const args = await materializeIfAvailable(action, scope);
    if (args) timelockExecutions.push({ action, index, args, address });
  }

  let proofFailure: unknown;
  for (const execution of timelockExecutions) {
    if (execution.args.length !== 5) continue;
    const executionRecord = input.records.find((record) => record.id === execution.action.id);
    if (!executionRecord) continue;
    for (let scheduleIndex = 0; scheduleIndex < execution.index; scheduleIndex += 1) {
      const schedule = input.actions[scheduleIndex]!;
      if (schedule.target !== execution.action.target || schedule.function !== 'schedule') continue;
      const scheduleArgs = await materializeIfAvailable(schedule, scope);
      if (!scheduleArgs) continue;
      if (scheduleArgs.length !== 6 || !execution.args.every((value, index) => normalize(value) === normalize(scheduleArgs[index]!))) continue;
      const scheduleRecord = input.records.find((record) => record.id === schedule.id);
      if (!scheduleRecord) continue;
      try {
        const scheduleCaller = await verifyReceiptBoundAction({ action: schedule, record: scheduleRecord, contract: input.contracts[schedule.target]!,
          address: execution.address, args: scheduleArgs, transport: input.transport });
        const executeCaller = await verifyReceiptBoundAction({ action: execution.action, record: executionRecord, contract: input.contracts[execution.action.target]!,
          address: execution.address, args: execution.args, transport: input.transport });
        if (scheduleCaller.toLowerCase() === deployer.toLowerCase() || executeCaller.toLowerCase() === deployer.toLowerCase()) {
          throw new ConfigError('BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN', 'Timelock liveness proof was submitted by the deployer rather than successor governance');
        }
        const timelockContract = input.contracts[execution.action.target]!;
        const assertTimelockRole = async (roleName: 'PROPOSER_ROLE' | 'EXECUTOR_ROLE', account: Address) => {
          await assertBootstrap({
            function: 'hasRole',
            args: [
              { kind: 'literal', value: keccak256(stringToHex(roleName)) },
              { kind: 'literal', value: account },
            ],
            expected: true,
            contract: timelockContract,
            address: execution.address,
            addresses: input.addresses,
            externalAddresses: input.externalAddresses,
            transport: input.transport,
            signer: input.signer,
          });
        };
        await assertTimelockRole('PROPOSER_ROLE', scheduleCaller);
        await assertTimelockRole('EXECUTOR_ROLE', executeCaller);
        return;
      } catch (error) {
        proofFailure = error;
        // Continue searching for another complete, matching schedule/execute pair.
      }
    }
  }
  if (proofFailure instanceof ConfigError && (proofFailure.code === 'BOOTSTRAP_HANDOFF_LIVENESS_REORGED' ||
      proofFailure.code === 'BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN' && proofFailure.message.includes('successor governance'))) throw proofFailure;
  throw new ConfigError('BOOTSTRAP_HANDOFF_LIVENESS_UNPROVEN',
    `Cannot remove the deployer's role from '${input.action.target}' without an earlier successful canonical Timelock schedule/execute pair`);
}
