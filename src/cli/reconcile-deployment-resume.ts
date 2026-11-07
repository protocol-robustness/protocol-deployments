#!/usr/bin/env ts-node
import * as fs from 'fs';
import * as path from 'path';
import { z } from 'zod';
import { loadRecord } from '../deployment/record';
import { reconcileDeploymentJournalForResumeV1, resumeExpectationsRootV1, resumeStateExpectationRootV1, type ResumeStateCheckV1 } from '../deployment/resume-reconciliation';
import { createTransport } from '../runtime/transport';

const address = z.string().regex(/^0x[0-9a-fA-F]{40}$/);
const hex = z.string().regex(/^0x(?:[0-9a-fA-F]{2})*$/);
const word = z.string().regex(/^0x[0-9a-fA-F]{64}$/);
const stateCheck = z.discriminatedUnion('kind', [
  z.object({ id: z.string().min(1), kind: z.literal('code'), address, hash: z.enum(['keccak256', 'sha256']), expected: hex }).strict(),
  z.object({ id: z.string().min(1), kind: z.literal('storage'), address, slot: z.union([z.string().regex(/^\d+$/), z.string().regex(/^0x[0-9a-fA-F]+$/)]), expected: word }).strict(),
  z.object({ id: z.string().min(1), kind: z.literal('call'), to: address, data: hex, expected: hex }).strict(),
]);
const expectationsSchema = z.object({
  schema: z.literal('dqi-resume-expectations.v1'),
  identity: z.object({ chainId: z.number().int().positive(), releaseRoot: z.string().regex(/^0x[0-9a-f]{64}$/), deploymentId: z.string().min(1), sessionId: z.string().min(1) }).strict(),
  expectedExecutionSpecHash: z.string().min(1),
  pendingOperation: z.enum(['DEPLOY', 'AUTHORIZE_FUNDING', 'FUND', 'PROPOSE_ACTIVATION', 'ACTIVATE', 'BENEFICIARY_WITHDRAW', 'DEPOSITOR_WITHDRAW']),
  nextActionId: z.string().min(1).nullable(),
  expectedContractIds: z.array(z.string().min(1)),
  expectedCompletedContractIds: z.array(z.string().min(1)),
  expectedBootstrapActionIds: z.array(z.string().min(1)),
  expectedCompletedBootstrapActionIds: z.array(z.string().min(1)),
  expectedStateChecks: z.array(stateCheck),
  expectedStateRoot: z.string().regex(/^0x[0-9a-f]{64}$/),
}).strict();

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}
function readJson(file: string): unknown { return JSON.parse(fs.readFileSync(file, 'utf8')) as unknown; }

async function main(): Promise<void> {
  const recordFile = arg('record');
  const expectationsFile = arg('expectations');
  const trustedRoot = arg('trusted-expectations-root');
  const rpcUrl = arg('rpc-url');
  const outputFile = arg('out');
  if (!recordFile || !expectationsFile || !trustedRoot || !rpcUrl || !outputFile) {
    throw new Error('Usage: reconcile-deployment-resume.ts --record <deployment-record.json> --expectations <plan-bound-expectations.json> --trusted-expectations-root <independently-pinned-root> --rpc-url <read-only-rpc-url> --out <new-reconciliation.json>');
  }
  const expectations = expectationsSchema.parse(readJson(expectationsFile));
  const expectedBody = { ...expectations };
  const computedTrustedRoot = resumeExpectationsRootV1(expectedBody);
  if (computedTrustedRoot !== trustedRoot) throw new Error(`RESUME_EXPECTATIONS_ROOT_MISMATCH:${trustedRoot}:${computedTrustedRoot}`);
  const checks = expectations.expectedStateChecks.map((check) => check.kind === 'storage'
    ? { ...check, slot: BigInt(check.slot) }
    : check) as ResumeStateCheckV1[];
  const computedStateRoot = resumeStateExpectationRootV1(checks);
  if (computedStateRoot !== expectations.expectedStateRoot) throw new Error(`RESUME_STATE_EXPECTATION_ROOT_MISMATCH:${expectations.expectedStateRoot}:${computedStateRoot}`);
  const record = loadRecord(path.resolve(recordFile));
  if (!record) throw new Error('RESUME_DEPLOYMENT_RECORD_MISSING');
  const rpc = new URL(rpcUrl);
  if (!['http:', 'https:'].includes(rpc.protocol)) throw new Error('RESUME_RPC_URL_PROTOCOL_INVALID');
  const result = await reconcileDeploymentJournalForResumeV1({
    record,
    transport: createTransport(rpcUrl),
    rpcSourceId: rpc.host,
    identity: expectations.identity,
    expectedExecutionSpecHash: expectations.expectedExecutionSpecHash,
    pendingOperation: expectations.pendingOperation,
    nextActionId: expectations.nextActionId,
    expectedContractIds: expectations.expectedContractIds,
    expectedCompletedContractIds: expectations.expectedCompletedContractIds,
    expectedBootstrapActionIds: expectations.expectedBootstrapActionIds,
    expectedCompletedBootstrapActionIds: expectations.expectedCompletedBootstrapActionIds,
    expectedStateChecks: checks,
    expectedStateRoot: expectations.expectedStateRoot,
  });
  const report = {
    schema: 'dqi-read-only-resume-reconciliation-report.v1',
    mode: 'read-only-chain-reconciliation',
    expectationsRoot: computedTrustedRoot,
    deploymentRecordPath: path.resolve(recordFile),
    result,
  };
  fs.mkdirSync(path.dirname(path.resolve(outputFile)), { recursive: true });
  fs.writeFileSync(path.resolve(outputFile), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx' });
  console.log(`Resume reconciliation: ${result.result}`);
  console.log(`  reconciliation root: ${result.reconciliationRoot}`);
  console.log(`  expectations root: ${computedTrustedRoot}`);
  console.log(`  observation block: ${result.observedBlock ? `${result.observedBlock.number} ${result.observedBlock.hash}` : 'unavailable'}`);
  for (const finding of result.findings ?? []) console.log(`  ${finding.code}`);
}

main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; });
