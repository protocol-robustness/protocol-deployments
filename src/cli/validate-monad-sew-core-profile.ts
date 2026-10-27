import * as fs from 'node:fs';
import * as path from 'node:path';

const root = path.resolve(__dirname, '../..');
const profilePath = path.join(root, 'config/sew-core-monad/standalone-profile.v1.json');
const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
const observation = JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core-monad/observations/monad-usdc-read-20261027.json'), 'utf8'));
const rehearsal = JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core-monad/observations/local-rehearsal-20261027.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'fixtures/releases/sew-core-monad-0.1.1/packages/@sew/deployables/manifest.json'), 'utf8'));
const replay = JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core-monad/observations/artifact-replay-20261027.json'), 'utf8'));
const deployerObservation = JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core-monad/observations/deployer-read-20261027.json'), 'utf8'));
const gasEstimate = JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core-monad/observations/deployment-gas-estimate-20261027.json'), 'utf8'));
const sourceEnv = JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core-monad/observations/source-env-compatibility-20261027.json'), 'utf8'));
const credentialCheck = JSON.parse(fs.readFileSync(path.join(root, 'config/sew-core-monad/observations/runtime-credential-check-20261027.json'), 'utf8'));
const errors: string[] = [];
const expectedFqns = [
  'node_modules/@openzeppelin/contracts/governance/TimelockController.sol:TimelockController',
  'contracts/libraries/EscrowVaultAccountingLibrary.sol:EscrowVaultAccountingLibrary',
  'contracts/core/ModuleSnapshotRegistry.sol:ModuleSnapshotRegistry',
  'contracts/core/EscrowCreationPolicy.sol:EscrowCreationPolicy',
  'contracts/modules/DefaultResolutionModule.sol:DefaultResolutionModule',
  'contracts/modules/DefaultReleaseStrategy.sol:DefaultReleaseStrategy',
  'contracts/core/EscrowVault.sol:EscrowVault',
];

