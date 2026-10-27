// Read-only, two-provider observation of the selected Base Sepolia USDC candidate.
// This script never signs or broadcasts a transaction and does not approve the asset.
const { keccak256 } = require('viem');

const providers = [
  { provider: 'base-public-rpc', endpoint: 'https://sepolia.base.org' },
  { provider: 'publicnode', endpoint: 'https://base-sepolia-rpc.publicnode.com' },
];
const expectedChainId = 84532;
const tokenAddress = '0x036CbD53842c5426634e7929541eC2318f3dCF7e';
const calls = {
  name: '0x06fdde03', symbol: '0x95d89b41', decimals: '0x313ce567', paused: '0x5c975abb',
};

async function rpc(endpoint, method, params) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json();
  if (!response.ok || body.error) throw new Error(`${endpoint} ${method}: ${body.error?.message ?? response.status}`);
  return body.result;
}

function decodeString(data) {
  const bytes = Buffer.from(data.slice(2), 'hex');
  if (bytes.length === 32) return bytes.toString('utf8').replace(/\0+$/, '');
  const offset = Number(BigInt(`0x${bytes.subarray(0, 32).toString('hex')}`));
  const length = Number(BigInt(`0x${bytes.subarray(offset, offset + 32).toString('hex')}`));
  return bytes.subarray(offset + 32, offset + 32 + length).toString('utf8');
}

function codeIdentity(code) {
  return { codeBytes: (code.length - 2) / 2, codeKeccak256: keccak256(code) };
}

async function snapshot(provider, blockTag) {
  const [chainIdHex, headHex, block, proxyCode, implementationData, nameData, symbolData, decimalsData, pausedData] = await Promise.all([
    rpc(provider.endpoint, 'eth_chainId', []),
    rpc(provider.endpoint, 'eth_blockNumber', []),
    rpc(provider.endpoint, 'eth_getBlockByNumber', [blockTag, false]),
    rpc(provider.endpoint, 'eth_getCode', [tokenAddress, blockTag]),
    rpc(provider.endpoint, 'eth_call', [{ to: tokenAddress, data: '0x5c60da1b' }, blockTag]),
    ...Object.values(calls).map((data) => rpc(provider.endpoint, 'eth_call', [{ to: tokenAddress, data }, blockTag])),
  ]);
  const chainId = Number(BigInt(chainIdHex));
  if (chainId !== expectedChainId) throw new Error(`${provider.provider}: unexpected chain id ${chainId}`);
  if (!block?.hash) throw new Error(`${provider.provider}: observation block is unavailable`);
  const implementation = `0x${implementationData.slice(-40)}`;
  if (/^0x0{40}$/i.test(implementation)) throw new Error(`${provider.provider}: token proxy returned a zero implementation`);
  const implementationCode = await rpc(provider.endpoint, 'eth_getCode', [implementation, blockTag]);
  if (implementationCode === '0x') throw new Error(`${provider.provider}: token implementation has no runtime code`);
  return {
    provider: provider.provider,
    endpoint: provider.endpoint,
    chainId,
    head: BigInt(headHex).toString(),
    blockHash: block.hash,
    token: {
      address: tokenAddress,
      proxy: codeIdentity(proxyCode),
      implementation,
      implementationCode: codeIdentity(implementationCode),
      name: decodeString(nameData),
      symbol: decodeString(symbolData),
      decimals: Number(BigInt(decimalsData)),
      paused: BigInt(pausedData) !== 0n,
    },
  };
}

async function main() {
  const heads = await Promise.all(providers.map(async (provider) => ({
    provider,
    chainId: Number(BigInt(await rpc(provider.endpoint, 'eth_chainId', []))),
    head: BigInt(await rpc(provider.endpoint, 'eth_blockNumber', [])),
  })));
  for (const { provider, chainId } of heads) {
    if (chainId !== expectedChainId) throw new Error(`${provider.provider}: unexpected chain id ${chainId}`);
  }
  const blockNumber = heads.reduce((minimum, entry) => entry.head < minimum ? entry.head : minimum, heads[0].head) - 2n;
  if (blockNumber < 0n) throw new Error('Provider head is too low to select a pinned observation block');
  const blockTag = `0x${blockNumber.toString(16)}`;
  const results = await Promise.all(providers.map((provider) => snapshot(provider, blockTag)));
  const observationsAgree = JSON.stringify(results[0].token) === JSON.stringify(results[1].token) &&
    results[0].blockHash.toLowerCase() === results[1].blockHash.toLowerCase();
  const report = {
    schema: 'protocol-deployments.sew-core-usdc-observation.v1',
    classification: 'unqualified-read-only-observation',
    capturedAt: new Date().toISOString(),
    network: { name: 'Base Sepolia', chainId: expectedChainId },
    providerHeads: results.map(({ provider, endpoint, chainId, head }) => ({ provider, endpoint, chainId, head })),
    observationBlock: blockNumber.toString(),
    observationBlockHash: results[0].blockHash,
    observationsAgree,
    token: {
      address: tokenAddress,
      proxyCodeBytes: results[0].token.proxy.codeBytes,
      proxyCodeKeccak256: results[0].token.proxy.codeKeccak256,
      implementation: results[0].token.implementation,
      implementationCodeBytes: results[0].token.implementationCode.codeBytes,
      implementationCodeKeccak256: results[0].token.implementationCode.codeKeccak256,
      name: results[0].token.name,
      symbol: results[0].token.symbol,
      decimals: results[0].token.decimals,
      paused: results[0].token.paused,
    },
    limitations: [
      'Two RPC providers agreed on the selected observation values; this does not establish consensus finality or cryptographic provider independence.',
      'This artifact is read-only and does not exercise token transfers, approve the asset, or establish balances/allowances for selected accounts.',
      'A separate local Anvil fork rehearsal exercises token transfer and escrow accounting at its own pinned block; no Base Sepolia transaction was sent.',
    ],
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (!observationsAgree) throw new Error('The two providers disagree at the pinned observation block');
  if (report.token.symbol !== 'USDC' || report.token.decimals !== 6 || report.token.paused) {
    throw new Error('The observed candidate no longer matches expected USDC identity/decimals/unpaused checks');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
