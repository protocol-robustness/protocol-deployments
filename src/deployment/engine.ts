import {
  encodeDeployData,
  getContractAddress,
  keccak256,
  parseTransaction,
  recoverTransactionAddress,

  type Address,
  type Hex,
  type Abi,
  type TransactionReceipt,
  type Transaction,
  type TransactionSerialized,
} from 'viem';
import { ConfigError } from '../errors';
import type { BundleConsumer } from '../artifacts/bundle';
import type { RpcTransport, TxFees } from '../runtime/transport';
import type { Signer } from '../runtime/signer';
import type { ResolvedSpec, ResolvedContract, ResolvedParameter } from '../canonical';
import { assertChainIdMatches } from '../validate/checks';
import { normalizeBytecode } from '../artifacts/hash';
import { resolveBindingValue, type BindingScope, type ResolvedBindingValue } from './bindings';

export type DeploymentMode = 'create' | 'create2';

/**
 * How long to wait for a transaction receipt before giving up. The default is
 * sized for a live testnet, not a local Anvil block, and is overridable per run.
 */
export const DEFAULT_RECEIPT_TIMEOUT_MS = 180_000;

interface ConstructorInput {
  name?: string;
  type: string;
}
interface ConstructorLike {
  type: 'constructor';
  inputs: ConstructorInput[];
}

export interface DeployContractInput {
  spec: ResolvedSpec;
  logicalId: string;
  bundle: BundleConsumer;
  transport: RpcTransport;
  signer: Signer;
  mode?: DeploymentMode;
  /** Addresses confirmed by earlier deployment steps, keyed by logical ID. */
  resolvedAddresses?: Record<string, Address>;
  /** Materialized environment address bindings. */
  externalAddresses?: Record<string, Address>;
  /** Override the live EIP-1559 fees (otherwise read from the chain). */
  fees?: TxFees;
  /** Override the receipt wait timeout in milliseconds. */
  receiptTimeoutMs?: number;
  /** Called synchronously at durable transaction boundaries by the ledger owner. */
  onTransition?: (transition: { status: 'prepared' | 'submitted' | 'confirmed' | 'verified'; transactionHash: Hex; signedTransaction?: Hex; preparedAtBlock?: bigint; blockNumber?: bigint; address?: Address; fees?: TxFees; replacesTransactionHash?: Hex }) => Promise<void> | void;
}

export interface RecoverDeploymentInput extends Omit<DeployContractInput, 'mode' | 'onTransition'> {
  transactionHash: Hex;
  signedTransaction?: Hex;
  preparedAtBlock?: bigint;
  onTransition?: DeployContractInput['onTransition'];
}

export interface DeployContractResult {
  logicalId: string;
  artifactName: string;
  address: Address;
  transactionHash: Hex;
  blockNumber: bigint;
  mode: DeploymentMode;
  /** Resolved parameter values applied at deployment (immutable deployment fact). */
  deployedParameters: Record<string, string | number | boolean>;
}

/** Revalidate a persisted deployment fact before a plan resumes from it. */
export async function verifyRecordedDeployment(input: {
  logicalId: string;
  address: Address;
  transactionHash: Hex;
  blockNumber: string;
  spec: ResolvedSpec;
  bundle: BundleConsumer;
  transport: RpcTransport;
  resolvedAddresses?: Record<string, Address>;
}): Promise<void> {
  const receipt = await input.transport.getTransactionReceipt(input.transactionHash);
  if (!receipt || receipt.status !== 'success' || receipt.contractAddress?.toLowerCase() !== input.address.toLowerCase()) {
    throw new ConfigError('RESUME_RECEIPT_MISMATCH', `Recorded deployment receipt for '${input.logicalId}' is missing or does not create the recorded address`);
  }
  if (receipt.blockNumber.toString() !== input.blockNumber) {
    throw new ConfigError('RESUME_BLOCK_MISMATCH', `Recorded deployment block for '${input.logicalId}' does not match its receipt`);
  }
  await assertCanonicalReceiptBlock(input.transport, receipt, input.logicalId);
  const contract = input.spec.contracts[input.logicalId];
  if (!contract) throw new ConfigError('UNKNOWN_LOGICAL_CONTRACT', `Unknown logical contract '${input.logicalId}'`);
  const artifact = input.bundle.loadArtifact(contract.artifactSource, contract.artifact.package, contract.artifact.version, contract.artifactName).artifact;
  assertLibraryBindingIntegrity(contract, artifact.linkReferences, artifact.deployedLinkReferences, input.spec, input.bundle);
  await verifyBoundLibraries(contract, input.spec, input.bundle, input.transport, input.resolvedAddresses ?? {});
  const approvedLibraryIds = libraryReferenceIds(artifact.linkReferences, artifact.deployedLinkReferences);
  await verifyRuntimeCode(input.transport, input.address, artifact.deployedBytecode, artifact.deployedLinkReferences,
    artifact.immutableReferences, contract.libraryBindings, input.resolvedAddresses ?? {}, approvedLibraryIds);
}

/**
 * Deploys a single logical contract from the frozen resolved spec:
 *
 *   load artifact → verify identity/hashes → resolve constructor args
 *   → encode init code → derive/validate expected address (CREATE2)
 *   → read chain id → read signer nonce → construct unsigned tx
 *   → estimate/determine gas → sign → eth_sendRawTransaction
 *   → wait receipt → verify success → eth_getCode
 *   → verify deployed runtime bytecode → return deployment fact
 *
 * Deployment is deliberately serial and nonce-boring (one tx, wait, next).
 * No parallel deployments or speculative nonces. Initial execution does not
 * automatically replace a pending transaction; an operator may explicitly
 * resume with a fee replacement, which is journaled and call-identity checked.
 */
