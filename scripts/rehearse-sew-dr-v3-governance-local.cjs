#!/usr/bin/env node
/* Local-only Governor -> Timelock -> Sew configuration rehearsal. */
const fs = require('node:fs');
const path = require('node:path');
const {
  createPublicClient, createWalletClient, http, encodeFunctionData, keccak256, toBytes,
} = require('viem');
const { mnemonicToAccount } = require('viem/accounts');

const rpc = process.env.SEW_LOCAL_RPC ?? 'http://127.0.0.1:8546';
const deploymentKey = process.env.SEW_DEPLOYMENT_KEY ?? 'sew-dr-v3-local-monad-r8';
const packageRoot = path.resolve('fixtures/releases/sew-dr-v3-0.3.5/packages');
const recordPath = path.resolve('deployments', `${deploymentKey}.deployment.json`);
const record = JSON.parse(fs.readFileSync(recordPath, 'utf8'));
if (record.status !== 'complete' || record.chainId !== 31337) {
  throw new Error('refusing to run without a complete local chain-31337 deployment record');
}
const deployments = Object.values(record.contracts);
const addresses = Object.fromEntries(deployments.map((item) => [item.logicalId, item.address]));
const artifact = (name) => JSON.parse(fs.readFileSync(
  path.join(packageRoot, '@sew/deployables', 'artifacts', `${name}.json`), 'utf8'));
const governorArtifact = artifact('GovGovernor');
const tokenArtifact = artifact('SewToken');
const vaultArtifact = artifact('EscrowVault');
const governorAddress = addresses['shared/governor'];
const tokenAddress = addresses['shared/governance-token'];
const timelockAddress = addresses['shared/timelock'];
const vaultAddress = addresses['sew/escrow-vault'];
if (![governorAddress, tokenAddress, timelockAddress, vaultAddress].every(Boolean)) {
  throw new Error('deployment record is missing Governor, token, Timelock, or Sew Core vault');
}

const mnemonic = process.env.SEW_LOCAL_MNEMONIC ?? 'test test test test test test test test test test test junk';
const proposer = mnemonicToAccount(mnemonic, { addressIndex: 1 });
const voter = proposer;
const publicClient = createPublicClient({ transport: http(rpc) });
const wallet = createWalletClient({ account: proposer, transport: http(rpc) });
const candidateProfile = JSON.parse(fs.readFileSync(path.resolve('config/sew-dr-v3-monad/profile.v1.json'), 'utf8'));
const deployablesManifest = JSON.parse(fs.readFileSync(path.join(packageRoot, '@sew/deployables', 'manifest.json'), 'utf8'));
const localStableManifest = JSON.parse(fs.readFileSync(path.join(packageRoot, '@sew/local-fixtures-6dec', 'manifest.json'), 'utf8'));
const evidence = {
  schemaVersion: 1,
  scope: 'local-only Governor-to-Timelock Sew DR v3 rehearsal; not Monad qualification or broadcast approval',
  deploymentKey,
  deploymentId: record.deploymentId,
  specHash: record.specHash,
  sourceRevision: candidateProfile.sourceEvidence.revision,
  artifactBundle: { version: deployablesManifest.bundleVersion, root: deployablesManifest.bundleRoot, artifacts: Object.keys(deployablesManifest.artifacts).length },
  localFixtureBundle: { version: localStableManifest.bundleVersion, root: localStableManifest.bundleRoot, artifacts: Object.keys(localStableManifest.artifacts).length },
  chainId: record.chainId,
  addresses: { governor: governorAddress, token: tokenAddress, timelock: timelockAddress, vault: vaultAddress },
  proposer: proposer.address,
  transactions: [],
  checks: [],
};
const check = (name, actual, expected) => {
  if (String(actual).toLowerCase() !== String(expected).toLowerCase()) {
    throw new Error(`${name}: expected ${expected}, got ${actual}`);
  }
  evidence.checks.push({ name, actual: String(actual), expected: String(expected), passed: true });
};
async function send(target, abi, functionName, args) {
  const hash = await wallet.writeContract({ address: target, abi, functionName, args, gas: 4_000_000n });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') throw new Error(`${functionName} reverted in ${hash}`);
  evidence.transactions.push({ functionName, hash, blockNumber: receipt.blockNumber.toString(), blockHash: receipt.blockHash });
  return receipt;
}
async function mine(blocks) {
  if (blocks <= 0n) return;
  await publicClient.request({ method: 'anvil_mine', params: [`0x${blocks.toString(16)}`] });
}

