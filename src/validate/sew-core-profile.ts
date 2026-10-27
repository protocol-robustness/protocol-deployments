import { z } from 'zod';

const profileSchema = z.object({
  schema: z.literal('protocol-deployments.sew-core-standalone-profile.v1'),
  profileId: z.literal('sew/standalone-core/base-sepolia-candidate'),
  status: z.literal('blocked'),
  network: z.object({ id: z.literal('base-sepolia'), chainId: z.literal(84532) }).passthrough(),
  scope: z.object({
    decision: z.string().min(1),
    operations: z.array(z.object({ id: z.string(), selected: z.boolean() }).passthrough()),
  }).passthrough(),
  artifacts: z.object({
    package: z.literal('@sew/deployables'),
    version: z.literal('0.1.1'),
    buildProfile: z.literal('sew-core'),
    bundleRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
    sourceRevision: z.string().min(1),
    entries: z.array(z.object({
      id: z.string(), fqn: z.string(), kind: z.string(), required: z.boolean(),
      dependsOn: z.array(z.string()).optional(), libraryBindings: z.record(z.string(), z.string()).optional(),
    })).min(1),
  }).passthrough(),
  authorityMatrix: z.array(z.object({ role: z.string(), address: z.null(), status: z.literal('unresolved') }).passthrough()).min(1),
  statusGates: z.object({
    profileExecutable: z.literal(false),
    testnetBroadcastAuthorized: z.literal(false),
    blockingDecisions: z.array(z.string()).min(1),
  }).passthrough(),
}).passthrough();

const expectedFqns = [
  'node_modules/@openzeppelin/contracts/governance/TimelockController.sol:TimelockController',
  'contracts/libraries/EscrowVaultAccountingLibrary.sol:EscrowVaultAccountingLibrary',
  'contracts/core/ModuleSnapshotRegistry.sol:ModuleSnapshotRegistry',
  'contracts/core/EscrowCreationPolicy.sol:EscrowCreationPolicy',
  'contracts/modules/DefaultResolutionModule.sol:DefaultResolutionModule',
  'contracts/modules/DefaultReleaseStrategy.sol:DefaultReleaseStrategy',
  'contracts/core/EscrowVault.sol:EscrowVault',
];

export interface SewCoreProfileCheck {
  valid: boolean;
  errors: string[];
}

export interface SewCoreEvidenceSet {
  usdcObservation: unknown;
  codeSizeProbe: unknown;
  localRehearsal: unknown;
  forkRehearsal: unknown;
}