export async function deployContract(input: DeployContractInput): Promise<DeployContractResult> {
  const { spec, logicalId, bundle, transport, signer } = input;
  const mode: DeploymentMode = input.mode ?? 'create';
  if (mode === 'create2') {
    throw new ConfigError(
      'CREATE2_UNSUPPORTED',
      'CREATE2 is disabled until a concrete, verified factory deployment protocol is implemented',
    );
  }

  const contract = spec.contracts[logicalId];
  if (!contract) throw new ConfigError('UNKNOWN_LOGICAL_CONTRACT', `Unknown logical contract '${logicalId}'`);

  // --- load artifact and verify identity/hashes (from the pinned bundle) ---
  const loaded = bundle.loadArtifact(
    contract.artifactSource,
    contract.artifact.package,
    contract.artifact.version,
    contract.artifactName,
  );
  const artifact = loaded.artifact;
  const resolvedAddresses = Object.fromEntries(Object.entries(spec.externalContracts ?? {}).map(([id, dependency]) => [id, dependency.address as Address]));
  Object.assign(resolvedAddresses, input.resolvedAddresses ?? {});
  assertLibraryBindingIntegrity(contract, artifact.linkReferences, artifact.deployedLinkReferences, spec, bundle);
  await verifyBoundLibraries(contract, spec, bundle, transport, resolvedAddresses);
  const approvedLibraryIds = libraryReferenceIds(artifact.linkReferences, artifact.deployedLinkReferences);
  const creationBytecode = linkBytecode(artifact.bytecode, artifact.linkReferences, contract.libraryBindings, resolvedAddresses, approvedLibraryIds);
  const expectedRuntime: string = artifact.deployedBytecode;

  // --- resolve + encode constructor args ---
  const constructorAbi = (artifact.abi as Abi).find((e) => e.type === 'constructor') as ConstructorLike | undefined;
  const initCode = encodeInitCode(creationBytecode, constructorAbi, contract, resolvedAddresses, input.externalAddresses ?? {}, await signer.getAddress());

  // --- chain id assertion ---
  const chainId = await transport.getChainId();
  assertChainIdMatches({ chainId: spec.chain.chainId, environment: spec.environment }, chainId);


  // --- serial, boring nonce + gas ---
  const deployer = await signer.getAddress();
  const nonce = await transport.getTransactionCount(deployer, 'pending');
  const predictedAddress = getContractAddress({ from: deployer, nonce: BigInt(nonce) });
  const gas = (await transport.estimateGas({ from: deployer, data: initCode })) + 30000n;
  const gasPrice = input.fees ?? (await transport.estimateFeesPerGas());

  // Preflight may take long enough for another local submission to consume the
  // nonce. Re-read the pending count immediately before signing so that the
  // address commitment cannot silently drift between prediction and signing.
  const currentPendingNonce = await transport.getTransactionCount(deployer, 'pending');
  if (currentPendingNonce !== nonce) {
    throw new ConfigError(
      'DEPLOY_NONCE_DRIFT',
      `Pending nonce for '${logicalId}' changed during deployment preflight`,
      { details: { expectedNonce: nonce, observedNonce: currentPendingNonce, predictedAddress } },
    );
  }

  const raw = await signer.signTransaction({
    chainId,
    data: initCode,
    nonce,
    gas,
    ...gasPrice,
  });

  const txHash = keccak256(raw);
  const preparedAtBlock = await transport.getBlockNumber();
  await input.onTransition?.({ status: 'prepared', transactionHash: txHash, signedTransaction: raw, preparedAtBlock, fees: gasPrice });
  const includedHash = await ensureAttemptKnownOrBroadcast({ transport, signer, transactionHash: txHash, signedTransaction: raw, checkNonceConflict: false, preparedAtBlock });
  await input.onTransition?.({ status: 'submitted', transactionHash: txHash, signedTransaction: raw, preparedAtBlock });
  const receipt = await waitReceipt(transport, includedHash, input.receiptTimeoutMs ?? DEFAULT_RECEIPT_TIMEOUT_MS);
  if (receipt.status !== 'success') {
    throw new ConfigError('DEPLOY_REVERTED', `Deployment of '${logicalId}' did not succeed`, {
      details: { txHash, status: receipt.status },
    });
  }

  const address = receipt.contractAddress;
  if (!address) throw new ConfigError('DEPLOY_NO_ADDRESS', `No contract address for '${logicalId}'`);
  if (address.toLowerCase() !== predictedAddress.toLowerCase()) {
    throw new ConfigError(
      'DEPLOY_ADDRESS_MISMATCH',
      `CREATE receipt for '${logicalId}' reported ${address}, expected ${predictedAddress}`,
      { details: { expectedAddress: predictedAddress, observedAddress: address, nonce } },
    );
  }
  await input.onTransition?.({ status: 'confirmed', transactionHash: txHash, signedTransaction: raw, preparedAtBlock, blockNumber: receipt.blockNumber, address });

  // --- post-deployment runtime-code verification ---
  await verifyRuntimeCode(transport, address, expectedRuntime, artifact.deployedLinkReferences,
    artifact.immutableReferences, contract.libraryBindings, resolvedAddresses, approvedLibraryIds);
  await input.onTransition?.({ status: 'verified', transactionHash: txHash, signedTransaction: raw, preparedAtBlock, blockNumber: receipt.blockNumber, address });

  const deployedParameters = paramsToRecord(contract.parameters);
  return {
    logicalId,
    artifactName: contract.artifactName,
    address,
    transactionHash: includedHash,
    blockNumber: receipt.blockNumber,
    mode,
    deployedParameters,
  };
}

