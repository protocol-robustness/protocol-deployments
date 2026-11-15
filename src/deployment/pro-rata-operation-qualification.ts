import { dependencyCommitment } from './dependency-qualification';
import { evaluateOperationGateV1, fundingIntentRootV1, operationInvalidationRoot, operationQualificationRoot, type FundingIntentV1, type OperationGateInput, type OperationName, type ValidatedOperationPolicySetV1 } from './operation-policies';
import { verifyBaseProRataObservationBundle } from './base-pro-rata-observer';

type Identity = OperationGateInput['identity'];
type QualificationComparison = { schema:string; dependencyId:string; baselineRoot:string; policyRoot:string; observationRoot:string; result:string; blockedOperations:string[]; invalidationRoot:string };

function blocked(operation:OperationName, identity:Identity, code:string, observed?:unknown):Record<string,unknown>{
  const body={schema:'base-pro-rata-operation-qualification.v1',operation,identity,result:'BLOCK',findings:[{code,...(observed===undefined?{}:{observed})}],evidenceReferences:[]};
  return {...body,qualificationRoot:dependencyCommitment('prf-base-pro-rata-operation-qualification:v1:',body)};
}

/** Deterministic DQI-2F composition; trusts only records checked by the injected PRF evidence verifier. */
export function evaluateProtectedProRataOperationFromEvidence(input:{
  profileId:string; releaseRoot:string; observationBundle:Record<string,any>; policySet:ValidatedOperationPolicySetV1;
  operation:OperationName; identity:Identity; currentBlock:number; qualificationComparisons:QualificationComparison[];
  invalidations:OperationGateInput['invalidations']; approvals:OperationGateInput['approvals'];
  verifyEvidence:NonNullable<OperationGateInput['verifyEvidence']>; fundingIntent?:FundingIntentV1; pendingOperation?:OperationName; receiptsReconciled?:boolean; resumeReconciliation?:OperationGateInput['resumeReconciliation'];
}):Record<string,unknown>{
  if(!verifyBaseProRataObservationBundle(input.observationBundle))return blocked(input.operation,input.identity,'OBSERVATION_BUNDLE_INVALID');
  const bundle=input.observationBundle;
  if(bundle.operation!==input.operation||(input.operation==='RESUME'?bundle.pendingOperation!==input.pendingOperation:bundle.pendingOperation!=null))return blocked(input.operation,input.identity,'OBSERVATION_OPERATION_SCOPE_MISMATCH',{requestedOperation:input.operation,requestedPendingOperation:input.operation==='RESUME'?input.pendingOperation:null,observedOperation:bundle.operation,observedPendingOperation:bundle.pendingOperation??null});
  if(bundle.profileId!==input.profileId||bundle.chainId!==input.identity.chainId||bundle.chainId!==input.policySet.chainId)return blocked(input.operation,input.identity,'OBSERVATION_PROFILE_OR_CHAIN_MISMATCH');
  if(bundle.release?.bundleRoot?.toLowerCase()!==input.releaseRoot.toLowerCase()||input.identity.releaseRoot.toLowerCase()!==input.releaseRoot.toLowerCase()||input.policySet.releaseRoot.toLowerCase()!==input.releaseRoot.toLowerCase())return blocked(input.operation,input.identity,'OBSERVATION_RELEASE_MISMATCH');
  if(bundle.canonicalAtRecheck!==true)return blocked(input.operation,input.identity,'OBSERVATION_NOT_CANONICAL');
  const observations=new Map<string,any>((bundle.observations as any[]).map((observation)=>[observation.dependencyId,observation]));
  const decisions=new Map<string,any>((bundle.decisions as any[]).map((decision)=>[decision.dependencyId,decision]));
  const qualifications:OperationGateInput['qualifications']=[];
  for(const comparison of input.qualificationComparisons){
    const observation=observations.get(comparison.dependencyId);const decision=decisions.get(comparison.dependencyId);
    if(!observation||!decision)return blocked(input.operation,input.identity,'QUALIFICATION_DEPENDENCY_NOT_IN_OBSERVATION_BUNDLE',comparison.dependencyId);
    const observationRoot=dependencyCommitment('prf-dependency-observation:v1:',observation);
    if(comparison.observationRoot!==observationRoot||comparison.observationRoot!==decision.observationRoot||comparison.policyRoot!==decision.policyRoot)return blocked(input.operation,input.identity,'QUALIFICATION_OBSERVATION_BINDING_MISMATCH',comparison.dependencyId);
    if(operationInvalidationRoot(comparison as unknown as Record<string,unknown>)!==comparison.invalidationRoot)return blocked(input.operation,input.identity,'DQI2D_COMPARISON_ROOT_INVALID',comparison.dependencyId);
    if(comparison.result==='QUALIFIED'&&decision.result!=='QUALIFIED')return blocked(input.operation,input.identity,'QUALIFICATION_CONTRADICTS_DQI_OBSERVATION',comparison.dependencyId);
    const body={profileId:input.profileId,operation:input.operation,pendingOperation:input.operation==='RESUME'?(input.pendingOperation??null):null,observationBundleRoot:bundle.bundleRoot,dependencyId:comparison.dependencyId,policyRoot:comparison.policyRoot,result:comparison.result,blockNumber:Number(bundle.observedBlock.number),canonical:true,chainId:bundle.chainId,releaseRoot:input.releaseRoot,deploymentId:input.identity.deploymentId,sessionId:input.identity.sessionId,evidenceRoot:comparison.invalidationRoot,baselineRoot:comparison.baselineRoot,observationRoot:comparison.observationRoot,qualificationEvidence:comparison};
    qualifications.push({...body,qualificationRoot:operationQualificationRoot(body)});
  }
  const comparisonInvalidations=input.qualificationComparisons.filter((comparison)=>comparison.result!=='QUALIFIED'&&comparison.blockedOperations.includes(input.operation));
  let fundingReadiness:OperationGateInput['fundingReadiness'];
  const fundingApplies=input.operation==='FUND'||input.operation==='AUTHORIZE_FUNDING'||(input.operation==='RESUME'&&input.pendingOperation==='FUND');
  if(fundingApplies&&input.fundingIntent){
    const tokenObservation=observations.get('operation-token');
    if(!tokenObservation||String(tokenObservation.address).toLowerCase()!==input.fundingIntent.token.toLowerCase())return blocked(input.operation,input.identity,'FUNDING_TOKEN_OBSERVATION_MISMATCH');
    if(input.operation==='FUND'||(input.operation==='RESUME'&&input.pendingOperation==='FUND')){
      const checks=tokenObservation.facts?.fundingChecks??{};
      const matches=Object.values(checks).filter((check:any)=>String(check.owner).toLowerCase()===input.fundingIntent!.funder.toLowerCase()&&String(check.spender).toLowerCase()===input.fundingIntent!.spender.toLowerCase()&&check.requiredAmount===input.fundingIntent!.amount) as any[];
      if(matches.length===1){const check=matches[0];const observationRoot=dependencyCommitment('prf-dependency-observation:v1:',tokenObservation);fundingReadiness={schema:'pro-rata-funding-readiness.v1',intentRoot:fundingIntentRootV1(input.fundingIntent),observationRoot,blockNumber:Number(bundle.observedBlock.number),blockHash:bundle.observedBlock.hash,canonical:bundle.canonicalAtRecheck===true,token:input.fundingIntent.token,funder:input.fundingIntent.funder,spender:input.fundingIntent.spender,amount:input.fundingIntent.amount,balance:String(check.balance),allowance:String(check.allowance)};}
    }
  }
  const qualificationScope={profileId:input.profileId,operation:input.operation,pendingOperation:input.operation==='RESUME'?(input.pendingOperation??null):null,observationBundleRoot:bundle.bundleRoot};
  const gateInput:OperationGateInput={operation:input.operation,qualificationScope,policySet:input.policySet,qualifications,invalidations:[...input.invalidations,...comparisonInvalidations],approvals:input.approvals,identity:input.identity,currentBlock:input.currentBlock,verifyEvidence:input.verifyEvidence,fundingIntent:input.fundingIntent,fundingReadiness,pendingOperation:input.pendingOperation,receiptsReconciled:input.receiptsReconciled,resumeReconciliation:input.resumeReconciliation};
  const gate=evaluateOperationGateV1(gateInput) as Record<string,any>;
  const body={schema:'base-pro-rata-operation-qualification.v1',profileId:input.profileId,operation:input.operation,pendingOperation:input.operation==='RESUME'?(input.pendingOperation??null):null,identity:input.identity,releaseRoot:input.releaseRoot,observationBundleRoot:bundle.bundleRoot,policySetRoot:input.policySet.policySetRoot,fundingIntent:input.fundingIntent??null,fundingIntentRoot:input.fundingIntent?fundingIntentRootV1(input.fundingIntent):null,fundingReadiness:gate.fundingReadiness??null,qualificationComparisonRoots:input.qualificationComparisons.map((x)=>x.invalidationRoot).sort(),invalidationRoots:input.invalidations.map((x)=>x.invalidationRoot).sort(),approvalEvidenceRoots:input.approvals.map((x)=>x.evidenceRoot).sort(),resumeReconciliationRoot:input.resumeReconciliation?.reconciliationRoot??null,gateDecision:gate,result:gate.result,findings:gate.findings,evidenceReferences:gate.evidenceReferences};
  return {...body,qualificationRoot:dependencyCommitment('prf-base-pro-rata-operation-qualification:v1:',body)};
}
