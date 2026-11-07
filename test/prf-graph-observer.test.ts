import { createHash } from 'crypto';
import { describe, expect, it } from 'vitest';
import { decodeFunctionData, encodeFunctionResult, parseAbi, type Address, type Hex } from 'viem';
import { RpcTransport } from '../src/runtime/transport';
import { observePrfContractAtBlock, observePrfExecutionCallerAtBlock } from '../src/deployment/prf-graph-observer';

const contract = '0x1000000000000000000000000000000000000001' as Address;
const target = '0x2000000000000000000000000000000000000002' as Address;
const other = '0x3000000000000000000000000000000000000003' as Address;
const blockHash = `0x${'ab'.repeat(32)}` as Hex;
const code = '0x6001600055' as Hex;
const hash = `0x${createHash('sha256').update(Buffer.from(code.slice(2), 'hex')).digest('hex')}`;
const callerAbi=parseAbi(['function executionCaller() view returns (address)','function executionCallerBound() view returns (bool)']);

function fixture(options: { emptyCode?: boolean; edge?: Address } = {}) {
  const reads: Array<{ to: Address; blockHash: Hex }> = [];
  const transport = {
    getCodeAtBlockHash: async (address: Address, observedHash: Hex) => { expect(observedHash).toBe(blockHash); return address === contract && !options.emptyCode ? code : '0x'; },
    callAtBlockHash: async ({ to, data }: { to: Address; data: Hex }, observedHash: Hex) => {
      expect(observedHash).toBe(blockHash); reads.push({ to, blockHash: observedHash }); expect(to).toBe(contract);
      expect(data.slice(0, 10)).toBe('0x8da5cb5b'); // owner()
      return encodeFunctionResult({ abi: [{ type: 'function', name: 'owner', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] }], functionName: 'owner', result: options.edge ?? target });
    },
  } as unknown as RpcTransport;
  return { transport, reads };
}

describe('PRF contract graph observer', () => {
  it('records release-pinned runtime identity and an explicitly bound address edge at the same block', async () => {
    const f = fixture();
    const observed = await observePrfContractAtBlock({ transport: f.transport, dependencyId: 'contract/example', address: contract, blockHash, expectedRuntimeBytecodeSha256: hash,
      requiredReferenceDependencyIds: ['contract/target'], requiredReferenceBindings: [{ dependencyId: 'contract/target', getterSignature: 'function owner() view returns (address)' }], referenceBindings: [{ dependencyId: 'contract/target', getterSignature: 'function owner() view returns (address)', expectedAddress: target }] });
    expect(observed.facts).toMatchObject({ runtimeBytecodeSha256: hash, runtimeIdentityMatches: true, referencesComplete: true, referencesMatch: true });
    expect(observed.raw.references).toMatchObject([{ dependencyId: 'contract/target', expectedAddress: target, observedAddress: target, matches: true }]);
    expect(f.reads).toEqual([{ to: contract, blockHash }]);
  });

  it('retains wrong references and missing bindings as failed qualifications, and rejects absent code or unsafe getters', async () => {
    const wrong = await observePrfContractAtBlock({ transport: fixture({ edge: other }).transport, dependencyId: 'contract/example', address: contract, blockHash, expectedRuntimeBytecodeSha256: hash,
      requiredReferenceDependencyIds: ['contract/target'], requiredReferenceBindings: [{ dependencyId: 'contract/target', getterSignature: 'function owner() view returns (address)' }], referenceBindings: [{ dependencyId: 'contract/target', getterSignature: 'function owner() view returns (address)', expectedAddress: target }] });
    expect(wrong.facts.referencesMatch).toBe(false);
    const missing = await observePrfContractAtBlock({ transport: fixture().transport, dependencyId: 'contract/example', address: contract, blockHash, expectedRuntimeBytecodeSha256: hash, requiredReferenceDependencyIds: ['contract/target'], requiredReferenceBindings: [{ dependencyId: 'contract/target', getterSignature: 'function owner() view returns (address)' }] });
    expect(missing.facts).toMatchObject({ referencesComplete: false, unresolvedReferenceDependencyIds: ['contract/target'] });expect(missing.facts.referencesMatch).toBeUndefined();
    await expect(observePrfContractAtBlock({ transport: fixture({ emptyCode: true }).transport, dependencyId: 'contract/example', address: contract, blockHash, expectedRuntimeBytecodeSha256: hash })).rejects.toThrow('PRF_CONTRACT_CODE_MISSING');
    await expect(observePrfContractAtBlock({ transport: fixture().transport, dependencyId: 'contract/example', address: contract, blockHash, expectedRuntimeBytecodeSha256: hash,
      requiredReferenceDependencyIds: ['contract/target'], requiredReferenceBindings: [{ dependencyId: 'contract/target', getterSignature: 'function owner(address) view returns (address)' }], referenceBindings: [{ dependencyId: 'contract/target', getterSignature: 'function owner(address) view returns (address)', expectedAddress: target }] })).rejects.toThrow('PRF_REFERENCE_GETTER_UNSUPPORTED');
  });

  it('observes the separately bound execution caller and only matches an explicitly selected caller',async()=>{
    const caller='0x4000000000000000000000000000000000000004' as Address;
    const otherCaller='0x5000000000000000000000000000000000000005' as Address;
    const transport={
      callAtBlockHash:async({to,data}:{to:Address;data:Hex},observedHash:Hex)=>{
        expect(observedHash).toBe(blockHash);expect(to).toBe(contract);
        const parsed=decodeFunctionData({abi:callerAbi,data});
        return parsed.functionName==='executionCaller'
          ? encodeFunctionResult({abi:callerAbi,functionName:'executionCaller',result:caller})
          : encodeFunctionResult({abi:callerAbi,functionName:'executionCallerBound',result:true});
      },
      getCodeAtBlockHash:async(address:Address,observedHash:Hex)=>{expect(observedHash).toBe(blockHash);return address===caller?code:'0x';},
    } as unknown as RpcTransport;
    const matched=await observePrfExecutionCallerAtBlock({transport,controller:contract,blockHash,expectedCaller:caller});
    expect(matched.facts).toMatchObject({executionCaller:caller,executionCallerBound:true,executionCallerMatchesApprovedPlan:true});
    const unselected=await observePrfExecutionCallerAtBlock({transport,controller:contract,blockHash});
    expect(unselected.facts.executionCallerMatchesApprovedPlan).toBeUndefined();
    const mismatch=await observePrfExecutionCallerAtBlock({transport,controller:contract,blockHash,expectedCaller:otherCaller});
    expect(mismatch.facts.executionCallerMatchesApprovedPlan).toBe(false);
    await expect(observePrfExecutionCallerAtBlock({transport:{...transport,getCodeAtBlockHash:async()=> '0x'} as unknown as RpcTransport,controller:contract,blockHash,expectedCaller:caller})).rejects.toThrow('PRF_EXECUTION_CALLER_CODE_MISSING');
  });
});