/** Reconcile a persisted signed attempt, rebroadcasting only those exact bytes if absent. */
export async function recoverDeploymentAttempt(input: RecoverDeploymentInput): Promise<DeployContractResult> {
  if (input.signedTransaction) {
    const expectedHash = keccak256(input.signedTransaction);
    if (expectedHash.toLowerCase() !== input.transactionHash.toLowerCase()) {
      throw new ConfigError('DEPLOY_ATTEMPT_HASH_MISMATCH', 'Persisted signed transaction does not match its recorded hash');
    }
  }
  const { spec, logicalId, bundle, transport, signedTransaction, transactionHash } = input;
  const chainId = await transport.getChainId();
  assertChainIdMatches({ chainId: spec.chain.chainId, environment: spec.environment }, chainId);
  const contract = spec.contracts[logicalId];
  if (!contract) throw new ConfigError('UNKNOWN_LOGICAL_CONTRACT', `Unknown logical contract '${logicalId}'`);
  const resolvedAddresses = Object.fromEntries(Object.entries(spec.externalContracts ?? {}).map(([id, dependency]) => [id, dependency.address as Address]));
  Object.assign(resolvedAddresses, input.resolvedAddresses ?? {});
  const loaded = bundle.loadArtifact(contract.artifactSource, contract.artifact.package, contract.artifact.version, contract.artifactName);
  const artifact = loaded.artifact;
  assertLibraryBindingIntegrity(contract, artifact.linkReferences, artifact.deployedLinkReferences, spec, bundle);
  await verifyBoundLibraries(contract, spec, bundle, transport, resolvedAddresses);
  const approvedLibraryIds = libraryReferenceIds(artifact.linkReferences, artifact.deployedLinkReferences);

  let includedHash = transactionHash;
  let transitionHash = transactionHash;
  let transitionRaw = signedTransaction;
  let transitionPreparedAt = input.preparedAtBlock;
  let transitionFees: TxFees | undefined;
  let replacesTransactionHash: Hex | undefined;
  let predictedAddress: Address | undefined;
  const creationBytecode = linkBytecode(artifact.bytecode, artifact.linkReferences, contract.libraryBindings, resolvedAddresses, approvedLibraryIds);
  const constructorAbi = (artifact.abi as Abi).find((entry) => entry.type === 'constructor') as ConstructorLike | undefined;
  const expectedInitCode = encodeInitCode(creationBytecode, constructorAbi, contract, resolvedAddresses,
    input.externalAddresses ?? {}, await input.signer.getAddress());
  if (signedTransaction) {
    let decoded: ReturnType<typeof parseTransaction>;
    let recoveredSender: Address;
    try {
      decoded = parseTransaction(signedTransaction);
      recoveredSender = await recoverTransactionAddress({ serializedTransaction: signedTransaction as TransactionSerialized });
    } catch (error) {
      throw new ConfigError('DEPLOY_ATTEMPT_UNDECODABLE', 'Persisted deployment transaction cannot be decoded or authenticated',
        { details: { cause: error instanceof Error ? error.message : String(error) } });
    }
    const sender = await input.signer.getAddress();
    if (recoveredSender.toLowerCase() !== sender.toLowerCase()) {
      throw new ConfigError('DEPLOY_ATTEMPT_SENDER_MISMATCH', 'Persisted deployment transaction belongs to a different signer');
    }
    if (decoded.chainId !== chainId || decoded.to != null ||
        (decoded.data ?? '0x').toLowerCase() !== expectedInitCode.toLowerCase() || (decoded.value ?? 0n) !== 0n || decoded.nonce === undefined || decoded.gas === undefined) {
      throw new ConfigError('DEPLOY_ATTEMPT_CALL_MISMATCH', `Persisted deployment transaction ${transactionHash} differs from the resolved creation call for '${logicalId}'`);
    }
    predictedAddress = getContractAddress({ from: sender, nonce: BigInt(decoded.nonce) });
    const existingReceipt = await transport.getTransactionReceipt(transactionHash);
    if (existingReceipt) {
      includedHash = transactionHash;
      transitionFees = decoded.maxFeePerGas === undefined ? undefined : {
        maxFeePerGas: decoded.maxFeePerGas,
        maxPriorityFeePerGas: decoded.maxPriorityFeePerGas ?? 0n,
      };
    } else if (input.fees) {
      const alreadyKnownReplacement = await discoverReplacement(input, signedTransaction, decoded, sender);
      const latestNonce = await transport.getTransactionCount(sender);
      if (alreadyKnownReplacement && alreadyKnownReplacement.hash.toLowerCase() !== transactionHash.toLowerCase()) {
        throw new ConfigError('DEPLOY_REPLACEMENT_ALREADY_OBSERVED', 'A matching replacement already exists for this nonce; resume without fee overrides to verify it before selecting another fixed fee pair',
          { details: { transactionHash, replacementTransactionHash: alreadyKnownReplacement.hash } });
      } else {
        if (latestNonce > decoded.nonce) {
          throw new ConfigError('DEPLOY_ATTEMPT_NONCE_CONFLICT', `Nonce ${decoded.nonce} was consumed but no matching replacement was found`,
            { details: { sender, nonce: decoded.nonce, latestNonce, transactionHash } });
        }
        const oldMaxFee = decoded.maxFeePerGas;
        const oldPriorityFee = decoded.maxPriorityFeePerGas;
        if (oldMaxFee === undefined || oldPriorityFee === undefined ||
            input.fees.maxFeePerGas <= oldMaxFee || input.fees.maxPriorityFeePerGas <= oldPriorityFee ||
            input.fees.maxFeePerGas < input.fees.maxPriorityFeePerGas) {
          throw new ConfigError('DEPLOY_REPLACEMENT_FEE_INVALID', 'Replacement max fee and priority fee must each exceed the saved attempt and max fee must cover the priority fee');
        }
        const replacementRaw = await input.signer.signTransaction({ chainId, data: decoded.data, nonce: decoded.nonce, gas: decoded.gas,
          value: decoded.value ?? 0n, maxFeePerGas: input.fees.maxFeePerGas, maxPriorityFeePerGas: input.fees.maxPriorityFeePerGas });
        const replacementHash = keccak256(replacementRaw);
        const replacementDecoded = parseTransaction(replacementRaw);
        const replacementSender = await recoverTransactionAddress({ serializedTransaction: replacementRaw as TransactionSerialized });
        if (replacementSender.toLowerCase() !== sender.toLowerCase() || replacementDecoded.chainId !== decoded.chainId ||
            replacementDecoded.nonce !== decoded.nonce || replacementDecoded.to != null || replacementDecoded.value !== decoded.value ||
            replacementDecoded.gas !== decoded.gas || replacementDecoded.data?.toLowerCase() !== decoded.data?.toLowerCase() ||
            replacementDecoded.maxFeePerGas !== input.fees.maxFeePerGas || replacementDecoded.maxPriorityFeePerGas !== input.fees.maxPriorityFeePerGas) {
          throw new ConfigError('DEPLOY_REPLACEMENT_CALL_MISMATCH', 'Signed fee replacement changed the original deployment operation');
        }
        const preparedAtBlock = await transport.getBlockNumber();
        await input.onTransition?.({ status: 'prepared', transactionHash: replacementHash, signedTransaction: replacementRaw,
          preparedAtBlock, fees: input.fees, replacesTransactionHash: transactionHash });
        transitionHash = replacementHash;
        transitionRaw = replacementRaw;
        transitionPreparedAt = preparedAtBlock;
        transitionFees = input.fees;
        replacesTransactionHash = transactionHash;
        try {
          const acceptedHash = await transport.sendRawTransaction(replacementRaw);
          if (acceptedHash.toLowerCase() !== replacementHash.toLowerCase()) {
            throw new ConfigError('DEPLOY_ATTEMPT_HASH_MISMATCH', 'RPC returned a transaction hash different from the signed replacement');
          }
          includedHash = replacementHash;
        } catch (error) {
          if (error instanceof ConfigError) throw error;
          if (await transport.getTransactionReceipt(replacementHash) || await transport.getTransaction(replacementHash)) {
            includedHash = replacementHash;
          } else {
            const found = await discoverReplacement({ ...input, transactionHash: replacementHash, preparedAtBlock }, replacementRaw, replacementDecoded, sender);
            if (!found) throw error;
            includedHash = found.hash;
            if (found.hash.toLowerCase() !== replacementHash.toLowerCase()) {
              throw new ConfigError('DEPLOY_REPLACEMENT_ALREADY_OBSERVED', 'A different matching transaction was observed for this nonce; resume without fee overrides to verify the included transaction',
                { details: { transactionHash: replacementHash, observedTransactionHash: found.hash } });
            }
          }
        }
      }
    } else {
      includedHash = await ensureAttemptKnownOrBroadcast({ transport, signer: input.signer, transactionHash, signedTransaction, checkNonceConflict: true,
        preparedAtBlock: input.preparedAtBlock });
      if (includedHash !== transactionHash) {
        transitionHash = includedHash;
        transitionRaw = undefined;
      }
      transitionFees = decoded.maxFeePerGas === undefined ? undefined : {
        maxFeePerGas: decoded.maxFeePerGas,
        maxPriorityFeePerGas: decoded.maxPriorityFeePerGas ?? 0n,
      };
    }
  } else {
    if (input.fees) throw new ConfigError('DEPLOY_REPLACEMENT_RAW_REQUIRED', 'A fixed-fee replacement requires the exact saved signed transaction bytes');
    const visible = await transport.getTransaction(transactionHash);
    if (!visible) {
      throw new ConfigError('DEPLOY_ATTEMPT_RAW_MISSING', `Cannot safely resume deployment ${logicalId}: transaction ${transactionHash} is not visible and its exact signed bytes were not retained`);
    }
    if (visible.from.toLowerCase() !== (await input.signer.getAddress()).toLowerCase() || visible.chainId !== chainId ||
        visible.to != null || visible.input.toLowerCase() !== expectedInitCode.toLowerCase()) {
      throw new ConfigError('DEPLOY_ATTEMPT_CALL_MISMATCH', `Visible transaction ${transactionHash} does not match the resolved deployment call for '${logicalId}'`);
    }
    predictedAddress = getContractAddress({ from: visible.from, nonce: BigInt(visible.nonce) });
  }
  await input.onTransition?.({ status: 'submitted', transactionHash: transitionHash, signedTransaction: transitionRaw,
    preparedAtBlock: transitionPreparedAt, fees: transitionFees, replacesTransactionHash });
  const receipt = await waitReceipt(transport, includedHash, input.receiptTimeoutMs ?? DEFAULT_RECEIPT_TIMEOUT_MS);
  if (receipt.status !== 'success') {
    throw new ConfigError('DEPLOY_REVERTED', `Deployment of '${logicalId}' did not succeed`, { details: { transactionHash, status: receipt.status } });
  }
  await assertCanonicalReceiptBlock(transport, receipt, logicalId);
  const address = receipt.contractAddress;
  if (!address) throw new ConfigError('DEPLOY_NO_ADDRESS', `No contract address for '${logicalId}'`);
  if (!predictedAddress || address.toLowerCase() !== predictedAddress.toLowerCase()) {
    throw new ConfigError(
      'DEPLOY_ADDRESS_MISMATCH',
      `CREATE receipt for '${logicalId}' reported ${address}, expected ${predictedAddress ?? 'no authenticated prediction'}`,
      { details: { expectedAddress: predictedAddress, observedAddress: address } },
    );
  }
  await input.onTransition?.({ status: 'confirmed', transactionHash: transitionHash, signedTransaction: transitionRaw,
    preparedAtBlock: transitionPreparedAt, blockNumber: receipt.blockNumber, address, fees: transitionFees, replacesTransactionHash });
  await verifyRuntimeCode(transport, address, artifact.deployedBytecode, artifact.deployedLinkReferences,
    artifact.immutableReferences, contract.libraryBindings, resolvedAddresses, approvedLibraryIds);
  await input.onTransition?.({ status: 'verified', transactionHash: transitionHash, signedTransaction: transitionRaw,
    preparedAtBlock: transitionPreparedAt, blockNumber: receipt.blockNumber, address, fees: transitionFees, replacesTransactionHash });
  return { logicalId, artifactName: contract.artifactName, address, transactionHash: includedHash, blockNumber: receipt.blockNumber,
    mode: 'create', deployedParameters: paramsToRecord(contract.parameters) };
}

