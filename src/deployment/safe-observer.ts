import {
  decodeFunctionResult,
  encodeFunctionData,
  parseAbi,
  toFunctionSelector,
  type Address,
  type Hex,
} from 'viem';
import { keccak256 } from 'viem';
import { RpcTransport } from '../runtime/transport';

export const safeInspectionAbi = parseAbi([
  'function masterCopy() view returns (address)',
  'function getOwners() view returns (address[])',
  'function getThreshold() view returns (uint256)',
  'function getModulesPaginated(address start,uint256 pageSize) view returns (address[] array,address next)',
  'function VERSION() view returns (string)',
]);
const SENTINEL = '0x0000000000000000000000000000000000000001' as Address;
const ZERO = '0x0000000000000000000000000000000000000000' as Address;
const GUARD_SLOT = BigInt('0x4a204f620c8c5ccdca3fd54d003badd85ba500436a431f0cbda4f558c93c34c8');
const FALLBACK_HANDLER_SLOT = BigInt('0x6c9a6c4a39284e37ed1cf53d337577d14212a4870fb976a4366c693b939918d5');
const PAGE_SIZE = 100n;
const MAX_MODULE_PAGES = 64;
const SELECTORS = Object.fromEntries(safeInspectionAbi.map((item) => [item.name, toFunctionSelector(item)])) as Record<string, Hex>;

function decode<T>(functionName: string, data: Hex): T {
  return decodeFunctionResult({ abi: safeInspectionAbi, functionName: functionName as never, data }) as T;
}

function validAddress(value: string): value is Address {
  return /^0x[0-9a-fA-F]{40}$/.test(value);
}

function addressFromStorageWord(value: Hex): Address {
  if (BigInt(value) >> 160n !== 0n) throw new Error('SAFE_AUTHORITY_STORAGE_ADDRESS_MALFORMED');
  return `0x${value.slice(-40)}`.toLowerCase() as Address;
}

function canonicalAddresses(values: string[], label: string): Address[] {
  if (values.some((value) => !validAddress(value) || value.toLowerCase() === ZERO)) throw new Error(`SAFE_INVALID_${label.toUpperCase()}`);
  const normalized = values.map((value) => value.toLowerCase());
  if (new Set(normalized).size !== values.length) throw new Error(`SAFE_DUPLICATE_${label.toUpperCase()}`);
  return values.map((value) => value.toLowerCase() as Address);
}

