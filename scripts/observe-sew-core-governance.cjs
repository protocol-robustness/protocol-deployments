// Read-only, two-provider observation of the selected Base Sepolia governance stack.
// This script never signs or broadcasts a transaction.
const { encodeFunctionData, decodeFunctionResult, keccak256, parseAbi, stringToHex } = require('viem');

const providers = [
  { id: 'base-public-rpc', endpoint: 'https://sepolia.base.org' },
  { id: 'publicnode', endpoint: 'https://base-sepolia-rpc.publicnode.com' },
];
const expectedChainId = 84532;
const addresses = {
  governor: '0xa9d598AE5b185dd249A1E4b64c32f18f4500d2fA',
  token: '0x62BD47154D0b5Fe435F220E1294405040102b2ba',
  timelock: '0xD62A6C62233357B6681F9410218FE53BA931fDD1',
};
const abi = parseAbi([
  'function token() view returns (address)',
  'function timelock() view returns (address)',
  'function votingDelay() view returns (uint256)',
  'function votingPeriod() view returns (uint256)',
  'function proposalThreshold() view returns (uint256)',
  'function absoluteQuorum() view returns (uint256)',
  'function owner() view returns (address)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function delegates(address) view returns (address)',
  'function getVotes(address) view returns (uint256)',
  'function getPastVotes(address,uint256) view returns (uint256)',
  'function getMinDelay() view returns (uint256)',
  'function hasRole(bytes32,address) view returns (bool)',
]);
const roles = {
  defaultAdmin: `0x${'00'.repeat(32)}`,
  proposer: keccak256(stringToHex('PROPOSER_ROLE')),
  canceller: keccak256(stringToHex('CANCELLER_ROLE')),
  executor: keccak256(stringToHex('EXECUTOR_ROLE')),
};

async function rpc(provider, method, params) {
  const response = await fetch(provider.endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(20000),
  });
  const body = await response.json();
  if (!response.ok || body.error) {
    throw new Error(`${provider.id} ${method}: ${body.error?.message ?? response.status}`);
  }
  return body.result;
}

async function call(provider, target, functionName, args, blockTag) {
  const data = encodeFunctionData({ abi, functionName, args });
  const result = await rpc(provider, 'eth_call', [{ to: target, data }, blockTag]);
  return decodeFunctionResult({ abi, functionName, data: result });
}

async function observe(provider, blockTag) {
  const chainId = Number(BigInt(await rpc(provider, 'eth_chainId', [])));
  const head = BigInt(await rpc(provider, 'eth_blockNumber', [])).toString();
  if (chainId !== expectedChainId) throw new Error(`${provider.id}: unexpected chain ID ${chainId}`);

  const [block, ...runtimeCode] = await Promise.all([
    rpc(provider, 'eth_getBlockByNumber', [blockTag, false]),
    ...Object.values(addresses).map((address) => rpc(provider, 'eth_getCode', [address, blockTag])),
  ]);
  if (!block?.hash) throw new Error(`${provider.id}: observation block is unavailable`);
  for (const [index, code] of runtimeCode.entries()) {
    if (code === '0x') throw new Error(`${provider.id}: ${Object.keys(addresses)[index]} has no runtime code`);
  }

  const [linkedToken, linkedTimelock, votingDelay, votingPeriod, proposalThreshold, absoluteQuorum, owner] =
    await Promise.all([
      call(provider, addresses.governor, 'token', [], blockTag),
      call(provider, addresses.governor, 'timelock', [], blockTag),
      call(provider, addresses.governor, 'votingDelay', [], blockTag),
      call(provider, addresses.governor, 'votingPeriod', [], blockTag),
      call(provider, addresses.governor, 'proposalThreshold', [], blockTag),
      call(provider, addresses.governor, 'absoluteQuorum', [], blockTag),
      call(provider, addresses.token, 'owner', [], blockTag),
    ]);
  const ownerDelegate = await call(provider, addresses.token, 'delegates', [owner], blockTag);
  const [totalSupply, ownerBalance, ownerVotes, delegateVotes, delegatePastVotes, minimumDelay,
    timelockSelfAdmin, governorProposer, governorCanceller, openExecutor, ownerTimelockAdmin] = await Promise.all([
    call(provider, addresses.token, 'totalSupply', [], blockTag),
    call(provider, addresses.token, 'balanceOf', [owner], blockTag),
    call(provider, addresses.token, 'getVotes', [owner], blockTag),
    call(provider, addresses.token, 'getVotes', [ownerDelegate], blockTag),
    call(provider, addresses.token, 'getPastVotes', [ownerDelegate, BigInt(block.number) - 1n], blockTag),
    call(provider, addresses.timelock, 'getMinDelay', [], blockTag),
    call(provider, addresses.timelock, 'hasRole', [roles.defaultAdmin, addresses.timelock], blockTag),
    call(provider, addresses.timelock, 'hasRole', [roles.proposer, addresses.governor], blockTag),
    call(provider, addresses.timelock, 'hasRole', [roles.canceller, addresses.governor], blockTag),
    call(provider, addresses.timelock, 'hasRole', [roles.executor, '0x0000000000000000000000000000000000000000'], blockTag),
    call(provider, addresses.timelock, 'hasRole', [roles.defaultAdmin, owner], blockTag),
  ]);

  return {
    provider: provider.id,
    endpoint: provider.endpoint,
    chainId,
    head,
    blockNumber: BigInt(block.number).toString(),
    blockHash: block.hash,
    contracts: Object.fromEntries(Object.entries(addresses).map(([name, address], index) => [name, {
      address,
      runtimeBytes: (runtimeCode[index].length - 2) / 2,
      runtimeKeccak256: keccak256(runtimeCode[index]),
    }])),
    governor: {
      token: linkedToken,
      timelock: linkedTimelock,
      votingDelay: String(votingDelay),
      votingPeriod: String(votingPeriod),
      proposalThreshold: String(proposalThreshold),
      absoluteQuorum: String(absoluteQuorum),
    },
    token: {
      owner,
      totalSupply: String(totalSupply),
      ownerBalance: String(ownerBalance),
      ownerDelegate,
      ownerVotes: String(ownerVotes),
      delegateVotes: String(delegateVotes),
      delegatePastVotesAtPriorBlock: String(delegatePastVotes),
    },
    timelock: {
      minimumDelaySeconds: String(minimumDelay),
      defaultAdminHeldByTimelockItself: timelockSelfAdmin,
      governorHasProposerRole: governorProposer,
      governorHasCancellerRole: governorCanceller,
      executorRoleOpenToZeroAddress: openExecutor,
      tokenOwnerHasDefaultAdminRole: ownerTimelockAdmin,
    },
  };
}

