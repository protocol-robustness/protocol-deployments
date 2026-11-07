import { describe, expect, it } from 'vitest';
import { decodeFunctionData, encodeFunctionResult, keccak256, type Address, type Hex } from 'viem';
import { RpcTransport } from '../src/runtime/transport';
import { observeSafeAuthorityAtBlock, safeInspectionAbi, safeInspectionConstants } from '../src/deployment/safe-observer';

const safe = '0x1000000000000000000000000000000000000001' as Address;
const singleton = '0x2000000000000000000000000000000000000002' as Address;
const owners = ['0x3000000000000000000000000000000000000003','0x4000000000000000000000000000000000000004','0x5000000000000000000000000000000000000005'] as Address[];
const guard = '0x0000000000000000000000000000000000000000' as Address;
const fallbackHandler = '0x6000000000000000000000000000000000000006' as Address;
const blockHash = `0x${'ab'.repeat(32)}` as Hex;
const code = '0x6001600055' as Hex;
const modules = Array.from({ length: 101 }, (_, i) => `0x${(i + 7).toString(16).padStart(40,'0')}` as Address);
const output = (functionName:string,result:unknown) => encodeFunctionResult({ abi:safeInspectionAbi,functionName:functionName as never,result:result as never });

function fixture(overrides:{threshold?:bigint;version?:string;failSelectors?:string[];sameCursor?:boolean;missingSingleton?:boolean;failStorage?:boolean}={}) {
  const requested:Array<{to:string;data:string;blockHash:string}> = [];
  const transport={
    getCodeAtBlockHash:async (address:Address,hash:Hex)=>{expect(hash).toBe(blockHash);if(address===safe)return code;if(address===singleton)return overrides.missingSingleton?'0x':code;return '0x';},
    getStorageAtBlockHash:async (_address:Address,slot:bigint,hash:Hex)=>{expect(hash).toBe(blockHash);if(overrides.failStorage&&slot===safeInspectionConstants.guardSlot)throw new Error('fixture storage read failed');if(slot===safeInspectionConstants.guardSlot)return `0x${guard.slice(2).padStart(64,'0')}`;if(slot===safeInspectionConstants.fallbackHandlerSlot)return `0x${fallbackHandler.slice(2).padStart(64,'0')}`;throw new Error('unexpected Safe storage slot');},
    callAtBlockHash:async ({to,data}:{to:Address;data:Hex},hash:Hex)=>{
      expect(hash).toBe(blockHash);requested.push({to,data,blockHash:hash});
      const parsed=decodeFunctionData({abi:safeInspectionAbi,data});
      if(overrides.failSelectors?.includes(parsed.functionName))throw new Error(`fixture revert ${parsed.functionName}`);
      if(to===singleton&&parsed.functionName==='VERSION')return output('VERSION',overrides.version??'1.4.1');
      switch(parsed.functionName){
        case 'masterCopy': return output('masterCopy',singleton);
        case 'getOwners': return output('getOwners',owners);
        case 'getThreshold': return output('getThreshold',overrides.threshold??2n);
        case 'getModulesPaginated': {
          const cursor=String(parsed.args?.[0]).toLowerCase();
          if(cursor===safeInspectionConstants.sentinel.toLowerCase())return output('getModulesPaginated',[modules.slice(0,100),overrides.sameCursor?modules[0]:modules[99]]);
          if(overrides.sameCursor)return output('getModulesPaginated',[modules.slice(0,100),modules[0]]);
          if(cursor===modules[99]!.toLowerCase())return output('getModulesPaginated',[[modules[100]!],safeInspectionConstants.sentinel]);
          throw new Error(`unexpected module cursor ${cursor}`);
        }
      }
      throw new Error(`unexpected Safe call ${parsed.functionName} to ${to}`);
    },
  } as unknown as RpcTransport;
  return {transport,requested};
}

describe('Safe authority read-only adapter',()=>{
  it('observes proxy, singleton, version, owner threshold, complete paginated modules, guard and fallback handler at one block hash',async()=>{
    const f=fixture();
    const result=await observeSafeAuthorityAtBlock({transport:f.transport,address:safe,blockHash});
    expect(result.facts).toMatchObject({proxyCodeHash:keccak256(code),singleton,singletonCodeHash:keccak256(code),version:'1.4.1',owners,threshold:'2',modules,guard,fallbackHandler,moduleEnumerationComplete:true});
    expect(f.requested.every(call=>call.blockHash===blockHash)).toBe(true);
    expect(f.requested.filter(call=>call.data.startsWith('0xcc2f8452'))).toHaveLength(2);
  });

  it('rejects missing singleton code, unsupported version and invalid threshold',async()=>{
    const missing=fixture({missingSingleton:true});
    await expect(observeSafeAuthorityAtBlock({transport:missing.transport,address:safe,blockHash})).rejects.toThrow('SAFE_SINGLETON_CODE_MISSING');
    const old=fixture({version:'1.2.0'});
    await expect(observeSafeAuthorityAtBlock({transport:old.transport,address:safe,blockHash})).rejects.toThrow('SAFE_VERSION_UNSUPPORTED');
    const badThreshold=fixture({threshold:4n});
    await expect(observeSafeAuthorityAtBlock({transport:badThreshold.transport,address:safe,blockHash})).rejects.toThrow('SAFE_THRESHOLD_INVALID');
  });

  it('fails closed when a required Safe interface or authority storage read is unavailable or pagination is inconsistent',async()=>{
    const noGuard=fixture({failStorage:true});
    await expect(observeSafeAuthorityAtBlock({transport:noGuard.transport,address:safe,blockHash})).rejects.toThrow('fixture storage read failed');
    const brokenPages=fixture({sameCursor:true});
    await expect(observeSafeAuthorityAtBlock({transport:brokenPages.transport,address:safe,blockHash})).rejects.toThrow('SAFE_MODULE_PAGINATION_INCOMPLETE');
  });
});