/** Read Safe authority through the pinned proxy and versioned Safe interfaces. */
export async function observeSafeAuthorityAtBlock(input: {
  transport: RpcTransport;
  address: Address;
  blockHash: Hex;
}): Promise<{ method: string; parameters: Record<string, unknown>; raw: Record<string, unknown>; facts: Record<string, unknown> }> {
  const proxyCode = await input.transport.getCodeAtBlockHash(input.address, input.blockHash);
  if (!proxyCode || proxyCode === '0x') throw new Error('SAFE_PROXY_CODE_MISSING');
  const proxyCodeHash = keccak256(proxyCode);
  const call = async (to: Address, functionName: string, args: readonly unknown[] = []): Promise<Hex> => {
    const data = encodeFunctionData({ abi: safeInspectionAbi, functionName: functionName as never, args: args as never });
    return input.transport.callAtBlockHash({ to, data }, input.blockHash);
  };

  const singletonObserved = decode<Address>('masterCopy', await call(input.address, 'masterCopy'));
  if (!validAddress(singletonObserved) || singletonObserved.toLowerCase() === ZERO || singletonObserved.toLowerCase() === input.address.toLowerCase()) throw new Error('SAFE_SINGLETON_POINTER_INVALID');
  const singleton = singletonObserved.toLowerCase() as Address;
  const singletonCode = await input.transport.getCodeAtBlockHash(singleton, input.blockHash);
  if (!singletonCode || singletonCode === '0x') throw new Error('SAFE_SINGLETON_CODE_MISSING');
  const singletonCodeHash = keccak256(singletonCode);

  const version = decode<string>('VERSION', await call(singleton, 'VERSION'));
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version);
  if (!match || Number(match[1]) !== 1 || Number(match[2]) < 3) throw new Error(`SAFE_VERSION_UNSUPPORTED:${version}`);

  const owners = canonicalAddresses(decode<Address[]>('getOwners', await call(input.address, 'getOwners')), 'owners');
  const threshold = decode<bigint>('getThreshold', await call(input.address, 'getThreshold'));
  if (threshold < 1n || threshold > BigInt(owners.length)) throw new Error(`SAFE_THRESHOLD_INVALID:${threshold}:${owners.length}`);

  const modules: Address[] = [];
  const cursors = new Set<string>();
  let cursor = SENTINEL;
  let pages = 0;
  while (true) {
    if (++pages > MAX_MODULE_PAGES) throw new Error('SAFE_MODULE_PAGINATION_LIMIT');
    const cursorKey = cursor.toLowerCase();
    if (cursors.has(cursorKey)) throw new Error('SAFE_MODULE_PAGINATION_CYCLE');
    cursors.add(cursorKey);
    const encoded = encodeFunctionData({ abi: safeInspectionAbi, functionName: 'getModulesPaginated', args: [cursor, PAGE_SIZE] });
    const result = decode<readonly [Address[], Address]>('getModulesPaginated', await input.transport.callAtBlockHash({ to: input.address, data: encoded }, input.blockHash));
    const pageModules = canonicalAddresses([...result[0]], 'modules');
    const next = result[1];
    if (!validAddress(next)) throw new Error('SAFE_MODULE_CURSOR_INVALID');
    modules.push(...pageModules);
    if (next.toLowerCase() === SENTINEL) break;
    if (pageModules.length === 0 || next.toLowerCase() === cursorKey) throw new Error('SAFE_MODULE_PAGINATION_INCOMPLETE');
    cursor = next;
  }
  if (new Set(modules.map((module) => module.toLowerCase())).size !== modules.length) throw new Error('SAFE_DUPLICATE_MODULES');

  const guardSlotRaw = await input.transport.getStorageAtBlockHash(input.address, GUARD_SLOT, input.blockHash);
  const fallbackSlotRaw = await input.transport.getStorageAtBlockHash(input.address, FALLBACK_HANDLER_SLOT, input.blockHash);
  if (!guardSlotRaw || !/^0x[0-9a-fA-F]{64}$/.test(guardSlotRaw) || !fallbackSlotRaw || !/^0x[0-9a-fA-F]{64}$/.test(fallbackSlotRaw)) throw new Error('SAFE_AUTHORITY_STORAGE_READ_INVALID');
  const guard = addressFromStorageWord(guardSlotRaw);
  const fallbackHandler = addressFromStorageWord(fallbackSlotRaw);

  const facts = {
    proxyCodeHash,
    singleton,
    singletonCodeHash,
    version,
    owners,
    threshold: threshold.toString(),
    modules,
    guard,
    fallbackHandler,
    moduleEnumerationComplete: true,
    inspectionInterfaceVersion: 'safe-proxy-and-safe-1.3-plus.v1',
    authorityStorageLayout: 'safe-guard-manager-and-fallback-manager-slots.v1',
  };
  return {
    method: 'block-hash-pinned SafeProxy.masterCopy + Safe.VERSION/getOwners/getThreshold/getModulesPaginated + SafeStorage guard/fallback slots',
    parameters: { proxy: input.address, pageSize: PAGE_SIZE.toString(), selectors: SELECTORS, guardSlot: `0x${GUARD_SLOT.toString(16)}`, fallbackHandlerSlot: `0x${FALLBACK_HANDLER_SLOT.toString(16)}` },
    raw: { proxyCode, singletonCode, owners, threshold: threshold.toString(), modules, guardSlotRaw, fallbackSlotRaw, guard, fallbackHandler, version },
    facts,
  };
}

export const safeInspectionConstants = { sentinel: SENTINEL, zero: ZERO, pageSize: PAGE_SIZE, maxModulePages: MAX_MODULE_PAGES, guardSlot: GUARD_SLOT, fallbackHandlerSlot: FALLBACK_HANDLER_SLOT } as const;
