import {
  createPublicClient,
  createWalletClient,
  http,
  toHex,
  type Address,
  type Hex,
  type PublicClient,
  type TransactionReceipt,
  type Transaction,
} from 'viem';
import { ConfigError } from '../errors';

export interface CallRequest {
  to?: Address;
  from?: Address;
  data?: Hex;
  value?: bigint;
}

/** EIP-1559 fee parameters used for an unsigned transaction. */
export interface TxFees {
  maxFeePerGas: bigint;
  maxPriorityFeePerGas: bigint;
}

/**
 * Thin ordinary JSON-RPC transport for a single EVM chain.
 *
 * Wraps viem clients for the mechanical primitives but exposes only the small,
 * explicit surface the deployment engine needs. It is provider-agnostic (Anvil,
 * hosted RPC, fork, geth, etc.) and contains NO orchestration logic.
 *
 * `eth_sendRawTransaction` is the canonical submission path — the node never
 * needs to hold a signing key. `eth_sendTransaction` is intentionally absent.
 */
export class RpcTransport {
  private readonly publicClient: PublicClient;
  private readonly walletClient: ReturnType<typeof createWalletClient>;
  readonly rpcUrl: string;

  constructor(rpcUrl: string) {
    this.rpcUrl = rpcUrl;
    this.publicClient = createPublicClient({ transport: http(rpcUrl) });
    this.walletClient = createWalletClient({ transport: http(rpcUrl) });
  }

  async getChainId(): Promise<number> {
    return this.publicClient.getChainId();
  }

  async getBlockNumber(): Promise<bigint> {
    return this.publicClient.getBlockNumber({ cacheTime: 0 });
  }

  async getBlock(blockNumber?: bigint): Promise<{ number: bigint; hash: Hex; timestamp?: bigint }> {
    const block = await this.publicClient.getBlock(blockNumber === undefined ? {} : { blockNumber });
    if (block.number === null || block.hash === null) throw new Error('RPC returned an incomplete block identity');
    return { number: block.number, hash: block.hash, timestamp: block.timestamp };
  }

  async getBlockTransactionHashes(blockNumber: bigint): Promise<Hex[]> {
    const block = await this.publicClient.getBlock({ blockNumber, includeTransactions: true });
    return block.transactions.map((transaction) => typeof transaction === 'string' ? transaction : transaction.hash);
  }

  /** Find a visible pending transaction with a sender/nonce pair. Providers may not expose their txpool. */
  async getPendingTransactionByNonce(address: Address, nonce: number): Promise<Transaction | null> {
    try {
      const block = await this.publicClient.getBlock({ blockTag: 'pending', includeTransactions: true });
      const transaction = block.transactions.find((candidate) => typeof candidate !== 'string' &&
        candidate.from.toLowerCase() === address.toLowerCase() && candidate.nonce === nonce);
      return transaction && typeof transaction !== 'string' ? transaction : null;
    } catch {
      return null;
    }
  }

  /** Find an included transaction by sender/nonce from a known intent block onward. */
  async findTransactionByNonce(input: { address: Address; nonce: number; fromBlock: bigint; maxBlocks?: bigint }): Promise<Transaction | null> {
    const latest = await this.getBlockNumber();
    const maxBlocks = input.maxBlocks ?? 10_000n;
    const start = latest - input.fromBlock + 1n > maxBlocks ? latest - maxBlocks + 1n : input.fromBlock;
    for (let blockNumber = start; blockNumber <= latest; blockNumber++) {
      for (const hash of await this.getBlockTransactionHashes(blockNumber)) {
        const transaction = await this.getTransaction(hash);
        if (transaction && transaction.from.toLowerCase() === input.address.toLowerCase() && transaction.nonce === input.nonce) return transaction;
      }
    }
    return null;
  }

  async getCode(address: Address, blockNumber?: bigint): Promise<Hex | undefined> {
    return this.publicClient.getCode(blockNumber === undefined ? { address } : { address, blockNumber });
  }

