import { describe, expect, it } from 'vitest';
import { dependencyCommitment, type DependencyObservationV1 } from '../src/deployment/dependency-qualification';
import { compareDependencyBaseline, createAcceptedDependencyBaseline, verifyAcceptedDependencyBaseline } from '../src/deployment/dependency-invalidation';

const observation: DependencyObservationV1 = { dependencyId: 'usdc', address: '0x0000000000000000000000000000000000000001', chainId: 84532, network: 'base-sepolia', observedAt: { blockNumber: '10', blockHash: `0x${'11'.repeat(32)}` }, method: 'fixture', parameters: {}, raw: {}, facts: { implementation: '0xaaa', paused: false }, adapter: 'fixture/1', rpcSources: ['rpc'], outcome: 'success' };
const policyRoot = `0x${'ab'.repeat(32)}`;
const authorityRoot = `0x${'ef'.repeat(32)}`;
const baseline = createAcceptedDependencyBaseline({ dependencyId: 'usdc', policyRoot, observation, acceptedBy: 'reviewer-set-1', acceptedAuthorityRoot: authorityRoot, acceptanceEvidenceRoot: `0x${'cd'.repeat(32)}`, materialProperties: ['implementation'], affectedOperations: ['AUTHORIZE_FUNDING', 'FUND', 'ACTIVATE'] });
const trust = { policyRoot, authorityRoots: [authorityRoot], verifyAcceptance: ({ acceptanceEvidenceRoot }: { acceptanceEvidenceRoot: string }) => acceptanceEvidenceRoot === `0x${'cd'.repeat(32)}` };
const compare = (input: any) => compareDependencyBaseline({ currentBlock: 11n, maxBlockAge: 2n, ...input });

describe('accepted dependency baseline invalidation', () => {
  it('does not mark identical material state changed at a later block', () => {
    const later = { ...observation, observedAt: { blockNumber: '11', blockHash: `0x${'22'.repeat(32)}` } };
    const result = compare({ baseline, observation: later, policyRoot, canonical: true, baselineCanonical: true, trust });
    expect(result.result).toBe('QUALIFIED'); expect(result.blockedOperations).toEqual([]);
  });
  it('emits immutable scoped invalidation for material changes', () => {
    const result = compare({ baseline, observation: { ...observation, facts: { ...observation.facts, implementation: '0xbbb' } }, policyRoot, canonical: true, baselineCanonical: true, trust });
    expect(result.result).toBe('CHANGED'); expect(result.blockedOperations).toEqual(baseline.affectedOperations);
    expect(result.invalidationRoot).toBe(dependencyCommitment('prf-dependency-invalidation:v1:', Object.fromEntries(Object.entries(result).filter(([k]) => k !== 'invalidationRoot'))));
  });
  it('blocks affected scopes on policy mismatch, unavailable observation, or reorg', () => {
    expect(compare({ baseline, observation, policyRoot, canonical: true, baselineCanonical: true, trust: { ...trust, policyRoot: `0x${'aa'.repeat(32)}` } }).result).toBe('UNRESOLVED');
    expect(compare({ baseline, observation: { ...observation, outcome: 'unavailable' }, policyRoot, canonical: true, baselineCanonical: true, trust }).result).toBe('UNAVAILABLE');
    expect(compare({ baseline, observation, policyRoot, canonical: false, baselineCanonical: true, trust }).result).toBe('UNAVAILABLE');
  });
  it('requires trusted policy, accepted authority and verifiable PRF acceptance evidence', () => {
    expect(verifyAcceptedDependencyBaseline({ baseline, trust }).valid).toBe(true);
    expect(compare({ baseline: { ...baseline, acceptedAuthorityRoot: `0x${'99'.repeat(32)}` }, observation, policyRoot, canonical: true, baselineCanonical: true, trust })).toMatchObject({ result: 'UNRESOLVED', findings: ['BASELINE_AUTHORITY_UNTRUSTED'], blockedOperations: [] });
    expect(compare({ baseline, observation, policyRoot, canonical: true, baselineCanonical: true, trust: { ...trust, verifyAcceptance: () => false } })).toMatchObject({ result: 'UNRESOLVED', findings: ['BASELINE_ACCEPTANCE_UNVERIFIED'] });
    const substituted = { ...baseline, observation: { ...observation, facts: { ...observation.facts, implementation: '0xsubstituted' } } };
    expect(compare({ baseline: substituted, observation, policyRoot, canonical: true, baselineCanonical: true, trust })).toMatchObject({ result: 'UNRESOLVED', findings: ['BASELINE_IDENTITY_ROOT_MISMATCH'] });
  });
  it('emits scoped invalidation for a reorged accepted baseline and stale observations', () => {
    expect(compare({ baseline, observation, policyRoot, canonical: true, baselineCanonical: false, trust })).toMatchObject({ result: 'CHANGED', blockedOperations: baseline.affectedOperations });
    expect(compare({ baseline, observation: { ...observation, observedAt: { blockNumber: '10', blockHash: `0x${'11'.repeat(32)}` } }, policyRoot, canonical: true, baselineCanonical: true, trust, currentBlock: 20n, maxBlockAge: 2n })).toMatchObject({ result: 'STALE', blockedOperations: baseline.affectedOperations });
    expect(compareDependencyBaseline({ baseline, observation, policyRoot, canonical: true, baselineCanonical: true, trust } as any)).toMatchObject({ result: 'UNRESOLVED', findings: ['BASELINE_FRESHNESS_POLICY_MISSING'] });
  });
});
