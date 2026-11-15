import { getAddress, keccak256, type Address, type Hex } from 'viem';

/**
 * Keyless policy checks for a future host-side Monad broker.
 *
 * This module deliberately has no envsec, keyring, RPC, socket, signing, or
 * broadcasting code. A host broker may use it as one input to its own policy,
 * but passing these checks is not authorization to sign.
 */
export const MONAD_TESTNET_CHAIN_ID = 10_143;
export const MONAD_BROKER_POLICY_VERSION = 'monad-host-broker-policy/v1' as const;

export type BrokerRole = 'deployment' | 'operator' | 'successor';

export interface BrokerTransactionRequest {
  role: BrokerRole;
  chainId: number;
  to: string | null;
  value: string;
  data: string;
  nonce: number;
  gasLimit: string;
  maxFeePerGas: string;
  maxPriorityFeePerGas: string;
}

export interface BrokerPolicyEntry {
  id: string;
  role: BrokerRole;
  /** null means contract creation; otherwise an exact destination. */
  to: Address | null;
  value: '0';
  dataHash: Hex;
  nonce: number;
  gasLimit: string;
  maxFeePerGas: string;
  maxPriorityFeePerGas: string;
  /** Required for successor operations; approval must bind the full request. */
  humanApprovalDigest?: Hex;
}

export interface MonadBrokerPolicy {
  version: typeof MONAD_BROKER_POLICY_VERSION;
  chainId: typeof MONAD_TESTNET_CHAIN_ID;
  maxTransactionGas: string;
  maxTotalGas: string;
  entries: BrokerPolicyEntry[];
}

export type PolicyCheck =
  | { ok: true; entryId: string; requestDigest: Hex }
  | { ok: false; reason: string };

const UINT = /^(0|[1-9][0-9]*)$/;
const HASH = /^0x[0-9a-fA-F]{64}$/;
const ADDRESS = /^0x[0-9a-fA-F]{40}$/;
const DATA = /^0x(?:[0-9a-fA-F]{2})*$/;

function validUint(value: string): boolean {
  return UINT.test(value);
}

function requestDigest(request: BrokerTransactionRequest): Hex {
  const to = request.to === null ? null : getAddress(request.to).toLowerCase();
  const canonical = JSON.stringify({
    role: request.role,
    chainId: request.chainId,
    to,
    value: request.value,
    dataHash: keccak256(request.data as Hex).toLowerCase(),
    nonce: request.nonce,
    gasLimit: request.gasLimit,
    maxFeePerGas: request.maxFeePerGas,
    maxPriorityFeePerGas: request.maxPriorityFeePerGas,
  });
  return keccak256(`0x${Buffer.from(canonical, 'utf8').toString('hex')}`);
}

/** Validate policy shape and enforce the aggregate gas ceiling before serving requests. */
export function validateMonadBrokerPolicy(policy: MonadBrokerPolicy): string[] {
  const errors: string[] = [];
  if (typeof policy !== 'object' || policy === null || Array.isArray(policy)) {
    return ['invalid-policy'];
  }
  if (policy.version !== MONAD_BROKER_POLICY_VERSION) errors.push('unsupported-policy-version');
  if (policy.chainId !== MONAD_TESTNET_CHAIN_ID) errors.push('wrong-policy-chain');
  if (!validUint(policy.maxTransactionGas) || BigInt(policy.maxTransactionGas) === 0n) errors.push('invalid-transaction-gas-cap');
  if (!validUint(policy.maxTotalGas) || BigInt(policy.maxTotalGas) === 0n) errors.push('invalid-total-gas-cap');
  if (!Array.isArray(policy.entries) || policy.entries.length === 0) return [...errors, 'empty-allowlist'];

  const ids = new Set<string>();
  let totalGas = 0n;
  for (const [index, entry] of policy.entries.entries()) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      errors.push(`invalid-entry:${index}`);
      continue;
    }
    if (!entry.id || ids.has(entry.id)) errors.push('missing-or-duplicate-entry-id');
    ids.add(entry.id);
    if (!['deployment', 'operator', 'successor'].includes(entry.role)) errors.push(`unknown-role:${entry.id}`);
    if (entry.to !== null && !ADDRESS.test(entry.to)) errors.push(`invalid-destination:${entry.id}`);
    if (!HASH.test(entry.dataHash)) errors.push(`invalid-data-hash:${entry.id}`);
    if (entry.value !== '0') errors.push(`nonzero-value:${entry.id}`);
    if (!Number.isSafeInteger(entry.nonce) || entry.nonce < 0) errors.push(`invalid-nonce:${entry.id}`);
    if (!validUint(entry.gasLimit) || BigInt(entry.gasLimit) === 0n) errors.push(`invalid-gas-limit:${entry.id}`);
    else {
      const gas = BigInt(entry.gasLimit);
      totalGas += gas;
      if (validUint(policy.maxTransactionGas) && gas > BigInt(policy.maxTransactionGas)) errors.push(`entry-gas-cap-exceeded:${entry.id}`);
    }
    if (!validUint(entry.maxFeePerGas) || !validUint(entry.maxPriorityFeePerGas)) errors.push(`invalid-fee:${entry.id}`);
    else if (BigInt(entry.maxPriorityFeePerGas) > BigInt(entry.maxFeePerGas)) errors.push(`invalid-priority-fee:${entry.id}`);
    if (entry.role === 'deployment' && entry.to !== null) errors.push(`deployment-must-create-contract:${entry.id}`);
    if (entry.role !== 'deployment' && entry.to === null) errors.push(`operation-must-target-contract:${entry.id}`);
    if (entry.role === 'successor' && (!entry.humanApprovalDigest || !HASH.test(entry.humanApprovalDigest))) {
      errors.push(`successor-approval-digest-required:${entry.id}`);
    }
  }
  if (validUint(policy.maxTotalGas) && totalGas > BigInt(policy.maxTotalGas)) errors.push('aggregate-gas-cap-exceeded');
  return errors;
}

