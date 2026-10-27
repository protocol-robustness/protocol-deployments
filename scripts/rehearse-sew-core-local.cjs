// Local-only rehearsal for the pinned Sew core bundle.
// Use SEW_ERC20_ARTIFACT for a fresh Anvil ERC20Mock run, or all SEW_LOCAL_*
// fork/token inputs for a pinned Base Sepolia fork with the real USDC candidate.
// Anvil's runtime-size limit is disabled in both modes; neither qualifies live
// deployability or authorizes an upstream transaction.
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const {
  createPublicClient, createWalletClient, defineChain, http, encodeFunctionData,
  zeroAddress, zeroHash, keccak256, stringToHex, toHex,
} = require('viem');
const { foundry, baseSepolia } = require('viem/chains');
const { privateKeyToAccount } = require('viem/accounts');
const { BundleConsumer } = require('../src/artifacts/bundle');
const { RpcTransport } = require('../src/runtime/transport');
const { PrivateKeySigner } = require('../src/runtime/signer');
const {
  deployContract, verifyRecordedDeployment, verifyBoundLibraries,
} = require('../src/deployment/engine');
const { verifyBootstrapAuthorityHandoff } = require('../src/deployment/bootstrap-handoff');

const bundleDir = process.env.SEW_CORE_BUNDLE_DIR;
const tokenArtifactPath = process.env.SEW_ERC20_ARTIFACT;
const forkUrl = process.env.SEW_LOCAL_ANVIL_FORK_URL;
const forkBlock = process.env.SEW_LOCAL_ANVIL_FORK_BLOCK;
const realTokenAddress = process.env.SEW_LOCAL_TOKEN_ADDRESS;
const tokenHolder = process.env.SEW_LOCAL_TOKEN_HOLDER;
const forked = Boolean(forkUrl);
if (!bundleDir || (forked ? (!forkBlock || !realTokenAddress || !tokenHolder) : !tokenArtifactPath)) {
  throw new Error('Set SEW_CORE_BUNDLE_DIR and either SEW_ERC20_ARTIFACT or all fork inputs: SEW_LOCAL_ANVIL_FORK_URL, SEW_LOCAL_ANVIL_FORK_BLOCK, SEW_LOCAL_TOKEN_ADDRESS, SEW_LOCAL_TOKEN_HOLDER');
}
const port = Number(process.env.SEW_LOCAL_ANVIL_PORT ?? 18649);
const url = `http://127.0.0.1:${port}`;
const sourceId = 'sew-core';
const packageName = '@sew/deployables';
const packageVersion = '0.1.1';
const chainId = forked ? 84532 : Number(process.env.SEW_LOCAL_ANVIL_CHAIN_ID ?? 31337);
const viemChain = forked ? baseSepolia : chainId === foundry.id ? foundry : defineChain({ ...foundry, id: chainId, name: `Local rehearsal chain ${chainId}` });
const bundle = new BundleConsumer({ resolve: () => bundleDir });
const privateKeys = [
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80',
  '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d',
  '0x5de4111afa1c4b3daadb2c5e10c75a21e9e7b6c37c09f5dfd46e8a47c1df1c1e',
  '0x7c852118294c8e4c3b2f8d8c8bdfc36b8ca987c386c8bc3d7cf55a0c7e0b2e4d',
  '0x47e179ec197488593b1ddc83c0a77f4e3abc95e2ba0d4b73d88490f101109e05',
];
const accounts = privateKeys.map(privateKeyToAccount);
const [deployer, buyer, seller, resolver] = accounts.map((account) => account.address);
const governanceAccountIndex = 4;
const governance = accounts[governanceAccountIndex].address;
const guardian = seller;
const feeRecipient = resolver;
const publicClient = createPublicClient({ chain: viemChain, transport: http(url) });
const walletClients = accounts.map((account) => createWalletClient({ account, chain: viemChain, transport: http(url) }));
const rpc = new RpcTransport(url);
const transactions = [];
let timelockOperationNonce = 0n;
const erc20Abi = [
  { type: 'function', name: 'name', stateMutability: 'view', inputs: [], outputs: [{ type: 'string' }] },
  { type: 'function', name: 'symbol', stateMutability: 'view', inputs: [], outputs: [{ type: 'string' }] },
  { type: 'function', name: 'decimals', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint8' }] },
  { type: 'function', name: 'balanceOf', stateMutability: 'view', inputs: [{ name: 'account', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'approve', stateMutability: 'nonpayable', inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
  { type: 'function', name: 'transfer', stateMutability: 'nonpayable', inputs: [{ name: 'recipient', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ type: 'bool' }] },
];

function artifact(name) {
  return bundle.loadArtifact(sourceId, packageName, packageVersion, name).artifact;
}

function contract(logicalId, artifactName, order, constructorBindings = {}, libraryBindings = {}, relationships = []) {
  return {
    logicalId,
    scope: 'sew',
    artifactSource: sourceId,
    artifactName,
    artifact: bundle.bindArtifact(sourceId, packageName, packageVersion, artifactName),
    parameters: [],
    constructorBindings,
    libraryBindings,
    relationships,
    deploymentOrder: order,
    deploymentKind: 'deployment',
    governedByGroups: [],
  };
}

const literal = (value) => ({ kind: 'literal', value });
const contractAddress = (contractId) => ({ kind: 'contract-address', contract: contractId });

async function send(accountIndex, address, abi, functionName, args = []) {
  const hash = await walletClients[accountIndex].writeContract({ address, abi, functionName, args });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') {
    let traceSummary = '';
    try {
      const trace = await publicClient.request({ method: 'debug_traceTransaction', params: [hash, { tracer: 'callTracer' }] });
      const summarizeCall = (call) => ({ type: call.type, from: call.from, to: call.to, error: call.error, output: call.output, calls: call.calls?.map(summarizeCall) });
      traceSummary = `; trace ${JSON.stringify(summarizeCall(trace))}`;
    } catch {}
    throw new Error(`${functionName} reverted in block ${receipt.blockNumber} (${hash})${traceSummary}`);
  }
  transactions.push({
    from: accounts[accountIndex].address,
    to: address,
    functionName,
    transactionHash: hash,
    blockNumber: receipt.blockNumber.toString(),
    status: receipt.status,
  });
  return receipt;
}

async function timelockCall(timelockAddress, target, abi, functionName, args = [], accountIndex = governanceAccountIndex) {
  const data = encodeFunctionData({ abi, functionName, args });
  const timelockAbi = artifact('TimelockController').abi;
  timelockOperationNonce += 1n;
  const salt = `0x${timelockOperationNonce.toString(16).padStart(64, '0')}`;
  const scheduleReceipt = await send(accountIndex, timelockAddress, timelockAbi, 'schedule', [target, 0n, data, zeroHash, salt, 0n]);
  const executeReceipt = await send(accountIndex, timelockAddress, timelockAbi, 'execute', [target, 0n, data, zeroHash, salt]);
  return { scheduleReceipt, executeReceipt, data, salt };
}

async function timelockCallExpectRevert(timelockAddress, target, abi, functionName, args, message, accountIndex = governanceAccountIndex) {
  const data = encodeFunctionData({ abi, functionName, args });
  const timelockAbi = artifact('TimelockController').abi;
  timelockOperationNonce += 1n;
  const salt = `0x${timelockOperationNonce.toString(16).padStart(64, '0')}`;
  const operationId = await publicClient.readContract({
    address: timelockAddress,
    abi: timelockAbi,
    functionName: 'hashOperation',
    args: [target, 0n, data, zeroHash, salt],
  });
  await send(accountIndex, timelockAddress, timelockAbi, 'schedule', [target, 0n, data, zeroHash, salt, 0n]);
  await mustRevert(
    () => send(accountIndex, timelockAddress, timelockAbi, 'execute', [target, 0n, data, zeroHash, salt]),
    message,
  );
  await send(accountIndex, timelockAddress, timelockAbi, 'cancel', [operationId]);
}

async function advanceTime(seconds) {
  await publicClient.request({ method: 'evm_increaseTime', params: [seconds] });
  await publicClient.request({ method: 'evm_mine', params: [] });
}

async function mustRevert(action, message) {
  try {
    await action();
  } catch {
    return;
  }
  throw new Error(message);
}

async function main() {
  const anvilArgs = ['--host', '127.0.0.1', '--port', String(port), '--chain-id', String(chainId), '--disable-code-size-limit', '--silent'];
  if (forked) anvilArgs.push('--fork-url', forkUrl, '--fork-block-number', forkBlock);
  const anvil = spawn('anvil', anvilArgs, { stdio: 'ignore' });

  try {
    let ready = false;
    for (let i = 0; i < 100; i += 1) {
      try {
        if (await rpc.getChainId() === chainId) { ready = true; break; }
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    if (!ready) throw new Error('Anvil did not become ready');
    const forkBaseBlock = forked ? await publicClient.getBlock({ blockNumber: BigInt(forkBlock) }) : undefined;
    for (const account of accounts) {
      await publicClient.request({ method: 'anvil_setBalance', params: [account.address, '0x56BC75E2D63100000'] });
    }

    const ids = {
      timelock: 'shared/timelock',
      library: 'sew/escrow-vault-accounting-library',
      registry: 'sew/module-snapshot-registry',
      policy: 'sew/escrow-creation-policy',
      resolution: 'sew/default-resolution-module',
      release: 'sew/default-release-strategy',
      vault: 'sew/escrow-vault',
    };
    const libraryFqn = 'contracts/libraries/EscrowVaultAccountingLibrary.sol:EscrowVaultAccountingLibrary';
    const contracts = {
      [ids.timelock]: contract(ids.timelock, 'TimelockController', 0, {
        minDelay: literal(0), proposers: literal([governance]), executors: literal([governance]), admin: literal(zeroAddress),
      }),
      [ids.library]: contract(ids.library, 'EscrowVaultAccountingLibrary', 1),
      [ids.registry]: contract(ids.registry, 'ModuleSnapshotRegistry', 2, { initialAdmin: contractAddress(ids.timelock) }),
      [ids.policy]: contract(ids.policy, 'EscrowCreationPolicy', 3, { initialOwner: contractAddress(ids.timelock) }),
      [ids.resolution]: contract(ids.resolution, 'DefaultResolutionModule', 4, {
        initialOwner: contractAddress(ids.timelock), initialResolver: literal(resolver),
      }),
      [ids.release]: contract(ids.release, 'DefaultReleaseStrategy', 5),
      [ids.vault]: contract(ids.vault, 'EscrowVault', 6, {
        escrowFeeBps: literal(0),
        feeAddress: literal(feeRecipient),
        moduleManagementAddress: contractAddress(ids.registry),
      }, { [libraryFqn]: ids.library }, [
        { key: 'dependsOn', target: ids.library },
        { key: 'dependsOn', target: ids.registry },
      ]),
    };
    const spec = {
      specVersion: 1,
      environment: 'sew-local-lifecycle-rehearsal',
      chain: { logicalRole: 'local', chainId, kind: 'local', source: forked ? `anvil-fork:${forkBlock}` : 'fresh-anvil' },
      artifacts: {},
      contracts,
      governance: { governors: [], lanes: [], groups: [] },
      verification: { applications: [], profiles: [], verifierInstances: {} },
      deployment: {
        steps: Object.values(contracts).map((item) => ({
          logicalId: item.logicalId,
          order: item.deploymentOrder,
          dependsOn: item.relationships.filter((relationship) => relationship.key === 'dependsOn').map((relationship) => relationship.target),
        })),
      },
      intended: { chainId, contracts: {} },
    };

    const addresses = {};
    const deployments = [];
    for (const item of Object.values(contracts).sort((a, b) => a.deploymentOrder - b.deploymentOrder)) {
      const deployed = await deployContract({
        spec, logicalId: item.logicalId, bundle, transport: rpc,
        signer: new PrivateKeySigner(privateKeys[0], url), resolvedAddresses: addresses,
      });
      addresses[item.logicalId] = deployed.address;
      await verifyRecordedDeployment({
        logicalId: item.logicalId,
        address: deployed.address,
        transactionHash: deployed.transactionHash,
        blockNumber: deployed.blockNumber.toString(),
        spec, bundle, transport: rpc, resolvedAddresses: addresses,
      });
      deployments.push({
        logicalId: item.logicalId,
        address: deployed.address,
        transactionHash: deployed.transactionHash,
        blockNumber: deployed.blockNumber.toString(),
        runtimeKeccak256: keccak256(await rpc.getCode(deployed.address)),
        verified: true,
      });
    }

    const timelock = addresses[ids.timelock];
    const vaultAddress = addresses[ids.vault];
    const registryAddress = addresses[ids.registry];
    const policyAddress = addresses[ids.policy];
    const resolutionAddress = addresses[ids.resolution];
    const releaseAddress = addresses[ids.release];
    const vaultAbi = artifact('EscrowVault').abi;
    const registryAbi = artifact('ModuleSnapshotRegistry').abi;
    const vaultRole = async (name) => keccak256(stringToHex(name));

    await send(0, vaultAddress, vaultAbi, 'grantRole', [zeroHash, timelock]);
    await send(0, vaultAddress, vaultAbi, 'grantRole', [await vaultRole('ROLE_TIMELOCK'), timelock]);
    await send(0, vaultAddress, vaultAbi, 'grantRole', [await vaultRole('ROLE_ADMIN_CONTRACT'), timelock]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'setCreationPolicy', [policyAddress]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'setResolutionModule', [resolutionAddress]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'setYieldProtocolFeeBps', [0n]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'setAppealBondProtocolFeeBps', [0n]);
    const handoffProof = await timelockCall(timelock, vaultAddress, vaultAbi, 'setMinDisputeEscrowValue', [1n]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'setMaxDisputesPerSenderPerDay', [10]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'setTimeoutConfig', [{
      defaultAutoReleaseDelay: 0n,
      defaultAutoCancelDelay: 0n,
      maxDisputeDuration: 7776000n,
      appealWindowDuration: 172800n,
    }]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'grantRole', [await vaultRole('ROLE_GUARDIAN'), guardian]);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'grantRole', [await vaultRole('ROLE_FEE_RECIPIENT'), feeRecipient]);
    await timelockCall(timelock, registryAddress, registryAbi, 'registerEscrowContract', [vaultAddress]);
    await timelockCall(timelock, registryAddress, registryAbi, 'queueModule', [vaultAddress, 1, releaseAddress]);
    await timelockCall(timelock, registryAddress, registryAbi, 'queueModule', [vaultAddress, 0, resolutionAddress]);
    await advanceTime(604801);
    await timelockCall(timelock, registryAddress, registryAbi, 'activateModule', [vaultAddress, 1]);
    await timelockCall(timelock, registryAddress, registryAbi, 'activateModule', [vaultAddress, 0]);

    const timelockAbi = artifact('TimelockController').abi;
    const handoffActions = [
      { id: 'handoff-proof-schedule', target: 'shared/timelock', function: 'schedule', args: [
        literal(vaultAddress), literal(0n), literal(handoffProof.data), literal(zeroHash), literal(handoffProof.salt), literal(0n),
      ] },
      { id: 'handoff-proof-execute', target: 'shared/timelock', function: 'execute', args: [
        literal(vaultAddress), literal(0n), literal(handoffProof.data), literal(zeroHash), literal(handoffProof.salt),
      ] },
    ];
    const handoffRecords = [
      { id: handoffActions[0].id, status: 'verified', transactionHash: handoffProof.scheduleReceipt.transactionHash, blockNumber: handoffProof.scheduleReceipt.blockNumber.toString() },
      { id: handoffActions[1].id, status: 'verified', transactionHash: handoffProof.executeReceipt.transactionHash, blockNumber: handoffProof.executeReceipt.blockNumber.toString() },
    ];
    const assertLocalHandoff = async (role) => {
      const action = { id: `handoff-revoke-${role}`, target: 'sew/vault', function: 'revokeRole',
        args: [literal(role), literal(deployer)] };
      await verifyBootstrapAuthorityHandoff({
        action, actions: [...handoffActions, action],
        assertions: [{ id: `successor-has-role-${role}`, target: 'sew/vault', function: 'hasRole',
          args: [literal(role), literal(timelock)], expected: literal(true) }],
        contracts: {
          'sew/vault': contracts[ids.vault],
          'shared/timelock': contracts[ids.timelock],
        },
        addresses: { 'sew/vault': vaultAddress, 'shared/timelock': timelock },
        records: handoffRecords, transport: rpc, signer: new PrivateKeySigner(privateKeys[0], url),
      });
    };
    await assertLocalHandoff(await vaultRole('ROLE_TIMELOCK'));
    await assertLocalHandoff(zeroHash);
    await send(0, vaultAddress, vaultAbi, 'revokeRole', [await vaultRole('ROLE_TIMELOCK'), deployer]);
    await send(0, vaultAddress, vaultAbi, 'revokeRole', [zeroHash, deployer]);
    const negativeChecks = {};
    negativeChecks.authorityHandoffGuardPassed = true;
    negativeChecks.deployerCannotReconfigure = await mustRevert(
      () => send(0, vaultAddress, vaultAbi, 'setEscrowFeeBps', [100n]),
      'deployer retained configuration authority',
    ) === undefined;
    if (await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'hasRole', args: [await vaultRole('ROLE_TIMELOCK'), deployer] })) {
      throw new Error('deployer retained vault Timelock authority');
    }
    if (await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'hasRole', args: [zeroHash, deployer] })) {
      throw new Error('deployer retained vault admin authority');
    }
    const proposerRole = keccak256(stringToHex('PROPOSER_ROLE'));
    const executorRole = keccak256(stringToHex('EXECUTOR_ROLE'));
    const governanceHandoff = {
      governor: governance,
      governorIsProposer: await publicClient.readContract({ address: timelock, abi: timelockAbi, functionName: 'hasRole', args: [proposerRole, governance] }),
      governorIsExecutor: await publicClient.readContract({ address: timelock, abi: timelockAbi, functionName: 'hasRole', args: [executorRole, governance] }),
      deployerIsProposer: await publicClient.readContract({ address: timelock, abi: timelockAbi, functionName: 'hasRole', args: [proposerRole, deployer] }),
      deployerIsExecutor: await publicClient.readContract({ address: timelock, abi: timelockAbi, functionName: 'hasRole', args: [executorRole, deployer] }),
      deployerIsTimelockAdmin: await publicClient.readContract({ address: timelock, abi: timelockAbi, functionName: 'hasRole', args: [zeroHash, deployer] }),
      timelockIsTimelockAdmin: await publicClient.readContract({ address: timelock, abi: timelockAbi, functionName: 'hasRole', args: [zeroHash, timelock] }),
    };
    if (!governanceHandoff.governorIsProposer || !governanceHandoff.governorIsExecutor
      || governanceHandoff.deployerIsProposer || governanceHandoff.deployerIsExecutor || governanceHandoff.deployerIsTimelockAdmin
      || !governanceHandoff.timelockIsTimelockAdmin) {
      throw new Error('Timelock role handoff readback mismatch');
    }
    negativeChecks.deployerCannotProposeTimelockAction = await mustRevert(
      () => timelockCall(timelock, vaultAddress, vaultAbi, 'setMinDisputeEscrowValue', [1n], 0),
      'deployer retained Timelock proposer authority',
    ) === undefined;
    const postHandoffGovernanceAction = await timelockCall(
      timelock, vaultAddress, vaultAbi, 'setMinDisputeEscrowValue', [1n], governanceAccountIndex,
    );

    let token;
    let tokenAbi;
    let testAsset;
    if (forked) {
      token = realTokenAddress;
      tokenAbi = erc20Abi;
      const tokenCode = await rpc.getCode(token);
      if (tokenCode === '0x') throw new Error('candidate Base Sepolia USDC has no runtime code at the fork block');
      const [name, symbol, decimals, holderBalance] = await Promise.all([
        publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'name' }),
        publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'symbol' }),
        publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'decimals' }),
        publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [tokenHolder] }),
      ]);
      if (name !== 'USDC' || symbol !== 'USDC' || decimals !== 6 || holderBalance < 1_000_000n) {
        throw new Error('candidate USDC identity, decimals, or local fork holder balance did not match the expected test conditions');
      }
      const fundAmount = 1_000_000n;
      await publicClient.request({ method: 'anvil_impersonateAccount', params: [tokenHolder] });
      await publicClient.request({ method: 'anvil_setBalance', params: [tokenHolder, toHex(10n ** 18n)] });
      const fundingData = encodeFunctionData({ abi: tokenAbi, functionName: 'transfer', args: [buyer, fundAmount] });
      const fundingHash = await publicClient.request({
        method: 'eth_sendTransaction',
        params: [{ from: tokenHolder, to: token, data: fundingData }],
      });
      const fundingReceipt = await publicClient.waitForTransactionReceipt({ hash: fundingHash });
      await publicClient.request({ method: 'anvil_stopImpersonatingAccount', params: [tokenHolder] });
      if (fundingReceipt.status !== 'success') throw new Error('local fork transfer from USDC holder failed');
      transactions.push({
        from: tokenHolder,
        to: token,
        functionName: 'transfer (local fork funding only)',
        transactionHash: fundingHash,
        blockNumber: fundingReceipt.blockNumber.toString(),
        status: fundingReceipt.status,
      });
      const buyerUsdc = await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [buyer] });
      if (buyerUsdc < fundAmount) throw new Error(`real USDC transfer did not credit the local rehearsal buyer: balance ${buyerUsdc}, expected at least ${fundAmount}`);
      testAsset = {
        classification: 'unapproved Base Sepolia test-asset candidate; fork-only use',
        address: token,
        name,
        symbol,
        decimals,
        runtimeKeccak256: keccak256(tokenCode),
        forkBlock: Number(forkBlock),
        funding: { holder: tokenHolder, recipient: buyer, amountBaseUnits: fundAmount.toString(), localForkOnly: true },
      };
    } else {
      const tokenArtifact = JSON.parse(fs.readFileSync(tokenArtifactPath, 'utf8'));
      const tokenHash = await walletClients[0].deployContract({
        abi: tokenArtifact.abi,
        bytecode: tokenArtifact.bytecode.object,
        args: ['Local test', 'LTST', buyer, 1000000n],
      });
      const tokenReceipt = await publicClient.waitForTransactionReceipt({ hash: tokenHash });
      if (!tokenReceipt.contractAddress) throw new Error('local ERC20Mock did not deploy');
      token = tokenReceipt.contractAddress;
      tokenAbi = tokenArtifact.abi;
      testAsset = { classification: 'ephemeral local ERC20Mock fixture; not a selected Base Sepolia dependency', address: token };
    }
    const initialTokenBalances = {
      buyer: await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [buyer] }),
      seller: await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [seller] }),
      feeRecipient: await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [feeRecipient] }),
    };

    await send(2, vaultAddress, vaultAbi, 'pause', ['local rehearsal']);
    await mustRevert(
      () => send(1, vaultAddress, vaultAbi, 'createEscrow', [token, seller, 1000n, {
        customResolver: zeroAddress, releaseAddress: zeroAddress, yieldPreset: 0, autoReleaseTime: 0n, autoCancelTime: 0n,
      }]),
      'guardian pause did not block intake',
    );
    negativeChecks.guardianPauseBlocksIntake = true;
    const pauseStateBeforeResume = await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'paused' });
    const timelockCanResume = await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'hasRole', args: [await vaultRole('ROLE_TIMELOCK'), timelock] });
    if (!pauseStateBeforeResume || !timelockCanResume) {
      throw new Error(`pause/resume precondition mismatch: ${JSON.stringify({ pauseStateBeforeResume, timelockCanResume })}`);
    }
    await timelockCall(timelock, vaultAddress, vaultAbi, 'unpause');
    await send(1, token, tokenAbi, 'approve', [vaultAddress, 10000n]);
    const settings = {
      customResolver: zeroAddress,
      releaseAddress: zeroAddress,
      yieldPreset: 0,
      autoReleaseTime: 0n,
      autoCancelTime: 0n,
    };

    await send(1, vaultAddress, vaultAbi, 'createEscrow', [token, seller, 1000n, settings]);
    await send(1, vaultAddress, vaultAbi, 'release', [0n]);
    await send(1, vaultAddress, vaultAbi, 'createEscrow', [token, seller, 1000n, settings]);
    await send(1, vaultAddress, vaultAbi, 'senderCancel', [1n]);
    await send(2, vaultAddress, vaultAbi, 'recipientCancel', [1n]);
    await send(1, vaultAddress, vaultAbi, 'createEscrow', [token, seller, 1000n, settings]);
    await send(1, vaultAddress, vaultAbi, 'raiseDispute', [2n]);
    await send(3, vaultAddress, vaultAbi, 'releaseAsDisputeResolver', [2n, keccak256(stringToHex('local resolution'))]);
    negativeChecks.deployerCannotExecuteSettlement = await mustRevert(
      () => send(0, vaultAddress, vaultAbi, 'executePendingSettlement', [2n]),
      'deployer executed settlement after handoff',
    ) === undefined;
    await advanceTime(172801);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'executePendingSettlement', [2n]);
    await timelockCallExpectRevert(
      timelock, vaultAddress, vaultAbi, 'executePendingSettlement', [2n],
      'duplicate settlement was accepted',
    );
    negativeChecks.duplicateSettlementRejected = true;
    await send(1, vaultAddress, vaultAbi, 'createEscrow', [token, seller, 1000n, settings]);
    await send(1, vaultAddress, vaultAbi, 'raiseDispute', [3n]);
    negativeChecks.deployerCannotTriggerTimeout = await mustRevert(
      () => send(0, vaultAddress, vaultAbi, 'resolveDisputeByTimeout', [3n]),
      'deployer executed timeout after handoff',
    ) === undefined;
    await advanceTime(7776001);
    await timelockCall(timelock, vaultAddress, vaultAbi, 'resolveDisputeByTimeout', [3n]);

    await timelockCall(timelock, vaultAddress, vaultAbi, 'setEscrowFeeBps', [100n]);
    await send(1, token, tokenAbi, 'approve', [vaultAddress, 10000n]);
    await send(1, vaultAddress, vaultAbi, 'createEscrow', [token, seller, 10000n, settings]);
    await send(1, vaultAddress, vaultAbi, 'release', [4n]);

    const states = [];
    for (let i = 0; i < 5; i += 1) {
      states.push(Number(await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'getEscrowState', args: [BigInt(i)] })));
    }
    const activeRelease = await publicClient.readContract({ address: registryAddress, abi: registryAbi, functionName: 'getDefaultReleaseStrategy', args: [vaultAddress] });
    const activeResolution = await publicClient.readContract({ address: registryAddress, abi: registryAbi, functionName: 'getDefaultResolutionModule', args: [vaultAddress] });
    const config = {
      creationPolicy: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'creationPolicy' }),
      disputeResolutionModule: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'disputeResolutionModule' }),
      yieldProtocolFeeBps: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'yieldProtocolFeeBps' }),
      appealBondProtocolFeeBps: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'appealBondProtocolFeeBps' }),
      minDisputeEscrowValue: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'minDisputeEscrowValue' }),
      maxDisputesPerSenderPerDay: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'maxDisputesPerSenderPerDay' }),
      escrowFeeBps: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'escrowFee' }),
      timeoutConfig: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'timeoutConfig' }),
      cancellation: await publicClient.readContract({ address: registryAddress, abi: registryAbi, functionName: 'getDefaultCancellationStrategy', args: [vaultAddress] }),
      yieldModule: await publicClient.readContract({ address: registryAddress, abi: registryAbi, functionName: 'getDefaultYieldGenerationModule', args: [vaultAddress] }),
    };
    const accounting = {
      escrowHeld: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'totalHeldInEscrowPerToken', args: [token] }),
      claimable: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'totalClaimableAssets', args: [token] }),
      fees: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'totalFeesPerToken', args: [token] }),
      claimables: await Promise.all([
        [0n, seller], [1n, buyer], [2n, seller], [3n, buyer], [4n, seller],
      ].map(([workflowId, account]) => publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'claimableBalances', args: [workflowId, account] }))),
    };

    if (states.join(',') !== '2,3,2,3,2') throw new Error(`unexpected terminal states: ${states.join(',')}`);
    if (activeRelease.toLowerCase() !== releaseAddress.toLowerCase() || activeResolution.toLowerCase() !== resolutionAddress.toLowerCase()) {
      throw new Error('selected module activation readback mismatch');
    }
    if (config.creationPolicy.toLowerCase() !== policyAddress.toLowerCase()
      || config.disputeResolutionModule.toLowerCase() !== resolutionAddress.toLowerCase()
      || config.yieldProtocolFeeBps !== 0n || config.appealBondProtocolFeeBps !== 0n
      || config.minDisputeEscrowValue !== 1n || config.maxDisputesPerSenderPerDay !== 10
      || config.escrowFeeBps !== 100n || config.cancellation !== zeroAddress || config.yieldModule !== zeroAddress) {
      throw new Error('configuration readback mismatch');
    }
    if (accounting.escrowHeld !== 0n || accounting.claimable !== 13900n || accounting.fees !== 100n
      || accounting.claimables.map(String).join(',') !== '1000,1000,1000,1000,9900') {
      throw new Error('pre-withdrawal economic accounting mismatch');
    }

    await send(3, vaultAddress, vaultAbi, 'withdrawFees', [token]);
    for (const [workflowId, accountIndex] of [[0, 2], [1, 1], [2, 2], [3, 1], [4, 2]]) {
      await send(accountIndex, vaultAddress, vaultAbi, 'withdrawEscrow', [BigInt(workflowId)]);
    }
    const postWithdrawal = {
      escrowHeld: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'totalHeldInEscrowPerToken', args: [token] }),
      claimable: await publicClient.readContract({ address: vaultAddress, abi: vaultAbi, functionName: 'totalClaimableAssets', args: [token] }),
      vaultTokenBalance: await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [vaultAddress] }),
      sellerBalance: await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [seller] }),
      buyerBalance: await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [buyer] }),
      feeRecipientBalance: await publicClient.readContract({ address: token, abi: tokenAbi, functionName: 'balanceOf', args: [feeRecipient] }),
    };
    if (postWithdrawal.escrowHeld !== 0n || postWithdrawal.claimable !== 0n || postWithdrawal.vaultTokenBalance !== 0n
      || postWithdrawal.sellerBalance !== initialTokenBalances.seller + 11900n
      || postWithdrawal.buyerBalance !== initialTokenBalances.buyer - 12000n
      || postWithdrawal.feeRecipientBalance !== initialTokenBalances.feeRecipient + 100n) {
      throw new Error('post-withdrawal conservation check failed');
    }
    await verifyBoundLibraries(contracts[ids.vault], spec, bundle, rpc, addresses);

    const report = {
      schema: 'protocol-deployments.sew-core-local-rehearsal.v1',
      result: 'passed',
      createdAt: new Date().toISOString(),
      bundleRoot: bundle.loadManifest(sourceId, packageName, packageVersion).bundleRoot,
      source: bundle.loadManifest(sourceId, packageName, packageVersion).source,
      chain: forked
        ? { kind: 'local-anvil-fork', chainId, forkBlockNumber: Number(forkBlock), forkBlockHash: forkBaseBlock.hash, forkUrlIdentity: forkUrl === 'https://sepolia.base.org' ? 'base-public-rpc' : 'custom-rpc', codeSizeLimitDisabled: true }
        : { kind: 'fresh-anvil', chainId, codeSizeLimitDisabled: true },
      limitations: [forked
        ? 'local Anvil fork of Base Sepolia with code-size limit disabled; impersonated USDC holder funding exists only in the fork; zero-delay Timelock; no upstream transaction or deployment qualification'
        : 'ephemeral local ERC20Mock; zero-delay Timelock; no Base Sepolia qualification'],
      upstreamTransactionsSent: 0,
      deployments,
      activeModules: { release: activeRelease, resolution: activeResolution },
      governanceHandoff: {
        ...governanceHandoff,
        postHandoffAction: {
          functionName: 'setMinDisputeEscrowValue',
          scheduleTransactionHash: postHandoffGovernanceAction.scheduleReceipt.transactionHash,
          executeTransactionHash: postHandoffGovernanceAction.executeReceipt.transactionHash,
        },
        timelockDelaySeconds: 0,
      },
      config,
      states,
      accounting,
      negativeChecks,
      initialTokenBalances,
      postWithdrawal,
      testAsset,
      addresses: { ...addresses, 'local/test-token': token },
      transactions,
    };
    const outputPath = process.env.SEW_LOCAL_REHEARSAL_OUTPUT;
    const json = JSON.stringify(report, (_, value) => typeof value === 'bigint' ? value.toString() : value, 2) + '\n';
    if (outputPath) fs.writeFileSync(outputPath, json);
    process.stdout.write(json);
  } finally {
    anvil.kill('SIGTERM');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
