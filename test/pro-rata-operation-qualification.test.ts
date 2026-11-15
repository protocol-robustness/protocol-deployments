import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
import { dependencyCommitment, evaluateDependencyQualificationV1, type DependencyObservationV1 } from '../src/deployment/dependency-qualification';
import { compareDependencyBaseline, createAcceptedDependencyBaseline } from '../src/deployment/dependency-invalidation';
import { buildBaseDependencyQualificationPolicy } from '../src/deployment/base-dependency-policy';
import { buildProtectedProRataOperationPolicies, fundingIntentRootV1, loadValidatedOperationPolicySetV1, operationApprovalRoot, operationQualificationRoot, operationPolicySetCommitment, operationResumeReconciliationRoot, type OperationName } from '../src/deployment/operation-policies';
import { evaluateProtectedProRataOperationFromEvidence } from '../src/deployment/pro-rata-operation-qualification';

const profile=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config/pro-rata-v2-entitlement/base-sepolia.profile.json'),'utf8'));
const releaseRoot=profile.artifactBundle.bundleRoot;
const authorityRoot=`0x${'34'.repeat(32)}`;
const identity={chainId:84532,releaseRoot,deploymentId:'synthetic-deployment',sessionId:'synthetic-session'};
const fundingIntent={schema:'pro-rata-funding-intent.v1' as const,chainId:84532,releaseRoot,planRoot:`0x${'46'.repeat(32)}`,deploymentId:identity.deploymentId,sessionId:identity.sessionId,token:profile.dependencyInventory.dependencies.find((item:any)=>item.logicalId==='operation-token').address,funder:`0x${'56'.repeat(20)}`,spender:`0x${'67'.repeat(20)}`,recipient:`0x${'78'.repeat(20)}`,amount:'1000000'};
const fundingIntentRoot=fundingIntentRootV1(fundingIntent);
const inventory=profile.dependencyInventory.dependencies.map((item:any,index:number)=>({...item,status:'qualified',unresolvedInputs:[],address:item.address??`0x${(index+1).toString(16).padStart(40,'0')}`,...(item.logicalId==='configuration-authority'?{expectedIdentity:{singletonCodeHash:`0x${'aa'.repeat(32)}`}}:{})}));
const policies=buildProtectedProRataOperationPolicies(inventory,profile.contracts,releaseRoot);
const policySetRoot=operationPolicySetCommitment(policies,84532,releaseRoot,[authorityRoot],[]);
const policySet=loadValidatedOperationPolicySetV1({policies,inventory,contracts:profile.contracts,chainId:84532,releaseRoot,trustedPolicySetRoot:policySetRoot,trustedApprovalAuthorityRoots:[authorityRoot]});
const basePolicies=buildProtectedProRataOperationPolicies(profile.dependencyInventory.dependencies,profile.contracts,releaseRoot);
const basePolicySet=loadValidatedOperationPolicySetV1({policies:basePolicies,inventory:profile.dependencyInventory.dependencies,contracts:profile.contracts,chainId:84532,releaseRoot,trustedPolicySetRoot:profile.operationPolicyTrust.policySetRoot,trustedApprovalAuthorityRoots:profile.operationPolicyTrust.trustedApprovalAuthorityRoots});

