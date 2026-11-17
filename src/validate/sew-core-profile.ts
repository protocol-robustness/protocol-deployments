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
    version: z.literal('0.1.2'),
    buildProfile: z.literal('sew-core'),
    bundleRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
    sourceRevision: z.string().min(1),
    sourceDirty: z.literal(false),
    entries: z.array(z.object({
      id: z.string(), fqn: z.string(), kind: z.string(), required: z.boolean(),
      dependsOn: z.array(z.string()).optional(), libraryBindings: z.record(z.string(), z.string()).optional(),
    })).length(13),
    observedReplay: z.object({
      sewCoreVaultRuntimeSize: z.object({ bytes: z.literal(23586), standardEip170LimitBytes: z.literal(24576) }).passthrough(),
      genericEngineLocalRehearsal: z.object({ result: z.literal('passed'), chainId: z.literal(31337), codeSizeLimitDisabled: z.literal(false) }).passthrough(),
    }).passthrough(),
  }).passthrough(),
  authorityMatrix: z.array(z.object({ role: z.string(), address: z.union([z.string(), z.null()]), status: z.string().min(1) }).passthrough()).min(1),
  statusGates: z.object({
    profileExecutable: z.literal(false),
    testnetBroadcastAuthorized: z.literal(false),
    blockingDecisions: z.array(z.string()).min(1),
  }).passthrough(),
}).passthrough();

const expectedEntries: Record<string, string> = {
  'shared/timelock': 'node_modules/@openzeppelin/contracts/governance/TimelockController.sol:TimelockController',
  'sew/settings-validation-library': 'contracts/libraries/SettingsValidationLibrary.sol:SettingsValidationLibrary',
  'sew/escrow-creation-logic': 'contracts/libraries/EscrowCreationLogic.sol:EscrowCreationLogic',
  'sew/escrow-dispute-logic': 'contracts/libraries/EscrowDisputeLogic.sol:EscrowDisputeLogic',
  'sew/escrow-settlement-logic': 'contracts/libraries/EscrowSettlementLogic.sol:EscrowSettlementLogic',
  'sew/dispute-initialization-library': 'contracts/libraries/DisputeInitializationLibrary.sol:DisputeInitializationLibrary',
  'sew/dispute-raise-library': 'contracts/libraries/DisputeRaiseLibrary.sol:DisputeRaiseLibrary',
  'sew/state-management-library': 'contracts/libraries/StateManagementLibrary.sol:StateManagementLibrary',
  'sew/module-snapshot-registry': 'contracts/core/ModuleSnapshotRegistry.sol:ModuleSnapshotRegistry',
  'sew/escrow-creation-policy': 'contracts/core/EscrowCreationPolicy.sol:EscrowCreationPolicy',
  'sew/default-resolution-module': 'contracts/modules/DefaultResolutionModule.sol:DefaultResolutionModule',
  'sew/default-release-strategy': 'contracts/modules/DefaultReleaseStrategy.sol:DefaultReleaseStrategy',
  'sew/sew-core-vault': 'contracts/core/SewCoreVault.sol:SewCoreVault',
};

export interface SewCoreProfileCheck { valid: boolean; errors: string[] }
export interface SewCoreEvidenceSet { usdcObservation: unknown; codeSizeProbe: unknown; localRehearsal: unknown; forkRehearsal: unknown; engineRehearsal?: unknown; engineForkRehearsal?: unknown; governanceWiring?: unknown; governanceLivenessFork?: unknown }