  async getTransactionCount(address: Address, blockTag: 'latest' | 'pending' = 'latest'): Promise<number> {
    return this.publicClient.getTransactionCount({ address, blockTag });
  }

  async getBalance(address: Address): Promise<bigint> {
    return this.publicClient.getBalance({ address });
  }

  async getStorageAt(address: Address, slot: bigint | number | Hex): Promise<Hex | undefined> {
    return this.publicClient.getStorageAt({ address, slot: toHex(slot) });
  }

  async getTransactionReceipt(hash: Hex): Promise<TransactionReceipt | null> {
    try {
      return await this.publicClient.getTransactionReceipt({ hash });
    } catch {
      return null;
    }
  }

  async getTransaction(hash: Hex): Promise<Transaction | null> {
    try {
      return await this.publicClient.getTransaction({ hash });
    } catch {
      return null;
    }
  }

  async call(req: CallRequest, blockNumber?: bigint): Promise<Hex> {
    return this.publicClient.call({ ...req, account: req.from, blockNumber }).then((result) => result.data ?? '0x');
  }

  /** EIP-1898 reads fail closed when a provider cannot pin by canonical block hash. */
  async callAtBlockHash(req: CallRequest, blockHash: Hex): Promise<Hex> {
    const result = await this.publicClient.request({ method: 'eth_call', params: [{ to: req.to, from: req.from, data: req.data, value: req.value === undefined ? undefined : toHex(req.value) }, { blockHash, requireCanonical: true }] } as never) as Hex;
    return result;
  }

  async getCodeAtBlockHash(address: Address, blockHash: Hex): Promise<Hex | undefined> {
    return await this.publicClient.request({ method: 'eth_getCode', params: [address, { blockHash, requireCanonical: true }] } as never) as Hex;
  }

  async getStorageAtBlockHash(address: Address, slot: bigint | number | Hex, blockHash: Hex): Promise<Hex | undefined> {
    return await this.publicClient.request({ method: 'eth_getStorageAt', params: [address, toHex(slot), { blockHash, requireCanonical: true }] } as never) as Hex;
  }

  async assertCanonicalBlock(blockNumber: bigint, expectedHash: Hex): Promise<boolean> {
    const current = await this.getBlock(blockNumber);
    return current.hash.toLowerCase() === expectedHash.toLowerCase();
  }

  async estimateGas(req: CallRequest): Promise<bigint> {
    return this.publicClient.estimateGas({ ...req, account: req.from });
  }

  /**
   * Read live EIP-1559 fee parameters from the chain. Falls back to the legacy
   * `gasPrice` (with zero priority fee) on chains that do not expose 1559 fees,
   * so a deployment is never underpriced by a hardcoded constant.
   */
  async estimateFeesPerGas(): Promise<TxFees> {
    const fees = await this.publicClient.estimateFeesPerGas();
    if ('maxFeePerGas' in fees && fees.maxFeePerGas !== undefined && fees.maxFeePerGas !== null) {
      return { maxFeePerGas: fees.maxFeePerGas, maxPriorityFeePerGas: fees.maxPriorityFeePerGas ?? 0n };
    }
    const gasPrice = 'gasPrice' in fees ? fees.gasPrice : undefined;
    if (gasPrice === undefined || gasPrice === null) {
      throw new ConfigError('FEE_ESTIMATE_UNAVAILABLE', 'RPC did not return EIP-1559 fees or a legacy gas price');
    }
    return { maxFeePerGas: gasPrice, maxPriorityFeePerGas: 0n };
  }

  /** Submit a raw (already-signed) transaction. Canonical submission path. */
  async sendRawTransaction(raw: Hex): Promise<Hex> {
    return this.walletClient.sendRawTransaction({ serializedTransaction: raw });
  }
}

export function createTransport(rpcUrl: string): RpcTransport {
  return new RpcTransport(rpcUrl);
}
