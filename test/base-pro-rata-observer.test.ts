import { describe, expect, it } from 'vitest';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { decodeFunctionData, encodeFunctionResult, keccak256, parseAbi, toFunctionSelector, type Address, type Hex } from 'viem';
import { observeBaseProRataDependencies, verifyBaseProRataObservationBundle } from '../src/deployment/base-pro-rata-observer';
import { safeInspectionAbi, safeInspectionConstants } from '../src/deployment/safe-observer';
import { sp1VerifierObservationAbi } from '../src/deployment/sp1-observer';
import { circleFiatTokenProxyAbi } from '../src/deployment/circle-usdc-observer';
import { buildBaseDependencyQualificationPolicy } from '../src/deployment/base-dependency-policy';
import { buildProtectedProRataOperationPolicies } from '../src/deployment/operation-policies';

const profilePath = path.resolve(__dirname, '../config/pro-rata-v2-entitlement/base-sepolia.profile.json');
const hash = `0x${'11'.repeat(32)}` as `0x${string}`;
function transport(overrides: Record<string, unknown> = {}) {
  const circleValues: Record<string, unknown> = {
    implementation: '0xd74cc5d436923b8ba2c179b4bca2841d8a52c5b5', admin: '0x00000000000000000000000000000000000000a6',
    name: 'USD Coin', symbol: 'USDC', decimals: 6, paused: false,
    owner: '0x00000000000000000000000000000000000000a1', masterMinter: '0x00000000000000000000000000000000000000a2',
    pauser: '0x00000000000000000000000000000000000000a3', blacklister: '0x00000000000000000000000000000000000000a4', rescuer: '0x00000000000000000000000000000000000000a5',
  };
  return {
    getChainId: async () => 84532,
    getBlock: async () => ({ number: 100n, hash }),
    getCodeAtBlockHash: async () => '0x6000',
    callAtBlockHash: async ({ data }: { data: string }) => {
      const functionItem = circleFiatTokenProxyAbi.find((item) => item.type === 'function' && toFunctionSelector(item) === data.slice(0, 10));
      if (!functionItem) return '0x';
      return encodeFunctionResult({ abi: circleFiatTokenProxyAbi, functionName: functionItem.name as never, result: circleValues[functionItem.name] as never });
    },
    assertCanonicalBlock: async () => true,
    ...overrides,
  } as any;
}