/** Cross-check retained external observations and rehearsal evidence without treating stale network probes as current qualification. */
export function validateSewCoreEvidence(profileRaw: unknown, evidence: SewCoreEvidenceSet): string[] {
  const parsed = profileSchema.safeParse(profileRaw);
  if (!parsed.success) return ['cannot validate retained evidence against an invalid standalone profile'];
  const profile = parsed.data as any;
  const errors: string[] = [];
  const usdc = evidence.usdcObservation as any;
  const candidate = profile.externalDependencies?.[0];
  if (usdc.schema !== 'protocol-deployments.sew-core-usdc-observation.v1' || usdc.classification !== 'unqualified-read-only-observation' ||
      usdc.network?.chainId !== 84532 || usdc.observationsAgree !== true || usdc.token?.address?.toLowerCase() !== candidate?.address?.toLowerCase() ||
      usdc.token?.symbol !== 'USDC' || usdc.token?.decimals !== 6 || usdc.token?.paused !== false || usdc.providerHeads?.length !== 2) {
    errors.push('retained USDC observation must show two-provider agreement on the expected Base Sepolia candidate identity');
  }
  const pointer = candidate?.observation;
  if (!pointer || pointer.blockNumber !== usdc.observationBlock || pointer.blockHash?.toLowerCase() !== usdc.observationBlockHash?.toLowerCase() ||
      pointer.proxyCodeKeccak256?.toLowerCase() !== usdc.token?.proxyCodeKeccak256?.toLowerCase() ||
      pointer.implementation?.toLowerCase() !== usdc.token?.implementation?.toLowerCase() ||
      pointer.implementationCodeKeccak256?.toLowerCase() !== usdc.token?.implementationCodeKeccak256?.toLowerCase()) {
    errors.push('standalone profile USDC evidence pointer does not match the retained pinned observation');
  }
  const code = evidence.codeSizeProbe as any;
  const control = code.probes?.find((probe: any) => probe.runtimeBytes === 24576);
  const vaultSize = code.probes?.find((probe: any) => probe.runtimeBytes === 23586);
  if (code.schema !== 'protocol-deployments.sew-code-size-probe.v1' || code.chainId !== 84532 || code.signed !== false || code.broadcast !== false ||
      control?.outcome !== 'accepted' || control.rpcResultBytes !== 24576 || vaultSize?.outcome !== 'accepted' || vaultSize.rpcResultBytes !== 23586) {
    errors.push('current unsigned Base Sepolia size probe must accept both the EIP-170 control and pinned SewCoreVault runtime size');
  }
  const codePointer = profile.artifacts.observedReplay?.baseSepoliaCodeSizeProbe;
  if (codePointer?.blockNumber !== code.blockNumber || codePointer?.sewCoreVaultOutcome !== 'accepted' ||
      !String(codePointer?.method ?? '').includes('not exact linked deployment simulation')) {
    errors.push('standalone profile size-probe summary does not match the retained probe or overstates its scope');
  }
  if (candidate?.status !== 'approved-for-sew-core-base-sepolia-test-use' || !candidate?.approval) {
    errors.push('Base Sepolia test-USDC use must be explicitly authorized in the profile');
  }
  const engine = (evidence.engineRehearsal ?? (profile.artifacts.observedReplay.genericEngineLocalRehearsal.evidenceFile ? null : null)) as any;
  if (engine && (engine.schema !== 'protocol-deployments.sew-core-generic-engine-rehearsal.v1' || engine.result?.status !== 'complete' ||
      String(engine.artifact?.bundleRoot ?? '').replace(/^0x/i, '').toLowerCase() !== String(profile.artifacts.bundleRoot).replace(/^0x/i, '').toLowerCase() || engine.source?.revision !== profile.artifacts.sourceRevision ||
      engine.source?.dirty !== false || engine.network?.chainId !== 31337 || engine.network?.codeSizeLimitDisabled !== false ||
      engine.result?.deployedContractCount !== 14 || engine.result?.verifiedBootstrapActionCount !== 49 || engine.result?.passedFinalAssertionCount !== 31 ||
      engine.publicNetworkTransactions !== 0)) {
    errors.push('generic engine rehearsal evidence does not match the clean pinned SewCoreVault release and expected local-only result');
  }
  const fork = evidence.engineForkRehearsal as any;
  if (fork && (fork.schema !== 'protocol-deployments.sew-core-generic-engine-rehearsal.v1' || fork.result?.status !== 'complete' ||
      String(fork.artifact?.bundleRoot ?? '').replace(/^0x/i, '').toLowerCase() !== String(profile.artifacts.bundleRoot).replace(/^0x/i, '').toLowerCase() ||
      fork.source?.revision !== profile.artifacts.sourceRevision || fork.source?.dirty !== false || fork.network?.environment !== 'local-fork' ||
      fork.network?.sourceChainId !== 84532 || fork.network?.chainId !== 31337 || fork.network?.codeSizeLimitDisabled !== false ||
      fork.result?.deployedContractCount !== 14 || fork.result?.allDeploymentsRuntimeVerified !== true || fork.result?.verifiedBootstrapActionCount !== 49 ||
      fork.result?.passedFinalAssertionCount !== 31 || fork.publicNetworkTransactions !== 0 ||
      fork.usdcLifecycle?.asset?.toLowerCase() !== profile.externalDependencies?.[0]?.address?.toLowerCase() ||
      fork.usdcLifecycle?.amountBaseUnits !== '1000000' || fork.usdcLifecycle?.recipientReceived !== '1000000' ||
      fork.usdcLifecycle?.finalVaultBalance !== '0' || fork.usdcLifecycle?.holderImpersonationLocalForkOnly !== true || fork.usdcLifecycle?.upstreamTransactions !== 0)) {
    errors.push('Base Sepolia fork deployment rehearsal does not match the pinned bundle or standard-size local-fork result');
  }
  const forkPointer = profile.artifacts.observedReplay?.baseSepoliaForkDeploymentRehearsal;
  if (fork && (forkPointer?.forkBlockNumber !== fork.network?.forkBlockNumber || forkPointer?.forkBlockHash?.toLowerCase() !== fork.network?.forkBlockHash?.toLowerCase() ||
      forkPointer?.bundleRoot !== profile.artifacts.bundleRoot || forkPointer?.codeSizeLimitDisabled !== false ||
      forkPointer?.usdcLifecycle?.result !== 'passed' || forkPointer?.usdcLifecycle?.asset?.toLowerCase() !== profile.externalDependencies?.[0]?.address?.toLowerCase())) {
    errors.push('standalone profile fork-rehearsal summary does not match its retained report');
  }
  const governance = evidence.governanceWiring as any;
  if (governance && (governance.schema !== 'protocol-deployments.sew-core-existing-governance-observation.v2' ||
      governance.observationsAgree !== true || governance.providers?.length !== 2 || governance.providers.some((provider: any) => provider.chainId !== 84532) ||
      governance.contracts?.governor?.address?.toLowerCase() !== '0xa9d598ae5b185dd249a1e4b64c32f18f4500d2fa' ||
      governance.contracts?.timelock?.address?.toLowerCase() !== '0xd62a6c62233357b6681f9410218fe53ba931fdd1' ||
      governance.contracts?.token?.address?.toLowerCase() !== '0x62bd47154d0b5fe435f220e1294405040102b2ba' ||
      governance.governor?.timelock?.toLowerCase() !== '0xd62a6c62233357b6681f9410218fe53ba931fdd1' ||
      governance.governor?.token?.toLowerCase() !== '0x62bd47154d0b5fe435f220e1294405040102b2ba' ||
      governance.timelock?.governorHasProposerRole !== true || governance.timelock?.governorHasCancellerRole !== true ||
      governance.timelock?.defaultAdminHeldByTimelockItself !== true || governance.timelock?.executorRoleOpenToZeroAddress !== true ||
      governance.token?.ownerVotes !== '0' || governance.token?.ownerDelegate?.toLowerCase() === '0x0000000000000000000000000000000000000000' ||
      BigInt(governance.token?.delegatePastVotesAtPriorBlock ?? '0') < BigInt(governance.governor?.absoluteQuorum ?? '1') ||
      governance.interpretation?.delegateApprovalStatus !== 'unreviewed; no authorization or custody evidence is established by this read')) {
    errors.push('existing Base Sepolia Governor/token/Timelock wiring or voting-readiness evidence does not match the retained two-provider observation');
  }
  const governancePointer = profile.artifacts.observedReplay?.baseSepoliaGovernance as any;
  if (governance && (!governancePointer ||
      governancePointer.evidenceFile !== 'config/sew-core/observations/base-sepolia-governance-wiring-20261126.json' ||
      governancePointer.observationBlock !== governance.observationBlock ||
      governancePointer.observationBlockHash?.toLowerCase() !== governance.observationBlockHash?.toLowerCase() ||
      governancePointer.ownerDelegate?.toLowerCase() !== governance.token?.ownerDelegate?.toLowerCase() ||
      governancePointer.delegatedVotes !== governance.token?.delegatePastVotesAtPriorBlock ||
      governancePointer.effectiveVotingPowerPercent !== governance.interpretation?.effectiveVotingPowerPercent ||
      profile.configuration?.governance?.observationFile !== 'config/sew-core/observations/base-sepolia-governance-wiring-20261126.json' ||
      !String(profile.configuration?.governance?.governanceReadiness ?? '').includes('unapproved delegate'))) {
    errors.push('standalone profile governance summary does not match the current observation or its unresolved delegate-approval status');
  }
  const governanceLiveness = evidence.governanceLivenessFork as any;
  if (governanceLiveness && (governanceLiveness.schema !== 'protocol-deployments.sew-core-governance-liveness-fork.v1' ||
      governanceLiveness.fork?.chainId !== 84532 || governanceLiveness.fork?.blockNumber !== 53114463 ||
      governanceLiveness.contracts?.governor?.toLowerCase() !== '0xa9d598ae5b185dd249a1e4b64c32f18f4500d2fa' ||
      governanceLiveness.contracts?.token?.toLowerCase() !== '0x62bd47154d0b5fe435f220e1294405040102b2ba' ||
      governanceLiveness.contracts?.timelock?.toLowerCase() !== '0xd62a6c62233357b6681f9410218fe53ba931fdd1' ||
      governanceLiveness.simulation?.result !== 'passed' ||
      governanceLiveness.simulation?.delegatedVotesAfterCheckpoint !== '999992120000000000000000000' ||
      governanceLiveness.simulation?.proposalCreatedByDelegate !== true || governanceLiveness.simulation?.quorumReached !== true ||
      governanceLiveness.simulation?.proposalSucceeded !== true || governanceLiveness.simulation?.governorQueuedOperation !== true ||
      governanceLiveness.simulation?.timelockDelayElapsed !== true || governanceLiveness.simulation?.governorExecutedOperation !== true ||
      governanceLiveness.simulation?.publicTransactions !== 0 || governanceLiveness.simulation?.privateKeyLoaded !== false ||
      governanceLiveness.interpretation?.publicDelegationPerformed !== false || governanceLiveness.interpretation?.delegateChoiceApproved !== false)) {
    errors.push('pinned Base Sepolia governance liveness fork evidence does not match the retained delegation/proposal/Timelock rehearsal');
  }
  return errors;
}

