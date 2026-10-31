// Read-only Base Sepolia EVM probe for the pinned SewCoreVault runtime size and EIP-170 control.
// eth_call simulates contract creation; this script never signs or broadcasts.
const endpoint = process.env.SEW_PROBE_RPC_URL || 'https://sepolia.base.org';
const probeFrom = '0x000000000000000000000000000000000000dead';
const gas = '0xe4e1c0'; // 15,000,000, below Base's 2^24 per-transaction cap.
const sizes = [24576, 23586];

function creationInput(runtimeBytes) {
  const size = runtimeBytes.toString(16).padStart(4, '0');
  if (size.length !== 4) throw new Error('Probe supports runtime sizes through 65,535 bytes');
  // PUSH2 size; PUSH2 0x000f; PUSH1 0; CODECOPY; PUSH2 size; PUSH1 0; RETURN.
  // The 15-byte initcode returns exactly runtimeBytes zero bytes.
  return `0x61${size}61000f60003961${size}6000f3${'00'.repeat(runtimeBytes)}`;
}

async function rpc(method, params = []) {
  let lastError;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: attempt + 1, method, params }),
        signal: AbortSignal.timeout(15000),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (body.error) return { error: body.error };
      return { result: body.result };
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function main() {
  const [chain, block, ...probes] = await Promise.all([
    rpc('eth_chainId'),
    rpc('eth_blockNumber'),
    ...sizes.map(async (runtimeBytes) => {
      const data = creationInput(runtimeBytes);
      const simulated = await rpc('eth_call', [{ from: probeFrom, gas, data }, 'latest']);
      return {
        runtimeBytes,
        initcodeBytes: (data.length - 2) / 2,
        outcome: simulated.error ? 'rejected' : 'accepted',
        rpcResultBytes: simulated.result ? (simulated.result.length - 2) / 2 : null,
        rpcError: simulated.error || null,
      };
    }),
  ]);
  if (chain.error || block.error) throw new Error('Could not read chain identity and block number');
  const report = {
    schema: 'protocol-deployments.sew-code-size-probe.v1',
    endpointIdentity: endpoint === 'https://sepolia.base.org' ? 'base-public-rpc' : 'custom-rpc',
    chainId: Number(BigInt(chain.result)),
    blockNumber: Number(BigInt(block.result)),
    method: 'eth_call',
    signed: false,
    broadcast: false,
    simulatedCreationFrom: probeFrom,
    gas,
    probes,
  };
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (report.chainId !== 84532) throw new Error(`Unexpected chain id ${report.chainId}`);
  if (probes[0].outcome !== 'accepted' || probes[0].rpcResultBytes !== 24576) {
    throw new Error('The 24,576-byte control did not return the expected runtime');
  }
  if (probes[1].outcome !== 'accepted' || probes[1].rpcResultBytes !== 23586) {
    throw new Error('The pinned 23,586-byte SewCoreVault-size probe was rejected or returned the wrong runtime');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
