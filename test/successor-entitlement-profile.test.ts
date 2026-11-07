import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { BundleConsumer, FixtureBundleLocator } from '../src/artifacts/bundle';
import { readEdnFile } from '../src/config/edn';
import { loadPinnedSuccessorEntitlementBundle, validateSuccessorEntitlementProfile } from '../src/validate/successor-entitlement-profile';

const root = path.resolve(__dirname, '..');
const profile = JSON.parse(fs.readFileSync(path.join(root, 'config/pro-rata-v2-entitlement/base-sepolia.profile.json'), 'utf8')) as Record<string, any>;
const bundleConsumer = new BundleConsumer(new FixtureBundleLocator(path.join(root, 'fixtures/releases/0.4.0/packages')), { requirePinnedProvenance: true });
const bundle = bundleConsumer.loadManifest('prf/deployables', '@protocol-robustness/prf-evm-deployables', '0.4.0');
const localArchitecture = readEdnFile(path.join(root, 'config/pro-rata-v2-entitlement/architecture.edn'));
const localEnvironment = readEdnFile(path.join(root, 'config/pro-rata-v2-entitlement/environments/local.edn'));
const pinned = loadPinnedSuccessorEntitlementBundle(root);
const validate = (value: unknown) => validateSuccessorEntitlementProfile(value, bundle, localArchitecture, localEnvironment, pinned.artifactAbis);