function syntheticEvidence(fundingOverrides:Record<string,unknown>={},operation:'PLAN'|OperationName='FUND',resumePendingOperation:Exclude<OperationName,'RESUME'>='FUND'){
  const observedAt={blockNumber:'100',blockHash:`0x${'77'.repeat(32)}`};
  const pendingOperation=operation==='RESUME'?resumePendingOperation:null;
  const evaluations:any[]=[];const observations:DependencyObservationV1[]=[];const decisions:any[]=[];const comparisons:any[]=[];
  for(const item of inventory){
    const {policy,policyRoot}=buildBaseDependencyQualificationPolicy({item,profile,contracts:profile.contracts,releaseRoot});
    const facts:Record<string,unknown>={...policy.expected};for(const capability of policy.requiredCapabilities)facts[capability]=true;if(item.logicalId==='operation-token')facts.fundingChecks={'synthetic-funding':{owner:fundingIntent.funder,spender:fundingIntent.spender,requiredAmount:fundingIntent.amount,balance:'2000000',allowance:'2000000',balanceSufficient:true,allowanceSufficient:true,...fundingOverrides}};
    if(policy.requiredCapabilities.includes('runtimeIdentityMatches'))facts.runtimeIdentityMatches=true;
    if(policy.requiredCapabilities.includes('referencesMatch'))facts.referencesMatch=true;
    const observation:DependencyObservationV1={dependencyId:item.logicalId,address:item.address,chainId:84532,network:'base-sepolia',observedAt,method:'synthetic deterministic fixture',parameters:{},raw:{},facts,adapter:'test/dqi2f-fixture.v1',rpcSources:['synthetic'],outcome:'success'};
    const declaration:any={dependencyId:item.logicalId,kind:'contract',chainIdentity:{chainId:84532,network:'base-sepolia'},locator:item.address,expectedIdentity:policy.expected,capabilities:policy.requiredCapabilities,relationships:[],mutability:'immutable',applicableOperations:[...policy.allowedOperations],qualificationPolicyRoot:policyRoot,freshnessPolicy:{maxBlockAge:0,recheckBefore:[]},invalidationPolicy:[],recoveryPolicy:[]};
    const decision=evaluateDependencyQualificationV1({declaration,policy,observation,operation,currentBlock:100n});
    evaluations.push({declaration,policy,observation,operation,pendingOperation,currentBlock:'100'});observations.push(observation);decisions.push(decision);
    const materialProperties=['address','chainId',...Object.keys(facts)];
    const baseline=createAcceptedDependencyBaseline({dependencyId:item.logicalId,policyRoot,observation,acceptedBy:'synthetic-reviewer',acceptedAuthorityRoot:authorityRoot,acceptanceEvidenceRoot:`0x${'55'.repeat(32)}`,materialProperties,affectedOperations:['DEPLOY','AUTHORIZE_FUNDING','FUND','PROPOSE_ACTIVATION','ACTIVATE']});
    const trust={policyRoot,authorityRoots:[authorityRoot],verifyAcceptance:()=>true};
    comparisons.push(compareDependencyBaseline({baseline,observation,policyRoot,canonical:true,baselineCanonical:true,trust,currentBlock:100n,maxBlockAge:0n}));
  }
  const body={schema:'base-pro-rata-dependency-observation-bundle.v1',profileId:profile.profileId,release:profile.artifactBundle,operation,pendingOperation,chainId:84532,network:'base-sepolia',rpcSourceId:'synthetic',observedBlock:{number:'100',hash:observedAt.blockHash},canonicalAtRecheck:true,canonicalityError:null,evaluations,observations,decisions};
  const observationBundle={...body,bundleRoot:dependencyCommitment('prf-base-dependency-observation-bundle:v1:',body)};
  return {observationBundle,comparisons};
}