async function assertCanonicalReceiptBlock(transport: RpcTransport, receipt: TransactionReceipt, logicalId: string): Promise<void> {
  const canonicalBlock = await transport.getBlock(receipt.blockNumber);
  if (!receipt.blockHash || canonicalBlock.hash.toLowerCase() !== receipt.blockHash.toLowerCase()) {
    throw new ConfigError('RESUME_REORGED_BLOCK', `Recorded deployment block for '${logicalId}' is no longer canonical`);
  }
}

async function ensureAttemptKnownOrBroadcast(input: {
  transport: RpcTransport; signer: Signer; transactionHash: Hex; signedTransaction: Hex; checkNonceConflict?: boolean; preparedAtBlock?: bigint;
}): Promise<Hex> {
  const { transport, signer, transactionHash, signedTransaction } = input;
  const receipt = await transport.getTransactionReceipt(transactionHash);
  if (receipt) return transactionHash;
  const transaction = await transport.getTransaction(transactionHash);
  if (transaction) return transactionHash;
  if (!input.checkNonceConflict) {
    try {
      const acceptedHash = await transport.sendRawTransaction(signedTransaction);
      if (acceptedHash.toLowerCase() !== transactionHash.toLowerCase()) {
        throw new ConfigError('DEPLOY_ATTEMPT_HASH_MISMATCH', 'RPC returned a transaction hash different from the signed transaction hash');
      }
      return transactionHash;
    } catch (error) {
      if (error instanceof ConfigError) throw error;
      if (await transport.getTransactionReceipt(transactionHash) || await transport.getTransaction(transactionHash)) return transactionHash;
      const replacement = await discoverReplacement(input, signedTransaction);
      if (replacement) return replacement.hash;
      throw error;
    }
  }
  let decoded: ReturnType<typeof parseTransaction>;
  try {
    decoded = parseTransaction(signedTransaction);
  } catch (error) {
    throw new ConfigError('DEPLOY_ATTEMPT_UNDECODABLE', 'Persisted signed deployment transaction cannot be decoded',
      { details: { cause: error instanceof Error ? error.message : String(error) } });
  }
  if (decoded.nonce === undefined) {
    throw new ConfigError('DEPLOY_ATTEMPT_UNDECODABLE', 'Persisted signed deployment transaction has no nonce');
  }
  const sender = await signer.getAddress();
  let recoveredSender: Address;
  try {
    recoveredSender = await recoverTransactionAddress({ serializedTransaction: signedTransaction as TransactionSerialized });
  } catch (error) {
    throw new ConfigError('DEPLOY_ATTEMPT_UNDECODABLE', 'Persisted signed deployment transaction signature cannot be recovered',
      { details: { cause: error instanceof Error ? error.message : String(error) } });
  }
  if (recoveredSender.toLowerCase() !== sender.toLowerCase()) {
    throw new ConfigError('DEPLOY_ATTEMPT_SENDER_MISMATCH', 'Persisted signed deployment transaction belongs to a different signer');
  }
  const replacement = await discoverReplacement(input, signedTransaction, decoded, sender);
  if (replacement) return replacement.hash;
  const latestNonce = await transport.getTransactionCount(sender);
  if (latestNonce > decoded.nonce) {
    throw new ConfigError('DEPLOY_ATTEMPT_NONCE_CONFLICT', `Nonce ${decoded.nonce} was consumed but persisted transaction ${transactionHash} is not canonical or pending`,
      { details: { sender, nonce: decoded.nonce, latestNonce, transactionHash } });
  }
  try {
    const acceptedHash = await transport.sendRawTransaction(signedTransaction);
    if (acceptedHash.toLowerCase() !== transactionHash.toLowerCase()) {
      throw new ConfigError('DEPLOY_ATTEMPT_HASH_MISMATCH', 'RPC returned a transaction hash different from the signed transaction hash');
    }
  } catch (error) {
    if (error instanceof ConfigError) throw error;
    // Providers may report "already known" or lose the response after accepting.
    // Confirm by hash; otherwise preserve the prepared record for a later resume.
    if (await transport.getTransactionReceipt(transactionHash) || await transport.getTransaction(transactionHash)) return transactionHash;
    const foundReplacement = await discoverReplacement(input, signedTransaction, decoded, sender);
    if (foundReplacement) return foundReplacement.hash;
    throw error;
  }
  return transactionHash;
}

