import { createHash } from 'crypto';
import { z } from 'zod';
import { canonicalJson } from '../canonical-json';
import { ConfigError } from '../errors';

export const dependencyDeclarationV1Schema = z.object({
  dependencyId: z.string().min(1), kind: z.enum(['contract', 'proxy', 'authority', 'verifier', 'token', 'rpc-source', 'release-artifact', 'policy']),
  chainIdentity: z.object({ chainId: z.number().int().positive(), network: z.string().min(1) }).nullable(),
  locator: z.string().nullable(), expectedIdentity: z.record(z.string(), z.unknown()),
  capabilities: z.array(z.string()), relationships: z.array(z.string()),
  mutability: z.enum(['immutable', 'mutable-implementation', 'mutable-authority', 'mutable-operational-state', 'mixed']),
  applicableOperations: z.array(z.string().min(1)), qualificationPolicyRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
  freshnessPolicy: z.object({ maxBlockAge: z.number().int().nonnegative().nullable(), recheckBefore: z.array(z.string()) }),
  invalidationPolicy: z.array(z.string()), recoveryPolicy: z.array(z.string()),
}).strict();

export const dependencyObservationV1Schema = z.object({
  dependencyId: z.string().min(1), address: z.string().regex(/^0x[0-9a-fA-F]{40}$/).nullable(),
  chainId: z.number().int().positive().nullable(), network: z.string().nullable(),
  observedAt: z.object({ blockNumber: z.string().regex(/^\d+$/), blockHash: z.string().regex(/^0x[0-9a-fA-F]{64}$/) }).nullable(),
  method: z.string().min(1), parameters: z.record(z.string(), z.unknown()), raw: z.record(z.string(), z.unknown()),
  facts: z.record(z.string(), z.unknown()), adapter: z.string().min(1), rpcSources: z.array(z.string()),
  outcome: z.enum(['success', 'failed', 'unavailable']), failure: z.string().optional(),
}).strict();

export const dependencyQualificationPolicyV1Schema = z.object({
  policyId: z.string().min(1), version: z.literal(1), expected: z.record(z.string(), z.unknown()),
  requiredCapabilities: z.array(z.string()), allowedOperations: z.array(z.string()),
  maxBlockAge: z.number().int().nonnegative().nullable(),
}).strict();

export type DependencyDeclarationV1 = z.infer<typeof dependencyDeclarationV1Schema>;
export type DependencyObservationV1 = z.infer<typeof dependencyObservationV1Schema>;
export type DependencyQualificationPolicyV1 = z.infer<typeof dependencyQualificationPolicyV1Schema>;
export type DependencyQualificationDecisionV1 = {
  schema: 'dependency-qualification-decision.v1'; dependencyId: string; policyRoot: string;
  observationRoot: string; operation: string; result: 'QUALIFIED'|'CHANGED'|'UNRESOLVED'|'INCOMPATIBLE'|'UNAVAILABLE'|'STALE';
  findings: Array<{ code: string; expected?: unknown; observed?: unknown }>;
  decisionRoot: string;
};

export function dependencyCommitment(domain: string, value: unknown): string {
  return `0x${createHash('sha256').update(`${domain}${canonicalJson(value)}`, 'utf8').digest('hex')}`;
}

export function assertDependencyGraphV1(declarations: DependencyDeclarationV1[]): void {
  const ids = declarations.map((d) => d.dependencyId);
  if (new Set(ids).size !== ids.length) throw new ConfigError('DEPENDENCY_GRAPH_DUPLICATE_ID', 'Dependency graph contains duplicate identifiers');
  const known = new Set(ids);
  for (const declaration of declarations) for (const related of declaration.relationships) {
    if (!known.has(related)) throw new ConfigError('DEPENDENCY_GRAPH_REFERENCE_MISSING', `Dependency '${declaration.dependencyId}' references undeclared '${related}'`);
  }
  const visiting = new Set<string>(); const visited = new Set<string>();
  const visit = (id: string): void => {
    if (visiting.has(id)) throw new ConfigError('DEPENDENCY_GRAPH_CYCLE', `Dependency graph contains a cycle at '${id}'`);
    if (visited.has(id)) return;
    visiting.add(id); declarations.find((d) => d.dependencyId === id)!.relationships.forEach(visit); visiting.delete(id); visited.add(id);
  };
  ids.forEach(visit);
}

