#!/usr/bin/env node
/* Local-only DR v3 stable-collateral assignment/finalization rehearsal. */
const fs = require('node:fs');
const path = require('node:path');
const {
  createPublicClient, createWalletClient, http, keccak256, toBytes,
} = require('viem');
const { mnemonicToAccount } = require('viem/accounts');

const rpc = process.env.SEW_LOCAL_RPC ?? 'http://127.0.0.1:8546';
const deploymentKey = process.env.SEW_DEPLOYMENT_KEY ?? 'sew-dr-v3-dr-v3-local-r4';
const packageRoot = path.resolve('fixtures/releases/sew-dr-v3-0.3.5/packages');
const record = JSON.parse(fs.readFileSync(path.resolve('deployments', `${deploymentKey}.deployment.json`), 'utf8'));
if (record.status !== 'complete' || record.chainId !== 31337) throw new Error('requires complete local chain-31337 deployment');
const address = Object.fromEntries(Object.values(record.contracts).map((d) => [d.logicalId, d.address]));
const art = (pkg, name) => JSON.parse(fs.readFileSync(path.join(packageRoot, pkg, 'artifacts', `${name}.json`), 'utf8'));
const stableArtifact = art('@sew/local-fixtures-6dec', 'StableToken6');
const tokenArtifact = art('@sew/deployables', 'SewToken');
const vaultArtifact = art('@sew/deployables', 'EscrowVault');
const drmArtifact = art('@sew/deployables', 'DecentralizedResolutionModule');
const stakingArtifact = art('@sew/deployables', 'ResolverStakingModule');
const slashingArtifact = art('@sew/deployables', 'ResolverSlashingModule');
const contracts = {
  stable: { address: address['sew/test-token'], abi: stableArtifact.abi },
  sew: { address: address['shared/governance-token'], abi: tokenArtifact.abi },
  vault: { address: address['sew/escrow-vault'], abi: vaultArtifact.abi },
  drm: { address: address['sew/decentralized-resolution-module'], abi: drmArtifact.abi },
  staking: { address: address['sew/resolver-staking-module'], abi: stakingArtifact.abi },
  slashing: { address: address['sew/resolver-slashing-module'], abi: slashingArtifact.abi },
};
const mnemonic = process.env.SEW_LOCAL_MNEMONIC ?? 'test test test test test test test test test test test junk';
const accounts = Object.fromEntries([0, 3, 6, 7].map((i) => [i, mnemonicToAccount(mnemonic, { addressIndex: i })]));
const pc = createPublicClient({ transport: http(rpc) });
const candidateProfile = JSON.parse(fs.readFileSync(path.resolve('config/sew-dr-v3-monad/profile.v1.json'), 'utf8'));
const deployablesManifest = JSON.parse(fs.readFileSync(path.join(packageRoot, '@sew/deployables', 'manifest.json'), 'utf8'));
const localStableManifest = JSON.parse(fs.readFileSync(path.join(packageRoot, '@sew/local-fixtures-6dec', 'manifest.json'), 'utf8'));
const wallets = Object.fromEntries(Object.entries(accounts).map(([i, account]) => [i, createWalletClient({ account, transport: http(rpc) })]));
const evidence = { schemaVersion: 1, status: 'running', scope: 'local-only DR v3 staking lifecycle; not target-chain or economic acceptance', deploymentKey, deploymentId: record.deploymentId, specHash: record.specHash, sourceRevision: candidateProfile.sourceEvidence.revision, artifactBundle: { version: deployablesManifest.bundleVersion, root: deployablesManifest.bundleRoot, artifacts: Object.keys(deployablesManifest.artifacts).length }, localFixtureBundle: { version: localStableManifest.bundleVersion, root: localStableManifest.bundleRoot, artifacts: Object.keys(localStableManifest.artifacts).length }, chainId: record.chainId, checks: [], transactions: [] };
const check = (name, got, want) => { if (String(got).toLowerCase() !== String(want).toLowerCase()) throw new Error(`${name}: expected ${want}, got ${got}`); evidence.checks.push({ name, actual: String(got), expected: String(want), passed: true }); };
async function read(target, functionName, args = []) { return pc.readContract({ ...contracts[target], functionName, args }); }
async function send(i, target, functionName, args = []) {
  const hash = await wallets[i].writeContract({ ...contracts[target], functionName, args, gas: 4_000_000n });
  const receipt = await pc.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') throw new Error(`${functionName} reverted: ${hash}`);
  evidence.transactions.push({ functionName, hash, blockNumber: receipt.blockNumber.toString(), blockHash: receipt.blockHash });
  return receipt;
}