async function discoverReplacement(input: { transport: RpcTransport; transactionHash: Hex; preparedAtBlock?: bigint }, raw: Hex,
  parsed?: ReturnType<typeof parseTransaction>, knownSender?: Address): Promise<Transaction | null> {
  let intended: ReturnType<typeof parseTransaction>;
  try {
    intended = parsed ?? parseTransaction(raw);
  } catch (error) {
    throw new ConfigError('DEPLOY_ATTEMPT_UNDECODABLE', 'Persisted signed deployment transaction cannot be decoded',
      { details: { cause: error instanceof Error ? error.message : String(error) } });
  }
  if (intended.nonce === undefined) return null;
  let sender = knownSender;
  if (!sender) {
    try {
      sender = await recoverTransactionAddress({ serializedTransaction: raw as TransactionSerialized });
    } catch (error) {
      throw new ConfigError('DEPLOY_ATTEMPT_UNDECODABLE', 'Persisted signed deployment transaction signature cannot be recovered',
        { details: { cause: error instanceof Error ? error.message : String(error) } });
    }
  }
  const pending = await input.transport.getPendingTransactionByNonce(sender, intended.nonce);
  if (pending) return assertReplacementCall(pending, intended, sender, input.transactionHash);
  const latestNonce = await input.transport.getTransactionCount(sender);
  if (latestNonce <= intended.nonce || input.preparedAtBlock === undefined) return null;
  const included = await input.transport.findTransactionByNonce({ address: sender, nonce: intended.nonce, fromBlock: input.preparedAtBlock });
  return included ? assertReplacementCall(included, intended, sender, input.transactionHash) : null;
}

