#!/usr/bin/env node
/* Local-only, post-handoff lifecycle and custody rehearsal for Sew full appeal. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {
  createPublicClient, createWalletClient, http, encodeFunctionData, encodeAbiParameters,
  keccak256, toBytes, parseAbiParameters,
} = require('viem');
const { mnemonicToAccount } = require('viem/accounts');

const RPC = process.env.SEW_LOCAL_RPC ?? 'http://127.0.0.1:8545';
const deploymentKey = process.env.SEW_DEPLOYMENT_KEY ?? 'sew-full-appeal-local-20261031-r5';
const codeSizeLimitBytes = Number(process.env.SEW_LOCAL_CODE_SIZE_LIMIT ?? 0);
if (!Number.isSafeInteger(codeSizeLimitBytes) || codeSizeLimitBytes <= 0) throw new Error('set SEW_LOCAL_CODE_SIZE_LIMIT to the byte limit configured on local Anvil');
const recordPath = path.resolve('deployments', `${deploymentKey}.deployment.json`);
const packageRoot = path.resolve('fixtures/releases/sew-full-appeal-0.2.0/packages');
const record = JSON.parse(fs.readFileSync(recordPath, 'utf8'));
if (record.status !== 'complete' || record.chainId !== 31337) throw new Error('refusing rehearsal without a complete chain-31337 deployment record');
const addr = Object.fromEntries(Object.values(record.contracts).map((item) => [item.logicalId, item.address]));
const artifact = (pkg, name) => JSON.parse(fs.readFileSync(path.join(packageRoot, pkg, 'artifacts', `${name}.json`), 'utf8'));
const contract = {
  token: { address: addr['sew/test-token'], abi: artifact('@sew/local-fixtures', 'ERC20Mock').abi },
  timelock: { address: addr['shared/timelock'], abi: artifact('@sew/deployables', 'TimelockController').abi },
  vault: { address: addr['sew/escrow-vault'], abi: artifact('@sew/deployables', 'EscrowVault').abi },
  drm: { address: addr['sew/decentralized-resolution-module'], abi: artifact('@sew/deployables', 'DecentralizedResolutionModule').abi },
  ledger: { address: addr['sew/bond-ledger'], abi: artifact('@sew/deployables', 'BondLedger').abi },
  facade: { address: addr['sew/resolver-incentive-module'], abi: artifact('@sew/deployables', 'ResolverIncentiveModuleV2BondLedger').abi },
};
const mnemonic = 'test test test test test test test test test test test junk';
const account = (index) => mnemonicToAccount(mnemonic, { addressIndex: index });
const wallets = Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => [index,
  createWalletClient({ account: account(index), transport: http(RPC) })]));
const publicClient = createPublicClient({ transport: http(RPC) });
const txs = [];
const checks = [];
const equal = (name, actual, expected) => {
  if (String(actual).toLowerCase() !== String(expected).toLowerCase()) throw new Error(`${name}: expected ${expected}, got ${actual}`);
  checks.push({ name, actual: String(actual), expected: String(expected), passed: true });
};
const truth = (name, value) => equal(name, Boolean(value), true);
const read = async (target, functionName, args = []) => publicClient.readContract({ ...contract[target], functionName, args });
async function send(index, target, functionName, args = [], value) {
  const hash = await wallets[index].writeContract({ ...contract[target], functionName, args, gas: 3_000_000n,
    ...(value === undefined ? {} : { value }) });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') throw new Error(`${target}.${functionName} reverted in ${hash}`);
  txs.push({ hash, blockNumber: receipt.blockNumber.toString(), blockHash: receipt.blockHash, from: wallets[index].account.address,
    to: contract[target].address, functionName, status: 'success' });
  return receipt;
}
const word = (value) => `0x${BigInt(value).toString(16).padStart(64, '0')}`;
const zero = `0x${'00'.repeat(32)}`;
let governanceSalt = 1n;
async function govern(functionName, args = []) {
  const data = encodeFunctionData({ abi: contract.vault.abi, functionName, args });
  const head = await publicClient.getBlock();
  const salt = keccak256(toBytes(`sew-local-full-appeal-rehearsal-${head.hash}-${head.number}-${governanceSalt++}`));
  await send(1, 'timelock', 'schedule', [contract.vault.address, 0n, data, zero, salt, 0n]);
  await send(1, 'timelock', 'execute', [contract.vault.address, 0n, data, zero, salt]);
}
async function advance(seconds) {
  await publicClient.request({ method: 'evm_increaseTime', params: [seconds] });
  await publicClient.request({ method: 'evm_mine', params: [] });
}
const bal = (token, who) => publicClient.readContract({ ...contract.token, functionName: 'balanceOf', args: [who] });
const tokenBalance = async (who) => bal(contract.token.address, who);
const humanAmount = 100n * 10n ** 18n;
const settings = [
  '0x0000000000000000000000000000000000000000',
  '0x0000000000000000000000000000000000000000',
  0,
  0n,
  0n,
];
async function createEscrow(amount = humanAmount, escrowSettings = settings) {
  const workflowId = await read('vault', 'getEscrowCount');
  await send(6, 'token', 'approve', [contract.vault.address, amount]);
  await send(6, 'vault', 'createEscrow', [contract.token.address, wallets[7].account.address, amount, escrowSettings]);
  equal('escrow count increments', await read('vault', 'getEscrowCount'), workflowId + 1n);
  return workflowId;
}
async function resolveAppeal(outcome) {
  const vaultBefore = await tokenBalance(contract.vault.address);
  const buyerBefore = await tokenBalance(wallets[6].account.address);
  const sellerBefore = await tokenBalance(wallets[7].account.address);
  const workflowId = await createEscrow();
  equal(`escrow ${workflowId} held principal`, await read('vault', 'totalHeldInEscrowPerToken', [contract.token.address]), humanAmount);
  equal(`vault custody after create ${workflowId}`, (await tokenBalance(contract.vault.address)) - vaultBefore, humanAmount);
  await send(6, 'vault', 'raiseDispute', [workflowId]);
  const escrowData = encodeAbiParameters(parseAbiParameters('address token, address sender, address recipient, uint256 amount, address releaseAddress'),
    [contract.token.address, wallets[6].account.address, wallets[7].account.address, humanAmount, settings[1]]);
  const authorization = await read('drm', 'isAuthorizedDisputeResolver', [workflowId, contract.vault.address, wallets[3].account.address, escrowData]);
  truth(`primary resolver authorized for escrow ${workflowId}`, Array.isArray(authorization) ? authorization[0] : authorization);
  await send(3, 'vault', 'releaseAsDisputeResolver', [workflowId, keccak256(toBytes(`primary-release-${workflowId}`))]);
  const quote = await read('vault', 'getAppealQuote', [workflowId, wallets[6].account.address]);
  const quoteField = (name, index) => quote[name] ?? quote[index];
  truth(`appeal available for escrow ${workflowId}`, quoteField('appealable', 0));
  equal(`appeal asset for escrow ${workflowId}`, quoteField('bondAsset', 9), contract.token.address);
  truth(`appeal bond nonzero for escrow ${workflowId}`, BigInt(quoteField('bondAmount', 3)) > 0n);
  equal(`senior resolver selected for escrow ${workflowId}`, quoteField('successorResolver', 5), wallets[4].account.address);
  const bondAmount = BigInt(quoteField('bondAmount', 11));
  equal(`pending settlement exists before appeal ${workflowId}`,
    (await read('vault', 'pendingSettlements', [workflowId])).exists ?? (await read('vault', 'pendingSettlements', [workflowId]))[0], true);
  const buyerBeforeBond = await tokenBalance(wallets[6].account.address);
  await send(6, 'token', 'approve', [contract.vault.address, bondAmount]);
  await send(6, 'vault', 'escalateDispute', [workflowId]);
  equal(`appeal clears stale pending settlement ${workflowId}`,
    (await read('vault', 'pendingSettlements', [workflowId])).exists ?? (await read('vault', 'pendingSettlements', [workflowId]))[0], false);
  equal(`bond posted from appellant ${workflowId}`, buyerBeforeBond - await tokenBalance(wallets[6].account.address), bondAmount);
  const seniorAuth = await read('drm', 'isAuthorizedDisputeResolver', [workflowId, contract.vault.address, wallets[4].account.address, escrowData]);
  truth(`senior resolver authorized after escalation ${workflowId}`, Array.isArray(seniorAuth) ? seniorAuth[0] : seniorAuth);
  const bondId = keccak256(encodeAbiParameters(parseAbiParameters('address,uint256,uint8'), [contract.vault.address, workflowId, 1]));
  const pendingBond = await read('ledger', 'getBond', [bondId]);
  equal(`BondLedger principal ${workflowId}`, pendingBond.principal, bondAmount);
  equal(`BondLedger asset ${workflowId}`, pendingBond.asset, contract.token.address);
  truth(`BondLedger terms hash ${workflowId}`, pendingBond.termsHash !== zero);
  equal(`BondLedger pending status ${workflowId}`, pendingBond.status, 1);
  equal(`BondLedger custody after posting ${workflowId}`, await tokenBalance(contract.ledger.address), bondAmount);
  equal(`BondLedger operator liability after posting ${workflowId}`, await read('ledger', 'pendingBondsByOperator', [contract.facade.address]), 1);
  const decisionFn = outcome === 'success' ? 'cancelAsDisputeResolver' : 'releaseAsDisputeResolver';
  await send(4, 'vault', decisionFn, [workflowId, keccak256(toBytes(`senior-${outcome}-${workflowId}`))]);
  const settledBond = await read('ledger', 'getBond', [bondId]);
  equal(`BondLedger settled status ${workflowId}`, settledBond.status, 2);
  equal(`BondLedger operator liability settled ${workflowId}`, await read('ledger', 'pendingBondsByOperator', [contract.facade.address]), 0);
  if (outcome === 'success') {
    equal(`successful appeal refund liability ${workflowId}`, await read('ledger', 'getClaimable', [bondId, wallets[6].account.address]), bondAmount);
    const beforeClaim = await tokenBalance(wallets[6].account.address);
    await send(6, 'facade', 'claimBondRefundLedger', [workflowId, contract.vault.address, contract.token.address]);
    equal(`successful appeal refund paid ${workflowId}`, (await tokenBalance(wallets[6].account.address)) - beforeClaim, bondAmount);
  } else {
    equal(`failed appeal resolver payout liability ${workflowId}`, await read('ledger', 'getClaimable', [bondId, wallets[3].account.address]), bondAmount);
    const beforeClaim = await tokenBalance(wallets[3].account.address);
    await send(3, 'facade', 'claimPaymentLedger', [workflowId, contract.vault.address, contract.token.address]);
    equal(`failed appeal resolver payment ${workflowId}`, (await tokenBalance(wallets[3].account.address)) - beforeClaim, bondAmount);
  }
  equal(`BondLedger custody after claim ${workflowId}`, await tokenBalance(contract.ledger.address), 0n);
  await advance(3 * 24 * 60 * 60 + 1);
  // Sew deliberately restricts automation callers to the escrow parties,
  // keeper, or Timelock; use the relevant party so the path proves no deployer
  // privilege or keeper configuration is needed.
  await send(outcome === 'success' ? 6 : 7, 'vault', 'executePendingSettlement', [workflowId]);
  const beneficiary = outcome === 'success' ? wallets[6].account.address : wallets[7].account.address;
  equal(`escrow settlement entitlement ${workflowId}`, await read('vault', 'claimableBalances', [workflowId, beneficiary]), humanAmount);
  equal(`escrow held principal settled ${workflowId}`, await read('vault', 'totalHeldInEscrowPerToken', [contract.token.address]), 0n);
  const recipientBefore = await tokenBalance(beneficiary);
  await send(outcome === 'success' ? 6 : 7, 'vault', 'withdrawEscrow', [workflowId]);
  equal(`escrow principal delivered ${workflowId}`, (await tokenBalance(beneficiary)) - recipientBefore, humanAmount);
  equal(`vault token balance after escrow withdrawal ${workflowId}`, await tokenBalance(contract.vault.address), 0n);
  equal(`vault fee liability remains zero ${workflowId}`, await read('vault', 'totalFeesPerToken', [contract.token.address]), 0n);
  const buyerAfter = await tokenBalance(wallets[6].account.address);
  const sellerAfter = await tokenBalance(wallets[7].account.address);
  if (outcome === 'success') {
    equal(`successful appeal net buyer change ${workflowId}`, buyerAfter - buyerBefore, 0n);
    equal(`successful appeal seller unchanged ${workflowId}`, sellerAfter, sellerBefore);
  } else {
    equal(`failed appeal buyer escrow and bond outflow ${workflowId}`, buyerBefore - buyerAfter, humanAmount + bondAmount);
    equal(`failed appeal seller receives escrow ${workflowId}`, sellerAfter - sellerBefore, humanAmount);
  }
}

async function main() {
  const chainId = await publicClient.getChainId();
  equal('local chain id', chainId, 31337);
  const runtimeCode = [];
  for (const [logicalId, deployment] of Object.entries(record.contracts)) {
    const code = await publicClient.getCode({ address: deployment.address });
    if (!code || code === '0x') throw new Error(`${logicalId} has no runtime code at ${deployment.address}`);
    const bytes = (code.length - 2) / 2;
    if (bytes > codeSizeLimitBytes) throw new Error(`${logicalId} runtime ${bytes} exceeds local limit ${codeSizeLimitBytes}`);
    runtimeCode.push({ logicalId, address: deployment.address, runtimeBytes: bytes });
    checks.push({ name: `${logicalId} runtime under configured local code-size limit`, actual: bytes, expectedAtMost: codeSizeLimitBytes, passed: true });
  }
  const deployer = wallets[0].account.address;
  const governance = wallets[1].account.address;
  const guardian = wallets[2].account.address;
  const buyer = wallets[6].account.address;
  const seller = wallets[7].account.address;
  equal('deployer lacks vault DEFAULT_ADMIN_ROLE', await read('vault', 'hasRole', [zero, deployer]), false);
  equal('deployer lacks vault ROLE_TIMELOCK', await read('vault', 'hasRole', ['0xa7237cfbf9fe2450157172fd47796702525944fb480132d0010170990238cb28', deployer]), false);
  equal('governance EOA is Timelock proposer', await read('timelock', 'hasRole', ['0xb09aa5aeb3702cfd50b6b62bc4532604938f21248a27a1d5ca736082b6819cc1', governance]), true);
  equal('governance EOA is Timelock executor', await read('timelock', 'hasRole', ['0xd8aa0f3194971a2a116679f7c2090f6939c8d4e01a2a8d7e41d55e5351469e63', governance]), true);
  equal('guardian has pause role', await read('vault', 'hasRole', ['0x780a3ff0ad9fdec512b42db99bab4e6e0228ba9ddcf45e7acb1f4f9276a4f26b', guardian]), true);
  equal('guardian has DRM timeout-recovery role', await read('drm', 'hasRole', ['0x780a3ff0ad9fdec512b42db99bab4e6e0228ba9ddcf45e7acb1f4f9276a4f26b', guardian]), true);
  const originalRate = await read('vault', 'maxDisputesPerSenderPerDay');
  await govern('setMaxDisputesPerSenderPerDay', [11]);
  equal('post-handoff governance changes protected configuration', await read('vault', 'maxDisputesPerSenderPerDay'), 11);
  await govern('setMaxDisputesPerSenderPerDay', [originalRate]);
  equal('post-handoff governance restores configuration', await read('vault', 'maxDisputesPerSenderPerDay'), originalRate);
  await send(2, 'vault', 'pause', ['local guardian boundary check']);
  equal('guardian emergency pause observed', await read('vault', 'paused'), true);
  let denied = false;
  try { await publicClient.simulateContract({ ...contract.vault, account: guardian, functionName: 'unpause', args: [] }); } catch { denied = true; }
  truth('guardian cannot unpause', denied);
  denied = false;
  try { await publicClient.simulateContract({ ...contract.vault, account: deployer, functionName: 'setEscrowFeeBps', args: [1] }); } catch { denied = true; }
  truth('deployer cannot change escrow fee after handoff', denied);
  await govern('unpause');
  equal('governance emergency recovery unpauses', await read('vault', 'paused'), false);
  const feeRecipient = wallets[5].account.address;
  const carriedFeeLiability = await read('vault', 'totalFeesPerToken', [contract.token.address]);
  if (carriedFeeLiability > 0n) {
    const feeBalanceBeforeRecovery = await tokenBalance(feeRecipient);
    await send(5, 'vault', 'withdrawFees', [contract.token.address]);
    equal('reconcile prior rehearsal fee liability', (await tokenBalance(feeRecipient)) - feeBalanceBeforeRecovery, carriedFeeLiability);
  }
  await govern('setEscrowFeeBps', [0n]);
  equal('selected initial escrow fee restored to zero', await read('vault', 'escrowFee'), 0n);
  const ownerTokenStart = await tokenBalance(deployer);
  await send(0, 'token', 'transfer', [buyer, 500n * 10n ** 18n]);
  equal('fixture funds buyer', ownerTokenStart - await tokenBalance(deployer), 500n * 10n ** 18n);

  // Non-deployer create/release path, followed by beneficiary pull withdrawal.
  const releaseId = await createEscrow(10n * 10n ** 18n);
  const sellerBeforeRelease = await tokenBalance(seller);
  await send(6, 'vault', 'release', [releaseId]);
  equal('released escrow state', await read('vault', 'getEscrowState', [releaseId]), 2);
  equal('release creates seller entitlement', await read('vault', 'claimableBalances', [releaseId, seller]), 10n * 10n ** 18n);
  await send(7, 'vault', 'withdrawEscrow', [releaseId]);
  equal('release pays seller through pull claim', (await tokenBalance(seller)) - sellerBeforeRelease, 10n * 10n ** 18n);
  denied = false;
  try { await publicClient.simulateContract({ ...contract.vault, account: wallets[6].account, functionName: 'withdrawEscrow', args: [releaseId] }); } catch { denied = true; }
  truth('duplicate release claim rejected', denied);

  // Cancellation strategy is intentionally unset: both counterparties consent.
  const cancelId = await createEscrow(10n * 10n ** 18n);
  const buyerBeforeCancel = await tokenBalance(buyer);
  await send(6, 'vault', 'senderCancel', [cancelId]);
  await send(7, 'vault', 'recipientCancel', [cancelId]);
  equal('mutual cancellation state', await read('vault', 'getEscrowState', [cancelId]), 3);
  equal('mutual cancellation refunds buyer entitlement', await read('vault', 'claimableBalances', [cancelId, buyer]), 10n * 10n ** 18n);
  await send(6, 'vault', 'withdrawEscrow', [cancelId]);
  equal('mutual cancellation refund delivered', (await tokenBalance(buyer)) - buyerBeforeCancel, 10n * 10n ** 18n);

  // Nonzero escrow fee is collected at creation and remains separately accounted.
  const fee = 100n;
  const amount = 10n * 10n ** 18n;
  const feeAmount = amount * fee / 10_000n;
  await govern('setEscrowFeeBps', [fee]);
  const feeId = await createEscrow(amount);
  equal('nonzero fee liability at creation', await read('vault', 'totalFeesPerToken', [contract.token.address]), feeAmount);
  equal('nonzero fee principal custody', await read('vault', 'totalHeldInEscrowPerToken', [contract.token.address]), amount - feeAmount);
  equal('creation fee and principal reconcile to vault custody', await tokenBalance(contract.vault.address), amount);
  const recipientFeeBefore = await tokenBalance(feeRecipient);
  const sellerBeforeFee = await tokenBalance(seller);
  await send(6, 'vault', 'release', [feeId]);
  equal('nonzero fee release beneficiary amount', await read('vault', 'claimableBalances', [feeId, seller]), amount - feeAmount);
  denied = false;
  try { await publicClient.simulateContract({ ...contract.vault, account: wallets[6].account, functionName: 'withdrawFees', args: [contract.token.address] }); } catch { denied = true; }
  truth('unauthorized fee withdrawal rejected', denied);
  denied = false;
  try { await publicClient.simulateContract({ ...contract.vault, account: wallets[6].account, functionName: 'withdrawEscrow', args: [feeId] }); } catch { denied = true; }
  truth('non-beneficiary escrow withdrawal rejected', denied);
  await send(7, 'vault', 'withdrawEscrow', [feeId]);
  equal('nonzero fee seller payment', (await tokenBalance(seller)) - sellerBeforeFee, amount - feeAmount);
  await send(5, 'vault', 'withdrawFees', [contract.token.address]);
  equal('nonzero fee recipient payment', (await tokenBalance(feeRecipient)) - recipientFeeBefore, feeAmount);
  equal('nonzero fee liability cleared after payout', await read('vault', 'totalFeesPerToken', [contract.token.address]), 0n);
  equal('fee and beneficiary payouts exhaust vault custody', await tokenBalance(contract.vault.address), 0n);
  await govern('setEscrowFeeBps', [0n]);

  // A participant, not the deployer or a keeper, can trigger the selected timeout path.
  const now = await publicClient.getBlock();
  const timedSettings = [...settings];
  timedSettings[3] = now.timestamp + 60n;
  const timedId = await createEscrow(10n * 10n ** 18n, timedSettings);
  await advance(61);
  await send(6, 'vault', 'automateTimedActions', [timedId]);
  equal('participant triggers auto-release timeout', await read('vault', 'getEscrowState', [timedId]), 2);
  equal('auto-release creates full seller entitlement', await read('vault', 'claimableBalances', [timedId, seller]), 10n * 10n ** 18n);
  const sellerBeforeTimeoutClaim = await tokenBalance(seller);
  await send(7, 'vault', 'withdrawEscrow', [timedId]);
  equal('auto-release timeout pays seller', (await tokenBalance(seller)) - sellerBeforeTimeoutClaim, 10n * 10n ** 18n);

  // An insolvent payout attempt must revert atomically and preserve the claim.
  const failedTransferId = await createEscrow(10n * 10n ** 18n);
  await send(6, 'vault', 'release', [failedTransferId]);
  await send(6, 'token', 'burn', [contract.vault.address, 1n * 10n ** 18n]);
  denied = false;
  try { await publicClient.simulateContract({ ...contract.vault, account: wallets[7].account, functionName: 'withdrawEscrow', args: [failedTransferId] }); } catch { denied = true; }
  truth('underfunded token payout reverts', denied);
  equal('failed payout preserves beneficiary liability', await read('vault', 'claimableBalances', [failedTransferId, seller]), 10n * 10n ** 18n);
  equal('failed payout preserves aggregate claimable liability', await read('vault', 'totalClaimableAssets', [contract.token.address]), 10n * 10n ** 18n);
  await send(6, 'token', 'mint', [contract.vault.address, 1n * 10n ** 18n]);
  await send(7, 'vault', 'withdrawEscrow', [failedTransferId]);
  equal('restored custody permits retry', await read('vault', 'claimableBalances', [failedTransferId, seller]), 0n);
  equal('restored payout leaves no vault residue', await tokenBalance(contract.vault.address), 0n);


  await resolveAppeal('success');
  await resolveAppeal('failure');

  // Guardian force-progress is timeout-gated; outsiders remain unauthorized.
  const recoveryId = await createEscrow(10n * 10n ** 18n);
  await send(6, 'vault', 'raiseDispute', [recoveryId]);
  const recoveryMetadata = await read('drm', 'getDisputeMetadata', [recoveryId, contract.vault.address]);
  const resolveBy = BigInt(recoveryMetadata.resolveBy ?? recoveryMetadata[12]);
  const resolverBeforeTimeout = await read('drm', 'getDisputeResolverStats', [wallets[3].account.address]);
  denied = false;
  try { await publicClient.simulateContract({ ...contract.drm, account: wallets[8].account, functionName: 'forceProgress', args: [recoveryId, contract.vault.address] }); } catch { denied = true; }
  truth('unregistered caller cannot force-progress dispute', denied);
  denied = false;
  try { await publicClient.simulateContract({ ...contract.drm, account: wallets[2].account, functionName: 'forceProgress', args: [recoveryId, contract.vault.address] }); } catch { denied = true; }
  truth('guardian force-progress is blocked before resolver deadline', denied);
  const beforeTimeoutBlock = await publicClient.getBlock();
  if (resolveBy > beforeTimeoutBlock.timestamp) await advance(Number(resolveBy - beforeTimeoutBlock.timestamp + 1n));
  denied = false;
  try { await publicClient.simulateContract({ ...contract.drm, account: wallets[8].account, functionName: 'forceProgress', args: [recoveryId, contract.vault.address] }); } catch { denied = true; }
  truth('unregistered caller remains unable to force-progress after timeout', denied);
  await send(2, 'drm', 'forceProgress', [recoveryId, contract.vault.address]);
  const recoveryAfter = await read('drm', 'getDisputeMetadata', [recoveryId, contract.vault.address]);
  equal('guardian timeout recovery terminalizes timed-out resolver round', recoveryAfter.status ?? recoveryAfter[1], 3);
  const resolverAfterTimeout = await read('drm', 'getDisputeResolverStats', [wallets[3].account.address]);
  equal('force-progress records resolver timeout', (resolverAfterTimeout.timeoutsResolve ?? resolverAfterTimeout[4]),
    BigInt(resolverBeforeTimeout.timeoutsResolve ?? resolverBeforeTimeout[4]) + 1n);
  const disputeRaisedAt = await read('vault', 'disputeRaisedTimestamp', [recoveryId]);
  const currentTime = (await publicClient.getBlock()).timestamp;
  const disputeDeadline = BigInt(disputeRaisedAt) + 7_776_000n;
  if (disputeDeadline >= currentTime) await advance(Number(disputeDeadline - currentTime + 1n));
  await send(6, 'vault', 'automateTimedActions', [recoveryId]);
  equal('dispute maximum-duration fallback refunds escrow', await read('vault', 'getEscrowState', [recoveryId]), 3);
  equal('dispute timeout refund liability', await read('vault', 'claimableBalances', [recoveryId, buyer]), 10n * 10n ** 18n);
  const buyerBeforeTimeoutRefund = await tokenBalance(buyer);
  await send(6, 'vault', 'withdrawEscrow', [recoveryId]);
  equal('dispute timeout refund delivered', (await tokenBalance(buyer)) - buyerBeforeTimeoutRefund, 10n * 10n ** 18n);


  const block = await publicClient.getBlock();
  const report = {
    schema: 'protocol-deployments.sew-full-appeal-local-rehearsal.v1',
    result: 'passed',
    scope: 'local-only; no upstream or public-network transactions',
    deploymentKey,
    deploymentRecordSha256: crypto.createHash('sha256').update(fs.readFileSync(recordPath)).digest('hex'),
    chain: { chainId, headNumber: block.number.toString(), headHash: block.hash, timestamp: block.timestamp.toString(),
      configuredCodeSizeLimitBytes: codeSizeLimitBytes, runtimeCode },
    profile: { bundleRoot: record.artifactBundles?.[0]?.bundleRoot ?? '4d38a210d035a7e5372d4a035eabfb5ba13694cb5010b35b072198e34ca8c854',
      contractCount: Object.keys(record.contracts).length },
    actors: { deployer, governance, guardian, primaryResolver: wallets[3].account.address, seniorResolver: wallets[4].account.address, buyer, seller },
    checks, transactions: txs,
    operationalLimits: ['local fixture ERC-20 only', 'local Anvil uses the selected 131072-byte runtime limit; this does not establish target-chain execution semantics',
      'no Kleros round 2, yield, staking/slashing, PRF, or pro-rata qualification'],
  };
  const out = path.resolve('observations/full-appeal-local-rehearsal-20261031.json');
  fs.writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Passed ${checks.length} local checks and ${txs.length} successful transactions; evidence: ${out}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
