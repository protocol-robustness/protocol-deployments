import { describe, expect, it } from 'vitest';
import { assertDependencyGraphV1, dependencyCommitment, evaluateDependencyQualificationV1, type DependencyDeclarationV1, type DependencyObservationV1, type DependencyQualificationPolicyV1 } from '../src/deployment/dependency-qualification';
import { ConfigError } from '../src/errors';

const policy: DependencyQualificationPolicyV1 = { policyId: 'test', version: 1, expected: { codeHash: '0xabc' }, requiredCapabilities: ['erc20'], allowedOperations: ['PLAN'], maxBlockAge: 5 };
const declaration: DependencyDeclarationV1 = { dependencyId: 'token', kind: 'token', chainIdentity: { chainId: 84532, network: 'base-sepolia' }, locator: '0x0000000000000000000000000000000000000001', expectedIdentity: { codeHash: '0xabc' }, capabilities: ['erc20'], relationships: [], mutability: 'mixed', applicableOperations: ['PLAN'], qualificationPolicyRoot: dependencyCommitment('prf-dependency-policy:v1:', policy), freshnessPolicy: { maxBlockAge: 5, recheckBefore: ['FUND'] }, invalidationPolicy: ['codeHash'], recoveryPolicy: ['requalify'] };
const observation: DependencyObservationV1 = { dependencyId: 'token', address: declaration.locator, chainId: 84532, network: 'base-sepolia', observedAt: { blockNumber: '100', blockHash: `0x${'11'.repeat(32)}` }, method: 'eth_getCode', parameters: {}, raw: { code: '0x1234' }, facts: { codeHash: '0xabc', erc20: true }, adapter: 'test/1', rpcSources: ['rpc-a'], outcome: 'success' };
const evaluate = (o = observation, currentBlock = 104n) => evaluateDependencyQualificationV1({ declaration, policy, observation: o, operation: 'PLAN', currentBlock });

describe('dependency qualification v1 deterministic evaluator', () => {
  it('enforces declaration identities and requires freshness evidence', () => {
    const altered = { ...declaration, expectedIdentity: { codeHash: 'different' } };
    expect(evaluateDependencyQualificationV1({ declaration: altered, policy, observation, operation: 'PLAN', currentBlock: 100n }).result).toBe('INCOMPATIBLE');
    expect(evaluate({ ...observation, observedAt: null }).result).toBe('UNAVAILABLE');
  });
  it('reproduces the same decision and roots for identical inputs', () => { expect(evaluate()).toEqual(evaluate()); expect(evaluate().result).toBe('QUALIFIED'); });
  it('blocks unresolved selections and wrong operation scope', () => {
    expect(evaluate({ ...observation, address: null }).result).toBe('INCOMPATIBLE');
    expect(evaluateDependencyQualificationV1({ declaration: { ...declaration, locator: null }, policy, observation, operation: 'PLAN' }).result).toBe('UNRESOLVED');
    expect(evaluateDependencyQualificationV1({ declaration, policy, observation, operation: 'FUND' }).result).toBe('UNRESOLVED');
  });
  it('detects identity, capability, and freshness failures', () => {
    expect(evaluate({ ...observation, facts: { ...observation.facts, codeHash: '0xdef' } }).result).toBe('INCOMPATIBLE');
    const unsupported=evaluate({ ...observation, facts: { codeHash: '0xabc', erc20: false } });expect(unsupported.result).toBe('INCOMPATIBLE');expect(unsupported.findings.some((finding)=>finding.code==='CAPABILITY_UNSUPPORTED:erc20')).toBe(true);
    expect(evaluate({ ...observation, facts: { codeHash: '0xabc' } }).result).toBe('UNRESOLVED');
    expect(evaluate({ ...observation, facts: { codeHash: '0xabc', erc20: null } }).result).toBe('UNRESOLVED');
    expect(evaluate(observation, 106n).result).toBe('STALE');
  });
  it('rejects duplicate, missing and cyclic graph references', () => {
    const expectCode = (run: () => void, code: string) => {
      try { run(); } catch (error) {
        expect(error).toBeInstanceOf(ConfigError);
        expect((error as ConfigError).code).toBe(code);
        return;
      }
      throw new Error(`expected ConfigError ${code}`);
    };
    expectCode(() => assertDependencyGraphV1([declaration, declaration]), 'DEPENDENCY_GRAPH_DUPLICATE_ID');
    expectCode(() => assertDependencyGraphV1([{ ...declaration, relationships: ['missing'] }]), 'DEPENDENCY_GRAPH_REFERENCE_MISSING');
    expectCode(() => assertDependencyGraphV1([{ ...declaration, relationships: ['other'] }, { ...declaration, dependencyId: 'other', relationships: ['token'] }]), 'DEPENDENCY_GRAPH_CYCLE');
  });
});
