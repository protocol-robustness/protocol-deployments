import { describe, expect, it } from 'vitest';
import { encodeFunctionResult, keccak256, parseTransaction, type Hex, type Transaction } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { executeBootstrapAction, assertBootstrap, bootstrapActionDelayReadiness, observeBootstrapRoleRevocation } from '../src/deployment/bootstrap';
import type { ResolvedBinding, ResolvedBootstrapAction, ResolvedContract } from '../src/canonical';
import { ConfigError } from '../src/errors';
import { FakeTransport, abiWord, fakeSigner } from './fake-chain';

const ADMIN = '0x00000000000000000000000000000000000000aa' as const;
const DEPLOYER = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266' as const;
const DEV_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80' as const;

class BootstrapRecoveryTransport extends FakeTransport {
  sentHash?: Hex;
  includedBlockHash?: Hex;
  loseResponse = false;
  nonceCount = 0;
  canonicalHash = `0x${'f'.repeat(64)}` as Hex;
  includeBlockHash = true;
  replacement?: Transaction;
  receiptStatus: 'success' | 'reverted' = 'success';
  sendCount = 0;
  override async getTransactionCount(): Promise<number> { return this.nonceCount; }
  override async getBlock(blockNumber?: bigint) { return { number: blockNumber ?? 5n, hash: this.canonicalHash }; }
  override async sendRawTransaction(raw: Hex): Promise<Hex> {
    this.sendCount += 1;
    this.sentHash = keccak256(raw);
    this.includedBlockHash = this.canonicalHash;
    if (this.loseResponse) throw new Error('simulated lost response');
    return this.sentHash;
  }
  override async getTransactionReceipt(hash: Hex) {
    if (this.sentHash !== hash) return null;
    return { status: this.receiptStatus, blockNumber: 5n, ...(this.includeBlockHash ? { blockHash: this.includedBlockHash } : {}) } as never;
  }
  override async getTransaction() { return null; }
  override async findTransactionByNonce() { return this.replacement ?? null; }
}

class BootstrapDelayTransport extends FakeTransport {
  headTimestamp = 150n;
  canonicalHash = `0x${'f'.repeat(64)}` as Hex;
  override async getBlock(blockNumber?: bigint) {
    return { number: blockNumber ?? 10n, hash: this.canonicalHash, timestamp: blockNumber === undefined ? this.headTimestamp : 100n };
  }
  override async getTransactionReceipt() {
    return { status: 'success', blockNumber: 5n, blockHash: `0x${'f'.repeat(64)}` as Hex } as never;
  }
}

class RoleObservationTransport extends FakeTransport {
  blockHash = `0x${'f'.repeat(64)}` as Hex;
  present = false;
  reorgAfterCall = false;
  override async getBlock(blockNumber?: bigint) { return { number: blockNumber ?? 10n, hash: this.blockHash }; }
  override async call() {
    const encoded = encodeFunctionResult({ abi, functionName: 'hasRole', result: this.present });
    if (this.reorgAfterCall) this.blockHash = `0x${'e'.repeat(64)}` as Hex;
    return encoded;
  }
}

function validSigner() {
  const account = privateKeyToAccount(DEV_KEY);
  return {
    kind: 'test-private-key',
    getAddress: async () => account.address,
    signTransaction: async (tx: { chainId: number; to?: `0x${string}`; data?: Hex; nonce: number; gas: bigint; maxFeePerGas: bigint; maxPriorityFeePerGas: bigint }) =>
      account.signTransaction({ ...tx, type: 'eip1559' }),
  };
}

