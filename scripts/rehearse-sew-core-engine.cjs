#!/usr/bin/env node
// Run the standalone Sew core profile through the normal deployment CLI and
// bootstrap journal on a fresh, isolated Anvil chain. This never uses an
// external RPC or a secret signer. The only time warp is the local registry
// slow lane between resumable CLI runs.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawnSync } = require('node:child_process');
const { createPublicClient, createWalletClient, encodeFunctionData, parseEventLogs, http } = require('viem');
const { foundry } = require('viem/chains');

const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'sew-core-engine-'));
const stateFile = path.join(temp, '.devnet', 'anvil', 'local', 'state.json');
const pidFile = path.join(temp, '.devnet', 'anvil', 'local', 'anvil.pid');
const deploymentsDir = path.join(temp, 'deployments');
const outputFile = process.env.SEW_CORE_ENGINE_OBSERVATION ?? path.join(
  root, 'config/sew-core/observations/engine-rehearsal-20261031.json',
);
const profileDir = path.join(root, 'config/sew-core');
const planFile = path.join(profileDir, 'local.plan.v1.json');
const fixtureRoot = path.join(root, 'fixtures/releases/sew-core-0.1.2/packages');
const sourceRevision = '17bf2f0693367bfa3909a5aa186f4e806a76a5ea';
const delaySeconds = 691200;
const forkUrl = process.env.SEW_CORE_ENGINE_FORK_RPC_URL;
const forkBlock = Number(process.env.SEW_CORE_ENGINE_FORK_BLOCK ?? 0);
if (forkUrl && (!Number.isSafeInteger(forkBlock) || forkBlock <= 0)) throw new Error('Fork rehearsal requires an explicit positive pinned block number');

function assert(ok, message) {
  if (!ok) throw new Error(message);
}

async function availablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') return reject(new Error('Could not reserve a local port'));
      const port = address.port;
      server.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

