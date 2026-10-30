import { createHash } from 'crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { verifyAndBindPrfProRataGenesis } from '../src/deployment/prf-pro-rata-genesis-binding';
import type { PrfGenesisSealPreflightEvidence, PrfGenesisSealResultEvidence } from '../src/deployment/prf-genesis-seal-preflight';

const sha = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');
const manifestRoot = `sha256:${'a'.repeat(64)}`;
const canonicalRoot = `sha256:${'b'.repeat(64)}`;
const genesisAddress = '0x1111111111111111111111111111111111111111';
const runtimeHashRef = `keccak256:${'c'.repeat(64)}`;
const runtimeHash = `0x${'c'.repeat(64)}`;
const receipt = {
  'transaction-hash': `0x${'d'.repeat(64)}`,
  'block-number': 42,
  'block-hash': `keccak256:${'e'.repeat(64)}`,
};

function evidence() {
  const artifact = {
    'genesis/schema': 'chain-instance-genesis.v1',
    'execution/chain-id': 31337,
    'control-plane': { address: genesisAddress, 'runtime-code-keccak256': runtimeHashRef },
  };
  const preflightOutput = JSON.stringify({
    schema: 'prf-chain-instance-seal-preflight.v2',
    qualification: 'approved-inputs-and-live-observations-verified',
    'manifest-root': manifestRoot,
    'source-tree-sha256': 'f'.repeat(64),
    'source-file-count': 1,
    'computed-root': canonicalRoot,
    artifact,
  });
  const preflight: PrfGenesisSealPreflightEvidence = {
    schema: 'prf-chain-instance-seal-preflight.v2',
    qualification: 'approved-inputs-and-live-observations-verified',
    manifestRoot,
    sourceTreeSha256: 'f'.repeat(64),
    computedRoot: canonicalRoot,
    sealCall: { from: '0x2222222222222222222222222222222222222222', target: genesisAddress, function: 'sealGenesis', args: [] },
    derivedArguments: [],
    observationBlocks: {},
    sourceFileCount: 1,
    verifierCommand: ['clojure'],
    inputs: [
      { role: 'preflight-request', path: 'request.edn', sha256: sha('{}') },
      { role: 'trusted-context', path: 'trusted.edn', sha256: sha('{}') },
    ],
    output: preflightOutput,
    outputSha256: sha(preflightOutput),
  };
  const sealOutput = JSON.stringify({
    schema: 'prf-chain-instance-seal-result.v1',
    qualification: 'seal-receipt-and-readback-verified',
    'manifest-root': manifestRoot,
    'chain-instance-genesis-root': canonicalRoot,
    receipt,
    artifact,
  });
  const sealResult: PrfGenesisSealResultEvidence = {
    schema: 'prf-chain-instance-seal-result.v1',
    qualification: 'seal-receipt-and-readback-verified',
    manifestRoot,
    chainInstanceGenesisRoot: canonicalRoot,
    receipt,
    preflightOutputSha256: preflight.outputSha256,
    verifierCommand: ['clojure'],
    inputs: [
      { role: 'preflight-request', path: 'request.edn', sha256: '1'.repeat(64) },
      { role: 'trusted-context', path: 'trusted.edn', sha256: '2'.repeat(64) },
      { role: 'preflight-verifier-output', path: 'captured-before-signing', sha256: preflight.outputSha256 },
    ],
    output: sealOutput,
    outputSha256: sha(sealOutput),
  };
  return { preflight, sealResult };
}

