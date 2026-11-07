import { createHash } from 'crypto';
import { decodeFunctionResult, encodeFunctionData, keccak256, parseAbi, type Abi, type Address, type Hex } from 'viem';
import { RpcTransport } from '../runtime/transport';

export type PrfReferenceBinding = { dependencyId: string; getterSignature: string; expectedAddress: Address };

const executionCallerAbi = parseAbi([
  'function executionCaller() view returns (address)',
  'function executionCallerBound() view returns (bool)',
]);

/** Observe the ratification controller's separately bound, post-deployment caller authority. */
export async function observePrfExecutionCallerAtBlock(input:{transport:RpcTransport;controller:Address;blockHash:Hex;expectedCaller?:Address}){
  const read=async(functionName:'executionCaller'|'executionCallerBound')=>{
    const data=encodeFunctionData({abi:executionCallerAbi,functionName});
    const raw=await input.transport.callAtBlockHash({to:input.controller,data},input.blockHash);
    const value=decodeFunctionResult({abi:executionCallerAbi,functionName,data:raw}) as Address|boolean;
    return {raw,value};
  };
  const [callerRead,boundRead]=await Promise.all([read('executionCaller'),read('executionCallerBound')]);
  const caller=callerRead.value as Address;const bound=boundRead.value as boolean;
  if(!/^0x[0-9a-fA-F]{40}$/.test(caller))throw new Error('PRF_EXECUTION_CALLER_ADDRESS_INVALID');
  const isZero=caller.toLowerCase()==='0x0000000000000000000000000000000000000000';
  let code:Hex|undefined;let codeHash:string|null=null;
  if(bound&&!isZero){code=await input.transport.getCodeAtBlockHash(caller,input.blockHash);if(!code||code==='0x')throw new Error('PRF_EXECUTION_CALLER_CODE_MISSING');codeHash=keccak256(code);}
  const matches=!!input.expectedCaller&&bound&&!isZero&&caller.toLowerCase()===input.expectedCaller.toLowerCase()&&!!codeHash;
  return {
    method:'block-hash-pinned ratification controller executionCaller()/executionCallerBound() and bound caller code',
    parameters:{controller:input.controller,expectedCaller:input.expectedCaller?.toLowerCase()??null},
    raw:{executionCallerRaw:callerRead.raw,executionCallerBoundRaw:boundRead.raw,caller,callerCode:code??null},
    facts:{executionCaller:caller.toLowerCase(),executionCallerBound:bound,executionCallerCodeHash:codeHash,expectedExecutionCaller:input.expectedCaller?.toLowerCase()??null,executionCallerMatchesApprovedPlan:input.expectedCaller?matches:undefined},
  };
}
/** Observe one selected PRF deployable and only the reference getters explicitly bound by its release evidence. */
export async function observePrfContractAtBlock(input: {
  transport: RpcTransport; dependencyId: string; address: Address; blockHash: Hex;
  expectedRuntimeBytecodeSha256: string; requiredReferenceDependencyIds?: string[]; requiredReferenceBindings?: Array<{dependencyId:string;getterSignature:string}>; referenceBindings?: PrfReferenceBinding[];
}) {
  const code = await input.transport.getCodeAtBlockHash(input.address, input.blockHash);
  if (!code || code === '0x') throw new Error('PRF_CONTRACT_CODE_MISSING');
  const runtimeBytecodeSha256 = `0x${createHash('sha256').update(Buffer.from(code.slice(2), 'hex')).digest('hex')}`;
  const runtimeCodeHash = keccak256(code);
  const references: Array<Record<string, unknown>> = [];
  const bindings = [...(input.referenceBindings ?? [])];
  if (new Set(bindings.map((binding) => binding.dependencyId)).size !== bindings.length) throw new Error('PRF_REFERENCE_BINDING_DUPLICATE');
  const requiredIds = new Set(input.requiredReferenceDependencyIds ?? []);
  const requiredReferenceBindings = [...(input.requiredReferenceBindings ?? [])].sort((a,b)=>a.dependencyId.localeCompare(b.dependencyId));
  if (new Set(requiredReferenceBindings.map((binding)=>binding.dependencyId)).size !== requiredReferenceBindings.length) throw new Error('PRF_REQUIRED_REFERENCE_BINDING_DUPLICATE');
  if (requiredReferenceBindings.some((binding)=>!requiredIds.has(binding.dependencyId))) throw new Error('PRF_REQUIRED_REFERENCE_BINDING_UNDECLARED');
  if (bindings.some((binding)=>!requiredReferenceBindings.some((required)=>required.dependencyId===binding.dependencyId&&required.getterSignature===binding.getterSignature))) throw new Error('PRF_REFERENCE_BINDING_POLICY_MISMATCH');
  if (bindings.some((binding) => !requiredIds.has(binding.dependencyId))) throw new Error('PRF_REFERENCE_BINDING_UNDECLARED');
  for (const binding of bindings.sort((a, b) => a.dependencyId.localeCompare(b.dependencyId))) {
    const abi = parseAbi([binding.getterSignature]) as Abi;
    const item = abi[0] as any;
    if (item.type !== 'function' || item.inputs.length !== 0 || item.outputs.length !== 1 || item.outputs[0]?.type !== 'address') {
      throw new Error(`PRF_REFERENCE_GETTER_UNSUPPORTED:${binding.dependencyId}`);
    }
    const data = encodeFunctionData({ abi: abi as any, functionName: item.name as any });
    const raw = await input.transport.callAtBlockHash({ to: input.address, data }, input.blockHash);
    const observedAddress = decodeFunctionResult({ abi: abi as any, functionName: item.name as any, data: raw }) as Address;
    references.push({ dependencyId: binding.dependencyId, getterSignature: binding.getterSignature, getterSelector: data.slice(0, 10), expectedAddress: binding.expectedAddress.toLowerCase(), observedAddress: observedAddress.toLowerCase(), matches: observedAddress.toLowerCase() === binding.expectedAddress.toLowerCase(), raw });
  }
  const boundIds = new Set(bindings.map((edge) => edge.dependencyId));
  const unresolvedReferenceDependencyIds = (input.requiredReferenceDependencyIds ?? []).filter((id) => !boundIds.has(id)).sort();
  const referencesComplete = unresolvedReferenceDependencyIds.length === 0;
  const referencesMatch = referencesComplete ? references.every((edge) => edge.matches === true) : undefined;
  return {
    method: 'block-hash-pinned PRF deployed runtime code and explicitly declared release reference getters',
    parameters: { dependencyId: input.dependencyId, requiredReferenceDependencyIds: [...(input.requiredReferenceDependencyIds ?? [])].sort(), requiredReferenceBindings, referenceBindings: input.referenceBindings ?? [] },
    raw: { code, references },
    facts: { runtimeBytecodeSha256, runtimeCodeHash, expectedRuntimeBytecodeSha256: input.expectedRuntimeBytecodeSha256, runtimeIdentityMatches: runtimeBytecodeSha256.toLowerCase() === input.expectedRuntimeBytecodeSha256.toLowerCase(), references, referenceBindings: requiredReferenceBindings, requiredReferenceDependencyIds: [...(input.requiredReferenceDependencyIds ?? [])].sort(), unresolvedReferenceDependencyIds, referencesComplete, referencesMatch },
  };
}