async function rpc(port, method, params = []) {
  const response = await fetch(`http://127.0.0.1:${port}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const body = await response.json();
  if (body.error) throw new Error(`${method} failed: ${JSON.stringify(body.error)}`);
  return body.result;
}

async function advanceLocalTime(port) {
  assert(await rpc(port, 'eth_chainId') === '0x7a69', 'Refusing to time-warp a non-31337 chain');
  await rpc(port, 'evm_increaseTime', [delaySeconds]);
  await rpc(port, 'evm_mine');
}

async function stopDetachedDevnet() {
  if (!fs.existsSync(pidFile)) return;
  const pid = Number.parseInt(fs.readFileSync(pidFile, 'utf8').trim(), 10);
  if (!Number.isInteger(pid) || pid <= 0) throw new Error('Invalid isolated Anvil pid file');
  try { process.kill(pid, 'SIGTERM'); } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
  const started = Date.now();
  while (Date.now() - started < 15000) {
    try { process.kill(pid, 0); } catch { fs.rmSync(pidFile, { force: true }); return; }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  try { process.kill(pid, 'SIGKILL'); } catch {}
  fs.rmSync(pidFile, { force: true });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

async function rehearseUsdcLifecycle(port, vaultAddress, vaultArtifact) {
  const token = '0x036CbD53842c5426634e7929541eC2318f3dCF7e';
  const holder = '0x0db1c29b18398bf3a00209c185a4f972ebaa1f63';
  const accounts = await rpc(port, 'eth_accounts');
  assert(accounts.length >= 3, 'Anvil did not expose its deterministic development accounts');
  const buyer = accounts[1];
  const seller = accounts[2];
  const publicClient = createPublicClient({ chain: foundry, transport: http(`http://127.0.0.1:${port}`) });
  const buyerWallet = createWalletClient({ account: buyer, chain: foundry, transport: http(`http://127.0.0.1:${port}`) });
  const sellerWallet = createWalletClient({ account: seller, chain: foundry, transport: http(`http://127.0.0.1:${port}`) });
  await rpc(port, 'anvil_setBalance', [buyer, '0x56bc75e2d63100000']);
  await rpc(port, 'anvil_setBalance', [seller, '0x56bc75e2d63100000']);
  const tokenAbi = [
    { type: 'function', name: 'balanceOf', stateMutability: 'view', inputs: [{ name: 'account', type: 'address' }], outputs: [{ type: 'uint256' }] },
    { type: 'function', name: 'approve', stateMutability: 'nonpayable', inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
    { type: 'function', name: 'transfer', stateMutability: 'nonpayable', inputs: [{ name: 'recipient', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
  ];
  const amount = 1000000n;
  const transferData = encodeFunctionData({ abi: tokenAbi, functionName: 'transfer', args: [buyer, amount] });
  const code = await rpc(port, 'eth_getCode', [token, 'latest']);
  assert(code !== '0x', 'Approved Base Sepolia USDC candidate has no code on the pinned fork');
  const buyerBalanceBeforeFunding = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [buyer] });
  const holderBalance = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [holder] });
  assert(holderBalance >= amount, 'Pinned fork USDC holder balance is insufficient for the local test transfer');
  await rpc(port, 'anvil_impersonateAccount', [holder]);
  await rpc(port, 'anvil_setBalance', [holder, '0x56bc75e2d63100000']);
  let fundingHash;
  try {
    fundingHash = await rpc(port, 'eth_sendTransaction', [{ from: holder, to: token, gas: '0x186a0', data: transferData }]);
    const receipt = await publicClient.waitForTransactionReceipt({ hash: fundingHash });
    assert(receipt.status === 'success', 'Local fork USDC holder funding transaction reverted');
  } finally {
    await rpc(port, 'anvil_stopImpersonatingAccount', [holder]);
  }
  const buyerBalanceAfterFunding = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [buyer] });
  assert(buyerBalanceAfterFunding - buyerBalanceBeforeFunding === amount, 'Local fork USDC transfer did not fund the test buyer exactly');
  const approvalHash = await buyerWallet.writeContract({ address: token, abi: tokenAbi, functionName: 'approve', args: [vaultAddress, amount] });
  assert((await publicClient.waitForTransactionReceipt({ hash: approvalHash })).status === 'success', 'USDC approval reverted');
  const settings = { customResolver: '0x0000000000000000000000000000000000000000', releaseAddress: '0x0000000000000000000000000000000000000000', yieldPreset: 0, autoReleaseTime: 0n, autoCancelTime: 0n };
  const createHash = await buyerWallet.writeContract({ address: vaultAddress, abi: vaultArtifact.abi, functionName: 'createEscrow', args: [token, seller, amount, settings] });
  const createReceipt = await publicClient.waitForTransactionReceipt({ hash: createHash });
  assert(createReceipt.status === 'success', 'SewCoreVault.createEscrow with pinned fork USDC reverted');
  const created = parseEventLogs({ abi: vaultArtifact.abi, eventName: 'EscrowCreated', logs: createReceipt.logs });
  assert(created.length === 1, 'SewCoreVault did not emit exactly one EscrowCreated event');
  const workflowId = created[0].args.workflowId;
  const heldAfterCreate = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [vaultAddress] });
  assert(heldAfterCreate === amount, 'Vault USDC custody does not equal the escrow amount after creation');
  const releaseHash = await buyerWallet.writeContract({ address: vaultAddress, abi: vaultArtifact.abi, functionName: 'release', args: [workflowId] });
  assert((await publicClient.waitForTransactionReceipt({ hash: releaseHash })).status === 'success', 'SewCoreVault.release on the USDC escrow reverted');
  const sellerBefore = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [seller] });
  const withdrawHash = await sellerWallet.writeContract({ address: vaultAddress, abi: vaultArtifact.abi, functionName: 'withdrawEscrow', args: [workflowId] });
  assert((await publicClient.waitForTransactionReceipt({ hash: withdrawHash })).status === 'success', 'USDC claim withdrawal reverted');
  const sellerAfter = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [seller] });
  const heldAfterWithdraw = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [vaultAddress] });
  assert(sellerAfter - sellerBefore === amount && heldAfterWithdraw === 0n, 'USDC withdrawal did not reconcile recipient proceeds and vault custody');
  return {
    asset: token, holder, amountBaseUnits: amount.toString(), workflowId: workflowId.toString(),
    transactions: [fundingHash, approvalHash, createHash, releaseHash, withdrawHash],
    createCustodyBalance: heldAfterCreate.toString(), recipientReceived: (sellerAfter - sellerBefore).toString(), finalVaultBalance: heldAfterWithdraw.toString(),
    holderImpersonationLocalForkOnly: true, upstreamTransactions: 0,
  };
}

