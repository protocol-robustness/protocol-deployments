import { decodeFunctionResult, encodeFunctionData, keccak256, parseAbi, toFunctionSelector, type Address, type Hex } from 'viem';
import { RpcTransport } from '../runtime/transport';

export const circleFiatTokenProxyAbi = parseAbi([
  'function implementation() view returns (address)',
  'function admin() view returns (address)',
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function paused() view returns (bool)',
  'function owner() view returns (address)',
  'function masterMinter() view returns (address)',
  'function pauser() view returns (address)',
  'function blacklister() view returns (address)',
  'function rescuer() view returns (address)',
  'function isBlacklisted(address account) view returns (bool)',
  'function balanceOf(address account) view returns (uint256)',
  'function allowance(address owner,address spender) view returns (uint256)',
]);

async function read<T>(transport: RpcTransport, address: Address, functionName: string, blockHash: Hex, args: readonly unknown[] = []): Promise<{ raw: Hex; decoded: T }> {
  const data = encodeFunctionData({ abi: circleFiatTokenProxyAbi, functionName: functionName as never, args: args as never });
  const raw = await transport.callAtBlockHash({ to: address, data }, blockHash);
  return { raw, decoded: decodeFunctionResult({ abi: circleFiatTokenProxyAbi, functionName: functionName as never, data: raw }) as T };
}

/**
 * Observe Circle FiatTokenProxy using its named implementation/admin getters,
 * and observe the delegated FiatToken role and operational getters. No generic
 * ERC-1967 slot convention is assumed.
 */
export type CircleFundingCheckV1 = { id: string; owner: Address; spender: Address; requiredAmount: string };

