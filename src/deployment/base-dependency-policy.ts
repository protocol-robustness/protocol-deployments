import { dependencyCommitment, type DependencyQualificationPolicyV1 } from './dependency-qualification';

export const baseDependencyPolicyOperations = ['PLAN','DEPLOY','AUTHORIZE_FUNDING','FUND','PROPOSE_ACTIVATION','ACTIVATE','BENEFICIARY_WITHDRAW','DEPOSITOR_WITHDRAW','RESUME'] as const;
type InventoryItem = { logicalId: string; kind: string; contractType?: string; runtimeBytecodeSha256?: string; expectedIdentity?: Record<string, unknown>; requiredCapabilities?: string[]; referenceBindings?: Array<{dependencyId:string;getterSignature:string}> };
type Contract = { type: string; dependsOn: string[] };
type ProfileQualificationContext = { operationToken?: { identity?: { proxyRuntimeCodeKeccak256?: string; implementationRuntimeCodeKeccak256?: string; implementationLibrary?: { runtimeCodeKeccak256?: string } } } };

/** One canonical policy/root derivation shared by read-only observation and operation gates. */
export function buildBaseDependencyQualificationPolicy(input: { item: InventoryItem; profile: ProfileQualificationContext; contracts: Contract[]; releaseRoot: string }): { policy: DependencyQualificationPolicyV1; policyRoot: string } {
  const { item } = input;
  const contract = item.contractType ? input.contracts.find((candidate) => candidate.type === item.contractType) : undefined;
  let expected: Record<string, unknown> = { ...(item.expectedIdentity ?? {}) };
  if (item.logicalId === 'operation-token') {
    const identity = input.profile.operationToken?.identity;
    if (!expected.proxyCodeHash && !identity?.proxyRuntimeCodeKeccak256 || !expected.implementationCodeHash && !identity?.implementationRuntimeCodeKeccak256) throw new Error('DEPENDENCY_POLICY_TOKEN_IDENTITY_MISSING');
    expected = { proxyCodeHash: expected.proxyCodeHash ?? identity!.proxyRuntimeCodeKeccak256, implementationCodeHash: expected.implementationCodeHash ?? identity!.implementationRuntimeCodeKeccak256, decimals: expected.decimals ?? 6 };
  } else if (item.logicalId === 'circle-usdc-implementation-transitive') {
    const identity = input.profile.operationToken?.identity;
    if (!expected.runtimeCodeHash && !identity?.implementationRuntimeCodeKeccak256) throw new Error('DEPENDENCY_POLICY_TOKEN_IMPLEMENTATION_IDENTITY_MISSING');
    expected = { runtimeCodeHash: expected.runtimeCodeHash ?? identity!.implementationRuntimeCodeKeccak256 };
  } else if (item.logicalId === 'circle-usdc-signature-checker-transitive') {
    const identity = input.profile.operationToken?.identity;
    if (!expected.runtimeCodeHash && !identity?.implementationLibrary?.runtimeCodeKeccak256) throw new Error('DEPENDENCY_POLICY_TOKEN_LIBRARY_IDENTITY_MISSING');
    expected = { runtimeCodeHash: expected.runtimeCodeHash ?? identity!.implementationLibrary!.runtimeCodeKeccak256 };
  } else if (item.runtimeBytecodeSha256) expected = {
    ...expected,
    runtimeBytecodeSha256: item.runtimeBytecodeSha256,
    ...(item.referenceBindings?.length ? { referenceBindings: [...item.referenceBindings].map(({ dependencyId, getterSignature }) => ({ dependencyId, getterSignature })).sort((a, b) => a.dependencyId.localeCompare(b.dependencyId)) } : {}),
  };
  const inferredCapabilities = item.logicalId === 'operation-token' ? ['tokenBehaviorQualified']
    : item.logicalId.includes('SP1Verifier') || item.logicalId.includes('sp1-verification') ? ['selectedReleaseProofBehaviorQualified']
    : item.referenceBindings?.length ? ['runtimeIdentityMatches', 'referencesMatch'] : [];
  const policy: DependencyQualificationPolicyV1 = {
    policyId: `base-pro-rata/${item.logicalId}/v1/${input.releaseRoot}`, version: 1, expected,
    requiredCapabilities: [...(item.requiredCapabilities ?? inferredCapabilities)].sort(),
    allowedOperations: [...baseDependencyPolicyOperations], maxBlockAge: 0,
  };
  return { policy, policyRoot: dependencyCommitment('prf-dependency-policy:v1:', policy) };
}
