import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { validateSewCoreEvidence, validateSewCoreProfile } from '../src/validate/sew-core-profile';

const file = path.resolve(__dirname, '../config/sew-core/standalone-profile.v1.json');
const profile = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, any>;
const evidenceRoot = path.resolve(__dirname, '../config/sew-core/observations');
function retainedEvidence() {
  return {
    usdcObservation: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'base-sepolia-usdc-read-20261027.json'), 'utf8')),
    codeSizeProbe: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'base-sepolia-code-size-probe-20261027.json'), 'utf8')),
    localRehearsal: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'local-rehearsal-20261027.json'), 'utf8')),
    forkRehearsal: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'local-fork-usdc-rehearsal-20261027.json'), 'utf8')),
  };
}

describe('PRO-84 standalone Sew core candidate profile', () => {
  it('validates the explicitly blocked candidate and selected operation scope', () => {
    expect(validateSewCoreProfile(profile)).toEqual({ valid: true, errors: [] });
    expect(profile.scope.operations.filter((operation: { selected: boolean }) => operation.selected).map((operation: { id: string }) => operation.id)).toEqual([
      'create-fund', 'release', 'cancel-refund', 'dispute', 'resolve-settle', 'dispute-timeout', 'intake-pause',
    ]);
    expect(profile.statusGates.testnetBroadcastAuthorized).toBe(false);
  });

  it('rejects PRF or other artifacts outside the seven-entry deployment boundary', () => {
    const altered = structuredClone(profile);
    altered.artifacts.entries.push({ id: 'prf/registry', fqn: 'contracts/PrfVerifierRegistry.sol:PrfVerifierRegistry', kind: 'deploy', required: true });
    expect(validateSewCoreProfile(altered).valid).toBe(false);
  });

  it('rejects a missing library link target', () => {
    const altered = structuredClone(profile);
    altered.artifacts.entries = altered.artifacts.entries.filter((entry: { id: string }) => entry.id !== 'sew/escrow-vault-accounting-library');
    expect(validateSewCoreProfile(altered).errors.join(' ')).toContain('fully qualified standalone-core artifacts');
  });

  it('rejects an absent or substituted accounting-library FQN binding', () => {
    const altered = structuredClone(profile);
    const vault = altered.artifacts.entries.find((entry: { id: string }) => entry.id === 'sew/escrow-vault');
    vault.libraryBindings['contracts/libraries/EscrowVaultAccountingLibrary.sol:EscrowVaultAccountingLibrary'] = 'sew/unapproved-library';
    expect(validateSewCoreProfile(altered).errors.join(' ')).toContain('bind the accounting library FQN');
  });

  it('rejects enabling execution while the artifact and authority decisions remain unresolved', () => {
    const altered = structuredClone(profile);
    altered.statusGates.profileExecutable = true;
    expect(validateSewCoreProfile(altered).valid).toBe(false);
  });

  it('cross-checks retained observations and local rehearsal against their profile pointers', () => {
    expect(validateSewCoreEvidence(profile, retainedEvidence())).toEqual([]);
  });

  it('requires the retained rehearsal to exercise the deployer handoff guard locally', () => {
    const evidence = retainedEvidence();
    evidence.localRehearsal.negativeChecks.authorityHandoffGuardPassed = false;
    evidence.forkRehearsal.negativeChecks.authorityHandoffGuardPassed = false;
    expect(validateSewCoreEvidence(profile, evidence).join(' ')).toContain('pinned clean seven-artifact release');
    expect(validateSewCoreEvidence(profile, evidence).join(' ')).toContain('fork rehearsal');

    const staleSummary = structuredClone(profile);
    staleSummary.artifacts.observedReplay.localRehearsal.authorityHandoffGuardPassed = false;
    expect(validateSewCoreEvidence(staleSummary, retainedEvidence()).join(' ')).toContain('local-rehearsal summary');
  });

  it('rejects stale profile observation pointers and altered fork release identity', () => {
    const alteredProfile = structuredClone(profile);
    alteredProfile.externalDependencies[0].observation.blockNumber = '1';
    const evidence = retainedEvidence();
    evidence.forkRehearsal.bundleRoot = `0x${'0'.repeat(64)}`;
    expect(validateSewCoreEvidence(alteredProfile, evidence).join(' ')).toContain('USDC evidence pointer');
    expect(validateSewCoreEvidence(profile, evidence).join(' ')).toContain('fork rehearsal');

    const dirtyFork = retainedEvidence();
    dirtyFork.forkRehearsal.source.dirty = true;
    expect(validateSewCoreEvidence(profile, dirtyFork).join(' ')).toContain('fork rehearsal');

    const staleForkSummary = structuredClone(profile);
    staleForkSummary.artifacts.observedReplay.forkedUsdcRehearsal.forkBlockNumber += 1;
    expect(validateSewCoreEvidence(staleForkSummary, retainedEvidence()).join(' ')).toContain('fork-rehearsal summary');
  });
});