function approvals(operation:string){return policies[operation as keyof typeof policies].requiredApprovals.map((kind:string)=>{const body={kind,operation,...identity,evidenceRoot:`0x${'88'.repeat(32)}`,authorityRoot,...(['AUTHORIZE_FUNDING','FUND'].includes(operation)?{fundingIntentRoot}:{})};return {...body,approvalRoot:operationApprovalRoot(body)};});}
function resumeRecord(pendingOperation:'FUND'|'ACTIVATE'='FUND'){const body={schema:'operation-resume-reconciliation.v1',pendingOperation,...identity,observedBlock:{number:'100',hash:`0x${'77'.repeat(32)}`},canonical:true,result:'safe-to-continue',nextActionId:`next/${pendingOperation.toLowerCase()}`,transactionEvidenceRoots:[],stateEvidenceRoot:`0x${'89'.repeat(32)}`};return {...body,reconciliationRoot:operationResumeReconciliationRoot(body)};}
const syntheticVerifiedReference=()=>({verified:true as const,bundleRoot:'sha256:'+'ab'.repeat(32),attestationId:'fixture-attestation',attestorId:'fixture-reviewer',verifierCommit:'cd'.repeat(20),bundleStatus:'fully-verified' as const,verificationMode:'prf-attestation-record.v1' as const});
function evaluate(operation:OperationName,extra:Record<string,unknown>={}){const {fundingOverrides,...rest}=extra;const {observationBundle,comparisons}=syntheticEvidence((fundingOverrides??{}) as Record<string,unknown>,operation);const operationApprovals=operation==='RESUME'?[...approvals('RESUME'),...approvals('FUND')]:approvals(operation);return evaluateProtectedProRataOperationFromEvidence({profileId:profile.profileId,releaseRoot,observationBundle,policySet,operation,identity,currentBlock:100,qualificationComparisons:comparisons,invalidations:[],approvals:operationApprovals,verifyEvidence:syntheticVerifiedReference,fundingIntent,...(operation==='RESUME'?{pendingOperation:'FUND' as const,resumeReconciliation:resumeRecord('FUND')}:{}),...rest} as any);}

