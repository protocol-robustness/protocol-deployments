import { parseAbi } from 'viem';

type InventoryNode={logicalId:string;contractType?:string;dependsOn?:string[];referenceBindings?:Array<{dependencyId:string;getterSignature:string}>};
type ContractNode={type:string;dependsOn:string[]};

/** Validate profile-declared address reference getters against selected release ABIs. */
export function validatePrfReferenceBindings(input:{inventory:InventoryNode[];contracts:ContractNode[];artifactAbis:Record<string,unknown[]>}):string[]{
  const errors:string[]=[];const byId=new Map(input.inventory.map((item)=>[item.logicalId,item]));const byType=new Map(input.inventory.filter((item)=>item.contractType).map((item)=>[item.contractType!,item]));
  if(byId.size!==input.inventory.length)errors.push('reference binding inventory contains duplicate dependency IDs');
  const contractByType=new Map(input.contracts.map((contract)=>[contract.type,contract]));
  const edgesById=new Map<string,Set<string>>();
  for(const item of input.inventory){
    const edges=new Set(item.dependsOn??[]);
    if(item.contractType){
      for(const dependencyType of contractByType.get(item.contractType)?.dependsOn??[]){
        if(dependencyType==='deployment-derived admitted entitlement root/count/total')continue;
        const target=byType.get(dependencyType)??byId.get(dependencyType==='approved external token'?'operation-token':dependencyType);
        if(target)edges.add(target.logicalId);
      }
    }
    edgesById.set(item.logicalId,edges);
  }
  for(const source of input.inventory){
    const bindings=source.referenceBindings??[];const targetIds=bindings.map((binding)=>binding.dependencyId);
    if(new Set(targetIds).size!==targetIds.length)errors.push(`${source.logicalId}: duplicate reference binding target`);
    const artifactName=source.contractType;
    const abi=artifactName?input.artifactAbis[artifactName]:undefined;
    if(bindings.length&&!Array.isArray(abi)){errors.push(`${source.logicalId}: pinned artifact ABI is unavailable for reference binding checks`);continue;}
    for(const binding of bindings){
      if(!byId.has(binding.dependencyId)){errors.push(`${source.logicalId}: reference binding target '${binding.dependencyId}' is not in the canonical inventory`);continue;}
      if(!edgesById.get(source.logicalId)?.has(binding.dependencyId))errors.push(`${source.logicalId}: reference binding target '${binding.dependencyId}' is not a declared dependency`);
      try{
        const parsed=parseAbi([binding.getterSignature])[0] as any;
        if(parsed.type!=='function'||parsed.inputs.length!==0||parsed.outputs.length!==1||parsed.outputs[0]?.type!=='address')throw new Error('getter must have no inputs and return one address');
        const matches=(abi as any[]).filter((item)=>item.type==='function'&&item.name===parsed.name&&item.inputs.length===0&&item.outputs.length===1&&item.outputs[0]?.type==='address');
        if(matches.length!==1)errors.push(`${source.logicalId}: reference getter '${binding.getterSignature}' is absent or ambiguous in pinned artifact ${artifactName}`);
      }catch(error){errors.push(`${source.logicalId}: invalid reference getter '${binding.getterSignature}': ${error instanceof Error?error.message:String(error)}`);}
    }
  }
  return errors;
}