function assertReplacementCall(candidate: Transaction, intended: ReturnType<typeof parseTransaction>, sender: Address, originalHash: Hex): Transaction {
  const sameCall = candidate.from.toLowerCase() === sender.toLowerCase() && candidate.to == null &&
    candidate.input.toLowerCase() === (intended.data ?? '0x').toLowerCase() &&
    candidate.chainId === intended.chainId && (candidate.value ?? 0n) === (intended.value ?? 0n);
  if (!sameCall) {
    throw new ConfigError('DEPLOY_ATTEMPT_NONCE_CONFLICT', `Nonce ${intended.nonce} was consumed by a different transaction`,
      { details: { sender, nonce: intended.nonce, originalTransactionHash: originalHash, replacementTransactionHash: candidate.hash } });
  }
  return candidate;
}

function encodeInitCode(
  creationBytecode: Hex,
  constructorAbi: ConstructorLike | undefined,
  contract: ResolvedContract,
  resolvedAddresses: Record<string, Address>,
  externalAddresses: Record<string, Address>,
  deployer: Address,
): Hex {
  if (!constructorAbi || constructorAbi.inputs.length === 0) {
    return creationBytecode;
  }
  const params = new Map(contract.parameters.map((p) => [p.name, p]));
  const scope: BindingScope = {
    parameters: new Map(contract.parameters.map((p) => [p.name, p.value])),
    addresses: resolvedAddresses,
    externalAddresses,
    deployer,
  };
  const args = constructorAbi.inputs.map((inp) => {
    const binding = inp.name !== undefined ? contract.constructorBindings?.[inp.name] : undefined;
    if (binding) return convertArg(resolveBindingValue(binding, scope), inp.type);
    const p = inp.name !== undefined ? params.get(inp.name) : undefined;
    if (!p) {
      throw new ConfigError(
        'UNRESOLVED_CONSTRUCTOR_ARG',
        `Constructor input '${inp.name ?? '<unnamed>'}' for '${contract.logicalId}' has no matching typed binding or resolved parameter`,
      );
    }
    return convertArg(p.value, inp.type);
  });
  return encodeDeployData({ abi: [constructorAbi] as unknown as Abi, bytecode: creationBytecode, args });
}