describe('Base Sepolia successor-entitlement readiness profile', () => {
  it('validates pinned identities while explicitly remaining blocked', () => {
    const result = validate(profile);
    expect(result.profileIntegrity).toBe('valid');
    expect(result.deploymentStatus).toBe('blocked');
    expect(result.unresolvedDependencies.length).toBeGreaterThan(0);
    expect(profile.readiness.deploymentEnabled).toBe(false);
    expect(profile.readiness.admissionEnabled).toBe(false);
    expect(profile.environment.chainId).toBe(84532);
    expect(profile.governanceToken.identity.symbol).toBe('SEW');
    expect(profile.governanceToken.requiredByBoundedDemo).toBe(false);
    expect(profile.operationToken.identity.symbol).toBe('USDC');
    expect(profile.operationToken.identity.classification).toContain('testnet');
    expect(profile.operationToken.identity.proxyRuntimeCodeKeccak256).toMatch(/^0x[0-9a-f]{64}$/);
    expect(profile.operationToken.identity.implementationRuntimeCodeKeccak256).toMatch(/^0x[0-9a-f]{64}$/);
    expect(profile.operationToken.identity.proxyImplementationAtObservation).toBe(profile.operationToken.identity.implementationAddress);
    expect(profile.stagedGenesisOrchestration.status).toBe('not-implemented');
    expect(profile.readiness.unresolvedDependencies).toContain('approved-direct-configuration-authority-address-and-signer-policy');
    expect(profile.governanceToken.identity.address).not.toBe(profile.operationToken.identity.address);
    expect(profile.operationToken.controlledAmounts.unit).toContain('6 decimals');
    expect(profile.operationToken.reservePlan.availableAmount).toBe(profile.operationToken.controlledAmounts.total);
    for (const contract of profile.contracts) {
      const loaded = bundleConsumer.loadArtifact('prf/deployables', '@protocol-robustness/prf-evm-deployables', '0.4.0', contract.type);
      expect(bundle.artifacts[contract.type]?.runtimeBytecodeSha256).toBe(contract.runtimeBytecodeSha256);
      expect(loaded.artifact.name).toBe(contract.type);
    }
  });

  it('rejects an unresolved profile presented as deployable or admitted', () => {
    const altered = structuredClone(profile);
    altered.readiness.deploymentEnabled = true;
    altered.readiness.admissionEnabled = true;
    expect(validate(altered).profileIntegrity).toBe('invalid');
  });

  it('rejects a candidate artifact root that differs from the clean pinned release', () => {
    const altered = structuredClone(profile);
    altered.artifactBundle.bundleRoot = `0x${'1'.repeat(64)}`;
    expect(validate(altered).profileIntegrity).toBe('invalid');
  });

  it('validates the explicit Base dependency inventory and keeps it blocked', () => {
    const result = validate(profile);
    expect(result.profileIntegrity).toBe('valid');
    expect(profile.dependencyInventory.qualificationStatus).toBe('blocked');
    expect(profile.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'operation-token').kind).toBe('external');
    expect(profile.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'configuration-authority').address).toBeNull();
  });

  it('pins the exact operation policy set independently of observation evidence', () => {
    const valid = validate(profile);
    expect(valid.profileIntegrity).toBe('valid');
    const altered = structuredClone(profile);
    altered.operationPolicyTrust.policySetRoot = `0x${'9'.repeat(64)}`;
    expect(validate(altered).errors)
      .toContain('operation policy trust validation failed: POLICY_SET_ROOT_UNTRUSTED');
  });

  it('rejects missing, misclassified, or incorrectly pinned dependencies', () => {
    const missing = structuredClone(profile);
    missing.dependencyInventory.dependencies = missing.dependencyInventory.dependencies.filter((d: any) => d.contractType !== 'PrfVerifierRegistry');
    expect(validate(missing).profileIntegrity).toBe('invalid');
    const wrongKind = structuredClone(profile);
    wrongKind.dependencyInventory.dependencies.find((d: any) => d.logicalId === 'operation-token').kind = 'deploy';
    expect(validate(wrongKind).profileIntegrity).toBe('invalid');
    const wrongPin = structuredClone(profile);
    wrongPin.dependencyInventory.dependencies.find((d: any) => d.contractType === 'PrfVerifierRegistry').version = '0.4.2';
    expect(validate(wrongPin).profileIntegrity).toBe('invalid');
  });

  it('checks declared PRF reference getters against the pinned artifact ABIs', () => {
    const missingGetter = structuredClone(profile);
    const adapter = missingGetter.dependencyInventory.dependencies.find((d: any) => d.contractType === 'PrfSourceBoundEntitlementVerifierAdapterV1');
    adapter.referenceBindings[0].getterSignature = 'notAGetter() view returns (address)';
    expect(validate(missingGetter).errors.some((error) => error.includes("reference getter 'notAGetter()"))).toBe(true);

    const undeclaredTarget = structuredClone(profile);
    const registry = undeclaredTarget.dependencyInventory.dependencies.find((d: any) => d.contractType === 'PrfVerifierRegistry');
    registry.referenceBindings[0].dependencyId = 'invented-authority';
    expect(validate(undeclaredTarget).errors.some((error) => error.includes("target 'invented-authority' is not in the canonical inventory"))).toBe(true);

    expect(validate(profile).errors.filter((error) => error.includes('reference')).length).toBe(0);
  });

  it('keeps the refund execution caller explicitly unresolved until its contract identity is approved',()=>{
    const altered=structuredClone(profile);
    const dependency=altered.dependencyInventory.dependencies.find((d:any)=>d.contractType==='SourceBoundProRataEntitlementRatificationControllerV1');
    dependency.expectedIdentity={executionCallerAddress:'0x9000000000000000000000000000000000000009'};
    expect(validate(altered).errors).toContain('refund executionCaller must remain an explicitly unresolved, plan-bound contract authority');
  });

  it('validates proof/schema identity against Base declarations without inheriting local 0.4.2 pins', () => {
    const valid = validate(profile);
    expect(valid.errors.some((error) => error.includes('local topology'))).toBe(false);
    const mismatch = structuredClone(profile);
    mismatch.proofProgram.statementSchemaWord = `0x${'1'.repeat(64)}`;
    expect(validate(mismatch).errors).toContain('statement schema word is not the keccak256 of this profile schema identifier');
  });

  it('rejects a proof program identity that diverges from the existing local successor pin', () => {
    const altered = structuredClone(profile);
    altered.proofProgram.vkey = `0x${'1'.repeat(64)}`;
    expect(validate(altered).profileIntegrity).toBe('invalid');
  });

  it('rejects filler roots and cannot become ready while authority references remain unresolved', () => {
    const withPlaceholder = structuredClone(profile);
    (withPlaceholder as Record<string, unknown>).untrustedRoot = `0x${'3'.repeat(64)}`;
    expect(validate(withPlaceholder).profileIntegrity).toBe('invalid');

    const falselyReady = structuredClone(profile);
    falselyReady.readiness.unresolvedDependencies = [];
    falselyReady.readiness.status = 'ready';
    falselyReady.readiness.deploymentEnabled = true;
    falselyReady.readiness.admissionEnabled = true;
    const result = validate(falselyReady);
    expect(result.profileIntegrity).toBe('invalid');
    expect(result.deploymentStatus).toBe('blocked');
  });

  it('rejects contract runtime hashes that do not match the pinned release', () => {
    const altered = structuredClone(profile);
    altered.contracts[0].runtimeBytecodeSha256 = '0'.repeat(64);
    expect(validate(altered).profileIntegrity).toBe('invalid');
  });
});
