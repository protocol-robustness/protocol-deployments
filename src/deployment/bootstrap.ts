import { decodeFunctionResult, encodeFunctionData, keccak256, parseTransaction, recoverTransactionAddress,
  type Abi, type Address, type Hex, type Transaction, type TransactionReceipt, type TransactionSerialized } from 'viem';
import type { ResolvedBinding, ResolvedContract } from '../canonical';
import type { RpcTransport, TxFees } from '../runtime/transport';
import type { Signer } from '../runtime/signer';
import { ConfigError } from '../errors';
import { resolveBindingValueAsync, type BindingScope } from './bindings';
import { DEFAULT_RECEIPT_TIMEOUT_MS } from './engine';

function bindingScope(input: {
  addresses: Record<string, Address>;
  externalAddresses?: Record<string, Address>;
  transport: RpcTransport;
  deployer: Address;
}): BindingScope {
  return {
    addresses: input.addresses,
    externalAddresses: input.externalAddresses,
    transport: input.transport,
    deployer: input.deployer,
  };
}

function abiFunction(contract: ResolvedContract, name: string) {
  const entry = (contract.artifact.abi as Array<{ type?: string; name?: string }>).find((item) => item.type === 'function' && item.name === name);
  if (!entry) throw new ConfigError('UNKNOWN_BOOTSTRAP_FUNCTION', `Function '${name}' is not in ${contract.logicalId}'s pinned ABI`);
  return entry as Abi[number];
}