async function main() {
  check('local chain id', await publicClient.getChainId(), 31337);
  const governorToken = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'token' });
  const governorTimelock = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'timelock' });
  check('Governor token binding', governorToken, tokenAddress);
  check('Governor Timelock binding', governorTimelock, timelockAddress);
  const votingDelay = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'votingDelay' });
  const votingPeriod = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'votingPeriod' });
  const proposalThreshold = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'proposalThreshold' });
  const absoluteQuorum = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'absoluteQuorum' });
  const votes = await publicClient.readContract({ address: tokenAddress, abi: tokenArtifact.abi, functionName: 'getVotes', args: [voter.address] });
  check('voter meets proposal threshold', votes >= proposalThreshold, true);
  check('voter meets absolute quorum', votes >= absoluteQuorum, true);
  evidence.parameters = {
    votingDelayBlocks: votingDelay.toString(), votingPeriodBlocks: votingPeriod.toString(),
    proposalThreshold: proposalThreshold.toString(), absoluteQuorum: absoluteQuorum.toString(),
    voterVotes: votes.toString(),
  };

  const currentLimit = BigInt(await publicClient.readContract({
    address: vaultAddress, abi: vaultArtifact.abi, functionName: 'maxDisputesPerSenderPerDay',
  }));
  const targetLimit = currentLimit + 1n;
  const targets = [vaultAddress];
  const values = [0n];
  const calldatas = [encodeFunctionData({
    abi: vaultArtifact.abi, functionName: 'setMaxDisputesPerSenderPerDay', args: [targetLimit],
  })];
  const proposalNonce = await publicClient.getBlockNumber();
  const description = `Sew DR v3 local governance rehearsal ${deploymentKey} at ${proposalNonce}`;
  const descriptionHash = keccak256(toBytes(description));
  await send(governorAddress, governorArtifact.abi, 'propose', [targets, values, calldatas, description]);
  const proposalId = await publicClient.readContract({
    address: governorAddress, abi: governorArtifact.abi, functionName: 'hashProposal',
    args: [targets, values, calldatas, descriptionHash],
  });
  const snapshot = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'proposalSnapshot', args: [proposalId] });
  const deadline = await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'proposalDeadline', args: [proposalId] });
  evidence.proposal = { id: proposalId.toString(), description, snapshot: snapshot.toString(), deadline: deadline.toString(), beforeValue: currentLimit.toString(), afterValue: targetLimit.toString() };

  let blockNumber = await publicClient.getBlockNumber();
  await mine(snapshot - blockNumber + 1n);
  check('proposal active before vote', await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'state', args: [proposalId] }), 1);
  await send(governorAddress, governorArtifact.abi, 'castVote', [proposalId, 1]);
  check('voter cast affirmative vote', await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'hasVoted', args: [proposalId, voter.address] }), true);
  blockNumber = await publicClient.getBlockNumber();
  await mine(deadline - blockNumber + 1n);
  check('proposal succeeded after voting period', await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'state', args: [proposalId] }), 4);

  await send(governorAddress, governorArtifact.abi, 'queue', [targets, values, calldatas, descriptionHash]);
  check('proposal queued', await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'state', args: [proposalId] }), 5);
  await send(governorAddress, governorArtifact.abi, 'execute', [targets, values, calldatas, descriptionHash]);
  check('proposal executed', await publicClient.readContract({ address: governorAddress, abi: governorArtifact.abi, functionName: 'state', args: [proposalId] }), 7);
  check('Timelock-executed Sew setting changed', await publicClient.readContract({ address: vaultAddress, abi: vaultArtifact.abi, functionName: 'maxDisputesPerSenderPerDay' }), targetLimit);
  evidence.completedAt = new Date().toISOString();
  evidence.status = 'passed-local-only';
  evidencePath = path.resolve('deployments', `${deploymentKey}.governor-rehearsal.json`);
  fs.writeFileSync(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify({ status: evidence.status, evidencePath, checks: evidence.checks.length, transactions: evidence.transactions.length, proposalId: evidence.proposal.id }, null, 2)}\n`);
}
let evidencePath;
main().catch((error) => { console.error(error); process.exitCode = 1; });
