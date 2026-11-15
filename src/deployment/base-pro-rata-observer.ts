import { readFileSync } from 'fs';
import { canonicalJson } from '../canonical-json';
import { keccak256, type Address } from 'viem';
import { RpcTransport } from '../runtime/transport';
import { dependencyCommitment, evaluateDependencyQualificationV1, type DependencyDeclarationV1, type DependencyObservationV1, type DependencyQualificationPolicyV1 } from './dependency-qualification';
import { observeSafeAuthorityAtBlock } from './safe-observer';
import { observeSp1VerifierAtBlock } from './sp1-observer';
import { observePrfContractAtBlock, observePrfExecutionCallerAtBlock } from './prf-graph-observer';
import { buildBaseDependencyQualificationPolicy } from './base-dependency-policy';
import { observeCircleUsdcAtBlock, type CircleFundingCheckV1 } from './circle-usdc-observer';
import { operationNames, type OperationName } from './operation-policies';

const ADAPTER = 'protocol-deployments/base-pro-rata-readonly-adapters.v1';

const resumePendingOperations = operationNames.filter((operation): operation is Exclude<OperationName, 'RESUME'> => operation !== 'RESUME');
type ObservationOperation = 'PLAN' | OperationName;

export async function observeBaseProRataDependencies(input: {
  profilePath: string;
  transport: RpcTransport;
  rpcSourceId: string;
  operation: ObservationOperation;
  pendingOperation?: Exclude<OperationName, 'RESUME'>;
  usdcAccountsToCheck?: Address[];
  usdcFundingChecks?: CircleFundingCheckV1[];
}): Promise<Record<string, unknown>> {
  if (input.operation !== 'PLAN' && !(operationNames as readonly string[]).includes(input.operation)) throw new Error('READ_ONLY_OPERATION_UNSUPPORTED');
  if (input.operation === 'RESUME' && !input.pendingOperation) throw new Error('RESUME_PENDING_OPERATION_REQUIRED');
  if (input.operation !== 'RESUME' && input.pendingOperation) throw new Error('NON_RESUME_PENDING_OPERATION_FORBIDDEN');
  const profile = JSON.parse(readFileSync(input.profilePath, 'utf8')) as Record<string, any>;
  const inventory = profile.dependencyInventory.dependencies as Array<Record<string, any>>;
  const chainId = await input.transport.getChainId();
  if (chainId !== 84532) throw new Error(`Wrong chain: expected 84532, observed ${chainId}`);
  const block = await input.transport.getBlock();
  const observations: DependencyObservationV1[] = [];
  const decisions: any[] = [];
  const evaluations: any[] = [];
  const shared = { chainId, network: 'base-sepolia', observedAt: { blockNumber: block.number.toString(), blockHash: block.hash }, adapter: ADAPTER, rpcSources: [input.rpcSourceId] };
  for (const item of inventory) {
    let observation: DependencyObservationV1;
    if (item.logicalId === 'configuration-authority' && typeof item.address === 'string') {
      const address = item.address as `0x${string}`;
      try {
        const safe = await observeSafeAuthorityAtBlock({ transport: input.transport, address, blockHash: block.hash });
        observation = { dependencyId: item.logicalId, address, ...shared, method: safe.method, parameters: safe.parameters, raw: safe.raw, facts: safe.facts, outcome: 'success' };
      } catch (error) {
        observation = { dependencyId: item.logicalId, address, ...shared, method: 'block-hash-pinned Safe proxy and singleton inspection', parameters: {}, raw: {}, facts: {}, outcome: 'unavailable', failure: error instanceof Error ? error.message : String(error) };
      }
    } else if ((item.logicalId === 'contract/SP1VerifierGroth16' || item.logicalId === 'sp1-verification-backend-transitive') && typeof item.address === 'string') {
      const address = item.address as `0x${string}`;
      try {
        const sp1 = await observeSp1VerifierAtBlock({ transport: input.transport, address, blockHash: block.hash });
        observation = { dependencyId: item.logicalId, address, ...shared, method: sp1.method, parameters: sp1.parameters, raw: sp1.raw, facts: sp1.facts, outcome: 'success' };
      } catch (error) {
        observation = { dependencyId: item.logicalId, address, ...shared, method: 'block-hash-pinned SP1 verifier identity inspection', parameters: {}, raw: {}, facts: {}, outcome: 'unavailable', failure: error instanceof Error ? error.message : String(error) };
      }
    } else if (item.kind === 'deploy' && typeof item.address === 'string' && typeof item.contractType === 'string' && typeof item.runtimeBytecodeSha256 === 'string') {
      const address = item.address as `0x${string}`;
      const referenceBindings = (item.referenceBindings ?? []).flatMap((binding: {dependencyId:string;getterSignature:string}) => {
        const target = inventory.find((candidate) => candidate.logicalId === binding.dependencyId);
        return typeof target?.address === 'string' ? [{ ...binding, expectedAddress: target.address as `0x${string}` }] : [];
      });
      try {
        const graph = await observePrfContractAtBlock({ transport: input.transport, dependencyId: item.logicalId, address, blockHash: block.hash,
          expectedRuntimeBytecodeSha256: item.runtimeBytecodeSha256, requiredReferenceDependencyIds: (item.referenceBindings ?? []).map((binding: {dependencyId:string}) => binding.dependencyId),
          requiredReferenceBindings: (item.referenceBindings ?? []).map((binding: {dependencyId:string;getterSignature:string}) => ({dependencyId:binding.dependencyId,getterSignature:binding.getterSignature})), referenceBindings });
        if (item.contractType === 'SourceBoundProRataEntitlementRatificationControllerV1') {
          const expectedCaller = typeof item.expectedIdentity?.executionCallerAddress === 'string' ? item.expectedIdentity.executionCallerAddress as `0x${string}` : undefined;
          const caller = await observePrfExecutionCallerAtBlock({ transport: input.transport, controller: address, blockHash: block.hash, expectedCaller });
          Object.assign(graph.raw, { executionCaller: caller.raw });
          Object.assign(graph.facts, caller.facts);
          Object.assign(graph.parameters, { executionCallerObservation: caller.parameters });
        }
        observation = { dependencyId: item.logicalId, address, ...shared, method: graph.method, parameters: graph.parameters, raw: graph.raw, facts: graph.facts, outcome: 'success' };
      } catch (error) {
        observation = { dependencyId: item.logicalId, address, ...shared, method: 'block-hash-pinned PRF contract graph inspection', parameters: {}, raw: {}, facts: {}, outcome: 'unavailable', failure: error instanceof Error ? error.message : String(error) };
      }
    } else if ((item.logicalId === 'operation-token' || item.logicalId === 'circle-usdc-implementation-transitive' || item.logicalId === 'circle-usdc-signature-checker-transitive') && typeof item.address === 'string') {
      const address = item.address as `0x${string}`;
      try {
        if (item.logicalId !== 'operation-token') {
          const code = await input.transport.getCodeAtBlockHash(address, block.hash);
          if (!code || code === '0x') throw new Error('DEPENDENCY_CODE_MISSING');
          const facts = { runtimeCodeHash: keccak256(code) };
          observation = { dependencyId: item.logicalId, address, ...shared, method: 'eth_getCode', parameters: {}, raw: { code }, facts, outcome: 'success' };
        } else {
          const token = await observeCircleUsdcAtBlock({ transport: input.transport, address, blockHash: block.hash, accountsToCheck: input.usdcAccountsToCheck, fundingChecks: input.usdcFundingChecks });
          observation = { dependencyId: item.logicalId, address, ...shared, method: token.method, parameters: token.parameters, raw: token.raw, facts: token.facts, outcome: 'success' };
        }
      } catch (error) {
        observation = { dependencyId: item.logicalId, address, ...shared, method: 'block-hash-pinned Circle FiatTokenProxy/ERC20 reads', parameters: {}, raw: {}, facts: {}, outcome: 'unavailable', failure: error instanceof Error ? error.message : String(error) };
      }
    } else {
      observation = { dependencyId: item.logicalId, address: item.address ?? null, ...shared, method: 'selection/deployment availability check', parameters: {}, raw: {}, facts: {}, outcome: item.address ? 'unavailable' : 'failed', failure: item.address ? 'adapter not implemented or dependency not deployed' : 'dependency selection unresolved' };
    }
    observations.push(observation);
    const { policy, policyRoot } = buildBaseDependencyQualificationPolicy({ item: item as any, profile, contracts: profile.contracts as any, releaseRoot: profile.artifactBundle.bundleRoot });
    const expected = policy.expected;
    const declaration: DependencyDeclarationV1 = {
      dependencyId: item.logicalId, kind: item.logicalId.includes('authority') ? 'authority' : item.logicalId.includes('token') || item.logicalId.includes('circle') ? 'token' : item.logicalId.includes('verifier') || item.logicalId.includes('sp1') ? 'verifier' : 'contract',
      chainIdentity: { chainId: 84532, network: 'base-sepolia' }, locator: item.address ?? null,
      expectedIdentity: expected, capabilities: policy.requiredCapabilities, relationships: [],
      mutability: item.logicalId.includes('token') || item.logicalId.includes('implementation') ? 'mixed' : 'immutable', applicableOperations: [input.operation],
      qualificationPolicyRoot: policyRoot, freshnessPolicy: { maxBlockAge: 0, recheckBefore: [] },
      invalidationPolicy: [], recoveryPolicy: [],
    };
    const decision = evaluateDependencyQualificationV1({ declaration, policy, observation, operation: input.operation, currentBlock: block.number });
    evaluations.push({ declaration, policy, observation, operation: input.operation, pendingOperation: input.pendingOperation ?? null, currentBlock: block.number.toString() });
    decisions.push({ ...decision, unresolvedInputs: item.unresolvedInputs, selectedKind: item.kind });
  }
  let canonical = false;
  let canonicalityError: string | null = null;
  try { canonical = await input.transport.assertCanonicalBlock(block.number, block.hash); }
  catch (error) { canonicalityError = error instanceof Error ? error.message : String(error); }
  if (!canonical) {
    for (let i = 0; i < decisions.length; i++) {
      const { decisionRoot: ignored, ...body } = decisions[i];
      body.result = 'UNAVAILABLE';
      body.findings = [...body.findings, { code: 'OBSERVATION_CANONICALITY_NOT_ESTABLISHED' }];
      decisions[i] = { ...body, decisionRoot: dependencyCommitment('prf-dependency-decision:v1:', body) };
    }
  }
  const body = { schema: 'base-pro-rata-dependency-observation-bundle.v1', profileId: profile.profileId, release: profile.artifactBundle, operation: input.operation, pendingOperation: input.pendingOperation ?? null, chainId, network: 'base-sepolia', rpcSourceId: input.rpcSourceId, observedBlock: { number: block.number.toString(), hash: block.hash }, canonicalAtRecheck: canonical, canonicalityError, evaluations, observations, decisions };
  return { ...body, bundleRoot: dependencyCommitment('prf-base-dependency-observation-bundle:v1:', body) };
}

