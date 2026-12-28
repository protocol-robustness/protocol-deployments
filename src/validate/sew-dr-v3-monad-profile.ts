export interface SewDrV3MonadValidation {
  valid: boolean;
  errors: string[];
}

const expectedArtifacts = [
  'TimelockController', 'SewToken', 'GovGovernor', 'SettingsValidationLibrary',
  'EscrowCreationLogic', 'EscrowDisputeLogic', 'EscrowSettlementLogic',
  'DisputeInitializationLibrary', 'DisputeRaiseLibrary', 'StateManagementLibrary',
  'EscrowVaultAccountingLibrary', 'ModuleSnapshotRegistry', 'EscrowCreationPolicy',
  'BondCollector', 'DefaultReleaseStrategy', 'PaymentCalculationLibrary',
  'BondTokenRegistry', 'DRMAdminFacet', 'DecentralizedResolutionModule',
  'BondLedger', 'ResolverIncentiveModuleV2BondLedger', 'EscrowVault',
  'ResolverStakingModule', 'ResolverSlashingModule', 'InsurancePoolVault',
];

const requiredCapabilities = [
  'fresh-sew-token-governance', 'fresh-timelock-and-governor',
  'internal-resolver-appeals', 'bond-ledger-custody',
  'dr-v3-staking-stable-only', 'dr-v3-slashing-with-reversal-disabled',
  'insurance-pool',
];

const excludedCapabilities = [
  'kleros-external-arbitration', 'yield-and-aave-custody',
  'prf-adjudication', 'pro-rata',
];

const requiredGates = [
  'source-bound hosted CI succeeds for the exact source revision',
  'clean independent artifact rebuild reproduces the exact 0.3.5 bundle root',
  'resolve or explicitly disposition the skipped fresh-governance, pause, and recovery-accounting tests',
  'independent security review accepts the exact source revision and bundle root',
  'approve governance constructor parameters, initial authorities, and token delegation/liveness',
  'observe and pin the Monad stable token identity and decimals through independent providers',
  "approve and bind the internal appeal cost curve and slash-appeal bond in the selected token's raw units; verify both against the token's observed decimals",
  'integrate the profile with the deployment engine and verify every constructor binding and role assertion',
  'rehearse deployment and the complete lifecycle with the selected token, approved authorities, and approved economic parameters under Monad execution; the saved replay covers deployment and bootstrap only',
  'reconcile appeal bonds, stake locks, slash appeals, insurance liabilities, and all terminal claims',
  'run a read-only Monad preflight for chain ID, runtimes, funding, nonce, and gas budget',
  'obtain separate explicit broadcast authorization',
];

const expectedSkippedTests = [
  'test/foundry/modules/AaveYieldModuleForkTest.sol:AaveYieldModuleForkTest.setUp()',
  'test/foundry/modules/AaveYieldModuleForkTestExpanded.sol:AaveYieldModuleForkTestExpanded.setUp()',
  'test/foundry/modules/AaveYieldModuleForkTestExpanded.sol:AaveYieldModuleForkTestPinned.setUp()',
  'test/foundry/governance/GovForkSim.t.sol:GovForkSim.testForkInvariants() — ESCROWABLE_ERC20_ADDRESS is not configured',
  'test/foundry/governance/GovForkSim.t.sol:GovForkSim.testForkProposalExecute() — GOVERNOR_ADDRESS and TIMELOCK_ADDRESS are required',
  'test/foundry/governance/GovForkSim.t.sol:GovForkSim.testForkProposalExecution() — GOVERNOR_ADDRESS is not configured',
  'test/foundry/governance/GovForkSim.t.sol:GovForkSim.testForkProposalQueue() — GOVERNOR_ADDRESS and TIMELOCK_ADDRESS are required',
  'test/foundry/governance/GovForkSim.t.sol:GovForkSim.testReadProposalArtifact() — proposal JSON artifacts are not loaded by this placeholder suite',
  'test/foundry/modules/AaveYieldModuleMainnetAccrualE2E.t.sol:AaveYieldModuleMainnetAccrualE2ETest.setUp()',
  'test/foundry/modules/AaveYieldModuleMainnetForkTest.sol:AaveYieldModuleMainnetForkTest.setUp()',
  'test/foundry/governance/EmergencyRecoveryProposal.t.sol:EmergencyRecoveryProposalTest.setUp()',
  'test/foundry/testnet/Phase0BaseSepoliaFork.t.sol:Phase0BaseSepoliaForkTest.setUp()',
  'test/foundry/testnet/Phase1CoreJourneysBaseSepoliaFork.t.sol:Phase1CoreJourneysBaseSepoliaForkTest.setUp()',
  'test/foundry/core/EscrowLifecycle.t.sol:EscrowLifecycleTest.test_PauseUnpause_AccessControl()',
  'test/foundry/core/EscrowVaultAccounting.t.sol:EscrowVaultAccountingTest.test_recovery_accounting() — recoverERC20 method does not exist in EscrowVault',
  'test/foundry/core/PauseLocking.t.sol:PauseLocking.setUp()',
  'test/foundry/testnet/SecurityAttackSimBaseSepoliaFork.t.sol:SecurityAttackSimBaseSepoliaForkTest.setUp() — missing deployment artifacts for base-sepolia network',
];