async function main() {
  const port = await availablePort();
  fs.symlinkSync(path.join(root, 'config'), path.join(temp, 'config'), 'dir');
  fs.mkdirSync(path.join(temp, 'runtime'), { recursive: true });
  const runtime = forkUrl
    ? `{:schemaVersion 1\n :provider :anvil-fork\n :port ${port}\n :sourceRpcEnv "SEW_CORE_ENGINE_FORK_RPC_URL"\n :forkBlock ${forkBlock}\n :stateInterval 1\n :signer {:type :deterministic-local}}\n`
    : `{:schemaVersion 1\n :provider :anvil\n :port ${port}\n :stateInterval 1\n :signer {:type :deterministic-local}}\n`;
  fs.writeFileSync(path.join(temp, 'runtime/local.edn'), runtime);

  const deploymentKey = `sew-core-engine-${Date.now()}`;
  const cli = path.join(root, 'src/cli/deploy.ts');
  const tsNode = require.resolve('ts-node/register/transpile-only', { paths: [root] });
  const commonArgs = [
    '-r', tsNode, cli, 'local', '--plan', planFile,
    '--profile', profileDir, '--fixtures', fixtureRoot,
    '--deployment-key', deploymentKey, '--resume', '--yes', '--keep-devnet',
  ];
  const env = { ...process.env, TS_NODE_PROJECT: path.join(root, 'tsconfig.json') };
  if (forkUrl) env.SEW_CORE_ENGINE_FORK_RPC_URL = forkUrl;
  else delete env.SEW_CORE_ENGINE_FORK_RPC_URL;
  const runs = [];
  let forkBlockEvidence = null;
  let record;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const child = spawnSync(process.execPath, commonArgs, {
      cwd: temp, env, encoding: 'utf8', timeout: 300000, maxBuffer: 16 * 1024 * 1024,
    });
    runs.push({ attempt: attempt + 1, exitCode: child.status, stdout: child.stdout, stderr: child.stderr });
    if (child.error) throw child.error;
    if (child.status !== 0) throw new Error(`Generic deployment CLI failed (exit ${child.status})\n${child.stdout}\n${child.stderr}`);
    record = readJson(path.join(deploymentsDir, `${deploymentKey}.deployment.json`));
    if (forkUrl && !forkBlockEvidence) {
      forkBlockEvidence = await rpc(port, 'eth_getBlockByNumber', [`0x${forkBlock.toString(16)}`, false]);
      assert(forkBlockEvidence?.hash, 'Pinned Base Sepolia fork block is unavailable');
    }
    if (record.status === 'complete') break;
    assert(fs.existsSync(pidFile), 'The CLI did not leave a managed Anvil process for local resume');
    await advanceLocalTime(port);
  }

  assert(record?.status === 'complete', 'Generic deployment CLI did not complete the core plan after local slow-lane time advancement');
  assert(Object.keys(record.contracts).length === 14, `Expected 14 deployed contracts, got ${Object.keys(record.contracts).length}`);
  assert(Object.values(record.execution).every((entry) => entry.status === 'verified'), 'At least one deployment did not pass runtime verification');
  assert(record.bootstrapActions.length === 49 && record.bootstrapActions.every((entry) => entry.status === 'verified'), 'Bootstrap journal is incomplete or contains an unverified action');
  assert(record.finalAssertions.length === 31 && record.finalAssertions.every((entry) => entry.status === 'passed'), 'Final assertions are incomplete or failed');

  const manifestFile = fs.readdirSync(deploymentsDir).find((name) => name.includes('.deployment-manifest.v1.json'));
  const planFileName = fs.readdirSync(deploymentsDir).find((name) => name.includes('.deployment-plan-execution.v1.json'));
  assert(manifestFile && planFileName, 'CLI did not produce its deployment manifest and plan receipt');
  const manifest = readJson(path.join(deploymentsDir, manifestFile));
  const planReceipt = readJson(path.join(deploymentsDir, planFileName));
  assert(manifest.contracts.length === 14, 'Manifest contract count does not match the selected graph');
  assert(planReceipt.planId === 'sew/standalone-core-local.v1', 'Plan receipt identifies the wrong plan');
  assert(planReceipt.stages.length === 1 && planReceipt.stages[0].status === 'verified', 'Deployment stage is not verified');

  const vault = record.contracts['sew/sew-core-vault'];
  assert(vault, 'SewCoreVault deployment is missing from the record');
  const usdcLifecycle = forkUrl ? await rehearseUsdcLifecycle(port, vault.address, readJson(path.join(fixtureRoot, '@sew/deployables/artifacts/SewCoreVault.json'))) : null;
  const observation = {
    schema: 'protocol-deployments.sew-core-generic-engine-rehearsal.v1',
    capturedAt: new Date().toISOString(),
    qualification: forkUrl ? 'fresh generic CLI deployment and bootstrap on local Base Sepolia fork; not a public deployment' : 'fresh generic CLI deployment and bootstrap on isolated Anvil; not Base Sepolia qualification',
    network: { environment: forkUrl ? 'local-fork' : 'local', chainId: record.chainId, codeSizeLimitDisabled: false, ...(forkUrl ? { forkUrlIdentity: 'base-public-rpc', sourceChainId: 84532, forkBlockNumber: forkBlock, forkBlockHash: forkBlockEvidence.hash } : {}) },
    source: { repository: 'sew/sew-protocol', revision: sourceRevision, dirty: false },
    artifact: { package: '@sew/deployables', version: '0.1.2', bundleRoot: readJson(path.join(fixtureRoot, '@sew/deployables/manifest.json')).bundleRoot },
    plan: { id: planReceipt.planId, root: planReceipt.planExecutionRoot, stages: planReceipt.stages },
    result: {
      status: record.status,
      deploymentManifestRoot: manifestFile.split('.').at(-4),
      deployedContractCount: Object.keys(record.contracts).length,
      allDeploymentsRuntimeVerified: true,
      verifiedBootstrapActionCount: record.bootstrapActions.length,
      passedFinalAssertionCount: record.finalAssertions.length,
      sewCoreVault: { address: vault.address, runtimeBytecodeSha256: vault.artifact.runtimeBytecodeSha256 },
      slowLaneTimeAdvances: Math.max(0, runs.length - 1),
    },
    publicNetworkTransactions: 0,
    ...(usdcLifecycle ? { usdcLifecycle } : {}),
    ...(forkUrl ? { limitations: ['Forked Base Sepolia state is pinned locally, but Anvil CHAINID remains 31337; role identities and configuration are local rehearsal values and do not qualify public governance.'] } : {}),
    signing: 'Anvil deterministic development accounts only; no external signer or key material',
  };
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, `${JSON.stringify(observation, null, 2)}\n`);
  console.log(JSON.stringify({ outputFile, deploymentKey, result: observation.result, runnerAttempts: runs.map(({ attempt, exitCode }) => ({ attempt, exitCode })) }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  console.error(`Isolated rehearsal workspace retained for diagnosis: ${temp}`);
  process.exitCode = 1;
}).finally(() => stopDetachedDevnet().catch((error) => {
  console.error(`Could not stop isolated Anvil: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}));