/** Execute one declared, preflight-guarded signed call with durable transition evidence. */
export async function executeBootstrapAction(input: {
  contract: ResolvedContract;
  address: Address;
  function: string;
  args?: ResolvedBinding[];
  /** Already checked structured calldata such as Solidity tuples. */
  rawArgs?: unknown[];
  addresses: Record<string, Address>;
  externalAddresses?: Record<string, Address>;
  transport: RpcTransport;
  signer: Signer;
  /** Override the live EIP-1559 fees (otherwise read from the chain). */
  fees?: TxFees;
  /** Override the receipt wait timeout in milliseconds. */
  receiptTimeoutMs?: number;
  /** Previously journaled attempt. Resume never creates a new transaction when supplied. */
  resumeAttempt?: { transactionHash: Hex; signedTransaction?: Hex; preparedAtBlock?: bigint };
  /** Safety gate run after call encoding and before signer interaction. */
  beforeSubmit?: (call: { from: Address; target: Address; function: string; args: unknown[]; data: Hex }) => Promise<{ args?: unknown[]; evidence?: unknown } | void> | { args?: unknown[]; evidence?: unknown } | void;
  onTransition?: (transition: { status: 'prepared' | 'submitted' | 'confirmed'; transactionHash: Hex; signedTransaction?: Hex; preparedAtBlock?: bigint; blockNumber?: bigint; fees?: TxFees; replacesTransactionHash?: Hex }) => Promise<void> | void;
}): Promise<{ transactionHash: Hex; blockNumber: bigint; preSubmitEvidence?: unknown }> {
  const deployer = await input.signer.getAddress();
  const scope = bindingScope({ addresses: input.addresses, externalAddresses: input.externalAddresses, transport: input.transport, deployer });
  const abi = [abiFunction(input.contract, input.function)] as unknown as Abi;
  if (input.args && input.rawArgs) throw new ConfigError('BOOTSTRAP_ARGUMENT_SOURCE_INVALID', 'Bootstrap action cannot mix resolved bindings and raw arguments');
  const args = input.rawArgs ?? await Promise.all((input.args ?? []).map((arg) => resolveBindingValueAsync(arg, scope)));
  let data = encodeFunctionData({ abi, functionName: input.function, args });
  const preparedCall = await input.beforeSubmit?.({ from: deployer, target: input.address, function: input.function, args, data });
  if (preparedCall?.args) {
    if (preparedCall.args.length !== args.length) throw new ConfigError('BOOTSTRAP_PREFLIGHT_ARGUMENT_MISMATCH', 'Preflight returned a different number of bootstrap arguments');
    data = encodeFunctionData({ abi, functionName: input.function, args: preparedCall.args as typeof args });
  }
  const preSubmitEvidence = preparedCall?.evidence;
  const chainId = await input.transport.getChainId();
  let transactionHash: Hex;
  let raw: Hex | undefined;
  let preparedAtBlock: bigint | undefined;
  let includedHash: Hex;
  let transitionFees: TxFees | undefined;
  let replacesTransactionHash: Hex | undefined;
  if (input.resumeAttempt) {
    transactionHash = input.resumeAttempt.transactionHash;
    raw = input.resumeAttempt.signedTransaction;
    preparedAtBlock = input.resumeAttempt.preparedAtBlock;
    const resumed = await resumeBootstrapAttempt({ transport: input.transport, signer: input.signer, chainId, to: input.address,
      data, transactionHash, signedTransaction: raw, preparedAtBlock, fees: input.fees, onTransition: input.onTransition });
    transactionHash = resumed.transactionHash;
    raw = resumed.signedTransaction;
    preparedAtBlock = resumed.preparedAtBlock;
    includedHash = resumed.includedHash;
    transitionFees = resumed.fees;
    replacesTransactionHash = resumed.replacesTransactionHash;
  } else {
    const nonce = await input.transport.getTransactionCount(deployer);
    const gas = (await input.transport.estimateGas({ from: deployer, to: input.address, data })) + 30000n;
    const fees = input.fees ?? (await input.transport.estimateFeesPerGas());
    raw = await input.signer.signTransaction({ chainId, to: input.address, data, nonce, gas, ...fees });
    transactionHash = keccak256(raw);
    preparedAtBlock = await input.transport.getBlockNumber();
    transitionFees = fees;
    await input.onTransition?.({ status: 'prepared', transactionHash, signedTransaction: raw, preparedAtBlock, fees });
    includedHash = (await resumeBootstrapAttempt({ transport: input.transport, signer: input.signer, chainId, to: input.address,
      data, transactionHash, signedTransaction: raw, allowBroadcast: true, preparedAtBlock })).includedHash;
  }
  await input.onTransition?.({ status: 'submitted', transactionHash, signedTransaction: raw, preparedAtBlock,
    fees: transitionFees, replacesTransactionHash });
  const timeoutMs = input.receiptTimeoutMs ?? DEFAULT_RECEIPT_TIMEOUT_MS;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const receipt = await input.transport.getTransactionReceipt(includedHash);
    if (receipt) {
      if (receipt.status !== 'success') throw new ConfigError('BOOTSTRAP_REVERTED', `Bootstrap action '${input.function}' reverted`);
      if (input.resumeAttempt) await assertCanonicalBootstrapReceipt(input.transport, receipt, input.function);
      await input.onTransition?.({ status: 'confirmed', transactionHash, signedTransaction: raw, preparedAtBlock,
        blockNumber: receipt.blockNumber, fees: transitionFees, replacesTransactionHash });
      return { transactionHash: includedHash, blockNumber: receipt.blockNumber, preSubmitEvidence };
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new ConfigError('BOOTSTRAP_RECEIPT_TIMEOUT', `Bootstrap action '${input.function}' receipt timed out after ${timeoutMs}ms`);
}

/** A delayed bootstrap action is ready only after its verified predecessor remains canonical and its delay elapsed. */
export async function bootstrapActionDelayReadiness(input: {
  action: { id: string; afterAction?: { id: string; delaySeconds: number } };
  records: Array<{ id: string; status: string; transactionHash?: Hex; blockNumber?: string; observedAtBlock?: string; observedAtBlockHash?: Hex }>;
  transport: RpcTransport;
}): Promise<{ ready: boolean; waitingForPredecessor?: boolean; requiredAt?: bigint; observedAt: bigint; predecessorBlock?: bigint }> {
  const head = await input.transport.getBlock();
  if (head.timestamp === undefined) throw new ConfigError('BOOTSTRAP_HEAD_TIMESTAMP_MISSING', 'RPC did not provide a current block timestamp');
  const observedAt = head.timestamp;
  if (!input.action.afterAction) return { ready: true, observedAt };
  const predecessor = input.records.find((record) => record.id === input.action.afterAction!.id);
  if (!predecessor || predecessor.status !== 'verified') {
    return { ready: false, waitingForPredecessor: true, observedAt };
  }
  let predecessorBlockNumber: bigint;
  if (predecessor.transactionHash && predecessor.blockNumber) {
    const receipt = await input.transport.getTransactionReceipt(predecessor.transactionHash);
    if (!receipt || receipt.status !== 'success' || receipt.blockNumber !== BigInt(predecessor.blockNumber)) {
      throw new ConfigError('BOOTSTRAP_DELAY_PREDECESSOR_RECEIPT_INVALID', `Verified predecessor receipt for '${input.action.afterAction.id}' is missing or mismatched`);
    }
    await assertCanonicalBootstrapReceipt(input.transport, receipt, input.action.afterAction.id);
    predecessorBlockNumber = receipt.blockNumber;
  } else if (predecessor.observedAtBlock && predecessor.observedAtBlockHash) {
    predecessorBlockNumber = BigInt(predecessor.observedAtBlock);
    const block = await input.transport.getBlock(predecessorBlockNumber);
    if (block.hash.toLowerCase() !== predecessor.observedAtBlockHash.toLowerCase()) {
      throw new ConfigError('BOOTSTRAP_DELAY_PREDECESSOR_OBSERVATION_REORGED', `Observed predecessor state for '${input.action.afterAction.id}' was invalidated by a reorg`);
    }
  } else {
    return { ready: false, waitingForPredecessor: true, observedAt };
  }
  const predecessorChainBlock = await input.transport.getBlock(predecessorBlockNumber);
  if (predecessorChainBlock.timestamp === undefined) throw new ConfigError('BOOTSTRAP_PREDECESSOR_TIMESTAMP_MISSING', 'RPC did not provide the predecessor block timestamp');
  const predecessorTimestamp = predecessorChainBlock.timestamp;
  const requiredAt = predecessorTimestamp + BigInt(input.action.afterAction.delaySeconds);
  return { ready: observedAt >= requiredAt, requiredAt, observedAt, predecessorBlock: predecessorBlockNumber };
}

async function resumeBootstrapAttempt(input: {
  transport: RpcTransport; signer: Signer; chainId: number; to: Address; data: Hex;
  transactionHash: Hex; signedTransaction?: Hex; allowBroadcast?: boolean; preparedAtBlock?: bigint;
  fees?: TxFees; onTransition?: (transition: { status: 'prepared'; transactionHash: Hex; signedTransaction: Hex; preparedAtBlock: bigint; fees: TxFees; replacesTransactionHash: Hex }) => Promise<void> | void;
}): Promise<{ includedHash: Hex; transactionHash: Hex; signedTransaction?: Hex; preparedAtBlock?: bigint; fees?: TxFees; replacesTransactionHash?: Hex }> {
  if (!input.signedTransaction) {
    if (input.fees) throw new ConfigError('BOOTSTRAP_REPLACEMENT_RAW_REQUIRED', 'A fixed-fee replacement requires the exact saved signed transaction bytes');
    const visible = await input.transport.getTransaction(input.transactionHash);
    if (visible && visible.from.toLowerCase() === (await input.signer.getAddress()).toLowerCase() &&
        visible.to?.toLowerCase() === input.to.toLowerCase() && visible.input.toLowerCase() === input.data.toLowerCase() &&
        visible.chainId === input.chainId) return { includedHash: input.transactionHash, transactionHash: input.transactionHash };
    if (visible) throw new ConfigError('BOOTSTRAP_ATTEMPT_CALL_MISMATCH', 'Visible legacy bootstrap transaction differs from the current chain, signer, target, or guarded calldata');
    throw new ConfigError('BOOTSTRAP_ATTEMPT_RAW_MISSING', `Cannot safely resume bootstrap transaction ${input.transactionHash}: it is not visible and signed bytes were not retained`);
  }
  const raw = input.signedTransaction;
  if (keccak256(raw).toLowerCase() !== input.transactionHash.toLowerCase()) {
    throw new ConfigError('BOOTSTRAP_ATTEMPT_HASH_MISMATCH', 'Persisted bootstrap transaction does not match its recorded hash');
  }
  if (input.allowBroadcast) {
    try {
      const acceptedHash = await input.transport.sendRawTransaction(raw);
      if (acceptedHash.toLowerCase() !== input.transactionHash.toLowerCase()) {
        throw new ConfigError('BOOTSTRAP_ATTEMPT_HASH_MISMATCH', 'RPC returned a transaction hash different from the signed bootstrap transaction');
      }
      return { includedHash: input.transactionHash, transactionHash: input.transactionHash, signedTransaction: raw, preparedAtBlock: input.preparedAtBlock };
    } catch (error) {
      if (error instanceof ConfigError) throw error;
      if (await input.transport.getTransactionReceipt(input.transactionHash) || await input.transport.getTransaction(input.transactionHash)) return { includedHash: input.transactionHash, transactionHash: input.transactionHash, signedTransaction: raw, preparedAtBlock: input.preparedAtBlock };
      const replacement = await findBootstrapReplacement(input, raw);
      if (replacement) return { includedHash: replacement.hash, transactionHash: replacement.hash };
      throw error;
    }
  }
  let decoded: ReturnType<typeof parseTransaction>;
  let recoveredSender: Address;
  try {
    decoded = parseTransaction(raw);
    recoveredSender = await recoverTransactionAddress({ serializedTransaction: raw as TransactionSerialized });
  } catch (error) {
    throw new ConfigError('BOOTSTRAP_ATTEMPT_UNDECODABLE', 'Persisted bootstrap transaction cannot be decoded or authenticated',
      { details: { cause: error instanceof Error ? error.message : String(error) } });
  }
  const sender = await input.signer.getAddress();
  if (recoveredSender.toLowerCase() !== sender.toLowerCase()) {
    throw new ConfigError('BOOTSTRAP_ATTEMPT_SENDER_MISMATCH', 'Persisted bootstrap transaction belongs to a different signer');
  }
  if (decoded.chainId !== input.chainId || decoded.to?.toLowerCase() !== input.to.toLowerCase() || decoded.data?.toLowerCase() !== input.data.toLowerCase()) {
    throw new ConfigError('BOOTSTRAP_ATTEMPT_CALL_MISMATCH', 'Persisted bootstrap transaction does not match the current chain, target, or guarded calldata');
  }
  if (await input.transport.getTransactionReceipt(input.transactionHash)) return { includedHash: input.transactionHash, transactionHash: input.transactionHash, signedTransaction: raw, preparedAtBlock: input.preparedAtBlock };
  if (decoded.nonce === undefined) throw new ConfigError('BOOTSTRAP_ATTEMPT_UNDECODABLE', 'Persisted bootstrap transaction has no nonce');
  const replacement = await findBootstrapReplacement(input, raw, decoded, sender);
  if (replacement && replacement.hash.toLowerCase() !== input.transactionHash.toLowerCase()) {
    if (input.fees) throw new ConfigError('BOOTSTRAP_REPLACEMENT_ALREADY_OBSERVED', 'A matching replacement already exists for this nonce; resume without fee overrides to verify it before selecting another fixed fee pair',
      { details: { transactionHash: input.transactionHash, replacementTransactionHash: replacement.hash } });
    return { includedHash: replacement.hash, transactionHash: replacement.hash };
  }
  const latestNonce = await input.transport.getTransactionCount(sender);
  if (latestNonce > decoded.nonce) {
    throw new ConfigError('BOOTSTRAP_ATTEMPT_NONCE_CONFLICT', `Bootstrap nonce ${decoded.nonce} was consumed by another transaction`,
      { details: { sender, nonce: decoded.nonce, latestNonce, transactionHash: input.transactionHash } });
  }
  if (input.fees) {
    const oldMaxFee = decoded.maxFeePerGas;
    const oldPriorityFee = decoded.maxPriorityFeePerGas;
    if (oldMaxFee === undefined || oldPriorityFee === undefined || input.fees.maxFeePerGas <= oldMaxFee ||
        input.fees.maxPriorityFeePerGas <= oldPriorityFee || input.fees.maxFeePerGas < input.fees.maxPriorityFeePerGas) {
      throw new ConfigError('BOOTSTRAP_REPLACEMENT_FEE_INVALID', 'Replacement max fee and priority fee must each exceed the saved attempt and max fee must cover the priority fee');
    }
    if (decoded.gas === undefined) throw new ConfigError('BOOTSTRAP_ATTEMPT_UNDECODABLE', 'Persisted bootstrap transaction has no gas limit');
    const replacementRaw = await input.signer.signTransaction({ chainId: input.chainId, to: input.to, data: input.data,
      value: decoded.value ?? 0n, nonce: decoded.nonce, gas: decoded.gas, ...input.fees });
    const replacementDecoded = parseTransaction(replacementRaw);
    const replacementHash = keccak256(replacementRaw);
    const replacementSender = await recoverTransactionAddress({ serializedTransaction: replacementRaw as TransactionSerialized });
    if (replacementSender.toLowerCase() !== sender.toLowerCase() || replacementDecoded.chainId !== decoded.chainId ||
        replacementDecoded.to?.toLowerCase() !== decoded.to?.toLowerCase() || replacementDecoded.data?.toLowerCase() !== decoded.data?.toLowerCase() ||
        replacementDecoded.nonce !== decoded.nonce || replacementDecoded.gas !== decoded.gas || replacementDecoded.value !== decoded.value ||
        replacementDecoded.maxFeePerGas !== input.fees.maxFeePerGas || replacementDecoded.maxPriorityFeePerGas !== input.fees.maxPriorityFeePerGas) {
      throw new ConfigError('BOOTSTRAP_REPLACEMENT_CALL_MISMATCH', 'Signed fee replacement changed the guarded bootstrap operation');
    }
    const replacementPreparedAt = await input.transport.getBlockNumber();
    await input.onTransition?.({ status: 'prepared', transactionHash: replacementHash, signedTransaction: replacementRaw,
      preparedAtBlock: replacementPreparedAt, fees: input.fees, replacesTransactionHash: input.transactionHash });
    try {
      const acceptedHash = await input.transport.sendRawTransaction(replacementRaw);
      if (acceptedHash.toLowerCase() !== replacementHash.toLowerCase()) throw new ConfigError('BOOTSTRAP_ATTEMPT_HASH_MISMATCH', 'RPC returned a transaction hash different from the signed replacement');
    } catch (error) {
      if (error instanceof ConfigError) throw error;
      if (!await input.transport.getTransactionReceipt(replacementHash) && !await input.transport.getTransaction(replacementHash)) {
        const foundReplacement = await findBootstrapReplacement({ ...input, transactionHash: replacementHash, preparedAtBlock: replacementPreparedAt }, replacementRaw, replacementDecoded, sender);
        if (!foundReplacement) throw error;
        if (foundReplacement.hash.toLowerCase() !== replacementHash.toLowerCase()) {
          throw new ConfigError('BOOTSTRAP_REPLACEMENT_ALREADY_OBSERVED', 'A different matching transaction was observed for this nonce; resume without fee overrides to verify the included transaction',
            { details: { transactionHash: replacementHash, observedTransactionHash: foundReplacement.hash } });
        }
      }
    }
    return { includedHash: replacementHash, transactionHash: replacementHash, signedTransaction: replacementRaw,
      preparedAtBlock: replacementPreparedAt, fees: input.fees, replacesTransactionHash: input.transactionHash };
  }
  try {
    const acceptedHash = await input.transport.sendRawTransaction(raw);
    if (acceptedHash.toLowerCase() !== input.transactionHash.toLowerCase()) throw new ConfigError('BOOTSTRAP_ATTEMPT_HASH_MISMATCH', 'RPC returned a transaction hash different from the signed bootstrap transaction');
  } catch (error) {
    if (error instanceof ConfigError) throw error;
    if (await input.transport.getTransactionReceipt(input.transactionHash) || await input.transport.getTransaction(input.transactionHash)) return { includedHash: input.transactionHash, transactionHash: input.transactionHash, signedTransaction: raw, preparedAtBlock: input.preparedAtBlock };
    const foundReplacement = await findBootstrapReplacement(input, raw, decoded, sender);
    if (foundReplacement) return { includedHash: foundReplacement.hash, transactionHash: foundReplacement.hash };
    throw error;
  }
  return { includedHash: input.transactionHash, transactionHash: input.transactionHash, signedTransaction: raw, preparedAtBlock: input.preparedAtBlock };
}

async function findBootstrapReplacement(input: { transport: RpcTransport; transactionHash: Hex; preparedAtBlock?: bigint }, raw: Hex,
  decoded?: ReturnType<typeof parseTransaction>, sender?: Address): Promise<Transaction | null> {
  const intended = decoded ?? parseTransaction(raw);
  if (intended.nonce === undefined) return null;
  const from = sender ?? await recoverTransactionAddress({ serializedTransaction: raw as TransactionSerialized });
  const pending = await input.transport.getPendingTransactionByNonce(from, intended.nonce);
  if (pending) return assertBootstrapReplacement(pending, intended, from, input.transactionHash);
  const latestNonce = await input.transport.getTransactionCount(from);
  if (latestNonce <= intended.nonce || input.preparedAtBlock === undefined) return null;
  const included = await input.transport.findTransactionByNonce({ address: from, nonce: intended.nonce, fromBlock: input.preparedAtBlock });
  return included ? assertBootstrapReplacement(included, intended, from, input.transactionHash) : null;
}

function assertBootstrapReplacement(candidate: Transaction, intended: ReturnType<typeof parseTransaction>, sender: Address, originalHash: Hex): Transaction {
  if (candidate.from.toLowerCase() !== sender.toLowerCase() || candidate.to?.toLowerCase() !== intended.to?.toLowerCase() ||
      candidate.input.toLowerCase() !== (intended.data ?? '0x').toLowerCase() || candidate.chainId !== intended.chainId ||
      (candidate.value ?? 0n) !== (intended.value ?? 0n)) {
    throw new ConfigError('BOOTSTRAP_ATTEMPT_NONCE_CONFLICT', `Bootstrap nonce ${intended.nonce} was consumed by a different transaction`,
      { details: { sender, nonce: intended.nonce, originalTransactionHash: originalHash, replacementTransactionHash: candidate.hash } });
  }
  return candidate;
}

async function assertCanonicalBootstrapReceipt(transport: RpcTransport, receipt: TransactionReceipt, action: string): Promise<void> {
  if (!receipt.blockHash) throw new ConfigError('BOOTSTRAP_RECEIPT_BLOCK_IDENTITY_MISSING', `Bootstrap receipt for '${action}' has no block hash`);
  const block = await transport.getBlock(receipt.blockNumber);
  if (block.hash.toLowerCase() !== receipt.blockHash.toLowerCase()) {
    throw new ConfigError('BOOTSTRAP_REORGED_BLOCK', `Bootstrap receipt block for '${action}' is no longer canonical`);
  }
}

/** Read-only final bootstrap assertion against the pinned ABI. */
export async function assertBootstrap(input: {
  contract: ResolvedContract;
  address: Address;
  function: string;
  args: ResolvedBinding[];
  expected: string | number | boolean | ResolvedBinding;
  addresses: Record<string, Address>;
  externalAddresses?: Record<string, Address>;
  transport: RpcTransport;
  signer: Signer;
}): Promise<void> {
  const deployer = await input.signer.getAddress();
  const scope = bindingScope({ addresses: input.addresses, externalAddresses: input.externalAddresses, transport: input.transport, deployer });
  const entry = abiFunction(input.contract, input.function);
  const abi = [entry] as unknown as Abi;
  const args = await Promise.all(input.args.map((arg) => resolveBindingValueAsync(arg, scope)));
  const data = encodeFunctionData({ abi, functionName: input.function, args });
  const result = await input.transport.call({ to: input.address, data });
  const actual = decodeFunctionResult({ abi, functionName: input.function, data: result });
  const expected = typeof input.expected === 'object'
    ? await resolveBindingValueAsync(input.expected, scope)
    : input.expected;
  if (String(actual).toLowerCase() !== String(expected).toLowerCase()) {
    throw new ConfigError('BOOTSTRAP_ASSERTION_FAILED', `Bootstrap assertion '${input.function}' on '${input.contract.logicalId}' failed`, { details: { expected: String(expected), actual: String(actual) } });
  }
}

/** Reconcile a completed role-removal call before replaying its redundant direct action. */
export async function observeBootstrapRoleRevocation(input: {
  action: { id: string; target: string; function: string; args: ResolvedBinding[] };
  contract: ResolvedContract;
  address: Address;
  addresses: Record<string, Address>;
  externalAddresses?: Record<string, Address>;
  transport: RpcTransport;
  signer: Signer;
}): Promise<{ satisfied: boolean; blockNumber: bigint; blockHash: Hex } | undefined> {
  if ((input.action.function !== 'revokeRole' && input.action.function !== 'renounceRole') || input.action.args.length < 2) return undefined;
  const hasRoleAbi = [abiFunction(input.contract, 'hasRole')] as unknown as Abi;
  const deployer = await input.signer.getAddress();
  const scope = bindingScope({ addresses: input.addresses, externalAddresses: input.externalAddresses, transport: input.transport, deployer });
  const args = await Promise.all(input.action.args.slice(0, 2).map((arg) => resolveBindingValueAsync(arg, scope)));
  const head = await input.transport.getBlock();
  const data = encodeFunctionData({ abi: hasRoleAbi, functionName: 'hasRole', args });
  const result = await input.transport.call({ to: input.address, data }, head.number);
  const present = decodeFunctionResult({ abi: hasRoleAbi, functionName: 'hasRole', data: result });
  const canonical = await input.transport.getBlock(head.number);
  if (canonical.hash.toLowerCase() !== head.hash.toLowerCase()) {
    throw new ConfigError('BOOTSTRAP_ROLE_OBSERVATION_REORGED', `Role observation for bootstrap action '${input.action.id}' was invalidated by a reorg`);
  }
  return { satisfied: present === false, blockNumber: head.number, blockHash: head.hash };
}