async function main() {
  const heads = await Promise.all(providers.map(async (provider) => ({
    provider,
    chainId: Number(BigInt(await rpc(provider, 'eth_chainId', []))),
    head: BigInt(await rpc(provider, 'eth_blockNumber', [])),
  })));
  if (heads.some(({ chainId }) => chainId !== expectedChainId)) {
    throw new Error('Base Sepolia providers returned an unexpected chain ID');
  }
  const blockNumber = heads.map(({ head }) => head).reduce((a, b) => a < b ? a : b) - 2n;
  if (blockNumber < 1n) throw new Error('Provider head is too low for prior-block vote checkpoint');
  const blockTag = `0x${blockNumber.toString(16)}`;
  const results = await Promise.all(heads.map(({ provider }) => observe(provider, blockTag)));
  const normalize = ({ provider, endpoint, head, ...value }) => JSON.stringify(value);
  const observationsAgree = normalize(results[0]) === normalize(results[1]);
  const report = {
    schema: 'protocol-deployments.sew-core-existing-governance-observation.v2',
    capturedAt: new Date().toISOString(),
    classification: 'unqualified-two-provider-read-only-observation',
    observationBlock: blockNumber.toString(),
    observationBlockHash: results[0].blockHash,
    providers: results.map(({ provider, endpoint, chainId, head }) => ({ provider, endpoint, chainId, head })),
    observationsAgree,
    contracts: results[0].contracts,
    governor: results[0].governor,
    token: results[0].token,
    timelock: results[0].timelock,
    interpretation: {
      delegateHasProposalThresholdAndQuorum: BigInt(results[0].token.delegatePastVotesAtPriorBlock) >=
        BigInt(results[0].governor.absoluteQuorum),
      effectiveVotingPowerPercent: (Number(BigInt(results[0].token.delegatePastVotesAtPriorBlock) * 100000000n /
        BigInt(results[0].token.totalSupply)) / 1000000).toString(),
      delegateApprovalStatus: 'unreviewed; no authorization or custody evidence is established by this read',
    },
    limitations: [
      'Two RPC providers agreed on this block and these state reads; provider independence and consensus finality are not established.',
      'This observation does not prove token-owner authorization, delegate key custody, future governance availability, or proposal execution.',
      'No transaction was signed or broadcast; on-chain state may change after the observation block.',
    ],
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (!observationsAgree) throw new Error('The two providers disagree at the pinned observation block');
  if (report.governor.token.toLowerCase() !== addresses.token.toLowerCase() ||
      report.governor.timelock.toLowerCase() !== addresses.timelock.toLowerCase()) {
    throw new Error('Governor token/Timelock getters differ from the selected dependencies');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