function bind(overrides: {
  preflight?: Partial<PrfGenesisSealPreflightEvidence>;
  expectedGenesisAddress?: string;
  expectedExecutionChainId?: number;
  expectedManifestRoot?: string;
  expectedGenesisRuntimeCodeHash?: string;
} = {}) {
  const base = evidence();
  const prfRoot = mkdtempSync(join(tmpdir(), 'prf-pro-rata-genesis-binding-'));
  mkdirSync(join(prfRoot, 'evidence'));
  writeFileSync(join(prfRoot, 'evidence', 'request.edn'), '{}');
  writeFileSync(join(prfRoot, 'evidence', 'trusted.edn'), '{}');
  try {
    return verifyAndBindPrfProRataGenesis({
      seal: {
        prfRoot,
        requestPath: 'evidence/request.edn',
        trustedContextPath: 'evidence/trusted.edn',
        rpcUrl: 'http://127.0.0.1:8545',
        genesisAddress: overrides.expectedGenesisAddress ?? genesisAddress,
        authorityAdapterAddress: '0x2222222222222222222222222222222222222222',
        expectedManifestRoot: overrides.expectedManifestRoot ?? manifestRoot,
        transactionHash: receipt['transaction-hash'],
      },
      preflight: { ...base.preflight, ...overrides.preflight },
      expectedExecutionChainId: overrides.expectedExecutionChainId ?? 31337,
      expectedGenesisRuntimeCodeHash: overrides.expectedGenesisRuntimeCodeHash ?? runtimeHash,
    }, (_command, args) => {
      expect(args).toContain('verify-seal-result');
      return { status: 0, stdout: base.sealResult.output };
    });
  } finally {
    rmSync(prfRoot, { recursive: true, force: true });
  }
}

describe('PRF sealed-genesis binding for pro-rata candidate', () => {
  it('uses the independently derived and sealed root for both constructor and operation preparation', () => {
    const result = bind();
    expect(result.genesisAddress).toBe(genesisAddress);
    expect(result.executionChainId).toBe(31337);
    expect(result.canonicalGenesisRoot).toBe(canonicalRoot);
    expect(result.constructorExpectedGenesisRoot).toBe(`0x${'b'.repeat(64)}`);
    expect(result.operationPreparationGenesisRoot).toBe(result.constructorExpectedGenesisRoot);
    expect(result.genesisRuntimeCodeHash).toBe(runtimeHash);
    expect(result.sealReceipt.transactionHash).toBe(receipt['transaction-hash']);
  });

  it('rejects wrong manifest, address, chain, or runtime identity', () => {
    expect(() => bind({ expectedManifestRoot: `sha256:${'9'.repeat(64)}` }))
      .toThrow();
    expect(() => bind({ expectedGenesisAddress: '0x3333333333333333333333333333333333333333' }))
      .toThrowError(expect.objectContaining({ code: 'PRF_PRO_RATA_GENESIS_BINDING_INVALID' }));
    expect(() => bind({ expectedExecutionChainId: 84532 }))
      .toThrowError(expect.objectContaining({ code: 'PRF_PRO_RATA_GENESIS_BINDING_INVALID' }));
    expect(() => bind({ expectedGenesisRuntimeCodeHash: `0x${'9'.repeat(64)}` }))
      .toThrowError(expect.objectContaining({ code: 'PRF_PRO_RATA_GENESIS_BINDING_INVALID' }));
  });

  it('rejects forged qualification labels, substituted roots, and modified retained output', () => {
    const base = evidence();
    expect(() => bind({ preflight: { qualification: 'verified' as never } }))
      .toThrowError(expect.objectContaining({ code: 'PRF_PRO_RATA_GENESIS_BINDING_INVALID' }));
    expect(() => bind({ preflight: { computedRoot: `sha256:${'9'.repeat(64)}` } }))
      .toThrow();
    expect(() => bind({ preflight: { output: base.preflight.output.replace(canonicalRoot, `sha256:${'9'.repeat(64)}`) } }))
      .toThrowError(expect.objectContaining({ code: 'PRF_PRO_RATA_GENESIS_BINDING_INVALID' }));
    expect(() => bind({ preflight: { inputs: base.preflight.inputs.slice(0, 1) } }))
      .toThrowError(expect.objectContaining({ code: 'PRF_PRO_RATA_GENESIS_BINDING_INVALID' }));
  });

  it('reruns PRF retained-evidence verification before returning deployment bindings', () => {
    const binding = bind();
    expect(binding.constructorExpectedGenesisRoot).toBe(binding.operationPreparationGenesisRoot);
    expect(binding.canonicalGenesisRoot).toBe(canonicalRoot);
    expect(binding.sealReceipt.transactionHash).toBe(receipt['transaction-hash']);
  });
});