/** Validate the deliberately non-executable Base Sepolia SewCoreVault candidate profile. */
export function validateSewCoreProfile(raw: unknown): SewCoreProfileCheck {
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) return { valid: false, errors: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`) };
  const profile = parsed.data;
  const errors: string[] = [];
  const entries = profile.artifacts.entries;
  const ids = Object.keys(expectedEntries);
  if (entries.length !== ids.length || ids.some((id) => !entries.some((entry) => entry.id === id && entry.fqn === expectedEntries[id])) ||
      new Set(entries.map((entry) => entry.id)).size !== entries.length) errors.push('artifact inventory must exactly match the 13 fully qualified SewCoreVault artifacts');
  const timelockArtifact = entries.find((entry) => entry.id === 'shared/timelock');
  if (timelockArtifact?.kind !== 'external-existing') errors.push('Base Sepolia profile must reuse, not deploy, the existing Governor-linked TimelockController');
  const expectedGovernance = {
    'base-sepolia/sew-timelock-controller': '0xD62A6C62233357B6681F9410218FE53BA931fDD1',
    'base-sepolia/sew-governor': '0xa9d598AE5b185dd249A1E4b64c32f18f4500d2fA',
    'base-sepolia/sew-governance-token': '0x62BD47154D0b5Fe435F220E1294405040102b2ba',
  };
  for (const [id, address] of Object.entries(expectedGovernance)) {
    if (!(profile as any).externalDependencies?.some((dependency: any) => dependency.id === id && dependency.address?.toLowerCase() === address.toLowerCase())) {
      errors.push(`existing governance dependency '${id}' is missing or does not match GovGovernor getters`);
    }
  }
  const governanceAuthority = profile.authorityMatrix.find((entry) => entry.role === 'governance-timelock');
  const proposerAuthority = profile.authorityMatrix.find((entry) => entry.role === 'proposer');
  const executorAuthority = profile.authorityMatrix.find((entry) => entry.role === 'executor');
  if (governanceAuthority?.address?.toLowerCase() !== expectedGovernance['base-sepolia/sew-timelock-controller'].toLowerCase() ||
      proposerAuthority?.address?.toLowerCase() !== expectedGovernance['base-sepolia/sew-governor'].toLowerCase() ||
      executorAuthority?.address !== '0x0000000000000000000000000000000000000000') {
    errors.push('authority matrix must reflect the verified existing Governor-linked Timelock, Governor proposer and open executor');
  }
  const vault = entries.find((entry) => entry.id === 'sew/sew-core-vault');
  const requiredLinks = [
    'contracts/libraries/DisputeInitializationLibrary.sol:DisputeInitializationLibrary',
    'contracts/libraries/DisputeRaiseLibrary.sol:DisputeRaiseLibrary',
    'contracts/libraries/EscrowCreationLogic.sol:EscrowCreationLogic',
    'contracts/libraries/EscrowDisputeLogic.sol:EscrowDisputeLogic',
    'contracts/libraries/EscrowSettlementLogic.sol:EscrowSettlementLogic',
    'contracts/libraries/StateManagementLibrary.sol:StateManagementLibrary',
  ];
  if (vault?.kind !== 'deploy-and-link' || requiredLinks.some((fqn) => !vault.libraryBindings?.[fqn])) errors.push('SewCoreVault must bind every selected linked library');
  const creation = entries.find((entry) => entry.id === 'sew/escrow-creation-logic');
  if (!creation?.libraryBindings?.['contracts/libraries/SettingsValidationLibrary.sol:SettingsValidationLibrary']) errors.push('EscrowCreationLogic must bind SettingsValidationLibrary');
  if (profile.scope.operations.filter((operation) => operation.selected).length === 0) errors.push('at least one operation must be selected');
  if (profile.statusGates.blockingDecisions.length === 0) errors.push('a blocked profile must identify its blocking decisions');
  return { valid: errors.length === 0, errors };
}
