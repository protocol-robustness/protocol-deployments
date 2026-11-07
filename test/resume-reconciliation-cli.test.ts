import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { emptyRecord } from '../src/deployment/record';
import { resumeExpectationsRootV1, resumeStateExpectationRootV1 } from '../src/deployment/resume-reconciliation';
import { AnvilRuntime } from '../src/runtime/anvil';
import { createTransport } from '../src/runtime/transport';
import { observeBaseProRataDependencies } from '../src/deployment/base-pro-rata-observer';
import { buildProtectedProRataOperationPolicies, loadValidatedOperationPolicySetV1 } from '../src/deployment/operation-policies';
import { evaluateProtectedProRataOperationFromEvidence } from '../src/deployment/pro-rata-operation-qualification';

const available = (() => { try { execFileSync('anvil', ['--version'], { stdio: 'ignore' }); return true; } catch { return false; } })();
const running: AnvilRuntime[] = [];
let port = 31000 + (process.pid % 20000);

describe('read-only deployment resume CLI', () => {
  afterEach(async () => { for (const node of running.splice(0)) await node.stop().catch(() => {}); });

  it.skipIf(!available)('loads the retained record and writes a trusted, block-pinned reconciliation without submitting transactions', async () => {
    const anvil = new AnvilRuntime({ port: port++, chainId: 84532, silent: true });
    running.push(anvil);
    await anvil.start();
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'dqi-resume-cli-'));
    try {
      const record = emptyRecord({ specHash: 'spec', environment: 'local-fixture', chainId: 84532 });
      record.deploymentId = 'deployment-a';
      record.sessionId = 'session-a';
      record.executionSpecHash = 'execution-spec';
      record.execution['contract/A'] = { status: 'planned' };
      const recordPath = path.join(directory, 'deployment-record.json');
      fs.writeFileSync(recordPath, JSON.stringify(record));
      const checks = [{ id: 'noop-read', kind: 'call' as const, to: '0x0000000000000000000000000000000000000001' as const, data: '0x' as const, expected: '0x' as const }];
      const profile = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../config/pro-rata-v2-entitlement/base-sepolia.profile.json'), 'utf8'));
      const releaseRoot = profile.artifactBundle.bundleRoot;
      const expectations = {
        schema: 'dqi-resume-expectations.v1',
        identity: { chainId: 84532, releaseRoot, deploymentId: 'deployment-a', sessionId: 'session-a' },
        expectedExecutionSpecHash: 'execution-spec', pendingOperation: 'FUND', nextActionId: 'contract/A',
        expectedContractIds: ['contract/A'], expectedCompletedContractIds: [],
        expectedBootstrapActionIds: [], expectedCompletedBootstrapActionIds: [],
        expectedStateChecks: checks, expectedStateRoot: resumeStateExpectationRootV1(checks),
      };
      const root = resumeExpectationsRootV1(expectations);
      const expectationsPath = path.join(directory, 'expectations.json');
      const outputPath = path.join(directory, 'reconciliation.json');
      fs.writeFileSync(expectationsPath, JSON.stringify(expectations));
      const cliPath = path.resolve(__dirname, '../src/cli/reconcile-deployment-resume.ts');
      execFileSync(process.execPath, ['-r', 'ts-node/register/transpile-only', cliPath,
        '--record', recordPath, '--expectations', expectationsPath, '--trusted-expectations-root', root,
        '--rpc-url', anvil.url, '--out', outputPath], { encoding: 'utf8' });
      const report = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
      expect(report.mode).toBe('read-only-chain-reconciliation');
      expect(report.expectationsRoot).toBe(root);
      expect(report.result.result).toBe('safe-to-continue');
      expect(report.result.rpcSourceId).toContain('127.0.0.1');
      expect(report.result.observedBlock).toMatchObject({ number: expect.any(String), hash: expect.stringMatching(/^0x[0-9a-f]{64}$/) });
      expect(report.result.canonical).toBe(true);
      // Feed the actual read-only reconciler output through the same DQI-2F
      // composition used by the operation replay CLI. A safe-to-continue
      // reconciliation is not authority to proceed: the pending FUND gate
      // must still block on the unresolved Base dependency/approval set.
      const policies = buildProtectedProRataOperationPolicies(profile.dependencyInventory.dependencies, profile.contracts, releaseRoot);
      const policySet = loadValidatedOperationPolicySetV1({ policies, inventory: profile.dependencyInventory.dependencies, contracts: profile.contracts,
        chainId: 84532, releaseRoot, trustedPolicySetRoot: profile.operationPolicyTrust.policySetRoot,
        trustedApprovalAuthorityRoots: profile.operationPolicyTrust.trustedApprovalAuthorityRoots });
      const observationBundle = await observeBaseProRataDependencies({ profilePath: path.resolve(__dirname, '../config/pro-rata-v2-entitlement/base-sepolia.profile.json'),
        transport: createTransport(anvil.url), rpcSourceId: 'anvil-resume-fixture', operation: 'RESUME', pendingOperation: 'FUND' }) as any;
      expect(observationBundle.pendingOperation).toBe('FUND');
      expect(observationBundle.canonicalAtRecheck).toBe(true);
      expect(observationBundle.observedBlock).toEqual(report.result.observedBlock);
      const gated = evaluateProtectedProRataOperationFromEvidence({ profileId: profile.profileId, releaseRoot, observationBundle,
        policySet, operation: 'RESUME', identity: expectations.identity, currentBlock: Number(report.result.observedBlock.number),
        qualificationComparisons: [], invalidations: [], approvals: [], pendingOperation: 'FUND', resumeReconciliation: report.result,
        verifyEvidence: () => ({ verified: true as const, bundleRoot: 'sha256:' + 'ab'.repeat(32), attestationId: 'fixture', attestorId: 'fixture',
          verifierCommit: 'cd'.repeat(20), bundleStatus: 'fully-verified' as const, verificationMode: 'prf-attestation-record.v1' as const }) }) as any;
      expect(gated.resumeReconciliationRoot).toBe(report.result.reconciliationRoot);
      expect(gated.result).toBe('BLOCK');
      const pendingGate = gated.findings.find((finding: any) => finding.code === 'PENDING_OPERATION_BLOCKED');
      expect(pendingGate).toBeDefined();
      expect(pendingGate.observed.some((finding: any) => finding.code === 'DEPENDENCY_UNRESOLVED')).toBe(true);
      expect(pendingGate.observed.some((finding: any) => finding.code === 'OPERATION_APPROVAL_MISSING')).toBe(true);
      expect(fs.existsSync(path.join(directory, 'reconciliation.json'))).toBe(true);
      expect(fs.readdirSync(directory).sort()).toEqual(['deployment-record.json', 'expectations.json', 'reconciliation.json']);
      const rejectedOutput = path.join(directory, 'rejected.json');
      expect(() => execFileSync(process.execPath, ['-r', 'ts-node/register/transpile-only', cliPath,
        '--record', recordPath, '--expectations', expectationsPath, '--trusted-expectations-root', `0x${'00'.repeat(32)}`,
        '--rpc-url', anvil.url, '--out', rejectedOutput], { encoding: 'utf8', stdio: 'pipe' })).toThrow(/RESUME_EXPECTATIONS_ROOT_MISMATCH/);
      expect(fs.existsSync(rejectedOutput)).toBe(false);
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
});