describe('Base pro-rata read-only observation', () => {
  it('blocks noncanonical results and emits an explicit requested-operation scope', async () => {
    const input = { profilePath, transport: transport({ assertCanonicalBlock: async () => false }), rpcSourceId: 'fixture-rpc', operation: 'PLAN' as const };
    const result = await observeBaseProRataDependencies(input) as any;
    expect(result.decisions.every((d: any) => d.result === 'UNAVAILABLE')).toBe(true);
    expect(result.observations.length).toBeGreaterThan(0);
    await expect(observeBaseProRataDependencies({ ...input, operation: 'RESUME' })).rejects.toThrow('RESUME_PENDING_OPERATION_REQUIRED');
    await expect(observeBaseProRataDependencies({ ...input, operation: 'PLAN', pendingOperation: 'FUND' })).rejects.toThrow('NON_RESUME_PENDING_OPERATION_FORBIDDEN');
    const scoped = await observeBaseProRataDependencies({ ...input, transport: transport(), operation: 'FUND' }) as any;
    expect(scoped.operation).toBe('FUND');
    expect(scoped.pendingOperation).toBeNull();
    expect(verifyBaseProRataObservationBundle(scoped)).toBe(true);
  });
  it('supports a fresh, read-only RESUME observation bound to its pending operation', async () => {
    const result = await observeBaseProRataDependencies({ profilePath, transport: transport(), rpcSourceId: 'fixture-rpc', operation: 'RESUME', pendingOperation: 'FUND' }) as any;
    expect(result.operation).toBe('RESUME');
    expect(result.pendingOperation).toBe('FUND');
    expect(result.observedBlock).toEqual({ number: '100', hash });
    expect(result.canonicalAtRecheck).toBe(true);
    expect(verifyBaseProRataObservationBundle(result)).toBe(true);
    expect(result.decisions.every((decision: any) => decision.operation === 'RESUME')).toBe(true);
    expect(result.decisions.find((decision: any) => decision.dependencyId === 'configuration-authority').result).toBe('UNRESOLVED');
  });
  it('records block-pinned USDC observation and leaves unselected Safe/undeployed PRF unresolved', async () => {
    const result = await observeBaseProRataDependencies({ profilePath, transport: transport(), rpcSourceId: 'fixture-rpc', operation: 'PLAN' }) as any;
    expect(result.observedBlock).toEqual({ number: '100', hash });
    expect(result.canonicalAtRecheck).toBe(true);
    expect(result.observations.find((o: any) => o.dependencyId === 'operation-token').facts.proxyCodeHash).toBe(keccak256('0x6000'));
    expect(result.observations.find((o: any) => o.dependencyId === 'operation-token').outcome).toBe('success');
    expect(result.decisions.find((d: any) => d.dependencyId === 'configuration-authority').result).toBe('UNRESOLVED');
    expect(result.decisions.find((d: any) => d.dependencyId === 'contract/PrfVerifierRegistry').result).toBe('UNRESOLVED');
    const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const tokenDependency = profile.dependencyInventory.dependencies.find((dependency: any) => dependency.logicalId === 'operation-token');
    const tokenRoot = buildBaseDependencyQualificationPolicy({ item: tokenDependency, profile, contracts: profile.contracts, releaseRoot: profile.artifactBundle.bundleRoot }).policyRoot;
    const policies = buildProtectedProRataOperationPolicies(profile.dependencyInventory.dependencies, profile.contracts, profile.artifactBundle.bundleRoot);
    expect(result.decisions.find((decision: any) => decision.dependencyId === 'operation-token').policyRoot).toBe(tokenRoot);
    expect(policies.FUND.allowedQualificationPolicyRoots['operation-token']).toEqual([tokenRoot]);
  });
  it('records unsupported block-hash reads as unavailable and rejects wrong chain', async () => {
    const noHash = transport({ getCodeAtBlockHash: async () => { throw new Error('EIP-1898 unsupported'); } });
    const result = await observeBaseProRataDependencies({ profilePath, transport: noHash, rpcSourceId: 'fixture-rpc', operation: 'PLAN' }) as any;
    expect(result.observations.find((o: any) => o.dependencyId === 'operation-token').outcome).toBe('unavailable');
    await expect(observeBaseProRataDependencies({ profilePath, transport: transport({ getChainId: async () => 1 }), rpcSourceId: 'wrong-chain', operation: 'PLAN' })).rejects.toThrow('Wrong chain');
  });

  it('routes an explicitly selected Safe through the block-pinned Safe adapter', async () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'base-profile-safe-adapter-'));
    const selectedProfile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const safe = '0x1000000000000000000000000000000000000001' as Address;
    const singleton = '0x2000000000000000000000000000000000000002' as Address;
    selectedProfile.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'configuration-authority').address = safe;
    selectedProfile.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'configuration-authority').expectedIdentity = { singletonCodeHash: keccak256('0x6000') };
    const selectedPath = path.join(temp, 'selected-profile.json');
    fs.writeFileSync(selectedPath, JSON.stringify(selectedProfile));
    const base = transport();
    const safeTransport = transport({
        getCodeAtBlockHash: async (address: Address, hash: Hex) => address === safe || address === singleton ? '0x6000' : (base as any).getCodeAtBlockHash(address, hash),
        getStorageAtBlockHash: async (_address: Address, slot: bigint, blockHash: Hex) => {
          expect(blockHash).toBe(hash);
          if (slot === safeInspectionConstants.guardSlot) return `0x${'0'.repeat(64)}`;
          if (slot === safeInspectionConstants.fallbackHandlerSlot) return `0x${'0'.repeat(24)}6000000000000000000000000000000000000006`;
          throw new Error('unexpected Safe storage slot');
        },
        callAtBlockHash: async ({ to, data }: { to: Address; data: Hex }, hash: Hex) => {
          if (to !== safe && to !== singleton) return (base as any).callAtBlockHash({ to, data }, hash);
          const parsed = decodeFunctionData({ abi: safeInspectionAbi, data });
          if (to === singleton && parsed.functionName === 'VERSION') return encodeFunctionResult({ abi: safeInspectionAbi, functionName: 'VERSION', result: '1.4.1' });
          const values: Record<string, unknown> = {
            masterCopy: singleton,
            getOwners: ['0x3000000000000000000000000000000000000003','0x4000000000000000000000000000000000000004'],
            getThreshold: 2n,
            getModulesPaginated: [[], safeInspectionConstants.sentinel],
          };
          return encodeFunctionResult({ abi: safeInspectionAbi, functionName: parsed.functionName as never, result: (values[parsed.functionName] ?? []) as never });
        },
      });
    const result = await observeBaseProRataDependencies({
      profilePath: selectedPath,
      transport: safeTransport,
      rpcSourceId: 'fixture-rpc', operation: 'PLAN',
    }) as any;
    const authority = result.observations.find((observation: any) => observation.dependencyId === 'configuration-authority');
    expect(authority.outcome).toBe('success');
    expect(authority.facts).toMatchObject({ singleton, version: '1.4.1', threshold: '2', modules: [], guard: '0x0000000000000000000000000000000000000000' });
    expect(result.decisions.find((decision: any) => decision.dependencyId === 'configuration-authority').result).toBe('QUALIFIED');
    selectedProfile.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'configuration-authority').expectedIdentity.singletonCodeHash = `0x${'00'.repeat(32)}`;
    fs.writeFileSync(selectedPath, JSON.stringify(selectedProfile));
    const mismatched = await observeBaseProRataDependencies({ profilePath: selectedPath, transport: safeTransport, rpcSourceId: 'fixture-rpc', operation: 'PLAN' }) as any;
    expect(mismatched.observations.find((observation: any) => observation.dependencyId === 'configuration-authority').outcome).toBe('success');
    expect(mismatched.decisions.find((decision: any) => decision.dependencyId === 'configuration-authority').result).toBe('INCOMPATIBLE');
    fs.rmSync(temp, { recursive: true, force: true });
  });

  it('routes a selected SP1 verifier through its adapter but blocks without proof behavior evidence', async () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'base-profile-sp1-adapter-'));
    const selectedProfile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const sp1 = '0x7000000000000000000000000000000000000007' as Address;
    selectedProfile.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'contract/SP1VerifierGroth16').address = sp1;
    const selectedPath = path.join(temp, 'selected-profile.json');
    fs.writeFileSync(selectedPath, JSON.stringify(selectedProfile));
    const base = transport();
    const sp1Transport = transport({
      getCodeAtBlockHash: async (address: Address, hash: Hex) => address === sp1 ? '0x6000' : (base as any).getCodeAtBlockHash(address, hash),
      callAtBlockHash: async ({ data }: { to: Address; data: Hex }, hash: Hex) => {
        const selectors = Object.fromEntries(sp1VerifierObservationAbi.map((item) => [item.name, toFunctionSelector(item)]));
        if (data === selectors.VERSION) return encodeFunctionResult({ abi: sp1VerifierObservationAbi, functionName: 'VERSION', result: 'v6.1.0' });
        if (data === selectors.VERIFIER_HASH) return encodeFunctionResult({ abi: sp1VerifierObservationAbi, functionName: 'VERIFIER_HASH', result: `0x12345678${'00'.repeat(28)}` });
        if (data === selectors.VK_ROOT) return encodeFunctionResult({ abi: sp1VerifierObservationAbi, functionName: 'VK_ROOT', result: `0x${'aa'.repeat(32)}` });
        return (base as any).callAtBlockHash({ to: sp1, data }, hash);
      },
    });
    const result = await observeBaseProRataDependencies({ profilePath: selectedPath, transport: sp1Transport, rpcSourceId: 'fixture-rpc', operation: 'PLAN' }) as any;
    const observed = result.observations.find((observation: any) => observation.dependencyId === 'contract/SP1VerifierGroth16');
    const decision = result.decisions.find((item: any) => item.dependencyId === 'contract/SP1VerifierGroth16');
    expect(observed.outcome,observed.failure).toBe('success');
    expect(observed.facts).toMatchObject({ version: 'v6.1.0', proofSelector: '0x12345678' });
    expect(decision.result).toBe('UNRESOLVED');
    expect(decision.findings.some((finding: any) => finding.code === 'CAPABILITY_MISSING:selectedReleaseProofBehaviorQualified')).toBe(true);
    fs.rmSync(temp, { recursive: true, force: true });
  });

  it('observes selected PRF runtime but blocks the graph when declared release edges lack address bindings', async () => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'base-profile-prf-graph-'));
    const selectedProfile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
    const genesis = '0x8000000000000000000000000000000000000008' as Address;
    selectedProfile.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'contract/PrfChainInstanceGenesis').address = genesis;
    const selectedPath = path.join(temp, 'selected-profile.json');
    fs.writeFileSync(selectedPath, JSON.stringify(selectedProfile));
    const base = transport();
    const prfTransport = transport({ getCodeAtBlockHash: async (address: Address, hash: Hex) => address === genesis ? '0x6000' : (base as any).getCodeAtBlockHash(address, hash) });
    const result = await observeBaseProRataDependencies({ profilePath: selectedPath, transport: prfTransport, rpcSourceId: 'fixture-rpc', operation: 'PLAN' }) as any;
    const observed = result.observations.find((observation: any) => observation.dependencyId === 'contract/PrfChainInstanceGenesis');
    const decision = result.decisions.find((item: any) => item.dependencyId === 'contract/PrfChainInstanceGenesis');
    expect(observed.outcome,observed.failure).toBe('success');
    expect(observed.facts).toMatchObject({ runtimeBytecodeSha256: expect.stringMatching(/^0x[0-9a-f]{64}$/), referencesComplete: false });
    expect(observed.facts.referencesMatch).toBeUndefined();expect(observed.facts.unresolvedReferenceDependencyIds).toContain('contract/PrfLocalAuthorityAdapter');
    expect(decision.result).toBe('UNRESOLVED');
    expect(decision.findings.some((finding: any) => finding.code === 'CAPABILITY_MISSING:referencesMatch')).toBe(true);
    fs.rmSync(temp, { recursive: true, force: true });
  });

  it('observes refund executionCaller state but does not qualify it without an approved expected contract',async()=>{
    const temp=fs.mkdtempSync(path.join(os.tmpdir(),'base-profile-refund-caller-'));
    const selectedProfile=JSON.parse(fs.readFileSync(profilePath,'utf8'));
    const controller='0x9000000000000000000000000000000000000009' as Address;
    const caller='0xa00000000000000000000000000000000000000a' as Address;
    const dependency=selectedProfile.dependencyInventory.dependencies.find((d:any)=>d.contractType==='SourceBoundProRataEntitlementRatificationControllerV1');
    dependency.address=controller;
    const selectedPath=path.join(temp,'selected-profile.json');fs.writeFileSync(selectedPath,JSON.stringify(selectedProfile));
    const base=transport();
    const controllerTransport=transport({
      getCodeAtBlockHash:async(address:Address,hash:Hex)=>address===controller||address===caller?'0x6000':(base as any).getCodeAtBlockHash(address,hash),
      callAtBlockHash:async({to,data}:{to:Address;data:Hex},observedHash:Hex)=>{
        expect(observedHash).toBe(hash);
        if(to!==controller)return (base as any).callAtBlockHash({to,data},observedHash);
        if(data.slice(0,10)===toFunctionSelector(parseAbi(['function executionCaller() view returns (address)'])[0]!))return `0x${'0'.repeat(24)}${caller.slice(2)}` as Hex;
        if(data.slice(0,10)===toFunctionSelector(parseAbi(['function executionCallerBound() view returns (bool)'])[0]!))return `0x${'0'.repeat(63)}1` as Hex;
        return '0x';
      },
    });
    const result=await observeBaseProRataDependencies({profilePath:selectedPath,transport:controllerTransport,rpcSourceId:'fixture-rpc',operation:'PLAN'}) as any;
    const observed=result.observations.find((entry:any)=>entry.dependencyId===dependency.logicalId);
    const decision=result.decisions.find((entry:any)=>entry.dependencyId===dependency.logicalId);
    expect(observed.outcome,observed.failure).toBe('success');
    expect(observed.facts).toMatchObject({executionCaller:caller,executionCallerBound:true});expect(observed.facts.executionCallerMatchesApprovedPlan).toBeUndefined();
    expect(decision.result).toBe('UNRESOLVED');expect(decision.findings.some((finding:any)=>finding.code==='CAPABILITY_MISSING:executionCallerMatchesApprovedPlan')).toBe(true);
    fs.rmSync(temp,{recursive:true,force:true});
  });
});