/** Validate one request against an immutable, host-controlled exact allowlist. */
export function checkMonadBrokerRequest(
  request: BrokerTransactionRequest,
  policy: MonadBrokerPolicy,
  approvedSuccessorDigests: ReadonlySet<string> = new Set(),
): PolicyCheck {
  if (typeof request !== 'object' || request === null || Array.isArray(request)) {
    return { ok: false, reason: 'invalid-request' };
  }
  if (validateMonadBrokerPolicy(policy).length > 0) {
    return { ok: false, reason: 'unsupported-policy-or-chain' };
  }
  if (request.chainId !== MONAD_TESTNET_CHAIN_ID) return { ok: false, reason: 'wrong-chain' };
  if (!['deployment', 'operator', 'successor'].includes(request.role)) return { ok: false, reason: 'unknown-role' };
  if (request.role === 'deployment' && request.to !== null) return { ok: false, reason: 'deployment-must-create-contract' };
  if (request.role !== 'deployment' && request.to === null) return { ok: false, reason: 'operation-must-target-contract' };
  if (request.to !== null && !ADDRESS.test(request.to)) return { ok: false, reason: 'invalid-destination' };
  if (!DATA.test(request.data)) return { ok: false, reason: 'invalid-calldata' };
  if (request.value !== '0') return { ok: false, reason: 'nonzero-value' };
  if (!Number.isSafeInteger(request.nonce) || request.nonce < 0) return { ok: false, reason: 'invalid-nonce' };
  for (const quantity of [request.gasLimit, request.maxFeePerGas, request.maxPriorityFeePerGas]) {
    if (!validUint(quantity)) return { ok: false, reason: 'invalid-quantity' };
  }
  if (BigInt(request.gasLimit) > BigInt(policy.maxTransactionGas)) return { ok: false, reason: 'transaction-gas-cap-exceeded' };
  if (BigInt(request.maxPriorityFeePerGas) > BigInt(request.maxFeePerGas)) return { ok: false, reason: 'priority-fee-exceeds-max-fee' };

  let digest: Hex;
  try {
    digest = requestDigest(request);
  } catch {
    return { ok: false, reason: 'request-canonicalization-failed' };
  }
  const entry = policy.entries.find((candidate) => {
    if (candidate.role !== request.role || candidate.nonce !== request.nonce) return false;
    if (candidate.to === null ? request.to !== null : request.to === null || candidate.to.toLowerCase() !== getAddress(request.to).toLowerCase()) return false;
    return candidate.value === request.value
      && candidate.dataHash.toLowerCase() === keccak256(request.data as Hex).toLowerCase()
      && candidate.gasLimit === request.gasLimit
      && candidate.maxFeePerGas === request.maxFeePerGas
      && candidate.maxPriorityFeePerGas === request.maxPriorityFeePerGas;
  });
  if (!entry) return { ok: false, reason: 'request-not-in-approved-allowlist' };
  if (entry.role === 'successor') {
    if (!entry.humanApprovalDigest || entry.humanApprovalDigest.toLowerCase() !== digest.toLowerCase()) {
      return { ok: false, reason: 'successor-approval-not-bound-to-request' };
    }
    if (!approvedSuccessorDigests.has(digest.toLowerCase())) return { ok: false, reason: 'successor-approval-missing' };
  }
  return { ok: true, entryId: entry.id, requestDigest: digest };
}