if (profile.schema !== 'protocol-deployments.sew-core-monad-standalone-profile.v1' || profile.status !== 'blocked') errors.push('profile schema/status mismatch');
if (profile.network?.chainId !== 10143 || profile.network?.rpcUrl !== 'https://testnet-rpc.monad.xyz/' || profile.network?.contractRuntimeLimitBytes !== 131072 || profile.network?.runtimeFeeBasis !== 'gas-limit') errors.push('Monad Testnet chain configuration mismatch');
if (profile.statusGates?.profileExecutable !== false || profile.statusGates?.testnetBroadcastAuthorized !== false) errors.push('blocked profile must remain non-executable and unauthorized');
if (profile.artifacts?.bundleRoot !== `0x${manifest.bundleRoot}` || manifest.source?.commit !== profile.artifacts?.sourceRevision || manifest.source?.dirty !== false) errors.push('pinned bundle manifest/source mismatch');
if (profile.artifacts?.independentBuilds !== 2 || profile.artifacts?.replayRootsMatched !== true) errors.push('two matching clean builds are required');
if (replay.schema !== 'protocol-deployments.sew-core-monad-artifact-replay.v1' || replay.sourceRevision !== profile.artifacts?.sourceRevision || replay.sourceDirty !== false || replay.builds?.length !== 2 || replay.artifactCount !== 7 || replay.artifactFileCreationRuntimeHashesMatch !== true || replay.builds.some((build: any) => build.bundleRoot !== manifest.bundleRoot) || replay.bundleRoot !== manifest.bundleRoot) errors.push('independent clean artifact replay evidence mismatch');
const manifestFqns = Object.values(manifest.artifacts as Record<string, { fullyQualifiedName: string }>).map((artifact) => artifact.fullyQualifiedName);
if (manifestFqns.length !== expectedFqns.length || expectedFqns.some((fqn) => !manifestFqns.includes(fqn))) errors.push('pinned bundle does not contain the exact seven-artifact allowlist');
if (observation.schema !== 'protocol-deployments.sew-core-monad-usdc-observation.v1' || observation.network?.chainId !== 10143 || observation.observationsAgree !== true || observation.token?.address?.toLowerCase() !== '0x534b2f3a21130d7a60830c2df862319e593943a3'.toLowerCase() || observation.token?.symbol !== 'USDC' || observation.token?.decimals !== 6 || observation.token?.codeBytes !== 1798 || observation.token?.codeKeccak256 !== '0x96215e6049ed615cdc22fea7701e85458a8e51a2df3e7d45e8f9fa1d521b5a78') errors.push('USDC observation identity/agreement mismatch');
if (observation.providers?.length !== 2 || observation.providers.some((provider: any) => provider.blockHash !== observation.observationBlockHash || provider.chainId !== 10143)) errors.push('USDC observation provider block agreement mismatch');
if (profile.externalDependencies?.[0]?.status !== 'observed-candidate-not-approved' || profile.externalDependencies?.[0]?.address?.toLowerCase() !== observation.token?.address?.toLowerCase()) errors.push('external token must remain unapproved and match the observation');
if (profile.deploymentOrder?.length !== 7 || rehearsal.result !== 'passed' || rehearsal.bundleRoot !== manifest.bundleRoot || rehearsal.chain?.chainId !== 10143 || rehearsal.upstreamTransactionsSent !== 0 || rehearsal.chain?.codeSizeLimitDisabled !== true || rehearsal.deployments?.length !== 7 || rehearsal.deployments.some((deployment: any) => deployment.verified !== true)) errors.push('local Monad-chain rehearsal evidence mismatch');
if (deployerObservation.schema !== 'protocol-deployments.sew-core-monad-deployer-observation.v1' || deployerObservation.network?.chainId !== 10143 || deployerObservation.address?.toLowerCase() !== profile.deployer?.address?.toLowerCase() || deployerObservation.balanceMon !== profile.deployer?.observedBalanceMon || deployerObservation.observationsAgree !== true || deployerObservation.providers?.length !== 2 || deployerObservation.providers.some((provider: any) => provider.nonce !== 0 || provider.codeBytes !== 0 || provider.balanceWei !== '30000000000000000000')) errors.push('read-only deployer preflight observation mismatch');
if (gasEstimate.schema !== 'protocol-deployments.sew-core-monad-deployment-gas-estimate.v1' || gasEstimate.network?.chainId !== 10143 || gasEstimate.observationsAgree !== true || gasEstimate.broadcast !== false || gasEstimate.signed !== false || gasEstimate.providers?.length !== 2 || gasEstimate.providers.some((provider: any) => provider.estimatedDeploymentGasLimitWithExecutorPadding !== '12941770' || provider.estimatedDeploymentFeeMon !== '1.32006054') || gasEstimate.escrowVaultRuntimeBytes !== 38983) errors.push('read-only Monad deployment estimate mismatch');
if (sourceEnv.schema !== 'protocol-deployments.sew-core-monad-source-env-compatibility.v1' || sourceEnv.governance?.safeOwnerSlots !== 5 || sourceEnv.governance?.distinctConfiguredSafeOwners !== 1 || sourceEnv.governance?.configuredThreshold !== 3 || sourceEnv.testEscrowToken?.monadTestnetCodeBytes !== 0) errors.push('Sew source environment compatibility finding mismatch');
if (credentialCheck.schema !== 'protocol-deployments.sew-core-monad-runtime-credential-check.v1' || credentialCheck.environmentVariablePresent !== false || credentialCheck.envsecContextAvailable !== false || credentialCheck.secretValueRead !== false || credentialCheck.broadcast !== false) errors.push('runtime credential availability record mismatch');

console.log(`Monad Sew core profile: ${errors.length ? 'INVALID' : 'VALID / BLOCKED'}`);
for (const error of errors) console.error(`- ${error}`);
if (errors.length) process.exitCode = 1;
