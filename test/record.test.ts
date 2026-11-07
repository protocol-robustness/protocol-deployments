import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { applyTransactionAttemptTransition, emptyRecord, loadRecord, recordPathFor, requireResumeSessionId, saveRecord } from '../src/deployment/record';
import { ConfigError } from '../src/errors';

function expectCode(fn: () => unknown, code: string): void {
  try {
    fn();
  } catch (e) {
    if (e instanceof ConfigError && e.code === code) return;
    throw new Error(`expected ConfigError '${code}' but got ${e instanceof Error ? `${e.name}: ${e.message}` : String(e)}`);
  }
  throw new Error(`expected ConfigError '${code}' but nothing was thrown`);
}

describe('deployment record loading', () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pd-record-'));
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('returns null when there is no record to resume from', () => {
    expect(loadRecord(recordPathFor(dir, 'local'))).toBeNull();
  });

  it('round-trips a saved record', () => {
    const recordPath = recordPathFor(dir, 'local');
    const record = emptyRecord({ specHash: '0xspec', environment: 'local', chainId: 31337 });
    saveRecord(recordPath, record);
    expect(loadRecord(recordPath)).toEqual(record);
  });

  it('binds repeat qualification attempts to one retained deployment session', () => {
    const recordPath = recordPathFor(dir, 'local');
    const record = emptyRecord({ specHash: '0xspec', environment: 'local', chainId: 31337 });
    expect(() => requireResumeSessionId(record)).toThrow(expect.objectContaining({ code: 'RESUME_SESSION_ID_MISSING' }));
    record.sessionId = 'session-a';
    record.externalVerificationAttempts = [
      { attemptId: `0x${'11'.repeat(32)}`, result: 'failed', observations: [], failure: { code: 'RPC_UNAVAILABLE', message: 'offline' } },
      { attemptId: `0x${'22'.repeat(32)}`, result: 'passed', observations: [] },
    ];
    expect(requireResumeSessionId(record)).toBe('session-a');
    saveRecord(recordPath, record);
    expect(loadRecord(recordPath)).toEqual(record);
  });

  it('retains each signed fee attempt across lifecycle transitions and reload', () => {
    const recordPath = recordPathFor(dir, 'local');
    const record = emptyRecord({ specHash: '0xspec', environment: 'local', chainId: 31337 });
    const firstHash = `0x${'11'.repeat(32)}` as `0x${string}`;
    const secondHash = `0x${'22'.repeat(32)}` as `0x${string}`;
    const firstRaw = '0x0101' as `0x${string}`;
    const secondRaw = '0x0202' as `0x${string}`;
    const first = { status: 'prepared' as const, transactionHash: firstHash, signedTransaction: firstRaw,
      preparedAtBlock: 10n, fees: { maxFeePerGas: 100n, maxPriorityFeePerGas: 10n } };
    record.execution['contract-a'] = applyTransactionAttemptTransition(undefined, {}, first);
    record.execution['contract-a'] = applyTransactionAttemptTransition(record.execution['contract-a'], {}, {
      status: 'submitted', transactionHash: firstHash, signedTransaction: firstRaw, preparedAtBlock: 10n, fees: first.fees,
    });
    record.execution['contract-a'] = applyTransactionAttemptTransition(record.execution['contract-a'], {}, {
      status: 'prepared', transactionHash: secondHash, signedTransaction: secondRaw, preparedAtBlock: 12n,
      fees: { maxFeePerGas: 200n, maxPriorityFeePerGas: 20n }, replacesTransactionHash: firstHash,
    });
    record.execution['contract-a'] = applyTransactionAttemptTransition(record.execution['contract-a'], {}, {
      status: 'verified', transactionHash: secondHash, signedTransaction: secondRaw, preparedAtBlock: 12n,
      fees: { maxFeePerGas: 200n, maxPriorityFeePerGas: 20n }, blockNumber: 15n,
    });
    saveRecord(recordPath, record);
    const attempts = loadRecord(recordPath)!.execution['contract-a']!.attempts!;
    expect(attempts).toHaveLength(2);
    expect(attempts[0]).toMatchObject({ transactionHash: firstHash, status: 'submitted', maxFeePerGas: '100' });
    expect(attempts[1]).toMatchObject({ transactionHash: secondHash, status: 'verified', replacesTransactionHash: firstHash, blockNumber: '15' });
  });

  it('fails closed on unparseable JSON', () => {
    const recordPath = recordPathFor(dir, 'local');
    fs.writeFileSync(recordPath, '{ truncated');
    expectCode(() => loadRecord(recordPath), 'RECORD_UNREADABLE');
  });

  it('fails closed on JSON that does not match the record schema', () => {
    const recordPath = recordPathFor(dir, 'local');
    fs.writeFileSync(recordPath, JSON.stringify({ schemaVersion: 1, status: 'not-a-status' }));
    expectCode(() => loadRecord(recordPath), 'RECORD_UNREADABLE');
  });
});