export function convertArg(value: ResolvedBindingValue, abiType: string): unknown {
  if (abiType.endsWith('[]')) {
    if (!Array.isArray(value)) throw new ConfigError('ABI_BINDING_TYPE_MISMATCH', `Expected array for ABI type '${abiType}'`);
    return value.map((item) => convertArg(item, abiType.slice(0, -2)));
  }
  if (abiType === 'bool') {
    if (typeof value === 'boolean') return value;
    return value === 'true' || value === '1';
  }
  if (abiType === 'address') return value as Address;
  if (abiType.startsWith('bytes')) return value as Hex;
  if (abiType.startsWith('string')) return String(value);
  if (abiType.startsWith('uint') || abiType.startsWith('int')) {
    return typeof value === 'bigint' ? value : BigInt(String(value));
  }
  return value;
}

function paramsToRecord(params: ResolvedParameter[]): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const p of params) out[p.name] = p.value;
  return out;
}

async function verifyRuntimeCode(
  transport: RpcTransport,
  address: Address,
  expectedRuntime: string,
  linkReferences: Record<string, Record<string, Array<{ start: number; length: number }>>> | undefined,
  immutableReferences: Record<string, Array<{ start: number; length: number }>> | undefined,
  libraryBindings: Record<string, string> | undefined,
  resolvedAddresses: Record<string, Address>,
  approvedLibraryIds: string[],
): Promise<void> {
  const code = await transport.getCode(address);
  if (!code || code === '0x') {
    throw new ConfigError('RUNTIME_CODE_MISSING', `No runtime code at ${address} after deployment`);
  }
  if (!runtimeMatchesLinked(expectedRuntime, code, linkReferences, immutableReferences,
    libraryBindings, resolvedAddresses, approvedLibraryIds)) {
    throw new ConfigError(
      'RUNTIME_CODE_MISMATCH',
      `Runtime code at ${address} does not match the expected artifact bytecode`,
    );
  }
}

type LinkReferences = Record<string, Record<string, Array<{ start: number; length: number }>>> | undefined;

export function libraryReferenceIds(...referenceSets: LinkReferences[]): string[] {
  return [...new Set(referenceSets.flatMap((references) => Object.entries(references ?? {}).flatMap(([sourcePath, libraries]) =>
    Object.keys(libraries).map((name) => `${sourcePath}:${name}`))))].sort();
}

export function assertLibraryBindingIntegrity(
  contract: ResolvedContract,
  creationReferences: LinkReferences,
  runtimeReferences: LinkReferences,
  spec: ResolvedSpec,
  bundle: BundleConsumer,
): void {
  const expected = libraryReferenceIds(creationReferences, runtimeReferences);
  const bindings = contract.libraryBindings ?? {};
  const provided = Object.keys(bindings).sort();
  if (expected.length !== provided.length || expected.some((id, index) => id !== provided[index])) {
    throw new ConfigError('LIBRARY_BINDING_SET_MISMATCH', `Library bindings for '${contract.logicalId}' must exactly match artifact link references`, {
      details: { expected, provided },
    });
  }
  for (const [reference, logicalId] of Object.entries(bindings)) {
    const library = spec.contracts[logicalId];
    if (!library) throw new ConfigError('UNKNOWN_LIBRARY_CONTRACT', `Library '${reference}' targets unknown contract '${logicalId}'`);
    const artifact = bundle.loadArtifact(library.artifactSource, library.artifact.package, library.artifact.version, library.artifactName).artifact;
    const fqn = artifact.fullyQualifiedName ?? `${artifact.sourcePath}:${artifact.contractName}`;
    if (fqn !== reference) {
      throw new ConfigError('LIBRARY_ARTIFACT_IDENTITY_MISMATCH', `Library link '${reference}' targets '${logicalId}' with artifact FQN '${fqn}'`);
    }
  }
}

export async function verifyBoundLibraries(
  contract: ResolvedContract,
  spec: ResolvedSpec,
  bundle: BundleConsumer,
  transport: RpcTransport,
  addresses: Record<string, Address>,
): Promise<void> {
  const verified = new Set<string>();
  const visiting = new Set<string>();
  const verify = async (owner: ResolvedContract): Promise<void> => {
    if (visiting.has(owner.logicalId)) throw new ConfigError('LIBRARY_BINDING_CYCLE', `Library dependency cycle includes '${owner.logicalId}'`);
    if (verified.has(owner.logicalId)) return;
    visiting.add(owner.logicalId);
    for (const logicalId of Object.values(owner.libraryBindings ?? {})) {
      const library = spec.contracts[logicalId];
      if (!library) throw new ConfigError('UNKNOWN_LIBRARY_CONTRACT', `Unknown library contract '${logicalId}'`);
      const libraryArtifact = bundle.loadArtifact(library.artifactSource, library.artifact.package, library.artifact.version, library.artifactName).artifact;
      assertLibraryBindingIntegrity(library, libraryArtifact.linkReferences, libraryArtifact.deployedLinkReferences, spec, bundle);
      await verify(library);
      const address = addresses[logicalId] ?? library.externalAddress as Address | undefined;
      if (!address) throw new ConfigError('UNRESOLVED_LIBRARY_ADDRESS', `Library contract '${logicalId}' has no observed deployment address`);
      const code = await transport.getCode(address);
      if (!code || code === '0x') throw new ConfigError('LIBRARY_RUNTIME_MISSING', `No deployed runtime at library '${logicalId}' (${address})`);
      const approvedIds = libraryReferenceIds(libraryArtifact.linkReferences, libraryArtifact.deployedLinkReferences);
      if (!runtimeMatchesLinked(libraryArtifact.deployedBytecode, code, libraryArtifact.deployedLinkReferences,
        libraryArtifact.immutableReferences, library.libraryBindings, addresses, approvedIds)) {
        throw new ConfigError('LIBRARY_RUNTIME_MISMATCH', `Runtime at library '${logicalId}' does not match its pinned artifact and linked dependencies`);
      }
    }
    visiting.delete(owner.logicalId);
    verified.add(owner.logicalId);
  };
  await verify(contract);
}

