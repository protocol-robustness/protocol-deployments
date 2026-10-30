import { bytesToHex, createWalletClient, http, type Address, type Chain, type Hex } from 'viem';
import { signTransaction } from 'viem/actions';
import { mnemonicToAccount, privateKeyToAccount } from 'viem/accounts';

export interface UnsignedTransaction {
  chainId: number;
  to?: Address;
  value?: bigint;
  data?: Hex;
  nonce: number;
  gas: bigint;
  maxFeePerGas: bigint;
  maxPriorityFeePerGas: bigint;
}

/**
 * A signer authorizes transactions locally. The RPC node never needs to hold
 * the key (canonical path is eth_sendRawTransaction). This keeps signing out of
 * Anvil/Hardhat/Foundry/provider, making the engine runtime-independent.
 */
export interface Signer {
  readonly kind: string;
  getAddress(): Promise<Address>;
  signTransaction(tx: UnsignedTransaction): Promise<Hex>;
}

function chainFromId(chainId: number, rpcUrl: string): Chain {
  return {
    id: chainId,
    name: `chain-${chainId}`,
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: { default: { http: [rpcUrl] } },
  };
}

function signWithAccount(
  account: ReturnType<typeof privateKeyToAccount>,
  rpcUrl: string,
  tx: UnsignedTransaction,
): Promise<Hex> {
  const client = createWalletClient({ transport: http(rpcUrl) });
  return signTransaction(client, {
    account,
    chain: chainFromId(tx.chainId, rpcUrl),
    to: tx.to,
    value: tx.value,
    data: tx.data,
    nonce: tx.nonce,
    gas: tx.gas,
    maxFeePerGas: tx.maxFeePerGas,
    maxPriorityFeePerGas: tx.maxPriorityFeePerGas,
  });
}

/** Canonical signer for real deployments: a local private key. */
export class PrivateKeySigner implements Signer {
  readonly kind: string = 'private-key';
  private readonly account: ReturnType<typeof privateKeyToAccount>;

  constructor(privateKey: Hex, private readonly rpcUrl: string) {
    this.account = privateKeyToAccount(privateKey);
  }

  async getAddress(): Promise<Address> {
    return this.account.address;
  }

  signTransaction(tx: UnsignedTransaction): Promise<Hex> {
    return signWithAccount(this.account, this.rpcUrl, tx);
  }
}

/** Dev-only signer using a well-known deterministic key (never in production). */
export class DeterministicLocalSigner extends PrivateKeySigner {
  override readonly kind = 'deterministic-local';
  constructor(rpcUrl: string, accountIndex = 0) {
    if (!Number.isSafeInteger(accountIndex) || accountIndex < 0 || accountIndex > 9) {
      throw new Error('Deterministic local signer account index must be between 0 and 9');
    }
    const account = mnemonicToAccount('test test test test test test test test test test test junk', { addressIndex: accountIndex });
    const privateKey = account.getHdKey().privateKey;
    if (!privateKey) throw new Error(`Could not derive deterministic local account ${accountIndex}`);
    super(bytesToHex(privateKey), rpcUrl);
  }
}
