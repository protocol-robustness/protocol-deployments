import { decodeFunctionResult, encodeFunctionData, hexToBytes, type Abi, type Address, type Hex } from 'viem';
import { keccak256Hex } from '../artifacts/hash';
import type { BundleConsumer } from '../artifacts/bundle';
import { ConfigError } from '../errors';
import type { ResolvedSpec } from '../canonical';
import type { RpcTransport } from '../runtime/transport';
import { assertChainIdMatches } from '../validate/checks';
import { canonicalJson } from '../canonical-json';
import { resolveBindingValueAsync, type BindingScope } from './bindings';
import { assertLibraryBindingIntegrity, libraryReferenceIds, runtimeMatchesLinked, verifyBoundLibraries } from './engine';
import { artifactIdentityOf, type ExternalContractObservationV1 } from './record';

/** Verify external contract dependencies before any deployment transaction is sent. */
export async function verifyExternalContracts(
  spec: ResolvedSpec,
  bundle: BundleConsumer,
  transport: RpcTransport,
  deployer?: Address,
): Promise<ExternalContractObservationV1[]> {
  const dependencies = Object.entries(spec.externalContracts ?? {});
  if (dependencies.length === 0) return [];

  const chainId = await transport.getChainId();
  assertChainIdMatches({ chainId: spec.chain.chainId, environment: spec.environment }, chainId);
  const block = await transport.getBlock();
  const observations: ExternalContractObservationV1[] = [];
  const addresses = Object.fromEntries(dependencies.map(([logicalId, dependency]) => [logicalId, dependency.address as Address]));

  for (const [logicalId, dependency] of dependencies) {
    const contract = spec.contracts[logicalId];
    if (!contract || contract.deploymentKind !== 'external' || contract.externalAddress?.toLowerCase() !== dependency.address.toLowerCase()) {
      throw new ConfigError('EXTERNAL_CONTRACT_SPEC_MISMATCH', `External dependency '${logicalId}' is not consistently declared in the resolved spec`);
    }
    if (dependency.runtimeCodeKeccak256 && !(spec.deployment.bootstrapAssertions ?? []).some((assertion) => assertion.target === logicalId)) {
      throw new ConfigError('EXTERNAL_CONTRACT_ASSERTIONS_REQUIRED', `Runtime-pinned external dependency '${logicalId}' must have at least one live ABI assertion`);
    }
    const loaded = bundle.loadArtifact(contract.artifactSource, contract.artifact.package, contract.artifact.version, contract.artifactName);
    assertLibraryBindingIntegrity(contract, loaded.artifact.linkReferences, loaded.artifact.deployedLinkReferences, spec, bundle);
    await verifyBoundLibraries(contract, spec, bundle, transport, addresses);
    const code = await transport.getCode(dependency.address as Address, block.number);
    if (!code || code === '0x') throw new ConfigError('EXTERNAL_CONTRACT_CODE_MISSING', `No runtime code at external contract '${logicalId}' (${dependency.address})`);
    const observedRuntimeHash = `0x${keccak256Hex(hexToBytes(code as Hex))}`;
    const matchesPinnedRuntime = dependency.runtimeCodeKeccak256
      ? observedRuntimeHash.toLowerCase() === dependency.runtimeCodeKeccak256.toLowerCase()
      : runtimeMatchesLinked(loaded.artifact.deployedBytecode, code,
      loaded.artifact.deployedLinkReferences, loaded.artifact.immutableReferences, contract.libraryBindings,
      addresses, libraryReferenceIds(loaded.artifact.linkReferences, loaded.artifact.deployedLinkReferences));
    if (!matchesPinnedRuntime) {
      throw new ConfigError('EXTERNAL_CONTRACT_CODE_MISMATCH', dependency.runtimeCodeKeccak256
        ? `Runtime bytecode at external contract '${logicalId}' does not match the explicitly pinned runtime hash`
        : `Runtime bytecode at external contract '${logicalId}' does not match the pinned artifact`);
    }
    observations.push({
      logicalId,
      address: dependency.address as Address,
      artifact: artifactIdentityOf(contract),
      observedRuntimeCodeKeccak256: observedRuntimeHash,
      observedAt: { blockNumber: block.number.toString(), blockHash: block.hash },
    });
  }

  // Assertions on external dependencies are preflight gates: do not deploy
  // other contracts first and only discover later that the selected external
  // token/verifier lacks the required interface or identity.
  const externalIds = new Set(dependencies.map(([logicalId]) => logicalId));
  const scope: BindingScope = {
    addresses,
    externalAddresses: (spec.externalAddresses ?? {}) as Record<string, Address>,
    deployer,
    transport,
  };
  for (const assertion of spec.deployment.bootstrapAssertions ?? []) {
    if (!externalIds.has(assertion.target)) continue;
    const contract = spec.contracts[assertion.target]!;
    const entry = (contract.artifact.abi as Array<{ type?: string; name?: string }>).find(
      (item) => item.type === 'function' && item.name === assertion.function,
    );
    if (!entry) throw new ConfigError('UNKNOWN_BOOTSTRAP_FUNCTION', `Function '${assertion.function}' is not in ${contract.logicalId}'s pinned ABI`);
    const abi = [entry] as unknown as Abi;
    const args = await Promise.all(assertion.args.map((arg) => resolveBindingValueAsync(arg, scope)));
    const data = encodeFunctionData({ abi, functionName: assertion.function, args });
    const observed = decodeFunctionResult({
      abi,
      functionName: assertion.function,
      data: await transport.call({ to: addresses[assertion.target]!, data }, block.number),
    });
    const expected = typeof assertion.expected === 'object'
      ? await resolveBindingValueAsync(assertion.expected, scope)
      : assertion.expected;
    if (String(observed).toLowerCase() !== String(expected).toLowerCase()) {
      throw new ConfigError(
        'EXTERNAL_CONTRACT_ASSERTION_FAILED',
        `External dependency assertion '${assertion.id}' failed before deployment: expected ${String(expected)}, observed ${String(observed)}`,
      );
    }
  }

  return observations;
}