export function evaluateDependencyQualificationV1(input: {
  declaration: DependencyDeclarationV1; policy: DependencyQualificationPolicyV1;
  observation: DependencyObservationV1; operation: string; currentBlock?: bigint;
}): DependencyQualificationDecisionV1 {
  const declaration = dependencyDeclarationV1Schema.parse(input.declaration);
  const policy = dependencyQualificationPolicyV1Schema.parse(input.policy);
  const observation = dependencyObservationV1Schema.parse(input.observation);
  const policyRoot = dependencyCommitment('prf-dependency-policy:v1:', policy);
  const observationRoot = dependencyCommitment('prf-dependency-observation:v1:', observation);
  const findings: DependencyQualificationDecisionV1['findings'] = [];
  let result: DependencyQualificationDecisionV1['result'] = 'QUALIFIED';
  const rank = { QUALIFIED: 0, STALE: 1, UNAVAILABLE: 2, INCOMPATIBLE: 3, CHANGED: 4, UNRESOLVED: 5 };
  const fail = (code: string, expected?: unknown, observed?: unknown, state: typeof result = 'INCOMPATIBLE') => {
    findings.push({ code, ...(expected === undefined ? {} : { expected }), ...(observed === undefined ? {} : { observed }) });
    if (rank[state] > rank[result]) result = state;
  };
  if (observation.dependencyId !== declaration.dependencyId) fail('DEPENDENCY_ID_MISMATCH', declaration.dependencyId, observation.dependencyId);
  if (declaration.qualificationPolicyRoot !== policyRoot) fail('POLICY_ROOT_MISMATCH', declaration.qualificationPolicyRoot, policyRoot);
  if (!declaration.locator || !declaration.chainIdentity || Object.keys(declaration.expectedIdentity).length === 0) fail('DEPENDENCY_SELECTION_UNRESOLVED', 'selected locator, chain and identity', { locator: declaration.locator, chainIdentity: declaration.chainIdentity, expectedIdentity: declaration.expectedIdentity }, 'UNRESOLVED');
  if (!input.policy.allowedOperations.includes(input.operation) || !declaration.applicableOperations.includes(input.operation)) fail('OPERATION_NOT_APPLICABLE', input.operation, declaration.applicableOperations, 'UNRESOLVED');
  if (observation.outcome === 'unavailable' || observation.outcome === 'failed') fail('OBSERVATION_UNAVAILABLE', 'success', observation.failure ?? observation.outcome, 'UNAVAILABLE');
  if (observation.chainId !== declaration.chainIdentity?.chainId) fail('CHAIN_ID_MISMATCH', declaration.chainIdentity?.chainId, observation.chainId);
  if (observation.network !== declaration.chainIdentity?.network) fail('NETWORK_IDENTITY_MISMATCH', declaration.chainIdentity?.network, observation.network);
  if (observation.address?.toLowerCase() !== declaration.locator?.toLowerCase()) fail('ADDRESS_MISMATCH', declaration.locator, observation.address);
  for (const [key, expected] of Object.entries({ ...policy.expected, ...declaration.expectedIdentity })) {
    const actual = observation.facts[key];
    if (actual === undefined || canonicalJson(actual) !== canonicalJson(expected))
      fail(`IDENTITY_MISMATCH:${key}`, expected, actual);
  }
  for (const capability of policy.requiredCapabilities) {
    if (!declaration.capabilities.includes(capability) || observation.facts[capability] === undefined || observation.facts[capability] === null) fail(`CAPABILITY_MISSING:${capability}`, true, observation.facts[capability], 'UNRESOLVED');
    else if (observation.facts[capability] !== true) fail(`CAPABILITY_UNSUPPORTED:${capability}`, true, observation.facts[capability], 'INCOMPATIBLE');
  }
  if (!observation.observedAt || input.currentBlock === undefined) fail('FRESHNESS_CONTEXT_MISSING', 'pinned block and current block', undefined, 'UNAVAILABLE');
  if (input.currentBlock !== undefined && policy.maxBlockAge !== null && observation.observedAt) {
    const age = input.currentBlock - BigInt(observation.observedAt.blockNumber);
    if (age < 0n || age > BigInt(policy.maxBlockAge)) fail('OBSERVATION_STALE', `<=${policy.maxBlockAge} blocks`, age.toString(), 'STALE');
  }
  const body = { schema: 'dependency-qualification-decision.v1' as const, dependencyId: declaration.dependencyId, policyRoot,
    observationRoot, operation: input.operation, result, findings };
  return { ...body, decisionRoot: dependencyCommitment('prf-dependency-decision:v1:', body) };
}
