#!/usr/bin/env ts-node
import * as fs from 'fs';
import * as path from 'path';
import { createTransport } from '../runtime/transport';
import { observeBaseProRataDependencies } from '../deployment/base-pro-rata-observer';

async function main(): Promise<void> {
  const rpcUrl = process.env.BASE_SEPOLIA_RPC_URL;
  if (!rpcUrl) throw new Error('Set BASE_SEPOLIA_RPC_URL to a read-only Base Sepolia RPC endpoint');
  const output = process.argv[2];
  if (!output) throw new Error('Usage: npm run observe:pro-rata-base-dependencies -- <output.json> [--operation PLAN|RESUME --pending-operation <operation>] [--usdc-account <address> ...] [--usdc-funding-check <id,owner,spender,amountUnits> ...]');
  let operation: 'PLAN' | 'RESUME' = 'PLAN';
  let pendingOperation: 'DEPLOY' | 'AUTHORIZE_FUNDING' | 'FUND' | 'PROPOSE_ACTIVATION' | 'ACTIVATE' | 'BENEFICIARY_WITHDRAW' | 'DEPOSITOR_WITHDRAW' | undefined;
  const usdcAccountsToCheck: `0x${string}`[] = [];
  const usdcFundingChecks: Array<{id:string;owner:`0x${string}`;spender:`0x${string}`;requiredAmount:string}> = [];
  for (let index = 3; index < process.argv.length; index++) {
    const option = process.argv[index];
    if (option === '--operation') {
      const value = process.argv[++index];
      if (value !== 'PLAN' && value !== 'RESUME') throw new Error('--operation must be PLAN or RESUME');
      operation = value;
    } else if (option === '--pending-operation') {
      const value = process.argv[++index];
      if (!['DEPLOY','AUTHORIZE_FUNDING','FUND','PROPOSE_ACTIVATION','ACTIVATE','BENEFICIARY_WITHDRAW','DEPOSITOR_WITHDRAW'].includes(value ?? '')) throw new Error('--pending-operation requires a supported non-RESUME operation');
      pendingOperation = value as typeof pendingOperation;
    } else if (option === '--usdc-account') {
      const account = process.argv[++index];
      if (!account || !/^0x[0-9a-fA-F]{40}$/.test(account)) throw new Error('--usdc-account requires a 20-byte address');
      usdcAccountsToCheck.push(account as `0x${string}`);
    } else if (option === '--usdc-funding-check') {
      const value = process.argv[++index];
      const [id, owner, spender, requiredAmount, ...extra] = value?.split(',') ?? [];
      if (!id || !owner || !spender || !requiredAmount || extra.length || !/^0x[0-9a-fA-F]{40}$/.test(owner) || !/^0x[0-9a-fA-F]{40}$/.test(spender) || !/^(0|[1-9][0-9]*)$/.test(requiredAmount)) throw new Error('--usdc-funding-check requires id,owner,spender,requiredAmountUnits');
      usdcFundingChecks.push({id,owner:owner as `0x${string}`,spender:spender as `0x${string}`,requiredAmount});
    } else throw new Error(`Unknown option: ${option}`);
  }
  const root = path.resolve(__dirname, '../..');
  const bundle = await observeBaseProRataDependencies({ profilePath: path.join(root, 'config/pro-rata-v2-entitlement/base-sepolia.profile.json'), transport: createTransport(rpcUrl), rpcSourceId: new URL(rpcUrl).host, operation, pendingOperation, usdcAccountsToCheck, usdcFundingChecks });
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(path.resolve(output), `${JSON.stringify(bundle, null, 2)}\n`, { flag: 'wx' });
  console.log(`Observation bundle: ${path.resolve(output)}`);
  console.log(`Operation scope: ${operation}${pendingOperation ? ` -> ${pendingOperation}` : ''}`);
  console.log(`Block ${(bundle as any).observedBlock.number} ${(bundle as any).observedBlock.hash}; canonical recheck: ${(bundle as any).canonicalAtRecheck}`);
  for (const decision of (bundle as any).decisions) console.log(`${decision.dependencyId}: ${decision.result}`);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