export async function observeCircleUsdcAtBlock(input: { transport: RpcTransport; address: Address; blockHash: Hex; accountsToCheck?: Address[]; fundingChecks?: CircleFundingCheckV1[] }) {
  const proxyCode = await input.transport.getCodeAtBlockHash(input.address, input.blockHash);
  if (!proxyCode || proxyCode === '0x') throw new Error('CIRCLE_USDC_PROXY_CODE_MISSING');
  const [implementationRead, adminRead, nameRead, symbolRead, decimalsRead, pausedRead, ownerRead, masterMinterRead, pauserRead, blacklisterRead, rescuerRead] = await Promise.all([
    read<Address>(input.transport, input.address, 'implementation', input.blockHash),
    read<Address>(input.transport, input.address, 'admin', input.blockHash),
    read<string>(input.transport, input.address, 'name', input.blockHash),
    read<string>(input.transport, input.address, 'symbol', input.blockHash),
    read<number>(input.transport, input.address, 'decimals', input.blockHash),
    read<boolean>(input.transport, input.address, 'paused', input.blockHash),
    read<Address>(input.transport, input.address, 'owner', input.blockHash),
    read<Address>(input.transport, input.address, 'masterMinter', input.blockHash),
    read<Address>(input.transport, input.address, 'pauser', input.blockHash),
    read<Address>(input.transport, input.address, 'blacklister', input.blockHash),
    read<Address>(input.transport, input.address, 'rescuer', input.blockHash),
  ]);
  const accounts = input.accountsToCheck ?? [];
  if (new Set(accounts.map((account) => account.toLowerCase())).size !== accounts.length || accounts.some((account) => !/^0x[0-9a-fA-F]{40}$/.test(account))) throw new Error('CIRCLE_USDC_BLACKLIST_ACCOUNT_SELECTION_INVALID');
  const blacklistReads = await Promise.all(accounts.map(async (account) => ({
    account: account.toLowerCase(),
    ...(await read<boolean>(input.transport, input.address, 'isBlacklisted', input.blockHash, [account])),
  })));
  const fundingChecks = input.fundingChecks ?? [];
  if (new Set(fundingChecks.map((check) => check.id)).size !== fundingChecks.length || fundingChecks.some((check) => !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(check.id) || !/^0x[0-9a-fA-F]{40}$/.test(check.owner) || !/^0x[0-9a-fA-F]{40}$/.test(check.spender) || !/^(0|[1-9][0-9]*)$/.test(check.requiredAmount))) throw new Error('CIRCLE_USDC_FUNDING_CHECK_SELECTION_INVALID');
  const fundingReads = await Promise.all(fundingChecks.map(async (check) => {
    const [balanceRead, allowanceRead] = await Promise.all([
      read<bigint>(input.transport, input.address, 'balanceOf', input.blockHash, [check.owner]),
      read<bigint>(input.transport, input.address, 'allowance', input.blockHash, [check.owner, check.spender]),
    ]);
    const requiredAmount = BigInt(check.requiredAmount);
    return {
      id: check.id,
      owner: check.owner.toLowerCase(),
      spender: check.spender.toLowerCase(),
      requiredAmount: check.requiredAmount,
      balance: balanceRead.decoded.toString(),
      allowance: allowanceRead.decoded.toString(),
      balanceSufficient: balanceRead.decoded >= requiredAmount,
      allowanceSufficient: allowanceRead.decoded >= requiredAmount,
      balanceRaw: balanceRead.raw,
      allowanceRaw: allowanceRead.raw,
    };
  }));
  const implementation = implementationRead.decoded.toLowerCase() as Address;
  const implementationCode = await input.transport.getCodeAtBlockHash(implementation, input.blockHash);
  if (!implementationCode || implementationCode === '0x') throw new Error('CIRCLE_USDC_IMPLEMENTATION_CODE_MISSING');
  const addresses = { admin: adminRead.decoded, owner: ownerRead.decoded, masterMinter: masterMinterRead.decoded, pauser: pauserRead.decoded, blacklister: blacklisterRead.decoded, rescuer: rescuerRead.decoded };
  for (const [role, address] of Object.entries(addresses)) if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new Error(`CIRCLE_USDC_ROLE_ADDRESS_INVALID:${role}`);
  const selectors = Object.fromEntries(circleFiatTokenProxyAbi.map((item) => item.type === 'function' ? [item.name, toFunctionSelector(item)] : []).filter((entry) => entry.length > 0));
  const raw = {
    proxyCode, implementationRaw: implementationRead.raw, implementationCode,
    adminRaw: adminRead.raw, nameRaw: nameRead.raw, symbolRaw: symbolRead.raw, decimalsRaw: decimalsRead.raw, pausedRaw: pausedRead.raw,
    ownerRaw: ownerRead.raw, masterMinterRaw: masterMinterRead.raw, pauserRaw: pauserRead.raw, blacklisterRaw: blacklisterRead.raw, rescuerRaw: rescuerRead.raw,
    blacklistAccountReads: blacklistReads.map(({ account, raw }) => ({ account, raw })),
    fundingCheckReads: fundingReads.map(({ id, balanceRaw, allowanceRaw }) => ({ id, balanceRaw, allowanceRaw })),
  };
  const facts = {
    proxyCodeHash: keccak256(proxyCode), implementation, implementationCodeHash: keccak256(implementationCode),
    name: nameRead.decoded, symbol: symbolRead.decoded, decimals: Number(decimalsRead.decoded), paused: pausedRead.decoded,
    proxyUpgradeAdministrator: addresses.admin.toLowerCase(), tokenOwner: addresses.owner.toLowerCase(), masterMinter: addresses.masterMinter.toLowerCase(),
    pauser: addresses.pauser.toLowerCase(), blacklister: addresses.blacklister.toLowerCase(), rescuer: addresses.rescuer.toLowerCase(),
    transferBehavior: 'requires-transaction-level-test', blacklistCapability: 'present; account-specific status requires selected account',
    accountsToCheck: blacklistReads.map(({ account }) => account), blacklistStatus: Object.fromEntries(blacklistReads.map(({ account, decoded }) => [account, decoded])),
    blacklistSelectionResolved: blacklistReads.length > 0,
    fundingChecks: Object.fromEntries(fundingReads.map(({ id, balanceRaw: _balanceRaw, allowanceRaw: _allowanceRaw, ...check }) => [id, check])),
    fundingChecksSelectionResolved: fundingReads.length > 0,
    implementationAuthority: addresses.admin.toLowerCase(), authorityRolesObserved: true,
  };
  return {
    method: 'block-hash-pinned Circle FiatTokenProxy implementation()/admin() + delegated FiatToken roles and ERC20 operational getters',
    parameters: { selectors, proxyImplementationDiscovery: 'Circle FiatTokenProxy.implementation()', proxyAdminDiscovery: 'Circle AdminUpgradeabilityProxy.admin()' },
    raw, facts,
  };
}