/** Cross-check the profile's evidence pointers against the retained observations. */
export function validateSewCoreEvidence(profileRaw: unknown, evidence: SewCoreEvidenceSet): string[] {
  const parsed = profileSchema.safeParse(profileRaw);
  if (!parsed.success) return ['cannot validate retained evidence against an invalid standalone profile'];
  const profile = parsed.data as typeof parsed.data & Record<string, any>;
  const errors: string[] = [];
  const usdc = evidence.usdcObservation as Record<string, any>;
  const code = evidence.codeSizeProbe as Record<string, any>;
  const local = evidence.localRehearsal as Record<string, any>;
  const fork = evidence.forkRehearsal as Record<string, any>;
  const candidate = profile.externalDependencies?.[0];
  const pointer = candidate?.observation;

  if (usdc.schema !== 'protocol-deployments.sew-core-usdc-observation.v1' || usdc.classification !== 'unqualified-read-only-observation' ||
      usdc.network?.chainId !== 84532 || usdc.observationsAgree !== true || usdc.token?.address?.toLowerCase() !== candidate?.address?.toLowerCase() ||
      usdc.token?.symbol !== 'USDC' || usdc.token?.decimals !== 6 || usdc.token?.paused !== false || usdc.providerHeads?.length !== 2) {
    errors.push('retained USDC observation must show two-provider agreement on the expected Base Sepolia candidate identity');
  }
  if (!pointer || pointer.blockNumber !== usdc.observationBlock || pointer.blockHash?.toLowerCase() !== usdc.observationBlockHash?.toLowerCase() ||
      pointer.proxyCodeKeccak256?.toLowerCase() !== usdc.token?.proxyCodeKeccak256?.toLowerCase() ||
      pointer.implementation?.toLowerCase() !== usdc.token?.implementation?.toLowerCase() ||
      pointer.implementationCodeKeccak256?.toLowerCase() !== usdc.token?.implementationCodeKeccak256?.toLowerCase()) {
    errors.push('standalone profile USDC evidence pointer does not match the retained pinned observation');
  }

  const control = code.probes?.find((probe: any) => probe.runtimeBytes === 24576);
  const sewRuntime = code.probes?.find((probe: any) => probe.runtimeBytes === 38983);
  if (code.schema !== 'protocol-deployments.sew-code-size-probe.v1' || code.chainId !== 84532 || code.signed !== false || code.broadcast !== false ||
      control?.outcome !== 'accepted' || control.rpcResultBytes !== 24576 || sewRuntime?.outcome !== 'rejected' ||
      !String(sewRuntime.rpcError?.message ?? '').includes('CreateContractSizeLimit')) {
    errors.push('retained unsigned Base Sepolia code-size probe does not prove the expected control and Sew-runtime outcomes');
  }
  const codePointer = (profile as any).artifacts.observedReplay?.baseSepoliaCodeSizeProbe;
  if (!codePointer || codePointer.blockNumber !== code.blockNumber) errors.push('standalone profile code-size evidence pointer does not match the retained probe');

  const normalizeRoot = (value: unknown) => String(value ?? '').replace(/^0x/i, '').toLowerCase();
  const expectedRoot = normalizeRoot(profile.artifacts.bundleRoot);
  if (local.schema !== 'protocol-deployments.sew-core-local-rehearsal.v1' || local.result !== 'passed' ||
      normalizeRoot(local.bundleRoot) !== expectedRoot || local.source?.commit !== profile.artifacts.sourceRevision || local.source?.dirty !== false ||
      local.deployments?.length !== 7 || local.deployments.some((deployment: any) => deployment.verified !== true) ||
      local.chain?.kind !== 'fresh-anvil' || local.chain?.chainId !== 31337 || local.negativeChecks?.authorityHandoffGuardPassed !== true ||
      local.upstreamTransactionsSent !== 0) {
    errors.push('retained local Sew rehearsal does not match the pinned clean seven-artifact release');
  }
  const localSummary = (profile as any).artifacts.observedReplay.localRehearsal;
  if (localSummary?.result !== local.result || localSummary?.chainId !== local.chain?.chainId ||
      localSummary?.deployedAllowlistedArtifacts !== local.deployments?.length || localSummary?.authorityHandoffGuardPassed !== true) {
    errors.push('standalone profile local-rehearsal summary does not match its retained report');
  }
  if (fork.schema !== 'protocol-deployments.sew-core-local-rehearsal.v1' || fork.result !== 'passed' || normalizeRoot(fork.bundleRoot) !== expectedRoot ||
      fork.source?.commit !== profile.artifacts.sourceRevision || fork.source?.dirty !== false ||
      fork.chain?.kind !== 'local-anvil-fork' || fork.chain?.chainId !== 84532 || fork.chain?.codeSizeLimitDisabled !== true || fork.upstreamTransactionsSent !== 0 ||
      fork.deployments?.length !== 7 || fork.deployments.some((deployment: any) => deployment.verified !== true) ||
      fork.negativeChecks?.authorityHandoffGuardPassed !== true ||
      fork.testAsset?.classification !== 'unapproved Base Sepolia test-asset candidate; fork-only use' ||
      fork.testAsset?.address?.toLowerCase() !== candidate?.address?.toLowerCase()) {
    errors.push('retained fork rehearsal does not match the pinned Sew release and explicitly unapproved fork-only token');
  }
  const forkSummary = (profile as any).artifacts.observedReplay.forkedUsdcRehearsal;
  if (forkSummary?.result !== fork.result || forkSummary?.forkBlockNumber !== fork.chain?.forkBlockNumber ||
      forkSummary?.forkBlockHash?.toLowerCase() !== fork.chain?.forkBlockHash?.toLowerCase() ||
      forkSummary?.contractsDeployedAndVerified !== fork.deployments?.length ||
      forkSummary?.successfulLocalTransactions !== fork.transactions?.length ||
      forkSummary?.testAsset?.toLowerCase() !== fork.testAsset?.address?.toLowerCase()) {
    errors.push('standalone profile fork-rehearsal summary does not match its retained report');
  }
  return errors;
}

/** Validate the auditable, deliberately non-executable PRO-84 candidate profile. */
export function validateSewCoreProfile(raw: unknown): SewCoreProfileCheck {
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { valid: false, errors: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`) };
  const profile = parsed.data;
  const errors: string[] = [];
  const fqns = profile.artifacts.entries.map((entry) => entry.fqn);
  if (fqns.length !== expectedFqns.length || expectedFqns.some((fqn) => !fqns.includes(fqn)) || new Set(fqns).size !== fqns.length) {
    errors.push('artifact inventory must exactly match the seven fully qualified standalone-core artifacts');
  }
  if (!profile.artifacts.entries.some((entry) => entry.kind === 'deploy-and-link' && entry.fqn.endsWith(':EscrowVaultAccountingLibrary'))) {
    errors.push('EscrowVaultAccountingLibrary must be a selected deploy-and-link artifact');
  }
  const vault = profile.artifacts.entries.find((entry) => entry.id === 'sew/escrow-vault');
  const libraryId = 'sew/escrow-vault-accounting-library';
  const libraryFqn = 'contracts/libraries/EscrowVaultAccountingLibrary.sol:EscrowVaultAccountingLibrary';
  if (vault?.libraryBindings?.[libraryFqn] !== libraryId || !vault.dependsOn?.includes(libraryId)) {
    errors.push('EscrowVault must bind the accounting library FQN to its selected deployment and depend on it');
  }
  if (profile.scope.operations.filter((operation) => operation.selected).length === 0) errors.push('at least one operation must be selected');
  if (profile.statusGates.blockingDecisions.length === 0 && !profile.statusGates.profileExecutable) errors.push('a blocked profile must identify its blocking decisions');
  if (profile.statusGates.profileExecutable && (profile.statusGates.blockingDecisions.length > 0 || profile.artifacts.bundleRoot === null || profile.artifacts.sourceRevision === null)) {
    errors.push('an executable profile requires resolved artifact/source identity and no blocking decisions');
  }
  return { valid: errors.length === 0, errors };
}
