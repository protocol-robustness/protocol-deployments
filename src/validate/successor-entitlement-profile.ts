import { z } from 'zod';
import { keccak256, stringToHex } from 'viem';
import { BundleConsumer, FixtureBundleLocator } from '../artifacts/bundle';
import { readEdnFile } from '../config/edn';
import { buildProtectedProRataOperationPolicies, loadValidatedOperationPolicySetV1 } from '../deployment/operation-policies';
import { validatePrfReferenceBindings } from '../deployment/prf-reference-bindings';
import type { LoadedArtifact } from '../artifacts/types';

const hash32 = z.string().regex(/^(0x)?[0-9a-f]{64}$/i);
const schema = z.object({
  schema: z.literal('protocol-deployments.successor-entitlement-testnet-profile.v1'),
  profileId: z.literal('prf/pro-rata-v2-entitlement/base-sepolia'),
  environment: z.object({ id: z.literal('base-sepolia'), chainId: z.literal(84532), kind: z.literal('testnet') }).passthrough(),
  readiness: z.object({
    status: z.enum(['blocked', 'ready']),
    deploymentEnabled: z.boolean(),
    admissionEnabled: z.boolean(),
    unresolvedDependencies: z.array(z.string()),
  }).passthrough(),
  artifactBundle: z.object({
    package: z.string(), version: z.string(), bundleRoot: hash32,
    sourceCommit: z.string().regex(/^[0-9a-f]{40}$/), sourceDirty: z.boolean(),
  }).passthrough(),
  proofProgram: z.object({
    programId: z.literal('source-bound-entitlement-sp1-program.v1'),
    proofSystem: z.literal('groth16-bn254'),
    vkey: hash32,
    elfSha256: hash32,
    statementSchema: z.literal('prf/onchain-shortfall-allocation-binding.v1'),
    statementSchemaWord: hash32,
    publicValuesSchema: z.literal('prf/source-bound-entitlement-public-values.v1'),
    publicValuesSchemaWord: hash32,
    publicValuesLengthBytes: z.literal(288),
  }).passthrough(),
  contracts: z.array(z.object({ type: z.string(), artifact: z.string(), runtimeBytecodeSha256: hash32 }).passthrough()).min(1),
  operationToken: z.object({ identity: z.object({ address: z.string() }).passthrough() }).passthrough(),
  dependencyInventory: z.object({
    schema: z.literal('deployed-dependency-qualification.v1'),
    dependencies: z.array(z.object({
      logicalId: z.string().min(1), kind: z.enum(['deploy', 'external', 'stage-output', 'admitted-release', 'local-fixture']),
      status: z.enum(['unresolved', 'qualified', 'not-required']),
      contractType: z.string().optional(), address: z.string().nullable().optional(),
      package: z.string().optional(), version: z.string().optional(), artifact: z.string().optional(), runtimeBytecodeSha256: hash32.optional(),
      unresolvedInputs: z.array(z.string()),
    }).passthrough()).min(1),
  }).passthrough(),
  operationPolicyTrust: z.object({
    schema: z.literal('operation-policy-trust.v1'), chainId: z.literal(84532), releaseRoot: hash32,
    policySetRoot: hash32, trustedApprovalAuthorityRoots: z.array(hash32),
  }).strict(),
  authorityMatrix: z.record(z.string(), z.unknown()),
}).passthrough();

export interface SuccessorEntitlementProfileCheck {
  profileIntegrity: 'valid' | 'invalid';
  deploymentStatus: 'blocked' | 'ready';
  unresolvedDependencies: string[];
  errors: string[];
}

const requiredContractTypes = [
  'SP1VerifierGroth16',
  'PrfSourceBoundEntitlementVerifierAdapterV1',
  'PrfVerifierRegistry',
  'PrfLocalAuthorityAdapter',
  'PrfChainInstanceGenesis',
  'SewConfigurationExecutor',
  'PrfStatementAdmission',
  'SourceBoundProRataControllerV2',
  'ProductionProRataAllocatorV2',
  'OnchainShortfallReserveV2',
  'SourceBoundProRataEntitlementAssuranceV1',
  'SourceBoundProRataEntitlementRatificationControllerV1',
  'CommittedImmutableEntitlementRepresentationV1',
];