async function main() {
  check('local chain', await pc.getChainId(), 31337);
  check('stable token decimals', await read('stable', 'decimals'), 6);
  check('DRM points to staking module', await read('drm', 'stakingModule'), contracts.staking.address);
  check('DRM points to slashing module', await read('drm', 'slashingModule'), contracts.slashing.address);
  check('staking points to slashing module', await read('staking', 'slashingModule'), contracts.slashing.address);
  check('slashing points to staking module', await read('slashing', 'stakingModule'), contracts.staking.address);
  const approved = await read('drm', 'getApprovedResolvers');
  const resolver = accounts[3].address;
  check('configured resolver approved', approved.some((a) => a.toLowerCase() === resolver.toLowerCase()), true);

  const slashConfig = await read('slashing', 'getSlashConfig');
  check('reversal slashing disabled', slashConfig.reversalSlashBps, 0);
  let reversalGuardName;
  try {
    await pc.simulateContract({ ...contracts.slashing, functionName: 'setSlashPercentage', args: [2, 1n], account: address['shared/timelock'] });
  } catch (error) {
    reversalGuardName = error?.cause?.data?.errorName;
  }
  check('Timelock-authorized nonzero reversal rate is blocked', reversalGuardName, 'ReversalSlashingRequiresFundedRedemption');
  evidence.slashPolicy = Object.fromEntries(Object.entries(slashConfig).map(([k, v]) => [k, typeof v === 'bigint' ? v.toString() : v]));

  const stableAmount = 250_000_000n; // $250 at six decimals; minimum junior stake is 250e18 USD.
  const existingBond = await read('staking', 'getBondComposition', [resolver]);
  const stableAlreadyStaked = existingBond[0];
  if (stableAlreadyStaked < stableAmount) {
    const delta = stableAmount - stableAlreadyStaked;
    await send(0, 'stable', 'transfer', [resolver, delta]);
    await send(3, 'stable', 'approve', [contracts.staking.address, delta]);
    await send(3, 'staking', 'stakeWithMix', [delta, 0n]);
  }
  const bond = await read('staking', 'getBondComposition', [resolver]);
  check('stable collateral deposited', bond[0] >= stableAmount, true);
  check('SEW collateral remains zero', bond[1], 0);

  const buyer = accounts[6].address;
  const seller = accounts[7].address;
  const escrowAmount = 10_000_000n;
  const workflowId = await read('vault', 'getEscrowCount');
  check('fresh local deployment has no existing escrows', workflowId, 0);
  await send(0, 'stable', 'transfer', [buyer, escrowAmount]);
  await send(6, 'stable', 'approve', [contracts.vault.address, escrowAmount]);
  await send(6, 'vault', 'createEscrow', [contracts.stable.address, seller, escrowAmount, [
    '0x0000000000000000000000000000000000000000',
    '0x0000000000000000000000000000000000000000', 0, 0n, 0n,
  ]]);
  await send(6, 'vault', 'raiseDispute', [workflowId]);
  const assignmentActive = await read('staking', 'activeStakeAssignments', [contracts.vault.address, workflowId, resolver]);
  const lockBefore = await read('staking', 'lockedStakes', [contracts.vault.address, workflowId, resolver]);
  check('dispute creates active resolver stake assignment', assignmentActive, true);
  check('dispute locks resolver stake', lockBefore > 0n, true);
  check('aggregate locked stake equals case lock', await read('staking', 'totalLockedStake', [resolver]), lockBefore);
  evidence.workflowId = workflowId.toString();
  evidence.resolver = resolver;
  evidence.lockedBeforeFinalization = lockBefore.toString();

  await send(3, 'vault', 'releaseAsDisputeResolver', [workflowId, keccak256(toBytes(`local-dr-v3-resolution-${workflowId}`))]);
  check('assignment remains locked while appeal settlement is pending', await read('staking', 'activeStakeAssignments', [contracts.vault.address, workflowId, resolver]), true);
  await pc.request({ method: 'evm_increaseTime', params: [3 * 24 * 60 * 60 + 1] });
  await pc.request({ method: 'evm_mine', params: [] });
  await send(6, 'vault', 'executePendingSettlement', [workflowId]);
  check('finalization clears active assignment', await read('staking', 'activeStakeAssignments', [contracts.vault.address, workflowId, resolver]), false);
  check('finalization releases case lock', await read('staking', 'lockedStakes', [contracts.vault.address, workflowId, resolver]), 0);
  check('finalization leaves no aggregate lock', await read('staking', 'totalLockedStake', [resolver]), 0);
  evidence.status = 'passed-local-only';
  evidence.completedAt = new Date().toISOString();
  const out = path.resolve('deployments', `${deploymentKey}.staking-rehearsal.json`);
  fs.writeFileSync(out, `${JSON.stringify(evidence, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify({ status: evidence.status, evidencePath: out, checks: evidence.checks.length, transactions: evidence.transactions.length, workflowId: evidence.workflowId }, null, 2)}\n`);
}
main().catch((e) => { console.error(e); process.exitCode = 1; });
