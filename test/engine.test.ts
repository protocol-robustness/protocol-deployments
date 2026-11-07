import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getContractAddress, keccak256, parseTransaction } from 'viem';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { createHash } from 'crypto';
import { BundleConsumer, FixtureBundleLocator } from '../src/artifacts/bundle';
import { RpcTransport } from '../src/runtime/transport';
import { PrivateKeySigner } from '../src/runtime/signer';
import { AnvilRuntime } from '../src/runtime/anvil';
import { deployContract, recoverDeploymentAttempt, verifyBoundLibraries, verifyRecordedDeployment } from '../src/deployment/engine';
import { verifyStageOutputDeploymentFact } from '../src/deployment/stage-output-live';
import { canonicalJson } from '../src/canonical-json';
import type { ResolvedSpec, ResolvedContract } from '../src/canonical';
import {
  emptyRecord,
  saveRecord,
  loadRecord,
  artifactIdentityOf,
  type DeploymentRecord,
} from '../src/deployment/record';

const DEV_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
let port = 18600;

function shaStr(s: string): string {
  return createHash('sha256').update(s, 'utf8').digest('hex');
}
function bcHash(bc: string): string {
  return shaStr(bc.replace(/^0x/, '').toLowerCase());
}

describe('Phase C — deployment engine + deployment record', () => {
  let root: string;
  let bundle: BundleConsumer;
  let anvil: AnvilRuntime;
  let transport: RpcTransport;
  let signer: PrivateKeySigner;

  beforeEach(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'pd-engine-'));
    const pkgDir = path.join(root, '@test', 'pkg');
    fs.mkdirSync(path.join(pkgDir, 'artifacts'), { recursive: true });

    const t = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'T.json'), 'utf8'));
    const libraryPlaceholder = '__$1234567890123456789012345678901234$__';
    const linked = {
      name: 'Linked', contractName: 'Linked', fullyQualifiedName: 'contracts/Linked.sol:Linked',
      sourcePath: 'contracts/Linked.sol', abi: [],
      bytecode: `0x73${libraryPlaceholder}6000526014600cf3`, deployedBytecode: `0x${libraryPlaceholder}`,
      linkReferences: { 'T.sol': { T: [{ start: 1, length: 20 }] } },
      deployedLinkReferences: { 'T.sol': { T: [{ start: 0, length: 20 }] } },
      immutableReferences: {},
    };
    const fileBuf = Buffer.from(JSON.stringify(t), 'utf8');
    const linkedFileBuf = Buffer.from(JSON.stringify(linked), 'utf8');
    fs.writeFileSync(path.join(pkgDir, 'artifacts', 'T.json'), fileBuf);
    fs.writeFileSync(path.join(pkgDir, 'artifacts', 'Linked.json'), linkedFileBuf);
    const manifest = {
      schemaVersion: 1,
      packageName: '@test/pkg',
      bundleVersion: '1.0.0',
      source: { repository: 'test/repo', commit: 'abc', commitSource: 'git', commitOverride: false, dirty: false },
      build: { artifactSource: 'forge', profile: 'default', compiler: { name: 'solc', version: '0.8.26' }, settings: { evmVersion: 'osaka', optimizerRuns: 200, viaIR: false } },
      artifacts: {
        T: {
          contractName: 'T',
          sourcePath: 'T.sol',
          scopeHint: 'sew',
          category: 'core',
          artifactFile: 'artifacts/T.json',
          abiSha256: shaStr(canonicalJson(t.abi)),
          creationBytecodeSha256: bcHash(t.bytecode),
          runtimeBytecodeSha256: bcHash(t.deployedBytecode),
          fileSha256: shaStr(fileBuf.toString()),
          hasLinkReferences: false,
          hasDeployedLinkReferences: false,
        },
        Linked: {
          contractName: 'Linked', fullyQualifiedName: 'contracts/Linked.sol:Linked',
          sourcePath: 'contracts/Linked.sol', artifactFile: 'artifacts/Linked.json',
          abiSha256: shaStr(canonicalJson(linked.abi)),
          creationBytecodeSha256: bcHash(linked.bytecode),
          runtimeBytecodeSha256: bcHash(linked.deployedBytecode),
          fileSha256: shaStr(linkedFileBuf.toString()),
          hasLinkReferences: true, hasDeployedLinkReferences: true,
        },
      },
    };
    const bundleRoot = shaStr(canonicalJson(manifest));
    fs.writeFileSync(path.join(pkgDir, 'manifest.json'), JSON.stringify({ ...manifest, bundleRoot }));

    bundle = new BundleConsumer(new FixtureBundleLocator(root));
    anvil = new AnvilRuntime({ port: port++, chainId: 31337, silent: true });
    await anvil.start();
    transport = anvil.rpc;
    signer = new PrivateKeySigner(DEV_KEY, anvil.url);
  });

  afterEach(async () => {
    await anvil.stop().catch(() => {});
    fs.rmSync(root, { recursive: true, force: true });
  });

  function makeSpec(params: Array<{ name: string; value: string | number | boolean }>): ResolvedSpec {
    const contract: ResolvedContract = {
      logicalId: ':t',
      scope: 'sew',
      artifactSource: 'src',
      artifactName: 'T',
      artifact: {
        source: 'src',
        package: '@test/pkg',
        version: '1.0.0',
        sourceRepo: 'test/repo',
        sourceCommit: 'abc',
        artifactName: 'T',
        artifactPath: 'artifacts/T.json',
        fileSha256: '0'.repeat(64),
        abiSha256: '0'.repeat(64),
        creationBytecodeSha256: '0'.repeat(64),
        deployedBytecodeSha256: '0'.repeat(64),
        abi: JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'T.json'), 'utf8')).abi,
      },
      parameters: params.map((p) => ({
        name: p.name,
        value: p.value,
        mutability: 'immutable',
        overriddenByEnv: false,
        valueSource: 'architecture',
      })),
      relationships: [],
      deploymentOrder: 0,
      deploymentKind: 'deployment',
      governedByGroups: [],
    };
    return {
      specVersion: 1,
      environment: 'test',
      chain: { logicalRole: 'local', chainId: 31337, source: 'test' },
      artifacts: {},
      contracts: { ':t': contract },
      governance: { governors: [], lanes: [], groups: [] },
      verification: { applications: [], profiles: [], verifierInstances: {} },
      deployment: { steps: [{ logicalId: ':t', order: 0, dependsOn: [] }] },
      intended: { chainId: 31337, contracts: {} },
    };
  }

  it('deploys a contract with constructor args and verifies runtime code', async () => {
    const spec = makeSpec([
      { name: '_v', value: 42 },
      { name: '_flag', value: true },
    ]);
    const deployer = await signer.getAddress();
    const pendingNonce = await transport.getTransactionCount(deployer, 'pending');
    const predictedAddress = getContractAddress({ from: deployer, nonce: BigInt(pendingNonce) });
    const res = await deployContract({ spec, logicalId: ':t', bundle, transport, signer });
    expect(res.mode).toBe('create');
    expect(res.address.toLowerCase()).toBe(predictedAddress.toLowerCase());
    // runtime code verified (engine throws if mismatch); also confirm code present
    expect(await transport.getCode(res.address)).not.toBe('0x');
    // constructor arg applied: storage slot 0 == 42, slot 1 == 1 (true)
    const slot0 = (await transport.getStorageAt(res.address, 0n)) ?? '0x';
    expect(BigInt(slot0)).toBe(42n);
    const slot1 = (await transport.getStorageAt(res.address, 1n)) ?? '0x';
    expect(BigInt(slot1)).toBe(1n);
  }, 60000);

  it('fails before signing if the pending CREATE nonce changes during preflight', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    const deployer = await signer.getAddress();
    const pendingNonce = await transport.getTransactionCount(deployer, 'pending');
    vi.spyOn(transport, 'getTransactionCount')
      .mockResolvedValueOnce(pendingNonce)
      .mockResolvedValueOnce(pendingNonce + 1);
    const signSpy = vi.spyOn(signer, 'signTransaction');

    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer }))
      .rejects.toMatchObject({ code: 'DEPLOY_NONCE_DRIFT' });
    expect(signSpy).not.toHaveBeenCalled();
  }, 60000);

  it('rejects a successful CREATE receipt at an address other than the nonce prediction', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    const mismatchedTransport = Object.create(transport) as RpcTransport;
    const getReceipt = transport.getTransactionReceipt.bind(transport);
    mismatchedTransport.getTransactionReceipt = async (hash) => {
      const receipt = await getReceipt(hash);
      return receipt ? { ...receipt, contractAddress: `0x${'99'.repeat(20)}` as `0x${string}` } : null;
    };

    await expect(deployContract({ spec, logicalId: ':t', bundle, transport: mismatchedTransport, signer }))
      .rejects.toMatchObject({ code: 'DEPLOY_ADDRESS_MISMATCH' });
  }, 60000);

  it('links creation bytecode and verifies the exact linked runtime address', async () => {
    const base = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    const library = { ...base.contracts[':t']!, logicalId: ':library', deploymentOrder: 0 };
    const linkedArtifact = bundle.bindArtifact('src', '@test/pkg', '1.0.0', 'Linked');
    const linkedContract: ResolvedContract = {
      ...library,
      logicalId: ':linked', artifactName: 'Linked', artifact: linkedArtifact,
      parameters: [], constructorBindings: undefined, deploymentOrder: 1,
      libraryBindings: { 'T.sol:T': ':library' },
      relationships: [{ key: 'dependsOn', target: ':library' }],
    };
    const spec: ResolvedSpec = {
      ...base,
      contracts: { ':library': library, ':linked': linkedContract },
      deployment: { steps: [
        { logicalId: ':library', order: 0, dependsOn: [] },
        { logicalId: ':linked', order: 1, dependsOn: [':library'] },
      ] },
    };
    const deployedLibrary = await deployContract({ spec, logicalId: ':library', bundle, transport, signer });
    const substitutedSpec: ResolvedSpec = {
      ...spec,
      contracts: { ...spec.contracts, ':library': { ...library, artifactName: 'Linked', artifact: linkedArtifact } },
    };
    await expect(deployContract({ spec: substitutedSpec, logicalId: ':linked', bundle, transport, signer,
      resolvedAddresses: { ':library': deployedLibrary.address } })).rejects.toMatchObject({ code: 'LIBRARY_ARTIFACT_IDENTITY_MISMATCH' });
    const deployedLinked = await deployContract({ spec, logicalId: ':linked', bundle, transport, signer,
      resolvedAddresses: { ':library': deployedLibrary.address } });
    expect(await transport.getCode(deployedLinked.address)).toBe(deployedLibrary.address.toLowerCase());
    await expect(verifyRecordedDeployment({ logicalId: ':linked', address: deployedLinked.address,
      transactionHash: deployedLinked.transactionHash, blockNumber: deployedLinked.blockNumber.toString(),
      spec, bundle, transport, resolvedAddresses: { ':library': deployedLibrary.address } })).resolves.toBeUndefined();
    await expect(verifyBoundLibraries(linkedContract, spec, bundle, transport,
      { ':library': '0x0000000000000000000000000000000000000123' }))
      .rejects.toMatchObject({ code: 'LIBRARY_RUNTIME_MISSING' });
    await expect(verifyBoundLibraries(linkedContract, spec, bundle, transport,
      { ':library': deployedLinked.address }))
      .rejects.toMatchObject({ code: 'LIBRARY_RUNTIME_MISMATCH' });
    const linkedBlock = await transport.getBlock(deployedLinked.blockNumber);
    await expect(verifyStageOutputDeploymentFact({
      logicalId: ':linked',
      value: {
        logicalId: ':linked', address: deployedLinked.address, transactionHash: deployedLinked.transactionHash,
        blockNumber: deployedLinked.blockNumber.toString(), blockHash: linkedBlock.hash,
        runtimeBytecodeSha256: linkedContract.artifact.deployedBytecodeSha256,
        artifact: artifactIdentityOf(linkedContract),
      },
      contract: linkedContract, expectedArtifact: artifactIdentityOf(linkedContract), bundle, transport,
      expectedChainId: 31337, resolvedAddresses: { ':library': deployedLibrary.address }, allContracts: spec.contracts,
    })).resolves.toBe(true);
  }, 60000);

  it('revalidates receipt identity and current runtime code before resuming a prior deployment', async () => {
    const spec = makeSpec([
      { name: '_v', value: 42 },
      { name: '_flag', value: true },
    ]);
    const res = await deployContract({ spec, logicalId: ':t', bundle, transport, signer });
    await expect(verifyRecordedDeployment({
      logicalId: ':t', address: res.address, transactionHash: res.transactionHash,
      blockNumber: res.blockNumber.toString(), spec, bundle, transport,
    })).resolves.toBeUndefined();
    await expect(verifyRecordedDeployment({
      logicalId: ':t', address: res.address, transactionHash: res.transactionHash,
      blockNumber: '999999', spec, bundle, transport,
    })).rejects.toMatchObject({ code: 'RESUME_BLOCK_MISMATCH' });
    await expect(verifyRecordedDeployment({
      logicalId: ':t', address: res.address, transactionHash: `0x${'00'.repeat(32)}` as `0x${string}`,
      blockNumber: res.blockNumber.toString(), spec, bundle, transport,
    })).rejects.toMatchObject({ code: 'RESUME_RECEIPT_MISMATCH' });
  }, 60000);

  it('recovers a crash after durable signing intent by rebroadcasting the exact signed transaction', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    let prepared: { transactionHash: `0x${string}`; signedTransaction: `0x${string}` } | undefined;
    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer,
      onTransition: async (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
          throw new Error('simulated process interruption before broadcast');
        }
      },
    })).rejects.toThrow('simulated process interruption');
    expect(prepared).toBeDefined();
    const recovered = await recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer, ...prepared! });
    expect(await transport.getCode(recovered.address)).not.toBe('0x');
    expect((await transport.getTransactionReceipt(recovered.transactionHash))?.status).toBe('success');
  }, 60000);

  it('creates one operator-priced deployment replacement and journals it before broadcast', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    let prepared: { transactionHash: `0x${string}`; signedTransaction: `0x${string}`; preparedAtBlock?: bigint } | undefined;
    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer,
      onTransition: async (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction!, preparedAtBlock: transition.preparedAtBlock };
          throw new Error('simulated interruption before broadcast');
        }
      },
    })).rejects.toThrow('simulated interruption');
    const original = parseTransaction(prepared!.signedTransaction);
    const fees = { maxFeePerGas: (original.maxFeePerGas ?? 1n) + 200_000_000_000n,
      maxPriorityFeePerGas: (original.maxPriorityFeePerGas ?? 1n) + 20_000_000_000n };
    const events: Array<{ status: string; transactionHash: string; signedTransaction?: string; replacesTransactionHash?: string }> = [];
    const recovered = await recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer, ...prepared!, fees,
      onTransition: async (transition) => { events.push(transition); },
    });
    const replacement = events[0]!;
    expect(replacement.status).toBe('prepared');
    expect(replacement.replacesTransactionHash).toBe(prepared!.transactionHash);
    expect(replacement.signedTransaction).toBeDefined();
    const parsedReplacement = parseTransaction(replacement.signedTransaction as `0x${string}`);
    expect(parsedReplacement.nonce).toBe(original.nonce);
    expect(parsedReplacement.gas).toBe(original.gas);
    expect(parsedReplacement.data).toBe(original.data);
    expect(parsedReplacement.maxFeePerGas).toBe(fees.maxFeePerGas);
    expect(parsedReplacement.maxPriorityFeePerGas).toBe(fees.maxPriorityFeePerGas);
    expect(recovered.transactionHash).toBe(replacement.transactionHash);
    expect(await transport.getCode(recovered.address)).not.toBe('0x');
  }, 60000);

  it('rejects fixed replacement fees that do not exceed the saved attempt', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    let prepared: { transactionHash: `0x${string}`; signedTransaction: `0x${string}` } | undefined;
    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer,
      onTransition: async (transition) => {
        if (transition.status === 'prepared') { prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! }; throw new Error('stop'); }
      },
    })).rejects.toThrow('stop');
    const original = parseTransaction(prepared!.signedTransaction);
    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer, ...prepared!,
      fees: { maxFeePerGas: original.maxFeePerGas!, maxPriorityFeePerGas: original.maxPriorityFeePerGas! },
    })).rejects.toMatchObject({ code: 'DEPLOY_REPLACEMENT_FEE_INVALID' });
  }, 60000);

  it('fails closed on an included reverted deployment attempt without rebroadcasting', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    let prepared: { transactionHash: `0x${string}`; signedTransaction: `0x${string}`; preparedAtBlock?: bigint } | undefined;
    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer,
      onTransition: async (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction!, preparedAtBlock: transition.preparedAtBlock };
          throw new Error('simulated interruption before broadcast');
        }
      },
    })).rejects.toThrow('simulated interruption');
    const revertedTransport = Object.create(transport) as RpcTransport;
    revertedTransport.getTransactionReceipt = async (hash) => hash.toLowerCase() === prepared!.transactionHash.toLowerCase()
      ? { transactionHash: hash, status: 'reverted', blockNumber: 14n, blockHash: `0x${'aa'.repeat(32)}` } as never
      : transport.getTransactionReceipt(hash);
    const sendSpy = vi.spyOn(revertedTransport, 'sendRawTransaction');

    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport: revertedTransport, signer,
      transactionHash: prepared!.transactionHash, signedTransaction: prepared!.signedTransaction,
      preparedAtBlock: prepared!.preparedAtBlock,
    })).rejects.toMatchObject({ code: 'DEPLOY_REVERTED' });
    expect(sendSpy).not.toHaveBeenCalled();
  }, 60000);

  it('reconciles a lost submission response by querying the locally computed transaction hash', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    const uncertainTransport = Object.create(transport) as RpcTransport;
    uncertainTransport.sendRawTransaction = async (raw) => {
      await transport.sendRawTransaction(raw);
      throw new Error('simulated lost RPC response');
    };
    const deployment = await deployContract({ spec, logicalId: ':t', bundle, transport: uncertainTransport, signer });
    expect((await transport.getTransactionReceipt(deployment.transactionHash))?.status).toBe('success');
  }, 60000);

  it('fails closed when another transaction consumes the persisted attempt nonce', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    let prepared: { transactionHash: `0x${string}`; signedTransaction: `0x${string}` } | undefined;
    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer,
      onTransition: async (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
          throw new Error('simulated interruption');
        }
      },
    })).rejects.toThrow('simulated interruption');
    const address = await signer.getAddress();
    const replacement = await signer.signTransaction({ chainId: 31337, to: address, value: 0n, nonce: 0,
      gas: 21000n, maxFeePerGas: 10_000_000_000n, maxPriorityFeePerGas: 1_000_000_000n });
    const replacementHash = await transport.sendRawTransaction(replacement);
    expect((await transport.getTransactionReceipt(replacementHash))?.status).toBe('success');
    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer, ...prepared! }))
      .rejects.toMatchObject({ code: 'DEPLOY_ATTEMPT_NONCE_CONFLICT' });
  }, 60000);

  it('accepts an included same-call replacement and verifies its deployed runtime', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    let prepared: { transactionHash: `0x${string}`; signedTransaction: `0x${string}`; preparedAtBlock?: bigint } | undefined;
    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer,
      onTransition: async (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction!, preparedAtBlock: transition.preparedAtBlock };
          throw new Error('simulated interruption before broadcast');
        }
      },
    })).rejects.toThrow('simulated interruption');
    const parsed = parseTransaction(prepared!.signedTransaction);
    const replacementRaw = await signer.signTransaction({ chainId: parsed.chainId!, data: parsed.data!, nonce: parsed.nonce!, gas: parsed.gas!,
      maxFeePerGas: (parsed.maxFeePerGas ?? 1_000_000_000n) + 100_000_000_000n,
      maxPriorityFeePerGas: (parsed.maxPriorityFeePerGas ?? 100_000_000n) + 10_000_000_000n });
    const replacementHash = await transport.sendRawTransaction(replacementRaw);
    const replacementReceipt = await transport.getTransactionReceipt(replacementHash);
    expect(replacementReceipt?.status).toBe('success');
    expect(prepared!.preparedAtBlock).toBeDefined();
    expect(await transport.getBlockTransactionHashes(replacementReceipt!.blockNumber)).toContain(replacementHash);
    expect((await transport.getTransaction(replacementHash))?.nonce).toBe(parsed.nonce);
    expect(await transport.findTransactionByNonce({ address: await signer.getAddress(), nonce: parsed.nonce!, fromBlock: prepared!.preparedAtBlock! })).toMatchObject({ hash: replacementHash });
    const recovered = await recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer,
      transactionHash: prepared!.transactionHash, signedTransaction: prepared!.signedTransaction,
      preparedAtBlock: prepared!.preparedAtBlock,
    });
    expect(recovered.transactionHash).toBe(replacementHash);
    expect(await transport.getCode(recovered.address)).not.toBe('0x');
  }, 60000);

  it('rejects a persisted raw transaction whose hash does not match its journal entry', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer,
      transactionHash: `0x${'11'.repeat(32)}`, signedTransaction: '0xab' as `0x${string}`,
    })).rejects.toMatchObject({ code: 'DEPLOY_ATTEMPT_HASH_MISMATCH' });
  });

  it('does not re-sign an older uncertain attempt when its raw bytes are unavailable', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer,
      transactionHash: `0x${'22'.repeat(32)}`,
    })).rejects.toMatchObject({ code: 'DEPLOY_ATTEMPT_RAW_MISSING' });
  });

  it('authenticates the intended creation call before resuming a visible legacy transaction', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    const address = await signer.getAddress();
    const raw = await signer.signTransaction({ chainId: 31337, to: address, value: 0n, nonce: 0, gas: 21000n,
      maxFeePerGas: 1_000_000_000n, maxPriorityFeePerGas: 100_000_000n });
    const hash = await transport.sendRawTransaction(raw);
    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer, transactionHash: hash }))
      .rejects.toMatchObject({ code: 'DEPLOY_ATTEMPT_CALL_MISMATCH' });
  }, 60000);

  it('rejects undecodable or differently signed persisted transactions before rebroadcast', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    const malformed = '0xab' as `0x${string}`;
    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer,
      transactionHash: keccak256(malformed), signedTransaction: malformed,
    })).rejects.toMatchObject({ code: 'DEPLOY_ATTEMPT_UNDECODABLE' });
    const otherSigner = new PrivateKeySigner(`0x${'12'.repeat(32)}` as `0x${string}`, anvil.url);
    const signedTransaction = await otherSigner.signTransaction({ chainId: 31337, to: await otherSigner.getAddress(), value: 0n,
      nonce: 0, gas: 21000n, maxFeePerGas: 1_000_000_000n, maxPriorityFeePerGas: 100_000_000n });
    await expect(recoverDeploymentAttempt({ spec, logicalId: ':t', bundle, transport, signer,
      transactionHash: keccak256(signedTransaction), signedTransaction,
    })).rejects.toMatchObject({ code: 'DEPLOY_ATTEMPT_SENDER_MISMATCH' });
  }, 60000);

  it('rejects a recorded deployment whose receipt block is no longer canonical', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    const deployment = await deployContract({ spec, logicalId: ':t', bundle, transport, signer });
    const originalGetBlock = transport.getBlock.bind(transport);
    const canonicalSpy = vi.spyOn(transport, 'getBlock').mockImplementation(async (blockNumber) => {
      if (blockNumber === deployment.blockNumber) return { number: blockNumber, hash: `0x${'99'.repeat(32)}` as `0x${string}` };
      return originalGetBlock(blockNumber);
    });
    await expect(verifyRecordedDeployment({ logicalId: ':t', address: deployment.address,
      transactionHash: deployment.transactionHash, blockNumber: deployment.blockNumber.toString(), spec, bundle, transport,
    })).rejects.toMatchObject({ code: 'RESUME_REORGED_BLOCK' });
    canonicalSpy.mockRestore();
  }, 60000);

  it('authenticates a prior deployment output against a real local receipt and runtime', async () => {
    const spec = makeSpec([
      { name: '_v', value: 42 },
      { name: '_flag', value: true },
    ]);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, '@test', 'pkg', 'manifest.json'), 'utf8'));
    const contract = spec.contracts[':t']!;
    Object.assign(contract.artifact, {
      abiSha256: manifest.artifacts.T.abiSha256,
      creationBytecodeSha256: manifest.artifacts.T.creationBytecodeSha256,
      deployedBytecodeSha256: manifest.artifacts.T.runtimeBytecodeSha256,
    });
    const deployment = await deployContract({ spec, logicalId: ':t', bundle, transport, signer });
    const expectedArtifact = artifactIdentityOf(contract);
    const receipt = await transport.getTransactionReceipt(deployment.transactionHash);
    const block = await transport.getBlock(deployment.blockNumber);
    expect(receipt?.status).toBe('success');
    const value = {
      logicalId: ':t',
      address: deployment.address,
      transactionHash: deployment.transactionHash,
      blockNumber: deployment.blockNumber.toString(),
      blockHash: block.hash,
      runtimeBytecodeSha256: expectedArtifact.runtimeBytecodeSha256,
      artifact: expectedArtifact,
    };
    await expect(verifyStageOutputDeploymentFact({
      logicalId: ':t', value, contract, expectedArtifact, bundle, transport, expectedChainId: 31337,
    })).resolves.toBe(true);
    await expect(verifyStageOutputDeploymentFact({
      logicalId: ':t', value: { ...value, address: `0x${'99'.repeat(20)}` }, contract,
      expectedArtifact, bundle, transport, expectedChainId: 31337,
    })).resolves.toBe(false);
  }, 60000);

  it('rejects deployment when a constructor arg is unresolvable', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }]); // missing _flag
    try {
      await deployContract({ spec, logicalId: ':t', bundle, transport, signer });
      expect.unreachable();
    } catch (e) {
      expect((e as { code?: string }).code).toBe('UNRESOLVED_CONSTRUCTOR_ARG');
    }
  }, 60000);

  it('records a deployment fact preserving deployed parameter values', async () => {
    const spec = makeSpec([
      { name: '_v', value: 42 },
      { name: '_flag', value: true },
    ]);
    const res = await deployContract({ spec, logicalId: ':t', bundle, transport, signer });

    const record: DeploymentRecord = emptyRecord({ specHash: '0xdeadbeef', environment: 'test', chainId: 31337 });
    record.deployer = await signer.getAddress();
    const contract = spec.contracts[':t']!;
    record.contracts[':t'] = {
      kind: 'deployment',
      logicalId: ':t',
      artifact: artifactIdentityOf(contract),
      address: res.address,
      transactionHash: res.transactionHash,
      blockNumber: res.blockNumber.toString(),
      mode: res.mode,
      deployedParameters: res.deployedParameters,
    };
    record.status = 'complete';

    const recPath = path.join(root, 'deployments', 'test.deployment.json');
    saveRecord(recPath, record);
    const loaded = loadRecord(recPath)!;
    expect(loaded.status).toBe('complete');
    expect(loaded.contracts[':t']!.deployedParameters).toEqual({ _v: 42, _flag: true });
    // A later governance change is recorded separately and never overwrites the fact
    expect(loaded.contracts[':t']!.deployedParameters._v).toBe(42);
  }, 60000);

  it('rejects CREATE2 until a concrete factory protocol exists', async () => {
    const spec = makeSpec([{ name: '_v', value: 42 }, { name: '_flag', value: true }]);
    await expect(deployContract({ spec, logicalId: ':t', bundle, transport, signer, mode: 'create2' }))
      .rejects.toMatchObject({ code: 'CREATE2_UNSUPPORTED' });
  }, 60000);
});