export function validateSewDrV3MonadProfile(p: Record<string, any>): SewDrV3MonadValidation {
  const errors: string[] = [];
  if (p.schema !== 'protocol-deployments.sew-dr-v3-monad-profile.v1') errors.push('profile schema mismatch');
  if (p.profileId !== 'sew/dr-v3/monad-testnet-candidate') errors.push('profile id mismatch');
  if (p.network?.name !== 'Monad Testnet' || p.network?.chainId !== 10143
      || p.network?.runtimeLimitBytes !== 131072 || p.network?.initcodeLimitBytes !== 262144
      || p.network?.runtimeFeeBasis !== 'gas-limit') errors.push('Monad target identity or limits mismatch');

  if (p.readiness?.status !== 'blocked' || p.readiness?.deploymentEnabled !== false
      || p.readiness?.operationEnabled !== false || p.readiness?.broadcastAllowed !== false) {
    errors.push('deployment and broadcast must remain blocked');
  }

  const source = p.sourceEvidence;
  if (source?.repository !== 'Sew-Protocol/sew-protocol'
      || source?.revision !== '8d73e5befb6d90094419fdeb1c11d758ba5d0625'
      || source?.sourceTreeClean !== true) errors.push('source identity is not pinned to the reviewed clean candidate');
  const bundle = p.artifactBundle;
  if (bundle?.packageName !== '@sew/deployables' || bundle?.version !== '0.3.5'
      || bundle?.buildProfile !== 'sew-dr-v3' || bundle?.bundleRoot !== '87256949ede8ce2f469e1ba67156360f598d1843c871858961faf8d8abac9a92'
      || bundle?.artifactCount !== 25 || bundle?.sourceRevision !== source?.revision
      || bundle?.engineFixturePath !== 'fixtures/releases/sew-dr-v3-0.3.5/packages/@sew/deployables') {
    errors.push('artifact identity is not bound to the source candidate');
  }
  if (source?.hostedCi !== 'success' || source?.hostedCiRunId !== 52171142448
      || source?.independentCleanRebuild !== 'success'
      || source?.independentBuildRunId !== 52171142448
      || source?.independentBuildJobId !== 161330273083
      || source?.independentBuildBundleRoot !== bundle?.bundleRoot
      || source?.independentSecurityReview !== 'pending') errors.push('pending independent gates were overstated');
  if (p.deploymentSigner?.status !== 'user-approved-testnet-deployer'
      || p.deploymentSigner?.address !== '0xE6cCa71447dE25560a3Deea43b06Ab323d557423'
      || p.deploymentSigner?.keyEnvironmentVariable !== 'MONAD_DEPLOY_KEY'
      || p.deploymentSigner?.keyAddressMatch !== 'verified-locally'
      || p.deploymentSigner?.observationPath !== 'config/sew-dr-v3-monad/observations/deployer-address-preflight-20261228T125030Z.json') {
    errors.push('deployer identity must match the user-approved testnet signer observation');
  }
  if (p.testEvidence?.workflowRunId !== 52171142448 || p.testEvidence?.jobId !== 161326301405
      || p.testEvidence?.forgeSuites !== 152 || p.testEvidence?.passed !== 1607
      || p.testEvidence?.failed !== 0 || p.testEvidence?.skipped !== 17 || p.testEvidence?.total !== 1624
      || JSON.stringify(p.testEvidence?.skippedTests) !== JSON.stringify(expectedSkippedTests)) {
    errors.push('source-bound Foundry result or exact skipped-test inventory mismatch');
  }
  if (!Array.isArray(p.testEvidence?.deploymentRelevantSkippedTests)
      || !p.testEvidence.deploymentRelevantSkippedTests.includes('test/foundry/core/EscrowLifecycle.t.sol:EscrowLifecycleTest.test_PauseUnpause_AccessControl()')
      || !p.testEvidence.deploymentRelevantSkippedTests.includes('test/foundry/core/EscrowVaultAccounting.t.sol:EscrowVaultAccountingTest.test_recovery_accounting()')) {
    errors.push('deployment-relevant skipped tests are not explicitly disclosed');
  }

  const artifacts = p.scope?.artifacts;
  if (!Array.isArray(artifacts) || artifacts.length !== expectedArtifacts.length
      || new Set(artifacts).size !== expectedArtifacts.length
      || expectedArtifacts.some((artifact) => !artifacts.includes(artifact))) {
    errors.push('deployment graph does not match the 25-artifact Sew DR v3 allowlist');
  }
  for (const capability of requiredCapabilities) {
    if (!p.scope?.includedCapabilities?.includes(capability)) errors.push(`required capability missing: ${capability}`);
  }
  for (const capability of excludedCapabilities) {
    if (!p.scope?.excludedCapabilities?.includes(capability)) errors.push(`excluded capability not declared: ${capability}`);
  }

  const governance = p.governance;
  if (governance?.mode !== 'fresh-deployment' || governance?.token?.initialSupplyWei !== '1000000000000000000000000000'
      || governance?.token?.artifact !== 'SewToken' || governance?.timelock?.artifact !== 'TimelockController'
      || governance?.governor?.artifact !== 'GovGovernor' || governance?.governor?.token !== 'SewToken'
      || governance?.governor?.timelock !== 'TimelockController'
      || governance?.status !== 'blocked-until-parameters-and-authorities-are-approved') {
    errors.push('fresh governance topology or supply mismatch');
  }
  if (governance?.token?.initialOwner !== null || governance?.token?.votingDelegate !== null
      || governance?.timelock?.initialAdmin !== null || governance?.timelock?.minimumDelaySeconds !== null
      || governance?.timelock?.executor !== null || governance?.governor?.votingDelayBlocks !== null
      || governance?.governor?.votingPeriodBlocks !== null || governance?.governor?.proposalThresholdWei !== null
      || governance?.governor?.absoluteQuorumWei !== null) errors.push('unapproved governance inputs were populated');
  if (governance?.recommendedParameters?.status !== 'proposed-not-approved'
      || governance?.recommendedParameters?.timelockMinimumDelaySeconds !== 172800
      || governance?.recommendedParameters?.votingDelayBlocks !== 40
      || governance?.recommendedParameters?.votingPeriodBlocks !== 2016000
      || governance?.recommendedParameters?.proposalThresholdWei !== '500000000000000000000000'
      || governance?.recommendedParameters?.absoluteQuorumWei !== '4000000000000000000000000'
      || JSON.stringify(governance?.recommendedParameters?.initialNonCirculatingAddresses) !== '[]') {
    errors.push('proposed governance parameters are missing or changed; keep them separate from unapproved constructor inputs');
  }

  if (p.externalDependencies?.chainId !== 10143 || p.externalDependencies?.stableToken?.address !== null
      || p.externalDependencies?.stableToken?.runtimeCodeHash !== null
      || p.externalDependencies?.stableToken?.decimals !== null
      || p.externalDependencies?.stableToken?.status !== 'observed-candidate-awaiting-user-selection'
      || p.externalDependencies?.stableToken?.candidateObservationPath !== 'config/sew-dr-v3-monad/observations/circle-usdc-testnet-preflight-20261228T125030Z.json') {
    errors.push('stable-token identity must remain unselected while retaining its observation candidate');
  }
  if (p.economicControls?.stakingStableOnlyCollateral !== true || p.economicControls?.sewCollateralBps !== 0
      || p.economicControls?.reversalSlashBps !== 0 || p.economicControls?.nonzeroReversalSlashSetterAllowed !== false
      || p.economicControls?.vindicationReceivableRedeemable !== false) errors.push('DR v3 economic containment policy mismatch');
  const slashAppealBond = p.localRehearsalEvidence?.slashingAndInsurance?.slashAppealBondRawUnits;
  if (slashAppealBond?.constructorDefaultObserved !== '100000000000000000000'
      || slashAppealBond?.testOnlySixDecimalValue !== '100000000'
      || slashAppealBond?.tokenDecimals !== 6 || slashAppealBond?.selectedForLaunch !== false) {
    errors.push('slash appeal bond raw-unit mismatch must remain an explicit unapproved launch gate');
  }
  if (p.runtimeConfiguration?.configurationRootRequired !== true
      || p.runtimeConfiguration?.includeStakingAndSlashingParameters !== true
      || p.runtimeConfiguration?.invalidateOnSlashConfigUpdated !== true
      || p.runtimeConfiguration?.reversalSlashReadbackRequired !== 0) errors.push('runtime configuration root omits DR v3 protections');

  if (JSON.stringify(p.requiredQualification) !== JSON.stringify(requiredGates)) errors.push('qualification gates are incomplete or reordered');
  if (p.transactionPolicy?.signing !== 'not-authorized-by-this-profile'
      || p.transactionPolicy?.broadcast !== 'not-authorized-by-this-profile'
      || p.transactionPolicy?.transactionCountMaximum !== null || p.transactionPolicy?.gasSpendCapWei !== null) {
    errors.push('profile must not imply signing or broadcast authority');
  }

  return { valid: errors.length === 0, errors };
}
