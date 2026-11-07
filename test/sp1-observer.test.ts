import { describe, expect, it } from 'vitest';
import { decodeFunctionData, encodeFunctionResult, type Address, type Hex } from 'viem';
import { RpcTransport } from '../src/runtime/transport';
import { observeSp1GatewayRouteAtBlock, observeSp1VerifierAtBlock, sp1GatewayObservationAbi, sp1VerifierObservationAbi } from '../src/deployment/sp1-observer';

const gateway = '0x1000000000000000000000000000000000000001' as Address;
const verifier = '0x2000000000000000000000000000000000000002' as Address;
const blockHash = `0x${'ab'.repeat(32)}` as Hex;
const code = '0x6001600055' as Hex;
const verifierHash = `0x12345678${'00'.repeat(28)}` as Hex;
const selector = '0x12345678' as Hex;

function fixture(options: { emptyGateway?: boolean; emptyVerifier?: boolean; unconfigured?: boolean; frozen?: boolean; hash?: Hex } = {}) {
  const reads: Array<{ to: Address; blockHash: Hex }> = [];
  const transport = {
    getCodeAtBlockHash: async (address: Address, hash: Hex) => { expect(hash).toBe(blockHash); if (address === gateway) return options.emptyGateway ? '0x' : code; if (address === verifier) return options.emptyVerifier ? '0x' : code; return '0x'; },
    callAtBlockHash: async ({ to, data }: { to: Address; data: Hex }, hash: Hex) => {
      expect(hash).toBe(blockHash); reads.push({ to, blockHash: hash });
      if (to === gateway) {
        const parsed = decodeFunctionData({ abi: sp1GatewayObservationAbi, data });
        expect(parsed.functionName).toBe('routes'); expect(parsed.args[0]).toBe(selector);
        return encodeFunctionResult({ abi: sp1GatewayObservationAbi, functionName: 'routes', result: [options.unconfigured ? '0x0000000000000000000000000000000000000000' : verifier, options.frozen ?? false] });
      }
      const parsed = decodeFunctionData({ abi: sp1VerifierObservationAbi, data });
      if (parsed.functionName === 'VERSION') return encodeFunctionResult({ abi: sp1VerifierObservationAbi, functionName: 'VERSION', result: 'v6.1.0' });
      if (parsed.functionName === 'VK_ROOT') return encodeFunctionResult({ abi: sp1VerifierObservationAbi, functionName: 'VK_ROOT', result: `0x${'aa'.repeat(32)}` });
      return encodeFunctionResult({ abi: sp1VerifierObservationAbi, functionName: 'VERIFIER_HASH', result: options.hash ?? verifierHash });
    },
  } as unknown as RpcTransport;
  return { transport, reads };
}

describe('SP1 read-only observer', () => {
  it('observes selected direct verifier identity and selector at a pinned block', async () => {
    const f = fixture(); const result = await observeSp1VerifierAtBlock({ transport: f.transport, address: verifier, blockHash });
    expect(result.facts).toMatchObject({ version: 'v6.1.0', verifierHash, proofSelector: selector, vkRoot: `0x${'aa'.repeat(32)}` });
    expect(result.raw.code).toBe(code); expect(f.reads.every((read) => read.blockHash === blockHash)).toBe(true);
  });

  it('observes explicit gateway route and detects frozen route or selector mismatch', async () => {
    const ok = await observeSp1GatewayRouteAtBlock({ transport: fixture().transport, gateway, proofSelector: selector, blockHash });
    expect(ok.facts).toMatchObject({ verifier, frozen: false, selectorMatchesVerifier: true, proofSelector: selector });
    const frozen = await observeSp1GatewayRouteAtBlock({ transport: fixture({ frozen: true }).transport, gateway, proofSelector: selector, blockHash });
    expect(frozen.facts.frozen).toBe(true);
    const mismatch = await observeSp1GatewayRouteAtBlock({ transport: fixture({ hash: `0x87654321${'00'.repeat(28)}` }).transport, gateway, proofSelector: selector, blockHash });
    expect(mismatch.facts.selectorMatchesVerifier).toBe(false);
  });

  it('fails closed for missing code, unconfigured route, invalid selector and unavailable route verifier', async () => {
    await expect(observeSp1VerifierAtBlock({ transport: fixture({ emptyVerifier: true }).transport, address: verifier, blockHash })).rejects.toThrow('SP1_VERIFIER_CODE_MISSING');
    await expect(observeSp1GatewayRouteAtBlock({ transport: fixture({ emptyGateway: true }).transport, gateway, proofSelector: selector, blockHash })).rejects.toThrow('SP1_GATEWAY_CODE_MISSING');
    await expect(observeSp1GatewayRouteAtBlock({ transport: fixture({ unconfigured: true }).transport, gateway, proofSelector: selector, blockHash })).rejects.toThrow('SP1_ROUTE_UNCONFIGURED');
    await expect(observeSp1GatewayRouteAtBlock({ transport: fixture({ emptyVerifier: true }).transport, gateway, proofSelector: selector, blockHash })).rejects.toThrow('SP1_ROUTE_VERIFIER_CODE_MISSING');
    await expect(observeSp1GatewayRouteAtBlock({ transport: fixture().transport, gateway, proofSelector: '0x1234' as Hex, blockHash })).rejects.toThrow('SP1_PROOF_SELECTOR_INVALID');
  });
});
