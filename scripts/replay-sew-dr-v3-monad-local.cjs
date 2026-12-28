#!/usr/bin/env node
/* Replays the retained DR v3 deployment journal in local Monad execution mode.
 * It uses unlocked local Anvil accounts only and never accesses public RPCs.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { parseTransaction, recoverTransactionAddress } = require('viem');

const root = process.cwd();
const profilePath = path.join(root, 'config/sew-dr-v3-monad/profile.v1.json');
const deploymentPath = path.join(root, 'deployments/sew-dr-v3-candidate-values-local-r2.deployment.json');
const artifactRoot = path.join(root, 'fixtures/releases/sew-dr-v3-0.3.5/packages/@sew/deployables');
const outputPath = path.join(root, 'config/sew-dr-v3-monad/observations/local-monad-execution-replay-20261228.json');
const rpcUrl = process.env.SEW_DR_V3_MONAD_REHEARSAL_RPC_URL ?? 'http://127.0.0.1:18551';
const rpcHost = new URL(rpcUrl).hostname;
const profile = JSON.parse(fs.readFileSync(profilePath, 'utf8'));
const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
const manifestPath = path.join(artifactRoot, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function hexQuantity(value) {
  return `0x${BigInt(value).toString(16)}`;
}

let rpcId = 0;
async function rpc(method, params) {
  const response = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method, params }),
  });
  const body = await response.json();
  if (body.error) throw new Error(`${method}: ${body.error.message}`);
  return body.result;
}

async function main() {
  if (!['127.0.0.1', 'localhost', '::1'].includes(rpcHost)) {
    throw new Error('Monad local replay accepts loopback RPC only');
  }
  if (process.env.SEW_MONAD_EXECUTION_MODE !== 'monad') {
    throw new Error('set SEW_MONAD_EXECUTION_MODE=monad after starting Anvil with --network monad');
  }
  if (deployment.specHash !== profile.localRehearsalEvidence.stakingLifecycle.specHash) {
    throw new Error('deployment journal does not match the pinned local DR v3 spec');
  }
  if (manifest.bundleRoot !== profile.artifactBundle.bundleRoot
      || manifest.bundleRoot !== '87256949ede8ce2f469e1ba67156360f598d1843c871858961faf8d8abac9a92') {
    throw new Error('artifact manifest root does not match the pinned profile');
  }

  const chainId = BigInt(await rpc('eth_chainId', []));
  if (chainId !== 10143n) throw new Error(`expected local Monad chain ID 10143, received ${chainId}`);
  const clientVersion = await rpc('web3_clientVersion', []);
  if (!clientVersion.includes('anvil/v1.8.0')) throw new Error(`expected Foundry Anvil v1.8.0, received ${clientVersion}`);
  const headBefore = BigInt(await rpc('eth_blockNumber', []));
  if (headBefore !== 0n) throw new Error(`rehearsal RPC must be fresh; current head is ${headBefore}`);
  const genesis = await rpc('eth_getBlockByNumber', ['latest', false]);
  const baseFeePerGas = BigInt(genesis.baseFeePerGas ?? '0x0');
  const blockGasLimit = BigInt(genesis.gasLimit);
  if (baseFeePerGas < 100_000_000_000n) throw new Error('local Monad base fee is below the documented 100 gwei floor');
  if (blockGasLimit < 150_000_000n) throw new Error(`local Monad block gas limit must be at least 150M, received ${blockGasLimit}`);

  const allTransactions = [
    ...Object.entries(deployment.execution).map(([id, entry]) => ({
      id,
      raw: entry.signedTransaction,
      hash: entry.transactionHash,
      recordedBlock: deployment.contracts[id]?.blockNumber,
      deployment: true,
    })),
    ...deployment.bootstrapActions.map((entry) => ({
      id: entry.id,
      raw: entry.signedTransaction,
      hash: entry.transactionHash,
      recordedBlock: entry.blockNumber,
      deployment: false,
    })),
  ];
  const unique = new Map();
  for (const entry of allTransactions) {
    if (!entry.raw || !entry.hash || entry.recordedBlock == null) continue;
    if (!unique.has(entry.hash)) unique.set(entry.hash, entry);
  }
  const transactions = [...unique.values()].sort((a, b) => Number(a.recordedBlock) - Number(b.recordedBlock));
  if (transactions.length !== 136) throw new Error(`expected 136 unique journal transactions, found ${transactions.length}`);

  const receipts = [];
  const signerTotals = new Map();
  let initcodeMaxBytes = 0;
  let moduleDelayApplied = false;
  const gasBufferBps = 3000n;
  const maxFeePerGas = 102_000_000_000n;
  const maxPriorityFeePerGas = 2_000_000_000n;

  for (const entry of transactions) {
    const original = parseTransaction(entry.raw);
    const sender = (await recoverTransactionAddress({ serializedTransaction: entry.raw })).toLowerCase();
    const paddedGasLimit = (original.gas * (10_000n + gasBufferBps) + 9_999n) / 10_000n;
    if (paddedGasLimit > 30_000_000n) throw new Error(`transaction exceeds Monad 30M limit: ${entry.id}`);

    if (!moduleDelayApplied && entry.id === 'module-registry-activate-release') {
      await rpc('anvil_increaseTime', [604_801]);
      moduleDelayApplied = true;
    } else if (entry.id.includes('execute') && !entry.id.includes('activate')) {
      await rpc('anvil_increaseTime', [172_801]);
    }

    const data = original.data ?? '0x';
    if (entry.deployment) {
      const initcodeBytes = (data.length - 2) / 2;
      initcodeMaxBytes = Math.max(initcodeMaxBytes, initcodeBytes);
      if (initcodeBytes > 262_144) throw new Error(`deployment initcode exceeds Monad 256 KiB: ${entry.id}`);
    }

    const tx = {
      from: sender,
      nonce: hexQuantity(original.nonce),
      gas: hexQuantity(paddedGasLimit),
      value: hexQuantity(original.value ?? 0n),
      data,
      maxFeePerGas: hexQuantity(maxFeePerGas),
      maxPriorityFeePerGas: hexQuantity(maxPriorityFeePerGas),
    };
    if (original.to) tx.to = original.to;
    if (original.accessList?.length) tx.accessList = original.accessList;

    const hash = await rpc('eth_sendTransaction', [tx]);
    let receipt;
    for (let attempt = 0; attempt < 200; attempt += 1) {
      receipt = await rpc('eth_getTransactionReceipt', [hash]);
      if (receipt) break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    if (!receipt) throw new Error(`receipt timeout for ${entry.id}`);
    if (receipt.status !== '0x1') throw new Error(`reverted transaction ${entry.id}`);

    const gasUsed = BigInt(receipt.gasUsed);
    receipts.push({
      id: entry.id,
      transactionHash: hash,
      recordedBlock: Number(entry.recordedBlock),
      localBlock: Number(BigInt(receipt.blockNumber)),
      sender,
      deployment: entry.deployment,
      gasLimit: paddedGasLimit.toString(),
      gasUsed: gasUsed.toString(),
    });
    const totals = signerTotals.get(sender) ?? { transactions: 0, gasLimit: 0n };
    totals.transactions += 1;
    totals.gasLimit += paddedGasLimit;
    signerTotals.set(sender, totals);
  }

  const runtimeSizes = {};
  for (const [id, contract] of Object.entries(deployment.contracts)) {
    if (contract.artifact.package !== '@sew/deployables') continue;
    const manifestEntry = manifest.artifacts[contract.artifact.artifactName];
    if (!manifestEntry) throw new Error(`manifest missing ${contract.artifact.artifactName}`);
    const artifact = JSON.parse(fs.readFileSync(path.join(artifactRoot, manifestEntry.artifactFile), 'utf8'));
    const expectedBytes = (artifact.deployedBytecode.length - 2) / 2;
    const code = await rpc('eth_getCode', [contract.address, 'latest']);
    const actualBytes = (code.length - 2) / 2;
    if (code === '0x' || actualBytes !== expectedBytes) throw new Error(`runtime mismatch: ${id}`);
    if (actualBytes > 131_072) throw new Error(`runtime exceeds Monad 128 KiB: ${id}`);
    runtimeSizes[contract.artifact.artifactName] = actualBytes;
  }
  if (Object.keys(runtimeSizes).length !== 25) throw new Error(`expected 25 package runtimes, found ${Object.keys(runtimeSizes).length}`);

  const totalGasLimit = receipts.reduce((sum, receipt) => sum + BigInt(receipt.gasLimit), 0n);
  const totalGasUsed = receipts.reduce((sum, receipt) => sum + BigInt(receipt.gasUsed), 0n);
  const deploymentReceipts = receipts.filter((receipt) => receipt.deployment);
  const deploymentGasLimit = deploymentReceipts.reduce((sum, receipt) => sum + BigInt(receipt.gasLimit), 0n);
  const deploymentGasUsed = deploymentReceipts.reduce((sum, receipt) => sum + BigInt(receipt.gasUsed), 0n);
  const signerGasBudget = Object.fromEntries([...signerTotals].map(([sender, totals]) => [sender, {
    localTransactions: totals.transactions,
    paddedGasLimit: totals.gasLimit.toString(),
    estimatedCostAt100GweiWei: (totals.gasLimit * 100_000_000_000n).toString(),
    estimatedCostAt102GweiWei: (totals.gasLimit * 102_000_000_000n).toString(),
    note: 'local Anvil actor only; not a proposed or approved public authority assignment',
  }]));

  const evidence = {
    schema: 'protocol-deployments.sew-dr-v3-monad-local-execution-replay.v1',
    observedAt: new Date().toISOString(),
    status: 'complete-local-monad-execution-only',
    source: {
      repository: profile.sourceEvidence.repository,
      revision: profile.sourceEvidence.revision,
      bundleRoot: profile.artifactBundle.bundleRoot,
      packageManifestSha256: sha256(manifestPath),
      deploymentJournalPath: path.relative(root, deploymentPath),
      deploymentJournalSha256: sha256(deploymentPath),
      deploymentSpecHash: deployment.specHash,
    },
    localNetwork: {
      clientVersion,
      executionNetwork: 'Monad',
      chainId: Number(chainId),
      blockGasLimit: blockGasLimit.toString(),
      baseFeePerGasWei: baseFeePerGas.toString(),
      maxFeePerGasWei: maxFeePerGas.toString(),
      maxPriorityFeePerGasWei: maxPriorityFeePerGas.toString(),
      rpcUrl: 'loopback only',
      noPublicRpc: true,
      noBroadcast: true,
      localAccountsImpersonated: true,
    },
    result: {
      uniqueTransactions: receipts.length,
      deploymentTransactions: deploymentReceipts.length,
      bootstrapTransactions: receipts.length - deploymentReceipts.length,
      allTransactionsSucceeded: true,
      allTransactionGasLimitsAtMost30M: receipts.every((receipt) => BigInt(receipt.gasLimit) <= 30_000_000n),
      allBlockGasLimitsAtMost150M: receipts.every((receipt) => BigInt(receipt.gasLimit) <= blockGasLimit && BigInt(receipt.gasUsed) <= 150_000_000n),
      maxTransactionGasLimit: receipts.reduce((max, receipt) => BigInt(receipt.gasLimit) > max ? BigInt(receipt.gasLimit) : max, 0n).toString(),
      maximumCreationInitcodeBytes: initcodeMaxBytes,
      allCreationInitcodesAtMost256KiB: initcodeMaxBytes <= 262_144,
      totalGasLimit: totalGasLimit.toString(),
      totalGasUsed: totalGasUsed.toString(),
      deploymentGasLimit: deploymentGasLimit.toString(),
      deploymentGasUsed: deploymentGasUsed.toString(),
      runtimeArtifactCount: Object.keys(runtimeSizes).length,
      runtimeByteLengthsMatchArtifacts: true,
      allRuntimesAtMost128KiB: true,
      maximumRuntimeBytes: Math.max(...Object.values(runtimeSizes)),
      runtimeSizes,
      signerGasBudget,
    },
    transactionReceipts: receipts,
    limitations: [
      'This is local Monad execution in Foundry Anvil v1.8.0, not a public Monad Testnet rehearsal.',
      'The local deployment journal uses chain ID 31337. This replay runs with Monad chain ID 10143 and reconstructs calls through local account impersonation.',
      'The 30% transaction gas-limit buffer is a rehearsal input over the retained engine journal estimates; production transaction limits and priority fees must be refreshed from the actual Monad RPC immediately before use.',
      'Signer gas totals are grouped by local test actors and do not establish funding or authority assignments for the public launch.',
      'No profile constructor or economic parameters were approved or changed by this replay.',
    ],
  };

  fs.writeFileSync(outputPath, `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(JSON.stringify({ status: evidence.status, output: path.relative(root, outputPath), transactions: evidence.result.uniqueTransactions, maximumTransactionGasLimit: evidence.result.maxTransactionGasLimit, maximumRuntimeBytes: evidence.result.maximumRuntimeBytes }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