function hasUnresolvedAuthority(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasUnresolvedAuthority);
  if (value === null || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  if (record.status === 'unresolved' || record.address === null || record.addresses === null) return true;
  return Object.values(record).some(hasUnresolvedAuthority);
}

function containsPlaceholderWord(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(containsPlaceholderWord);
  if (typeof value === 'string') return /^0x([0-5])\1{63}$/i.test(value);
  if (value && typeof value === 'object') return Object.values(value as Record<string, unknown>).some(containsPlaceholderWord);
  return false;
}

/**
 * Validate the non-deployable Base readiness profile against the exact pinned
 * artifact bundle. This is an integrity/readiness check, not deployment or
 * verifier admission. A blocked profile is a valid result and can never be
 * passed to the generic deployment resolver.
 */
export function validateSuccessorEntitlementProfile(
  rawProfile: unknown,
  bundle: ReturnType<BundleConsumer['loadManifest']>,
  localArchitecture: unknown,
  localEnvironment: unknown,
  artifactAbis?: Record<string, unknown[]>,
): SuccessorEntitlementProfileCheck {
  const parsed = schema.safeParse(rawProfile);
  if (!parsed.success) {
    return { profileIntegrity: 'invalid', deploymentStatus: 'blocked', unresolvedDependencies: [], errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
  }
  const profile = parsed.data;
  const errors: string[] = [];
  if (containsPlaceholderWord(profile)) errors.push('profile contains a conventional zero/filler bytes32 placeholder');
  const contractTypes = profile.contracts.map((contract) => contract.type);
  if (new Set(contractTypes).size !== contractTypes.length || contractTypes.length !== requiredContractTypes.length || requiredContractTypes.some((type) => !contractTypes.includes(type))) errors.push('contract deployment inventory is incomplete, contains duplicates, or includes unexpected types');
  if (profile.artifactBundle.package !== bundle.packageName || profile.artifactBundle.version !== bundle.bundleVersion) errors.push('artifact package/version differs from pinned bundle');
  if (profile.artifactBundle.bundleRoot.toLowerCase().replace(/^0x/, '') !== bundle.bundleRoot.toLowerCase().replace(/^0x/, '')) errors.push('artifact bundle root differs from pinned bundle');
  if (profile.artifactBundle.sourceCommit !== bundle.source.commit || profile.artifactBundle.sourceDirty !== bundle.source.dirty) errors.push('artifact source provenance differs from pinned bundle');

  // Validate proof/schema identities from this profile's declared values. Do not
  // inherit constructor pins from the separate local 0.4.2 candidate.
  if (keccak256(stringToHex(profile.proofProgram.publicValuesSchema)) !== profile.proofProgram.publicValuesSchemaWord.toLowerCase()) errors.push('public-values schema word is not the keccak256 of this profile schema identifier');
  if (keccak256(stringToHex(profile.proofProgram.statementSchema)) !== profile.proofProgram.statementSchemaWord.toLowerCase()) errors.push('statement schema word is not the keccak256 of this profile schema identifier');

  const pinnedContracts = new Map(Object.entries(bundle.artifacts).map(([name, artifact]) => [name, artifact.runtimeBytecodeSha256.toLowerCase()]));
  for (const contract of profile.contracts) {
    if (pinnedContracts.get(contract.type) !== contract.runtimeBytecodeSha256.toLowerCase()) errors.push(`contract ${contract.type} runtime hash differs from pinned bundle`);
    if (bundle.artifacts[contract.type]?.artifactFile !== contract.artifact) errors.push(`contract ${contract.type} artifact path differs from pinned bundle`);
  }
  if (profile.dependencyInventory.dependencies.some((dependency) => (dependency as any).referenceBindings?.length)) {
    if (!artifactAbis) errors.push('pinned artifact ABIs are required to validate PRF reference bindings');
    else errors.push(...validatePrfReferenceBindings({ inventory: profile.dependencyInventory.dependencies as any, contracts: profile.contracts as any, artifactAbis }));
  }

  const inventory = profile.dependencyInventory.dependencies;
  const ids = inventory.map((dependency) => dependency.logicalId);
  if (new Set(ids).size !== ids.length) errors.push('dependency inventory contains duplicate logical IDs');
  const expectedIds = new Set([
    ...profile.contracts.map((contract) => `contract/${contract.type}`),
    'operation-token', 'configuration-authority', 'sp1-verification-backend-transitive',
    'circle-usdc-implementation-transitive', 'circle-usdc-signature-checker-transitive',
  ]);
  if (ids.length !== expectedIds.size || ids.some((id) => !expectedIds.has(id))) errors.push('dependency inventory has missing or unexpected dependency IDs');
  if (inventory.some((dependency) => !['deploy', 'external'].includes(dependency.kind))) errors.push('Base inventory contains an unsupported source classification');
  const byType = new Map(inventory.filter((dependency) => dependency.contractType).map((dependency) => [dependency.contractType!, dependency]));
  if (byType.size !== profile.contracts.length || profile.contracts.some((contract) => !byType.has(contract.type))) errors.push('dependency inventory contract set differs from Base contract inventory');
  for (const contract of profile.contracts) {
    const dependency = byType.get(contract.type);
    if (!dependency) continue;
    if (dependency.kind !== 'deploy' || dependency.status === 'qualified') errors.push(`dependency ${dependency.logicalId} must remain an unqualified deploy dependency`);
    if (dependency.artifact !== contract.artifact || dependency.runtimeBytecodeSha256?.toLowerCase() !== contract.runtimeBytecodeSha256.toLowerCase()) errors.push(`dependency ${dependency.logicalId} artifact identity differs from Base contract inventory`);
    if (dependency.package !== profile.artifactBundle.package || dependency.version !== profile.artifactBundle.version) errors.push(`dependency ${dependency.logicalId} release identity differs from Base artifact bundle`);
  }
  const token = inventory.find((dependency) => dependency.logicalId === 'operation-token');
  const safe = inventory.find((dependency) => dependency.logicalId === 'configuration-authority');
  if (!token || token.kind !== 'external' || token.address !== profile.operationToken.identity.address || token.status !== 'unresolved') errors.push('operation-token must be the unresolved external dependency pinned by this profile');
  const tokenIdentity = profile.operationToken.identity as Record<string, any>;
  const tokenQualification = token?.expectedIdentity as Record<string, any> | undefined;
  if (token && (tokenQualification?.proxyCodeHash?.toLowerCase() !== tokenIdentity.proxyRuntimeCodeKeccak256.toLowerCase() || tokenQualification?.implementationCodeHash?.toLowerCase() !== tokenIdentity.implementationRuntimeCodeKeccak256.toLowerCase() || tokenQualification?.decimals !== tokenIdentity.decimals || !(token.requiredCapabilities as any[] | undefined)?.includes('tokenBehaviorQualified'))) errors.push('operation-token qualification policy differs from its pinned identity or required token capability');
  const usdcImplementation = inventory.find((dependency) => dependency.logicalId === 'circle-usdc-implementation-transitive');
  if ((usdcImplementation?.expectedIdentity as Record<string, any> | undefined)?.runtimeCodeHash?.toLowerCase() !== tokenIdentity.implementationRuntimeCodeKeccak256.toLowerCase()) errors.push('Circle implementation qualification identity differs from the pinned proxy implementation');
  const usdcLibrary = inventory.find((dependency) => dependency.logicalId === 'circle-usdc-signature-checker-transitive');
  if ((usdcLibrary?.expectedIdentity as Record<string, any> | undefined)?.runtimeCodeHash?.toLowerCase() !== (tokenIdentity.implementationLibrary as Record<string, any>).runtimeCodeKeccak256.toLowerCase()) errors.push('Circle linked-library qualification identity differs from the pinned library');
  const refundController = byType.get('SourceBoundProRataEntitlementRatificationControllerV1');
  const refundCapabilities = refundController?.requiredCapabilities as string[] | undefined;
  const refundIdentity = refundController?.expectedIdentity as Record<string, unknown> | undefined;
  if (!refundCapabilities?.includes('executionCallerMatchesApprovedPlan') || !refundController?.unresolvedInputs.includes('approved post-deployment executionCaller contract address and code identity') || refundIdentity?.executionCallerAddress != null || !profile.readiness.unresolvedDependencies.includes('approved-post-deployment-entitlement-execution-caller-contract')) errors.push('refund executionCaller must remain an explicitly unresolved, plan-bound contract authority');
  if (!safe || safe.kind !== 'external' || safe.address !== null || safe.status !== 'unresolved') errors.push('configuration-authority must remain an unresolved external Safe dependency');
  if (inventory.some((dependency) => dependency.status === 'unresolved' && dependency.unresolvedInputs.length === 0)) errors.push('unresolved dependencies must name unresolved inputs');

  if (profile.operationPolicyTrust.releaseRoot.toLowerCase() !== profile.artifactBundle.bundleRoot.toLowerCase()) errors.push('operation policy trust release root differs from the selected Base release');
  try {
    const operationPolicies = buildProtectedProRataOperationPolicies(inventory as any, profile.contracts as any, profile.artifactBundle.bundleRoot);
    loadValidatedOperationPolicySetV1({
      policies: operationPolicies, inventory: inventory as any, contracts: profile.contracts as any,
      chainId: profile.operationPolicyTrust.chainId, releaseRoot: profile.operationPolicyTrust.releaseRoot,
      trustedPolicySetRoot: profile.operationPolicyTrust.policySetRoot,
      trustedApprovalAuthorityRoots: profile.operationPolicyTrust.trustedApprovalAuthorityRoots,
    });
  } catch (error) {
    errors.push(`operation policy trust validation failed: ${error instanceof Error ? error.message : String(error)}`);
  }

  // This profile must fail closed until every externally controlled/deployment-
  // derived dependency is resolved. Never let placeholder roots or addresses
  // turn into an apparent ready/admitted state.
  if (profile.readiness.unresolvedDependencies.length > 0 && (profile.readiness.status !== 'blocked' || profile.readiness.deploymentEnabled || profile.readiness.admissionEnabled)) {
    errors.push('unresolved dependencies require blocked status and disabled deployment/admission');
  }
  if (profile.readiness.unresolvedDependencies.length === 0 && (profile.readiness.status !== 'ready' || !profile.readiness.deploymentEnabled || !profile.readiness.admissionEnabled || hasUnresolvedAuthority(profile.authorityMatrix))) errors.push('ready status requires no dependencies, all authority references resolved, and explicit deployment/admission enablement');
  const readiness = errors.length === 0 && profile.readiness.unresolvedDependencies.length === 0 ? 'ready' : 'blocked';
  return {
    profileIntegrity: errors.length === 0 ? 'valid' : 'invalid',
    deploymentStatus: readiness,
    unresolvedDependencies: profile.readiness.unresolvedDependencies,
    errors,
  };
}

export function loadPinnedSuccessorEntitlementBundle(repoRoot: string): {
  manifest: ReturnType<BundleConsumer['loadManifest']>;
  artifactAbis: Record<string, unknown[]>;
  localArchitecture: unknown;
  localEnvironment: unknown;
} {
  const bundle = new BundleConsumer(new FixtureBundleLocator(`${repoRoot}/fixtures/releases/0.4.0/packages`), { requirePinnedProvenance: true });
  const manifest = bundle.loadManifest('prf/deployables', '@protocol-robustness/prf-evm-deployables', '0.4.0');
  const artifactAbis: Record<string, unknown[]> = {};
  for (const artifactName of requiredContractTypes) {
    const loaded: LoadedArtifact = bundle.loadArtifact('prf/deployables', '@protocol-robustness/prf-evm-deployables', '0.4.0', artifactName);
    artifactAbis[artifactName] = loaded.artifact.abi as unknown[];
  }
  return {
    manifest,
    artifactAbis,
    localArchitecture: readEdnFile(`${repoRoot}/config/pro-rata-v2-entitlement/architecture.edn`),
    localEnvironment: readEdnFile(`${repoRoot}/config/pro-rata-v2-entitlement/environments/local.edn`),
  };
}
