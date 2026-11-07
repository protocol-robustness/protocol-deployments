import { z } from 'zod';
import { canonicalJson } from '../canonical-json';
import { dependencyCommitment, dependencyObservationV1Schema, type DependencyObservationV1 } from './dependency-qualification';

export const acceptedDependencyBaselineV1Schema = z.object({
  schema: z.literal('accepted-dependency-baseline.v1'), dependencyId: z.string().min(1),
  policyRoot: z.string().regex(/^0x[0-9a-f]{64}$/), identityRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
  observation: z.unknown(), acceptedBy: z.string().min(1), acceptedAuthorityRoot: z.string().regex(/^0x[0-9a-f]{64}$/), acceptanceEvidenceRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
  materialProperties: z.array(z.string().min(1)), affectedOperations: z.array(z.string().min(1)),
}).strict();
export type AcceptedDependencyBaselineV1 = z.infer<typeof acceptedDependencyBaselineV1Schema>;

export function createAcceptedDependencyBaseline(input: Omit<AcceptedDependencyBaselineV1, 'schema'|'identityRoot'>): AcceptedDependencyBaselineV1 {
  const observation = dependencyObservationV1Schema.parse(input.observation);
  if (observation.dependencyId !== input.dependencyId || observation.outcome !== 'success' || !observation.observedAt || !observation.chainId) throw new Error('BASELINE_OBSERVATION_INVALID');
  if (new Set(input.materialProperties).size !== input.materialProperties.length || new Set(input.affectedOperations).size !== input.affectedOperations.length) throw new Error('BASELINE_SCOPE_DUPLICATE');
  for (const property of input.materialProperties) if (property !== 'address' && property !== 'chainId' && observation.facts[property] === undefined) throw new Error(`BASELINE_MATERIAL_PROPERTY_MISSING:${property}`);
  const body = { ...input, schema: 'accepted-dependency-baseline.v1' as const,
    identityRoot: dependencyCommitment('prf-dependency-accepted-identity:v1:', { dependencyId: input.dependencyId, address: observation.address, chainId: observation.chainId, facts: Object.fromEntries(input.materialProperties.map((key) => [key, key === 'address' ? observation.address : key === 'chainId' ? observation.chainId : observation.facts[key]])) }) };
  return acceptedDependencyBaselineV1Schema.parse(body);
}

export type AcceptedBaselineTrustV1 = {
  policyRoot: string;
  authorityRoots: readonly string[];
  /** Verifies the accepted baseline commitment against retained PRF approval evidence. */
  verifyAcceptance: (input: { baselineRoot: string; acceptanceEvidenceRoot: string; authorityRoot: string; acceptedBy: string }) => boolean;
};

export function verifyAcceptedDependencyBaseline(input: { baseline: AcceptedDependencyBaselineV1; trust: AcceptedBaselineTrustV1 }): { valid: boolean; code?: string; baselineRoot: string } {
  const baseline = acceptedDependencyBaselineV1Schema.parse(input.baseline);
  const baselineRoot = dependencyCommitment('prf-dependency-baseline:v1:', baseline);
  const observation = dependencyObservationV1Schema.parse(baseline.observation);
  if (baseline.policyRoot !== input.trust.policyRoot) return { valid: false, code: 'BASELINE_POLICY_UNTRUSTED', baselineRoot };
  if (!input.trust.authorityRoots.includes(baseline.acceptedAuthorityRoot)) return { valid: false, code: 'BASELINE_AUTHORITY_UNTRUSTED', baselineRoot };
  if (observation.dependencyId !== baseline.dependencyId || observation.outcome !== 'success' || !observation.observedAt) return { valid: false, code: 'BASELINE_OBSERVATION_INVALID', baselineRoot };
  if (new Set(baseline.materialProperties).size !== baseline.materialProperties.length || new Set(baseline.affectedOperations).size !== baseline.affectedOperations.length || baseline.materialProperties.some((property) => property !== 'address' && property !== 'chainId' && observation.facts[property] === undefined)) return { valid: false, code: 'BASELINE_SCOPE_INVALID', baselineRoot };
  const identityRoot = dependencyCommitment('prf-dependency-accepted-identity:v1:', { dependencyId: baseline.dependencyId, address: observation.address, chainId: observation.chainId, facts: Object.fromEntries(baseline.materialProperties.map((key) => [key, key === 'address' ? observation.address : key === 'chainId' ? observation.chainId : observation.facts[key]])) });
  if (identityRoot !== baseline.identityRoot) return { valid: false, code: 'BASELINE_IDENTITY_ROOT_MISMATCH', baselineRoot };
  let accepted = false;
  try { accepted = input.trust.verifyAcceptance({ baselineRoot, acceptanceEvidenceRoot: baseline.acceptanceEvidenceRoot, authorityRoot: baseline.acceptedAuthorityRoot, acceptedBy: baseline.acceptedBy }); } catch { accepted = false; }
  if (!accepted) return { valid: false, code: 'BASELINE_ACCEPTANCE_UNVERIFIED', baselineRoot };
  return { valid: true, baselineRoot };
}