export function verifyBaseProRataObservationBundle(bundle: Record<string, any>): boolean {
  if (bundle.schema !== 'base-pro-rata-dependency-observation-bundle.v1' || !Number.isSafeInteger(bundle.chainId) || typeof bundle.network !== 'string' ||
      !bundle.observedBlock || !/^\d+$/.test(bundle.observedBlock.number) || !/^0x[0-9a-fA-F]{64}$/.test(bundle.observedBlock.hash) ||
      !Array.isArray(bundle.evaluations) || !Array.isArray(bundle.decisions) || !Array.isArray(bundle.observations)) return false;
  if (bundle.operation !== 'PLAN' && !(operationNames as readonly string[]).includes(bundle.operation)) return false;
  if (bundle.operation === 'RESUME' && !resumePendingOperations.includes(bundle.pendingOperation)) return false;
  if (bundle.operation !== 'RESUME' && bundle.pendingOperation != null) return false;
  const { bundleRoot, ...body } = bundle;
  if (dependencyCommitment('prf-base-dependency-observation-bundle:v1:', body) !== bundleRoot) return false;
  if (bundle.evaluations.length !== bundle.decisions.length || bundle.evaluations.length !== bundle.observations.length) return false;
  const observationIds = bundle.observations.map((observation: any) => observation?.dependencyId);
  const decisionIds = bundle.decisions.map((decision: any) => decision?.dependencyId);
  if (observationIds.some((id: unknown) => typeof id !== 'string') || new Set(observationIds).size !== observationIds.length || new Set(decisionIds).size !== decisionIds.length) return false;
  for (const observation of bundle.observations) {
    if (observation.chainId !== bundle.chainId || observation.network !== bundle.network ||
        observation.observedAt?.blockNumber !== bundle.observedBlock.number ||
        observation.observedAt?.blockHash?.toLowerCase() !== bundle.observedBlock.hash.toLowerCase()) return false;
  }
  for (let i = 0; i < bundle.evaluations.length; i++) {
    const input = bundle.evaluations[i];
    if (input.operation !== bundle.operation || (input.pendingOperation ?? null) !== (bundle.pendingOperation ?? null)) return false;
    const observed = bundle.observations.find((observation: any) => observation.dependencyId === input.observation?.dependencyId);
    if (!observed || input.declaration?.dependencyId !== input.observation?.dependencyId || input.observation?.dependencyId !== bundle.decisions[i]?.dependencyId || dependencyCommitment('prf-dependency-observation:v1:', input.observation) !== dependencyCommitment('prf-dependency-observation:v1:', observed)) return false;
    const replayed = evaluateDependencyQualificationV1({ ...input, currentBlock: BigInt(input.currentBlock) });
    if (canonicalJson(replayed) !== canonicalJson(bundle.decisions[i] && Object.fromEntries(Object.entries(bundle.decisions[i]).filter(([key]) => !['unresolvedInputs', 'selectedKind'].includes(key))))) return false;
  }
  return true;
}