const abi = [
  {
    type: 'function',
    name: 'setAdmin',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'admin', type: 'address' }],
    outputs: [],
  },
  {
    type: 'function',
    name: 'paused',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    type: 'function',
    name: 'hasRole',
    stateMutability: 'view',
    inputs: [{ name: 'role', type: 'bytes32' }, { name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;

function contract(): ResolvedContract {
  return {
    logicalId: 'test/admin',
    scope: 'shared',
    artifactSource: 'sew/deployables',
    artifactName: 'TestAdmin',
    artifact: {
      source: 'sew/deployables',
      package: '@sew/deployables',
      version: '0.1.0',
      sourceRepo: 'sew/sew-protocol',
      sourceCommit: 'c'.repeat(40),
      artifactName: 'TestAdmin',
      artifactPath: 'artifacts/TestAdmin.json',
      fileSha256: 'd'.repeat(64),
      abiSha256: 'e'.repeat(64),
      creationBytecodeSha256: 'f'.repeat(64),
      deployedBytecodeSha256: 'a'.repeat(64),
      abi: abi as unknown as unknown[],
    },
    parameters: [],
    relationships: [],
    deploymentOrder: 0,
    deploymentKind: 'deployment',
    governedByGroups: [],
  };
}

const setAdminArgs: ResolvedBinding[] = [{ kind: 'external-address', name: 'admin' }];

async function expectCode(fn: () => Promise<unknown>, code: string): Promise<void> {
  try {
    await fn();
  } catch (e) {
    if (e instanceof ConfigError && e.code === code) return;
    throw new Error(`expected ConfigError '${code}' but got ${e instanceof Error ? `${e.name}: ${e.message}` : String(e)}`);
  }
  throw new Error(`expected ConfigError '${code}' but nothing was thrown`);
}

function baseInput(transport: FakeTransport) {
  return {
    contract: contract(),
    address: ADMIN,
    function: 'setAdmin',
    args: setAdminArgs,
    addresses: {},
    externalAddresses: { admin: ADMIN },
    transport,
    signer: fakeSigner(DEPLOYER),
  };
}

describe('bootstrap action delay readiness', () => {
  const records = [{ id: 'queue-module', status: 'verified', transactionHash: `0x${'a'.repeat(64)}` as Hex, blockNumber: '5' }];
  const action = { id: 'activate-module', afterAction: { id: 'queue-module', delaySeconds: 60 } };

  it('remains pending until chain time reaches the predecessor delay', async () => {
    const transport = new BootstrapDelayTransport();
    expect(await bootstrapActionDelayReadiness({ action, records, transport })).toMatchObject({ ready: false, requiredAt: 160n, observedAt: 150n });
    transport.headTimestamp = 160n;
    expect(await bootstrapActionDelayReadiness({ action, records, transport })).toMatchObject({ ready: true, requiredAt: 160n });
  });

  it('defers while the predecessor is unverified and fails closed after a reorg', async () => {
    const transport = new BootstrapDelayTransport();
    expect(await bootstrapActionDelayReadiness({ action, records: [], transport })).toMatchObject({ ready: false, waitingForPredecessor: true });
    transport.canonicalHash = `0x${'e'.repeat(64)}` as Hex;
    await expect(bootstrapActionDelayReadiness({ action, records, transport })).rejects.toMatchObject({ code: 'BOOTSTRAP_REORGED_BLOCK' });
  });

  it('uses canonical observed-state predecessors for ordered handoff actions', async () => {
    const transport = new BootstrapDelayTransport();
    const observed = [{ id: 'renounce-role', status: 'verified', observedAtBlock: '5', observedAtBlockHash: `0x${'f'.repeat(64)}` as Hex }];
    expect(await bootstrapActionDelayReadiness({ action: { id: 'next-handoff', afterAction: { id: 'renounce-role', delaySeconds: 0 } }, records: observed, transport }))
      .toMatchObject({ ready: true, predecessorBlock: 5n });
    transport.canonicalHash = `0x${'e'.repeat(64)}` as Hex;
    await expect(bootstrapActionDelayReadiness({ action: { id: 'next-handoff', afterAction: { id: 'renounce-role', delaySeconds: 0 } }, records: observed, transport }))
      .rejects.toMatchObject({ code: 'BOOTSTRAP_DELAY_PREDECESSOR_OBSERVATION_REORGED' });
  });
});

describe('bootstrap role-removal observation', () => {
  const action: ResolvedBootstrapAction = { id: 'remove-role', target: 'test/admin', function: 'revokeRole', args: [
    { kind: 'literal', value: `0x${'0'.repeat(64)}` },
    { kind: 'literal', value: ADMIN },
  ] };

  it('records a role already removed by the verified Timelock call', async () => {
    const transport = new RoleObservationTransport();
    const result = await observeBootstrapRoleRevocation({ action, contract: contract(), address: ADMIN, addresses: {}, transport, signer: validSigner() });
    expect(result).toMatchObject({ satisfied: true, blockNumber: 10n });
  });

  it('does not skip a still-held role and fails closed if its observation block reorgs', async () => {
    const transport = new RoleObservationTransport();
    transport.present = true;
    expect((await observeBootstrapRoleRevocation({ action, contract: contract(), address: ADMIN, addresses: {}, transport, signer: validSigner() }))?.satisfied).toBe(false);
    transport.present = false;
    transport.reorgAfterCall = true;
    await expect(observeBootstrapRoleRevocation({ action, contract: contract(), address: ADMIN, addresses: {}, transport, signer: validSigner() }))
      .rejects.toMatchObject({ code: 'BOOTSTRAP_ROLE_OBSERVATION_REORGED' });
  });
});

describe('bootstrap actions', () => {
  it('resolves external-address bindings when building the call', async () => {
    const transitions: string[] = [];
    const result = await executeBootstrapAction({
      ...baseInput(new FakeTransport()),
      onTransition: (t) => {
        transitions.push(t.status);
      },
    });
    expect(result.transactionHash).toMatch(/^0x[0-9a-f]{64}$/);
    expect(result.blockNumber).toBe(5n);
    expect(transitions).toEqual(['prepared', 'submitted', 'confirmed']);
  });

  it('runs a signer preflight after calldata resolution and before signing or submission', async () => {
    const transport = new FakeTransport();
    const order: string[] = [];
    const signer = {
      ...fakeSigner(DEPLOYER),
      signTransaction: async () => { order.push('sign'); return ('0x' + 'ab'.repeat(64)) as `0x${string}`; },
    };
    const result = await executeBootstrapAction({
      ...baseInput(transport), signer,
      beforeSubmit: (call) => {
        order.push('preflight');
        expect(call.from).toBe(DEPLOYER);
        expect(call.target).toBe(ADMIN);
        expect(call.function).toBe('setAdmin');
        expect(call.args).toEqual([ADMIN]);
        return { evidence: { qualification: 'preflight-verified' } };
      },
    });
    expect(order).toEqual(['preflight', 'sign']);
    expect(result.preSubmitEvidence).toEqual({ qualification: 'preflight-verified' });
  });

  it('does not sign when the signer preflight rejects', async () => {
    let signed = false;
    const input = {
      ...baseInput(new FakeTransport()),
      signer: { ...fakeSigner(DEPLOYER), signTransaction: async () => { signed = true; return ('0x' + 'ab'.repeat(64)) as `0x${string}`; } },
      beforeSubmit: () => { throw new ConfigError('SEAL_PREFLIGHT_REJECTED', 'rejected'); },
    };
    await expectCode(() => executeBootstrapAction(input), 'SEAL_PREFLIGHT_REJECTED');
    expect(signed).toBe(false);
  });

  it('signs only the arguments returned by the verified preflight', async () => {
    const derivedAdmin = '0x00000000000000000000000000000000000000bb' as const;
    let signedData: string | undefined;
    const signer = {
      ...fakeSigner(DEPLOYER),
      signTransaction: async (tx: { data?: string }) => {
        signedData = tx.data;
        return ('0x' + 'ab'.repeat(64)) as `0x${string}`;
      },
    };
    await executeBootstrapAction({
      ...baseInput(new FakeTransport()), signer,
      beforeSubmit: () => ({ args: [derivedAdmin], evidence: { derived: true } }),
    });
    expect(signedData?.toLowerCase().endsWith(derivedAdmin.slice(2))).toBe(true);
  });

  it('refuses parameter bindings in bootstrap scope', async () => {
    const input = { ...baseInput(new FakeTransport()), args: [{ kind: 'parameter', parameter: 'rate' } satisfies ResolvedBinding] };
    await expectCode(() => executeBootstrapAction(input), 'BOOTSTRAP_PARAMETER_UNSUPPORTED');
  });

  it('rejects a function absent from the pinned ABI', async () => {
    const input = { ...baseInput(new FakeTransport()), function: 'notThere' };
    await expectCode(() => executeBootstrapAction(input), 'UNKNOWN_BOOTSTRAP_FUNCTION');
  });

  it('surfaces a reverted receipt', async () => {
    const transport = new FakeTransport({ receipt: { status: 'reverted', blockNumber: 5n } as never });
    await expectCode(() => executeBootstrapAction(baseInput(transport)), 'BOOTSTRAP_REVERTED');
  });

  it('reports an external address that the scope does not carry', async () => {
    const input = { ...baseInput(new FakeTransport()), externalAddresses: {} };
    await expectCode(() => executeBootstrapAction(input), 'UNKNOWN_EXTERNAL_ADDRESS');
  });

  it('times out waiting for a bootstrap receipt', async () => {
    const input = { ...baseInput(new FakeTransport({ receipt: null })), receiptTimeoutMs: 40 };
    await expectCode(() => executeBootstrapAction(input), 'BOOTSTRAP_RECEIPT_TIMEOUT');
  });

  it('recovers a crash before broadcast using the persisted signed bootstrap call', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex } | undefined;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
          throw new Error('simulated process interruption');
        }
      },
    })).rejects.toThrow('simulated process interruption');
    expect(transport.sentHash).toBeUndefined();
    const result = await executeBootstrapAction({ ...baseInput(transport), signer,
      resumeAttempt: prepared!,
    });
    expect(result.transactionHash).toBe(prepared!.transactionHash);
    expect(transport.sentHash).toBe(prepared!.transactionHash);
  });

  it('replaces a saved bootstrap call with one explicit fee pair and preserves its guarded operation', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex; preparedAtBlock?: bigint } | undefined;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') { prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction!, preparedAtBlock: transition.preparedAtBlock }; throw new Error('stop'); }
      },
    })).rejects.toThrow('stop');
    const original = parseTransaction(prepared!.signedTransaction);
    const fees = { maxFeePerGas: original.maxFeePerGas! + 2_000_000_000n,
      maxPriorityFeePerGas: original.maxPriorityFeePerGas! + 200_000_000n };
    const events: Array<{ status: string; transactionHash: Hex; signedTransaction?: Hex; replacesTransactionHash?: Hex }> = [];
    const result = await executeBootstrapAction({ ...baseInput(transport), signer, fees, resumeAttempt: prepared!,
      onTransition: (transition) => { events.push(transition); },
    });
    const replacement = events[0]!;
    expect(replacement.status).toBe('prepared');
    expect(replacement.replacesTransactionHash).toBe(prepared!.transactionHash);
    const parsedReplacement = parseTransaction(replacement.signedTransaction!);
    expect(parsedReplacement.nonce).toBe(original.nonce);
    expect(parsedReplacement.gas).toBe(original.gas);
    expect(parsedReplacement.to).toBe(original.to);
    expect(parsedReplacement.data).toBe(original.data);
    expect(parsedReplacement.maxFeePerGas).toBe(fees.maxFeePerGas);
    expect(parsedReplacement.maxPriorityFeePerGas).toBe(fees.maxPriorityFeePerGas);
    expect(result.transactionHash).toBe(replacement.transactionHash);
    expect(transport.sendCount).toBe(1);
  });

  it('rejects bootstrap fee overrides that do not increase both EIP-1559 fields', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex } | undefined;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') { prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! }; throw new Error('stop'); }
      },
    })).rejects.toThrow('stop');
    const original = parseTransaction(prepared!.signedTransaction);
    await expectCode(() => executeBootstrapAction({ ...baseInput(transport), signer, resumeAttempt: prepared!,
      fees: { maxFeePerGas: original.maxFeePerGas!, maxPriorityFeePerGas: original.maxPriorityFeePerGas! },
    }), 'BOOTSTRAP_REPLACEMENT_FEE_INVALID');
    expect(transport.sendCount).toBe(0);
  });

  it('fails closed on an included reverted bootstrap attempt without rebroadcasting', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex } | undefined;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
          throw new Error('simulated interruption before send');
        }
      },
    })).rejects.toThrow('simulated interruption before send');
    expect(transport.sendCount).toBe(0);

    transport.sentHash = prepared!.transactionHash;
    transport.receiptStatus = 'reverted';
    await expect(executeBootstrapAction({ ...baseInput(transport), signer, resumeAttempt: prepared! }))
      .rejects.toMatchObject({ code: 'BOOTSTRAP_REVERTED' });
    expect(transport.sendCount).toBe(0);
  });

  it('reconciles a bootstrap submission whose RPC response was lost', async () => {
    const transport = new BootstrapRecoveryTransport();
    transport.loseResponse = true;
    const result = await executeBootstrapAction({ ...baseInput(transport),
      signer: validSigner(),
    });
    expect(result.transactionHash).toBe(transport.sentHash);
  });

  it('rejects resuming a saved bootstrap attempt after the guarded call changes', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex } | undefined;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
          throw new Error('stop before send');
        }
      },
    })).rejects.toThrow('stop before send');
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      address: '0x00000000000000000000000000000000000000bb', resumeAttempt: prepared!,
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_ATTEMPT_CALL_MISMATCH' });
    expect(transport.sentHash).toBeUndefined();
  });

  it('rejects bootstrap recovery when another transaction consumed the saved nonce', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex } | undefined;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
          throw new Error('stop before broadcast');
        }
      },
    })).rejects.toThrow('stop before broadcast');
    const conflictTransport = new BootstrapRecoveryTransport();
    conflictTransport.nonceCount = 1;
    await expect(executeBootstrapAction({ ...baseInput(conflictTransport), signer, resumeAttempt: prepared! }))
      .rejects.toMatchObject({ code: 'BOOTSTRAP_ATTEMPT_NONCE_CONFLICT' });
    expect(conflictTransport.sentHash).toBeUndefined();
  });

  it('recognizes an included same-call bootstrap replacement and checks its receipt', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex; preparedAtBlock?: bigint } | undefined;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') {
          prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction!, preparedAtBlock: transition.preparedAtBlock };
          throw new Error('stop before broadcast');
        }
      },
    })).rejects.toThrow('stop before broadcast');
    const parsed = parseTransaction(prepared!.signedTransaction);
    const account = privateKeyToAccount(DEV_KEY);
    const replacementRaw = await account.signTransaction({ type: 'eip1559', chainId: parsed.chainId!, to: parsed.to!, data: parsed.data!,
      nonce: parsed.nonce!, gas: parsed.gas!, value: parsed.value!, maxFeePerGas: (parsed.maxFeePerGas ?? 1_000_000_000n) + 1_000_000_000n,
      maxPriorityFeePerGas: (parsed.maxPriorityFeePerGas ?? 100_000_000n) + 100_000_000n });
    const replacementHash = keccak256(replacementRaw);
    const replacement = parseTransaction(replacementRaw);
    transport.replacement = { ...replacement, value: replacement.value ?? 0n, hash: replacementHash, input: replacement.data!, from: account.address, blockNumber: 5n,
      blockHash: transport.canonicalHash, transactionIndex: 0 } as Transaction;
    transport.sentHash = replacementHash;
    transport.includedBlockHash = transport.canonicalHash;
    transport.nonceCount = 1;
    const result = await executeBootstrapAction({ ...baseInput(transport), signer, resumeAttempt: prepared! });
    expect(result.transactionHash).toBe(replacementHash);
  });

  it('rejects bootstrap attempts with mismatched hashes, signers, or undecodable bytes', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    const raw = '0xab' as Hex;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      resumeAttempt: { transactionHash: `0x${'11'.repeat(32)}`, signedTransaction: raw },
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_ATTEMPT_HASH_MISMATCH' });
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      resumeAttempt: { transactionHash: keccak256(raw), signedTransaction: raw },
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_ATTEMPT_UNDECODABLE' });
    const other = privateKeyToAccount(`0x${'12'.repeat(32)}`);
    const signedTransaction = await other.signTransaction({ chainId: 31337, type: 'eip1559', to: ADMIN,
      data: '0x1234', nonce: 0, gas: 50000n, maxFeePerGas: 1_000_000_000n, maxPriorityFeePerGas: 100_000_000n });
    await expect(executeBootstrapAction({ ...baseInput(transport), signer,
      resumeAttempt: { transactionHash: keccak256(signedTransaction), signedTransaction },
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_ATTEMPT_SENDER_MISMATCH' });
  });

  it('rejects an older invisible bootstrap attempt without saved signed bytes', async () => {
    const transport = new BootstrapRecoveryTransport();
    await expect(executeBootstrapAction({ ...baseInput(transport), signer: validSigner(),
      resumeAttempt: { transactionHash: `0x${'33'.repeat(32)}` },
    })).rejects.toMatchObject({ code: 'BOOTSTRAP_ATTEMPT_RAW_MISSING' });
  });

  it('checks canonical inclusion when resuming a bootstrap receipt', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let prepared: { transactionHash: Hex; signedTransaction: Hex } | undefined;
    const completed = await executeBootstrapAction({ ...baseInput(transport), signer,
      onTransition: (transition) => {
        if (transition.status === 'prepared') prepared = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
      },
    });
    expect(transport.sentHash).toBe(completed.transactionHash);
    transport.canonicalHash = `0x${'9'.repeat(64)}`;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer, resumeAttempt: prepared! }))
      .rejects.toMatchObject({ code: 'BOOTSTRAP_REORGED_BLOCK' });
  });

  it('rejects a resumed bootstrap receipt without a block identity', async () => {
    const transport = new BootstrapRecoveryTransport();
    const signer = validSigner();
    let callAttempt: { transactionHash: Hex; signedTransaction: Hex } | undefined;
    await executeBootstrapAction({ ...baseInput(transport), signer, onTransition: (transition) => {
      if (transition.status === 'prepared') callAttempt = { transactionHash: transition.transactionHash, signedTransaction: transition.signedTransaction! };
    } });
    transport.includeBlockHash = false;
    await expect(executeBootstrapAction({ ...baseInput(transport), signer, resumeAttempt: callAttempt! }))
      .rejects.toMatchObject({ code: 'BOOTSTRAP_RECEIPT_BLOCK_IDENTITY_MISSING' });
  });
});

describe('bootstrap assertions', () => {
  const expectedTrue = abiWord(true);

  it('passes when the observed value matches', async () => {
    const input = {
      ...baseInput(new FakeTransport({ callResult: expectedTrue })),
      function: 'paused',
      args: [] as ResolvedBinding[],
      expected: true,
    };
    await expect(assertBootstrap(input)).resolves.toBeUndefined();
  });

  it('fails closed on a mismatched value', async () => {
    const input = {
      ...baseInput(new FakeTransport({ callResult: expectedTrue })),
      function: 'paused',
      args: [] as ResolvedBinding[],
      expected: false,
    };
    await expectCode(() => assertBootstrap(input), 'BOOTSTRAP_ASSERTION_FAILED');
  });

  it('rejects an unknown assertion function', async () => {
    const input = {
      ...baseInput(new FakeTransport()),
      function: 'missingView',
      args: [] as ResolvedBinding[],
      expected: true,
    };
    await expectCode(() => assertBootstrap(input), 'UNKNOWN_BOOTSTRAP_FUNCTION');
  });
});