export function compareDependencyBaseline(input: { baseline: AcceptedDependencyBaselineV1; observation: DependencyObservationV1; policyRoot: string; canonical: boolean; baselineCanonical: boolean; trust: AcceptedBaselineTrustV1; currentBlock: bigint; maxBlockAge: bigint }): Record<string, unknown> {
  const baseline = acceptedDependencyBaselineV1Schema.parse(input.baseline);
  const accepted = verifyAcceptedDependencyBaseline({ baseline, trust: input.trust });
  const changed: Array<{ property: string; previous: unknown; current: unknown }> = [];
  let result: 'QUALIFIED'|'CHANGED'|'UNRESOLVED'|'STALE'|'UNAVAILABLE'|'INCOMPATIBLE' = 'QUALIFIED';
  if (!accepted.valid) result = 'UNRESOLVED';
  else if (input.currentBlock === undefined || input.maxBlockAge === undefined || input.currentBlock < 0n || input.maxBlockAge < 0n) result = 'UNRESOLVED';
  else if (!input.baselineCanonical) { result = 'CHANGED'; changed.push({ property: 'acceptedBaselineCanonicality', previous: true, current: false }); }
  else if (!input.canonical) { result = 'UNAVAILABLE'; changed.push({ property: 'observationCanonicality', previous: true, current: false }); }
  else if (input.observation.outcome !== 'success') result = 'UNAVAILABLE';
  else if (input.policyRoot !== baseline.policyRoot || input.observation.dependencyId !== baseline.dependencyId) result = 'INCOMPATIBLE';
  else if (!input.observation.observedAt || input.currentBlock < BigInt(input.observation.observedAt.blockNumber) || input.currentBlock - BigInt(input.observation.observedAt.blockNumber) > input.maxBlockAge) result = 'STALE';
  else {
    const old = baseline.observation as DependencyObservationV1;
    for (const property of baseline.materialProperties) {
      const previous = property === 'address' ? old.address : property === 'chainId' ? old.chainId : old.facts[property];
      const current = property === 'address' ? input.observation.address : property === 'chainId' ? input.observation.chainId : input.observation.facts[property];
      if (canonicalJson(previous) !== canonicalJson(current)) changed.push({ property, previous, current });
    }
    if (old.observedAt && input.observation.observedAt && old.observedAt.blockNumber === input.observation.observedAt.blockNumber && old.observedAt.blockHash !== input.observation.observedAt.blockHash) changed.push({ property: 'observationBlockHash', previous: old.observedAt.blockHash, current: input.observation.observedAt.blockHash });
    if (changed.length) result = 'CHANGED';
  }
  const body = { schema: 'dependency-invalidation.v1', dependencyId: baseline.dependencyId, baselineRoot: accepted.baselineRoot, policyRoot: baseline.policyRoot, observationRoot: dependencyCommitment('prf-dependency-observation:v1:', input.observation), result, findings: accepted.code ? [accepted.code] : result === 'UNRESOLVED' && accepted.valid ? ['BASELINE_FRESHNESS_POLICY_MISSING'] : [], changes: changed, affectedOperations: baseline.affectedOperations, blockedOperations: result === 'CHANGED' || result === 'UNAVAILABLE' || result === 'INCOMPATIBLE' || result === 'STALE' ? baseline.affectedOperations : [], supersedes: null };
  return { ...body, invalidationRoot: dependencyCommitment('prf-dependency-invalidation:v1:', body) };
}
