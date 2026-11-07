import {
  decodeFunctionResult, encodeFunctionData, keccak256, parseAbi, toFunctionSelector,
  type Address, type Hex,
} from 'viem';
import { createHash } from 'crypto';
import { RpcTransport } from '../runtime/transport';

export const sp1VerifierObservationAbi = parseAbi([
  'function VERSION() view returns (string)',
  'function VERIFIER_HASH() view returns (bytes32)',
  'function VK_ROOT() view returns (bytes32)',
]);
export const sp1GatewayObservationAbi = parseAbi([
  'function routes(bytes4 selector) view returns (address verifier, bool frozen)',
]);
const ZERO = '0x0000000000000000000000000000000000000000';

async function pinnedCode(transport: RpcTransport, address: Address, blockHash: Hex, label: string) {
  const code = await transport.getCodeAtBlockHash(address, blockHash);
  if (!code || code === '0x') throw new Error(`${label}_CODE_MISSING`);
  return { code, hash: keccak256(code) };
}

async function call<T>(transport: RpcTransport, abi: typeof sp1VerifierObservationAbi | typeof sp1GatewayObservationAbi, to: Address, functionName: string, args: readonly unknown[], blockHash: Hex): Promise<T> {
  const data = encodeFunctionData({ abi: abi as any, functionName: functionName as any, args: args as any });
  const raw = await transport.callAtBlockHash({ to, data }, blockHash);
  return decodeFunctionResult({ abi: abi as any, functionName: functionName as any, data: raw }) as T;
}

/** Observe the direct SP1 verifier selected by the pinned PRF release. */
export async function observeSp1VerifierAtBlock(input: { transport: RpcTransport; address: Address; blockHash: Hex }) {
  const { code, hash } = await pinnedCode(input.transport, input.address, input.blockHash, 'SP1_VERIFIER');
  const [version, verifierHash, vkRoot] = await Promise.all([
    call<string>(input.transport, sp1VerifierObservationAbi, input.address, 'VERSION', [], input.blockHash),
    call<Hex>(input.transport, sp1VerifierObservationAbi, input.address, 'VERIFIER_HASH', [], input.blockHash),
    call<Hex>(input.transport, sp1VerifierObservationAbi, input.address, 'VK_ROOT', [], input.blockHash),
  ]);
  if (!/^v\d+\.\d+\.\d+$/.test(version)) throw new Error(`SP1_VERIFIER_VERSION_INVALID:${version}`);
  return {
    method: 'block-hash-pinned SP1Verifier.VERSION + VERIFIER_HASH + VK_ROOT',
    parameters: { selectors: Object.fromEntries(sp1VerifierObservationAbi.map((item) => [item.name, toFunctionSelector(item)])) },
    raw: { code, version, verifierHash, vkRoot },
    facts: { runtimeCodeHash: hash, runtimeBytecodeSha256: `0x${createHash('sha256').update(Buffer.from(code.slice(2), 'hex')).digest('hex')}`, version, verifierHash: verifierHash.toLowerCase(), proofSelector: `0x${verifierHash.slice(2, 10).toLowerCase()}`, vkRoot: vkRoot.toLowerCase() },
  };
}

/** Observe one explicitly selected SP1 gateway route. Never chooses a selector. */
export async function observeSp1GatewayRouteAtBlock(input: { transport: RpcTransport; gateway: Address; proofSelector: Hex; blockHash: Hex }) {
  if (!/^0x[0-9a-fA-F]{8}$/.test(input.proofSelector)) throw new Error('SP1_PROOF_SELECTOR_INVALID');
  const { code, hash } = await pinnedCode(input.transport, input.gateway, input.blockHash, 'SP1_GATEWAY');
  const [verifier, frozen] = await call<readonly [Address, boolean]>(input.transport, sp1GatewayObservationAbi, input.gateway, 'routes', [input.proofSelector], input.blockHash);
  if (!/^0x[0-9a-fA-F]{40}$/.test(verifier) || verifier.toLowerCase() === ZERO) throw new Error('SP1_ROUTE_UNCONFIGURED');
  const { code: verifierCode, hash: verifierCodeHash } = await pinnedCode(input.transport, verifier, input.blockHash, 'SP1_ROUTE_VERIFIER');
  const verifierHash = await call<Hex>(input.transport, sp1VerifierObservationAbi, verifier, 'VERIFIER_HASH', [], input.blockHash);
  const expectedSelector = `0x${verifierHash.slice(2, 10)}`.toLowerCase();
  const selectorMatchesVerifier = expectedSelector === input.proofSelector.toLowerCase();
  return {
    method: 'block-hash-pinned SP1VerifierGateway.routes(bytes4) + routed verifier code and VERIFIER_HASH',
    parameters: { proofSelector: input.proofSelector.toLowerCase(), routeSelector: toFunctionSelector(sp1GatewayObservationAbi[0]!) },
    raw: { gatewayCode: code, verifier: verifier.toLowerCase(), frozen, verifierCode, verifierHash },
    facts: { gatewayCodeHash: hash, proofSelector: input.proofSelector.toLowerCase(), verifier: verifier.toLowerCase(), verifierCodeHash, verifierHash: verifierHash.toLowerCase(), expectedProofSelector: expectedSelector, selectorMatchesVerifier, frozen },
  };
}
