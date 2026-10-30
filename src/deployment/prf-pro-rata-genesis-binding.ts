import { createHash } from 'crypto';
import { canonicalJson } from '../canonical-json';
import { ConfigError } from '../errors';
import type {
  PrfGenesisSealPreflightInput,
  PrfGenesisSealPreflightEvidence,
  PrfGenesisSealResultEvidence,
} from './prf-genesis-seal-preflight';
import { verifyPrfGenesisSealResult } from './prf-genesis-seal-preflight';

export interface PrfProRataGenesisBinding {
  genesisAddress: string;
  executionChainId: number;
  canonicalGenesisRoot: string;
  constructorExpectedGenesisRoot: `0x${string}`;
  operationPreparationGenesisRoot: `0x${string}`;
  genesisRuntimeCodeHash: `0x${string}`;
  manifestRoot: string;
  preflightOutputSha256: string;
  sealResultOutputSha256: string;
  sealReceipt: { transactionHash: string; blockNumber: number; blockHash: string };
}

export type PrfProRataGenesisBindingRunner = (
  command: string,
  args: string[],
  options: { cwd: string; encoding: 'utf8' },
) => { status: number | null; error?: Error; stdout?: string; stderr?: string };

function fail(message: string, details: Record<string, unknown> = {}): never {
  throw new ConfigError('PRF_PRO_RATA_GENESIS_BINDING_INVALID', message, { details });
}