export function runtimeMatchesLinked(
  expectedRuntime: string,
  observedRuntime: string,
  linkReferences: LinkReferences,
  immutableReferences: Record<string, Array<{ start: number; length: number }>> | undefined,
  libraryBindings: Record<string, string> | undefined,
  resolvedAddresses: Record<string, Address>,
  approvedLibraryIds: string[] = libraryReferenceIds(linkReferences),
): boolean {
  const linkedRuntime = linkBytecode(expectedRuntime, linkReferences, libraryBindings, resolvedAddresses, approvedLibraryIds);
  return runtimeMatches(linkedRuntime, observedRuntime, Object.values(immutableReferences ?? {}).flat());
}

/** Replace every compiler-declared library slot with its explicitly bound, observed address. */
export function linkBytecode(
  bytecode: string,
  references: LinkReferences,
  bindings: Record<string, string> | undefined,
  resolvedAddresses: Record<string, Address>,
  approvedReferenceIds: string[] = libraryReferenceIds(references),
): Hex {
  const slots = Object.entries(references ?? {}).flatMap(([sourcePath, libraries]) =>
    Object.entries(libraries).flatMap(([libraryName, locations]) => locations.map((location) => ({
      id: `${sourcePath}:${libraryName}`,
      ...location,
    }))));
  const bindingMap = bindings ?? {};
  const expectedIds = [...new Set(approvedReferenceIds)].sort();
  const providedIds = Object.keys(bindingMap).sort();
  if (expectedIds.length !== providedIds.length || expectedIds.some((id, index) => id !== providedIds[index])) {
    throw new ConfigError('LIBRARY_BINDING_SET_MISMATCH', 'Library bindings must exactly match the artifact link references', {
      details: { expected: expectedIds, provided: providedIds },
    });
  }
  let linked = bytecode.replace(/^0x/i, '').toLowerCase();
  if (!/^[0-9a-f_$]+$/.test(linked)) throw new ConfigError('INVALID_CREATION_BYTECODE', 'Artifact bytecode contains invalid characters');
  const occupied = new Set<number>();
  for (const slot of slots) {
    if (!Number.isInteger(slot.start) || !Number.isInteger(slot.length) || slot.start < 0 || slot.length !== 20) {
      throw new ConfigError('INVALID_LIBRARY_LINK_REFERENCE', `Invalid link location for '${slot.id}'`);
    }
    const address = resolvedAddresses[bindingMap[slot.id]!];
    if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
      throw new ConfigError('UNRESOLVED_LIBRARY_ADDRESS', `Library '${slot.id}' has no resolved address for '${bindingMap[slot.id]}'`);
    }
    const start = slot.start * 2;
    const end = start + slot.length * 2;
    if (end > linked.length) throw new ConfigError('INVALID_LIBRARY_LINK_REFERENCE', `Link location for '${slot.id}' exceeds bytecode length`);
    for (let i = start; i < end; i++) {
      if (occupied.has(i)) throw new ConfigError('OVERLAPPING_LIBRARY_LINK_REFERENCES', `Link locations overlap at byte ${Math.floor(i / 2)}`);
      occupied.add(i);
    }
    const replacement = address.slice(2).toLowerCase();
    const current = linked.slice(start, end);
    if (current.includes('$') && !/^__\$[0-9a-f]{34}\$__$/.test(current)) {
      throw new ConfigError('INVALID_LIBRARY_PLACEHOLDER', `Malformed compiler placeholder at '${slot.id}'`);
    }
    if (!current.includes('$') && current !== replacement) {
      throw new ConfigError('LIBRARY_LINK_TARGET_MISMATCH', `Linked bytecode at '${slot.id}' does not match its selected address`);
    }
    linked = `${linked.slice(0, start)}${replacement}${linked.slice(end)}`;
  }
  return `0x${linked}` as Hex;
}

/** Compare all byte positions except artifact-declared link/immutable ranges. */
export function runtimeMatches(
  expected: string,
  observed: string,
  variableRanges: Array<{ start: number; length: number }>,
): boolean {
  const expectedBytes = normalizeBytecode(expected);
  const observedBytes = normalizeBytecode(observed);
  if (expectedBytes.length !== observedBytes.length) return false;
  const ignored = new Set<number>();
  for (const { start, length } of variableRanges) {
    for (let offset = start * 2; offset < (start + length) * 2; offset++) ignored.add(offset);
  }
  for (let i = 0; i < expectedBytes.length; i++) {
    if (!ignored.has(i) && expectedBytes[i] !== observedBytes[i]) return false;
  }
  return true;
}

async function waitReceipt(transport: RpcTransport, hash: Hex, timeoutMs: number): Promise<TransactionReceipt> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const receipt = await transport.getTransactionReceipt(hash);
    if (receipt) return receipt;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new ConfigError(
    'DEPLOY_RECEIPT_TIMEOUT',
    `No receipt for transaction ${hash} within ${timeoutMs}ms; the transaction may still be pending`,
    { details: { transactionHash: hash, timeoutMs } },
  );
}
