import { execFileSync, spawnSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { createPublicClient, createWalletClient, http, type Address, type Hex } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { AnvilRuntime } from '../src/runtime/anvil';
import { observeBaseProRataDependencies } from '../src/deployment/base-pro-rata-observer';
import { observeSafeAuthorityAtBlock } from '../src/deployment/safe-observer';
import { observeSp1GatewayRouteAtBlock } from '../src/deployment/sp1-observer';
import { observePrfContractAtBlock } from '../src/deployment/prf-graph-observer';
import { createHash } from 'crypto';

const fixtureRoot = path.resolve(__dirname, 'fixtures/dqi-circle-proxy');
const profilePath = path.resolve(__dirname, '../config/pro-rata-v2-entitlement/base-sepolia.profile.json');
const localTestKey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
const localSpenderTestKey = '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d';
const available = spawnSync('forge', ['--version'], { stdio: 'ignore' }).status === 0;
const running: AnvilRuntime[] = [];
let port = 23000 + (process.pid % 20000);

async function deployContract(client: ReturnType<typeof createWalletClient>, publicClient: ReturnType<typeof createPublicClient>, artifact: any, args: unknown[] = []): Promise<Address> {
  const hash = await client.deployContract({ abi: artifact.abi, bytecode: artifact.bytecode.object, args } as any);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (!receipt.contractAddress) throw new Error('FIXTURE_DEPLOYMENT_ADDRESS_MISSING');
  return receipt.contractAddress;
}

function artifact(name: string): any {
  return JSON.parse(fs.readFileSync(path.join(fixtureRoot, `out/CircleProxyFixture.sol/${name}.json`), 'utf8'));
}

describe('Circle-specific proxy observation on local EVM', () => {
  afterEach(async () => {
    for (const anvil of running.splice(0)) await anvil.stop().catch(() => {});
  });

  it.skipIf(!available)('follows implementation() when the pointer is in non-ERC-1967 storage and reads token state at one pinned hash', async () => {
    execFileSync('forge', ['build', '--root', fixtureRoot, '--offline'], { stdio: 'pipe' });
    const implementationArtifact = JSON.parse(fs.readFileSync(path.join(fixtureRoot, 'out/CircleProxyFixture.sol/CircleImplementationFixture.json'), 'utf8'));
    const proxyArtifact = JSON.parse(fs.readFileSync(path.join(fixtureRoot, 'out/CircleProxyFixture.sol/CircleProxyFixture.json'), 'utf8'));
    const anvil = new AnvilRuntime({ port: port++, chainId: 84532, silent: true });
    running.push(anvil);
    await anvil.start();
    const chain = { id: 84532, name: 'Base Sepolia local fixture', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: [anvil.url] } } } as const;
    const account = privateKeyToAccount(localTestKey);
    const wallet = createWalletClient({ account, chain, transport: http(anvil.url) });
    const publicClient = createPublicClient({ chain, transport: http(anvil.url) });
    const implementation = await deployContract(wallet, publicClient, implementationArtifact);
    const admin = '0x00000000000000000000000000000000000000a6' as Address;
    const proxy = await deployContract(wallet, publicClient, proxyArtifact, [implementation, admin]);
    const observedBlock = await anvil.rpc.getBlock();
    const slotZero = await anvil.rpc.getStorageAtBlockHash(proxy, 0n, observedBlock.hash);
    expect(slotZero?.toLowerCase()).toBe(`0x${implementation.slice(2).toLowerCase().padStart(64, '0')}`);

    const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const token = profile.dependencyInventory.dependencies.find((dependency: any) => dependency.logicalId === 'operation-token');
    const transitiveImplementation = profile.dependencyInventory.dependencies.find((dependency: any) => dependency.logicalId === 'circle-usdc-implementation-transitive');
    token.address = proxy;
    transitiveImplementation.address = implementation;
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dqi-circle-profile-'));
    try {
      const selectedProfile = path.join(temp, 'profile.json');
      fs.writeFileSync(selectedProfile, JSON.stringify(profile));
      const bundle = await observeBaseProRataDependencies({ profilePath: selectedProfile, transport: anvil.rpc, rpcSourceId: 'local-anvil-fixture', operation: 'PLAN' }) as any;
      const observation = bundle.observations.find((entry: any) => entry.dependencyId === 'operation-token');
      expect(observation.outcome).toBe('success');
      expect(observation.facts).toMatchObject({ implementation, proxyUpgradeAdministrator: admin, implementationAuthority: admin, tokenOwner: '0x00000000000000000000000000000000000000a1', masterMinter: '0x00000000000000000000000000000000000000a2', pauser: '0x00000000000000000000000000000000000000a3', blacklister: '0x00000000000000000000000000000000000000a4', rescuer: '0x00000000000000000000000000000000000000a5', name: 'USD Coin', symbol: 'USDC', decimals: 6, paused: false, blacklistSelectionResolved: false });
      expect(observation.facts.transferBehavior).toBe('requires-transaction-level-test');
      const tokenDecision=bundle.decisions.find((entry:any)=>entry.dependencyId==='operation-token');
      expect(tokenDecision.findings.some((finding:any)=>finding.code==='CAPABILITY_MISSING:tokenBehaviorQualified')).toBe(true);
      expect(observation.method).toContain('Circle FiatTokenProxy implementation()/admin()');
      expect(observation.observedAt).toEqual({ blockNumber: observedBlock.number.toString(), blockHash: observedBlock.hash });
      expect(bundle.canonicalAtRecheck).toBe(true);

      const selectedAccount = '0x00000000000000000000000000000000000000b1' as Address;
      const blacklistHash = await wallet.writeContract({ address: proxy, abi: implementationArtifact.abi, functionName: 'setBlacklisted', args: [selectedAccount, true] } as any);
      await publicClient.waitForTransactionReceipt({ hash: blacklistHash });
      const blacklistBlock = await anvil.rpc.getBlock();
      const accountObservation = await observeBaseProRataDependencies({ profilePath: selectedProfile, transport: anvil.rpc, rpcSourceId: 'local-anvil-fixture', operation: 'PLAN', usdcAccountsToCheck: [selectedAccount] }) as any;
      const accountFacts = accountObservation.observations.find((entry: any) => entry.dependencyId === 'operation-token').facts;
      expect(accountFacts).toMatchObject({ blacklistSelectionResolved: true, accountsToCheck: [selectedAccount], blacklistStatus: { [selectedAccount]: true } });
      expect(accountObservation.observedBlock.hash).toBe(blacklistBlock.hash);

      const fundingOwner=account.address as Address;const spender='0x00000000000000000000000000000000000000b3' as Address;
      const setBalanceHash=await wallet.writeContract({address:proxy,abi:implementationArtifact.abi,functionName:'setBalance',args:[fundingOwner,1000n]} as any);await publicClient.waitForTransactionReceipt({hash:setBalanceHash});
      const approveHash=await wallet.writeContract({address:proxy,abi:implementationArtifact.abi,functionName:'approve',args:[spender,800n]} as any);await publicClient.waitForTransactionReceipt({hash:approveHash});
      const capitalObservation=await observeBaseProRataDependencies({profilePath:selectedProfile,transport:anvil.rpc,rpcSourceId:'local-anvil-fixture',operation:'PLAN',usdcFundingChecks:[{id:'fixture-funding',owner:fundingOwner,spender,requiredAmount:'700'}]}) as any;
      const fundingFacts=capitalObservation.observations.find((entry:any)=>entry.dependencyId==='operation-token').facts;
      expect(fundingFacts.fundingChecksSelectionResolved).toBe(true);expect(fundingFacts.fundingChecks['fixture-funding']).toMatchObject({owner:fundingOwner.toLowerCase(),spender:spender.toLowerCase(),requiredAmount:'700',balance:'1000',allowance:'800',balanceSufficient:true,allowanceSufficient:true});
      expect(capitalObservation.observations.find((entry:any)=>entry.dependencyId==='operation-token').observedAt).toEqual({blockNumber:capitalObservation.observedBlock.number,blockHash:capitalObservation.observedBlock.hash});
      const insufficient=await observeBaseProRataDependencies({profilePath:selectedProfile,transport:anvil.rpc,rpcSourceId:'local-anvil-fixture',operation:'PLAN',usdcFundingChecks:[{id:'fixture-funding',owner:fundingOwner,spender,requiredAmount:'900'}]}) as any;
      expect(insufficient.observations.find((entry:any)=>entry.dependencyId==='operation-token').facts.fundingChecks['fixture-funding']).toMatchObject({balanceSufficient:true,allowanceSufficient:false});
    } finally {
      fs.rmSync(temp, { recursive: true, force: true });
    }
  });


  it.skipIf(!available)('tests fixture token transfer and allowance semantics without treating them as Circle qualification', async () => {
    execFileSync('forge', ['build', '--root', fixtureRoot, '--offline'], { stdio: 'pipe' });
    const implementationArtifact = JSON.parse(fs.readFileSync(path.join(fixtureRoot, 'out/CircleProxyFixture.sol/CircleImplementationFixture.json'), 'utf8'));
    const anvil = new AnvilRuntime({ port: port++, chainId: 84532, silent: true });
    running.push(anvil);
    await anvil.start();
    const chain = { id: 84532, name: 'Base Sepolia local fixture', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: [anvil.url] } } } as const;
    const ownerAccount = privateKeyToAccount(localTestKey);
    const spenderAccount = privateKeyToAccount(localSpenderTestKey);
    const ownerWallet = createWalletClient({ account: ownerAccount, chain, transport: http(anvil.url) });
    const spenderWallet = createWalletClient({ account: spenderAccount, chain, transport: http(anvil.url) });
    const publicClient = createPublicClient({ chain, transport: http(anvil.url) });
    const token = await deployContract(ownerWallet, publicClient, implementationArtifact);
    const recipient = '0x00000000000000000000000000000000000000b2' as Address;
    const send = async (client: ReturnType<typeof createWalletClient>, functionName: string, args: unknown[]) => {
      const hash = await client.writeContract({ address: token, abi: implementationArtifact.abi, functionName, args } as any);
      await publicClient.waitForTransactionReceipt({ hash });
    };
    await send(ownerWallet, 'setBalance', [ownerAccount.address, 1000n]);
    await send(ownerWallet, 'transfer', [recipient, 100n]);
    await send(ownerWallet, 'approve', [spenderAccount.address, 300n]);
    await send(spenderWallet, 'transferFrom', [ownerAccount.address, recipient, 250n]);
    expect(await publicClient.readContract({ address: token, abi: implementationArtifact.abi, functionName: 'balanceOf', args: [ownerAccount.address] } as any)).toBe(650n);
    expect(await publicClient.readContract({ address: token, abi: implementationArtifact.abi, functionName: 'balanceOf', args: [recipient] } as any)).toBe(350n);
    expect(await publicClient.readContract({ address: token, abi: implementationArtifact.abi, functionName: 'allowance', args: [ownerAccount.address, spenderAccount.address] } as any)).toBe(50n);

    await send(ownerWallet, 'setBlacklisted', [recipient, true]);
    await expect(publicClient.simulateContract({ account: ownerAccount, address: token, abi: implementationArtifact.abi, functionName: 'transfer', args: [recipient, 1n] } as any)).rejects.toThrow();
    await send(ownerWallet, 'setBlacklisted', [recipient, false]);
    await send(ownerWallet, 'setPaused', [true]);
    expect(await publicClient.readContract({ address: token, abi: implementationArtifact.abi, functionName: 'paused' } as any)).toBe(true);
    await expect(publicClient.simulateContract({ account: ownerAccount, address: token, abi: implementationArtifact.abi, functionName: 'transfer', args: [recipient, 1n] } as any)).rejects.toThrow();
  });

  it.skipIf(!available)('executes Safe storage/pagination, SP1 route mutation and PRF reference reads on local EVM', async () => {
    execFileSync('forge', ['build', '--root', fixtureRoot, '--offline'], { stdio: 'pipe' });
    const anvil = new AnvilRuntime({ port: port++, chainId: 84532, silent: true });
    running.push(anvil);
    await anvil.start();
    const chain = { id: 84532, name: 'Base Sepolia local fixture', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: [anvil.url] } } } as const;
    const account = privateKeyToAccount(localTestKey);
    const wallet = createWalletClient({ account, chain, transport: http(anvil.url) });
    const publicClient = createPublicClient({ chain, transport: http(anvil.url) });
    const singleton = await deployContract(wallet, publicClient, artifact('SafeSingletonFixture'));
    const fallbackHandler = '0x6000000000000000000000000000000000000006' as Address;
    const owners = ['0x3000000000000000000000000000000000000003', '0x4000000000000000000000000000000000000004'] as Address[];
    const safe = await deployContract(wallet, publicClient, artifact('SafeProxyFixture'), [singleton, owners, 2n, '0x0000000000000000000000000000000000000000', fallbackHandler, 101n]);
    const safeBlock = await anvil.rpc.getBlock();
    const safeObserved = await observeSafeAuthorityAtBlock({ transport: anvil.rpc, address: safe, blockHash: safeBlock.hash });
    expect(safeObserved.facts).toMatchObject({ singleton, owners, threshold: '2', version: '1.4.1', fallbackHandler, moduleEnumerationComplete: true });
    expect((safeObserved.facts.modules as string[])).toHaveLength(101);

    const sp1 = await deployContract(wallet, publicClient, artifact('SP1VerifierFixture'));
    const gatewayArtifact = artifact('SP1GatewayFixture');
    const gateway = await deployContract(wallet, publicClient, gatewayArtifact);
    const selector = '0x12345678' as Hex;
    const setRoute = async (frozen: boolean) => {
      const hash = await wallet.writeContract({ address: gateway, abi: gatewayArtifact.abi, functionName: 'setRoute', args: [selector, sp1, frozen] } as any);
      await publicClient.waitForTransactionReceipt({ hash });
      return anvil.rpc.getBlock();
    };
    const routeBlock = await setRoute(false);
    const route = await observeSp1GatewayRouteAtBlock({ transport: anvil.rpc, gateway, proofSelector: selector, blockHash: routeBlock.hash });
    expect(route.facts).toMatchObject({ verifier: sp1.toLowerCase(), frozen: false, selectorMatchesVerifier: true });
    const frozenBlock = await setRoute(true);
    const frozenRoute = await observeSp1GatewayRouteAtBlock({ transport: anvil.rpc, gateway, proofSelector: selector, blockHash: frozenBlock.hash });
    expect(frozenRoute.facts).toMatchObject({ verifier: sp1.toLowerCase(), frozen: true, selectorMatchesVerifier: true });

    const target = '0x7000000000000000000000000000000000000007' as Address;
    const prfArtifact = artifact('PrfReferenceFixture');
    const prf = await deployContract(wallet, publicClient, prfArtifact, [target]);
    const prfBlock = await anvil.rpc.getBlock();
    const runtimeCode = await anvil.rpc.getCodeAtBlockHash(prf, prfBlock.hash);
    const expectedHash = `0x${createHash('sha256').update(Buffer.from(runtimeCode!.slice(2), 'hex')).digest('hex')}`;
    const graph = await observePrfContractAtBlock({ transport: anvil.rpc, dependencyId: 'fixture/prf', address: prf, blockHash: prfBlock.hash, expectedRuntimeBytecodeSha256: expectedHash,
      requiredReferenceDependencyIds: ['fixture/target'], requiredReferenceBindings: [{ dependencyId: 'fixture/target', getterSignature: 'function owner() view returns (address)' }],
      referenceBindings: [{ dependencyId: 'fixture/target', getterSignature: 'function owner() view returns (address)', expectedAddress: target }] });
    expect(graph.facts).toMatchObject({ runtimeIdentityMatches: true, referencesComplete: true, referencesMatch: true });
    expect(graph.raw.references).toMatchObject([{ observedAddress: target, expectedAddress: target, matches: true }]);
  });
});