function digest(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Bind the standalone pro-rata candidate to the root produced by PRF's
 * canonical genesis derivation and verified seal-result gate. Call only with
 * evidence returned by verifyPrfGenesisSealPreflight and
 * verifyPrfGenesisSealResult. Both the Solidity constructor expectation and
 * the operation-preparation context are set from the same verified root.
 *
 * This function does not deploy contracts or independently replace PRF's
 * trusted-context approval and live JSON-RPC verification.
 */
function bindPrfProRataGenesis(input: {
  preflight: PrfGenesisSealPreflightEvidence;
  sealResult: PrfGenesisSealResultEvidence;
  expectedGenesisAddress: string;
  expectedExecutionChainId: number;
  expectedManifestRoot: string;
  expectedGenesisRuntimeCodeHash: string;
}): PrfProRataGenesisBinding {
  const { preflight, sealResult } = input;
  if (preflight.schema !== 'prf-chain-instance-seal-preflight.v2' ||
      preflight.qualification !== 'approved-inputs-and-live-observations-verified' ||
      sealResult.schema !== 'prf-chain-instance-seal-result.v1' ||
      sealResult.qualification !== 'seal-receipt-and-readback-verified') {
    return fail('Genesis evidence lacks the exact PRF verified preflight and seal-result profiles');
  }
  if (!/^[0-9a-f]{64}$/.test(preflight.outputSha256) || preflight.outputSha256 !== digest(preflight.output) ||
      !/^[0-9a-f]{64}$/.test(sealResult.outputSha256) || sealResult.outputSha256 !== digest(sealResult.output) ||
      sealResult.preflightOutputSha256 !== preflight.outputSha256) {
    return fail('Genesis preflight or seal-result output digest does not match retained evidence');
  }
  const resultInputs = sealResult.inputs;
  if (!Array.isArray(resultInputs) || resultInputs.length !== 3 ||
      resultInputs[2]?.role !== 'preflight-verifier-output' || resultInputs[2]?.sha256 !== preflight.outputSha256) {
    return fail('Genesis seal-result evidence is not bound to this exact preflight output');
  }
  const preflightInputs = preflight.inputs;
  if (!Array.isArray(preflightInputs) || preflightInputs.length !== 2 ||
      preflightInputs[0]?.role !== 'preflight-request' ||
      preflightInputs[1]?.role !== 'trusted-context' ||
      preflightInputs.some((item, index) => item.sha256 !== resultInputs[index]?.sha256)) {
    return fail('Genesis preflight inputs do not match the request and trusted-context artifacts rechecked by PRF');
  }

  let preflightOutput: Record<string, unknown>;
  let resultOutput: Record<string, unknown>;
  try {
    preflightOutput = JSON.parse(preflight.output) as Record<string, unknown>;
    resultOutput = JSON.parse(sealResult.output) as Record<string, unknown>;
  } catch {
    return fail('Retained PRF genesis verifier output is not valid JSON');
  }
  if (!isRecord(preflightOutput.artifact) || !isRecord(resultOutput.artifact) || !isRecord(resultOutput.receipt)) {
    return fail('PRF genesis verifier output is missing its artifact or seal receipt');
  }
  const artifact = preflightOutput.artifact;
  const resultArtifact = resultOutput.artifact;
  const controlPlane = isRecord(artifact) && isRecord(artifact['control-plane']) ? artifact['control-plane'] : undefined;
  const runtimeRef = controlPlane?.['runtime-code-keccak256'];
  const address = controlPlane?.address;
  const chainId = artifact && isRecord(artifact) ? artifact['execution/chain-id'] : undefined;
  const canonicalRoot = preflight.computedRoot;
  if (preflightOutput.schema !== preflight.schema ||
      preflightOutput.qualification !== preflight.qualification ||
      preflightOutput['source-tree-sha256'] !== preflight.sourceTreeSha256 ||
      preflightOutput['source-file-count'] !== preflight.sourceFileCount ||
      preflightOutput['manifest-root'] !== preflight.manifestRoot ||
      preflightOutput['computed-root'] !== canonicalRoot ||
      sealResult.manifestRoot !== preflight.manifestRoot ||
      preflight.manifestRoot !== input.expectedManifestRoot ||
      resultOutput.schema !== sealResult.schema ||
      resultOutput.qualification !== sealResult.qualification ||
      resultOutput['manifest-root'] !== sealResult.manifestRoot ||
      resultOutput['chain-instance-genesis-root'] !== sealResult.chainInstanceGenesisRoot ||
      sealResult.chainInstanceGenesisRoot !== canonicalRoot ||
      canonicalJson(artifact) !== canonicalJson(resultArtifact) ||
      canonicalJson(sealResult.receipt) !== canonicalJson(resultOutput.receipt)) {
    return fail('PRF preflight derivation and sealed readback do not agree on the same canonical genesis artifact and root');
  }
  if (typeof address !== 'string' || address.toLowerCase() !== input.expectedGenesisAddress.toLowerCase() ||
      typeof chainId !== 'number' || !Number.isSafeInteger(chainId) || chainId !== input.expectedExecutionChainId ||
      typeof runtimeRef !== 'string' || !/^keccak256:[0-9a-f]{64}$/.test(runtimeRef) ||
      !/^0x[0-9a-f]{64}$/.test(input.expectedGenesisRuntimeCodeHash) ||
      `0x${runtimeRef.slice('keccak256:'.length)}` !== input.expectedGenesisRuntimeCodeHash) {
    return fail('Verified genesis evidence does not match the expected address, execution chain, and runtime identity', {
      observedAddress: address,
      expectedGenesisAddress: input.expectedGenesisAddress,
      observedExecutionChainId: chainId,
      expectedExecutionChainId: input.expectedExecutionChainId,
      runtimeRef,
    });
  }
  if (!/^sha256:[0-9a-f]{64}$/.test(canonicalRoot) || !/^sha256:[0-9a-f]{64}$/.test(preflight.manifestRoot)) {
    return fail('Canonical genesis or manifest root is not a lowercase SHA-256 reference');
  }
  const receipt = sealResult.receipt as Record<string, unknown> | undefined;
  const transactionHash = receipt?.['transaction-hash'];
  const blockHash = receipt?.['block-hash'];
  const blockNumber = receipt?.['block-number'];
  if (typeof transactionHash !== 'string' || !/^0x[0-9a-fA-F]{64}$/.test(transactionHash) ||
      typeof blockHash !== 'string' || !/^keccak256:[0-9a-f]{64}$/.test(blockHash) ||
      typeof blockNumber !== 'number' || !Number.isSafeInteger(blockNumber) || blockNumber <= 0) {
    return fail('Verified genesis seal receipt lacks canonical transaction and block identity');
  }

  const rootBytes32 = `0x${canonicalRoot.slice('sha256:'.length)}` as `0x${string}`;
  return {
    genesisAddress: address.toLowerCase(),
    executionChainId: chainId,
    canonicalGenesisRoot: canonicalRoot,
    constructorExpectedGenesisRoot: rootBytes32,
    operationPreparationGenesisRoot: rootBytes32,
    genesisRuntimeCodeHash: `0x${runtimeRef.slice('keccak256:'.length)}`,
    manifestRoot: preflight.manifestRoot,
    preflightOutputSha256: preflight.outputSha256,
    sealResultOutputSha256: sealResult.outputSha256,
    sealReceipt: { transactionHash: transactionHash.toLowerCase(), blockNumber, blockHash },
  };
}

/**
 * Re-run PRF's canonical seal-result verifier, then construct the exact
 * candidate binding consumed by its Solidity constructor and operation
 * preparation. This is the preferred operational entry point; it does not
 * accept a caller-provided "verified" label as proof.
 */
export function verifyAndBindPrfProRataGenesis(input: {
  seal: Omit<PrfGenesisSealPreflightInput, 'expectedCall'> & { transactionHash: string };
  preflight: PrfGenesisSealPreflightEvidence;
  expectedExecutionChainId: number;
  expectedGenesisRuntimeCodeHash: string;
}, run?: PrfProRataGenesisBindingRunner): PrfProRataGenesisBinding {
  const sealResult = verifyPrfGenesisSealResult({
    ...input.seal,
    expectedManifestRoot: input.seal.expectedManifestRoot,
    expectedGenesisRoot: input.preflight.computedRoot,
    preflightOutput: input.preflight.output,
  }, run);
  return bindPrfProRataGenesis({
    preflight: input.preflight,
    sealResult,
    expectedGenesisAddress: input.seal.genesisAddress,
    expectedExecutionChainId: input.expectedExecutionChainId,
    expectedManifestRoot: input.seal.expectedManifestRoot,
    expectedGenesisRuntimeCodeHash: input.expectedGenesisRuntimeCodeHash,
  });
}