describe('integrated protected pro-rata dependency gate',()=>{
  it('rejects observations scoped to another operation or pending resume operation',()=>{
    const plan=syntheticEvidence({},'PLAN').observationBundle;
    expect(evaluate('FUND',{observationBundle:plan})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_OPERATION_SCOPE_MISMATCH'}]});
    const otherResume=syntheticEvidence({},'RESUME','ACTIVATE').observationBundle;
    expect(evaluate('RESUME',{observationBundle:otherResume})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_OPERATION_SCOPE_MISMATCH'}]});
    const relabeled={...plan,operation:'FUND'};delete (relabeled as any).bundleRoot;
    const {bundleRoot:_root,...body}=relabeled;
    const forged={...body,bundleRoot:dependencyCommitment('prf-base-pro-rata-dependency-observation-bundle:v1:',body)};
    expect(evaluate('FUND',{observationBundle:forged})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_BUNDLE_INVALID'}]});
  });
  it('allows a synthetic operation only from replayable observation, trusted-baseline comparison, policy, and approval records',()=>{
    const result=evaluate('FUND') as any;
    expect(result.result).toBe('ALLOW');expect(result.observationBundleRoot).toMatch(/^0x[0-9a-f]{64}$/);expect(result.evidenceReferences.length).toBeGreaterThan(0);expect(result.gateDecision.policySetRoot).toBe(policySet.policySetRoot);
    expect((evaluate('ACTIVATE',{approvals:approvals('FUND')}) as any).result).toBe('BLOCK');
  });
  it('binds every signed dependency qualification to the selected profile and observation scope',()=>{
    const seen:any[]=[];
    const result=evaluate('FUND',{verifyEvidence:(input:any)=>{if(input.kind==='qualification')seen.push(input.record);return syntheticVerifiedReference();}}) as any;
    expect(result.result).toBe('ALLOW');
    expect(seen.length).toBeGreaterThan(0);
    for(const record of seen){
      expect(record).toMatchObject({profileId:profile.profileId,operation:'FUND',pendingOperation:null,observationBundleRoot:result.observationBundleRoot});
      const {qualificationRoot,...body}=record;
      expect(qualificationRoot).toBe(operationQualificationRoot(body));
    }
  });
  it('blocks substituted bundle roots, policy/release mismatches, untrusted evidence, and stale qualifications',()=>{
    const {observationBundle,comparisons}=syntheticEvidence();
    expect(evaluate('FUND',{observationBundle:{...observationBundle,bundleRoot:`0x${'00'.repeat(32)}`}})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_BUNDLE_INVALID'}]});
    const changedBody={...observationBundle,observations:observationBundle.observations.map((observation:any,index:number)=>index===0?{...observation,facts:{...observation.facts,substituted:true}}:observation)};delete (changedBody as any).bundleRoot;
    const substituted={...changedBody,bundleRoot:dependencyCommitment('prf-base-dependency-observation-bundle:v1:',changedBody)};
    expect(evaluate('FUND',{observationBundle:substituted})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_BUNDLE_INVALID'}]});
    expect(evaluate('FUND',{identity:{...identity,releaseRoot:`0x${'99'.repeat(32)}`}})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_RELEASE_MISMATCH'}]});
    expect(evaluate('FUND',{verifyEvidence:()=>false}).result).toBe('BLOCK');
    const stale=evaluate('FUND',{currentBlock:101}) as any;expect(stale.findings.some((finding:any)=>finding.code==='DEPENDENCY_STALE')).toBe(true);
    expect(comparisons.every((comparison:any)=>comparison.result==='QUALIFIED')).toBe(true);
  });
  it('rejects a replayable mixed-block observation bundle even when its commitment is recomputed',()=>{
    const {observationBundle}=syntheticEvidence();
    const mixed:any=structuredClone(observationBundle);
    const changedObservation={...mixed.observations[0],observedAt:{blockNumber:'99',blockHash:`0x${'66'.repeat(32)}`}};
    mixed.observations[0]=changedObservation;
    mixed.evaluations[0]={...mixed.evaluations[0],observation:changedObservation};
    mixed.decisions[0]=evaluateDependencyQualificationV1({...mixed.evaluations[0],currentBlock:100n});
    const {bundleRoot:_oldRoot,...mixedBody}=mixed;
    mixed.bundleRoot=dependencyCommitment('prf-base-dependency-observation-bundle:v1:',mixedBody);
    expect(evaluate('FUND',{observationBundle:mixed})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_BUNDLE_INVALID'}]});
  });
  it('retains resume reconciliation evidence and blocks resume without it',()=>{
    const resumed=evaluate('RESUME') as any;
    expect(resumed.result,JSON.stringify(resumed.findings)).toBe('ALLOW');
    expect(resumed.resumeReconciliationRoot).toBe(resumeRecord('FUND').reconciliationRoot);
    expect(resumed.evidenceReferences.some((reference:any)=>reference.kind==='resume-reconciliation'&&reference.root===resumed.resumeReconciliationRoot)).toBe(true);expect(resumed.evidenceReferences.some((reference:any)=>reference.kind==='pending-operation-gate'&&reference.root===resumed.gateDecision.evidenceReferences.find((item:any)=>item.kind==='pending-operation-gate')?.root)).toBe(true);for(const dependencyId of policies.FUND.dependencyClosure)expect(resumed.evidenceReferences).toContainEqual(expect.objectContaining({kind:'qualification',dependencyId}));for(const approval of approvals('FUND'))expect(resumed.evidenceReferences).toContainEqual({kind:'approval',root:approval.approvalRoot});
    const missing=evaluate('RESUME',{resumeReconciliation:undefined,receiptsReconciled:true}) as any;
    expect(missing.result).toBe('BLOCK');
    expect(missing.findings.some((finding:any)=>finding.code==='RESUME_RECONCILIATION_REQUIRED')).toBe(true);
  });
  it('binds FUND to the exact block-pinned token balance and allowance observation and intent approval',()=>{
    const allowed=evaluate('FUND') as any;expect(allowed.result).toBe('ALLOW');expect(allowed.fundingIntentRoot).toBe(fundingIntentRoot);expect(allowed.gateDecision.fundingIntent).toEqual(fundingIntent);expect(allowed.fundingReadiness).toMatchObject({intentRoot:fundingIntentRoot,amount:fundingIntent.amount,balance:'2000000',allowance:'2000000',blockNumber:100,canonical:true});expect(allowed.evidenceReferences.some((reference:any)=>reference.kind==='funding-readiness'&&/^0x[0-9a-f]{64}$/.test(reference.root))).toBe(true);
    expect(evaluate('FUND',{fundingIntent:undefined})).toMatchObject({result:'BLOCK',findings:expect.arrayContaining([expect.objectContaining({code:'FUNDING_INTENT_REQUIRED'})])});
    const wrongToken={...fundingIntent,token:`0x${'99'.repeat(20)}`};expect(evaluate('FUND',{fundingIntent:wrongToken})).toMatchObject({result:'BLOCK',findings:[{code:'FUNDING_TOKEN_OBSERVATION_MISMATCH'}]});
    expect(evaluate('FUND',{fundingIntent:{...fundingIntent,recipient:`0x${'aa'.repeat(20)}`}})).toMatchObject({result:'BLOCK',findings:expect.arrayContaining([expect.objectContaining({code:'OPERATION_APPROVAL_MISSING'})])});
    expect(evaluate('FUND',{fundingOverrides:{balance:'999999'}})).toMatchObject({result:'BLOCK',findings:expect.arrayContaining([expect.objectContaining({code:'FUNDING_BALANCE_INSUFFICIENT'})])});
    expect(evaluate('FUND',{fundingOverrides:{allowance:'999999'}})).toMatchObject({result:'BLOCK',findings:expect.arrayContaining([expect.objectContaining({code:'FUNDING_ALLOWANCE_INSUFFICIENT'})])});
    expect(evaluate('FUND',{fundingOverrides:{owner:`0x${'99'.repeat(20)}`}})).toMatchObject({result:'BLOCK',findings:expect.arrayContaining([expect.objectContaining({code:'FUNDING_READINESS_MISSING'})])});
    expect(evaluate('FUND',{currentBlock:101})).toMatchObject({result:'BLOCK',findings:expect.arrayContaining([expect.objectContaining({code:'FUNDING_READINESS_STALE'})])});
    const {observationBundle,comparisons}=syntheticEvidence();const noncanonical={...observationBundle,canonicalAtRecheck:false};const {bundleRoot:_root,...body}=noncanonical;const bundle={...body,bundleRoot:dependencyCommitment('prf-base-dependency-observation-bundle:v1:',body)};
    expect(evaluate('FUND',{observationBundle:bundle,qualificationComparisons:comparisons})).toMatchObject({result:'BLOCK',findings:[{code:'OBSERVATION_NOT_CANONICAL'}]});
    expect(evaluate('RESUME',{fundingOverrides:{allowance:'999999'}})).toMatchObject({result:'BLOCK',findings:expect.arrayContaining([expect.objectContaining({code:'PENDING_OPERATION_BLOCKED'})])});
    expect(allowed.gateDecision.evidenceReferences.some((reference:any)=>reference.kind==='approval')).toBe(true);
  });
  it('retains the Base profile as unresolved and blocked in the actual observer bundle',()=>{
    const actualInventory=profile.dependencyInventory.dependencies;
    expect(actualInventory.some((item:any)=>item.status==='unresolved')).toBe(true);
    expect(profile.readiness.status).toBe('blocked');expect(profile.readiness.deploymentEnabled).toBe(false);expect(profile.readiness.admissionEnabled).toBe(false);
    const emptyBody={schema:'base-pro-rata-dependency-observation-bundle.v1',profileId:profile.profileId,release:profile.artifactBundle,operation:'FUND',pendingOperation:null,chainId:84532,network:'base-sepolia',rpcSourceId:'fixture',observedBlock:{number:'100',hash:'0x'+'77'.repeat(32)},canonicalAtRecheck:true,canonicalityError:null,evaluations:[],observations:[],decisions:[]};
    const observationBundle={...emptyBody,bundleRoot:dependencyCommitment('prf-base-dependency-observation-bundle:v1:',emptyBody)};
    const blocked=evaluateProtectedProRataOperationFromEvidence({profileId:profile.profileId,releaseRoot,observationBundle,policySet:basePolicySet,operation:'FUND',identity,currentBlock:100,qualificationComparisons:[],invalidations:[],approvals:[],verifyEvidence:syntheticVerifiedReference}) as any;
    expect(blocked.result).toBe('BLOCK');expect(blocked.findings.some((finding:any)=>finding.code==='DEPENDENCY_UNRESOLVED')).toBe(true);expect(blocked.findings.some((finding:any)=>finding.code==='OPERATION_APPROVAL_MISSING')).toBe(true);
  });
});
