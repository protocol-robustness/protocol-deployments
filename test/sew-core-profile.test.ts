import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { validateSewCoreEvidence, validateSewCoreProfile } from '../src/validate/sew-core-profile';

const file = path.resolve(__dirname, '../config/sew-core/standalone-profile.v1.json');
const profile = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, any>;
const evidenceRoot = path.resolve(__dirname, '../config/sew-core/observations');
function retainedEvidence() {
  return {
    usdcObservation: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'base-sepolia-usdc-read-20261126.json'), 'utf8')),
    codeSizeProbe: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'base-sepolia-code-size-probe-20261031.json'), 'utf8')),
    localRehearsal: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'local-rehearsal-20261027.json'), 'utf8')),
    forkRehearsal: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'local-fork-usdc-rehearsal-20261027.json'), 'utf8')),
    engineRehearsal: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'engine-rehearsal-20261031.json'), 'utf8')),
    engineForkRehearsal: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'engine-fork-rehearsal-20261031.json'), 'utf8')),
    governanceWiring: JSON.parse(fs.readFileSync(path.join(evidenceRoot, 'base-sepolia-governance-wiring-20261126.json'), 'utf8')),
  };
}

describe('standalone SewCoreVault Base Sepolia candidate profile', () => {
  it('validates the blocked candidate and external governance selection', () => {
    expect(validateSewCoreProfile(profile)).toEqual({ valid: true, errors: [] });
    expect(profile.artifacts.version).toBe('0.1.2');
    expect(profile.artifacts.entries.find((entry: { id: string }) => entry.id === 'shared/timelock').kind).toBe('external-existing');
    expect(profile.authorityMatrix.find((entry: { role: string }) => entry.role === 'governance-timelock').address).toBe('0xD62A6C62233357B6681F9410218FE53BA931fDD1');
    expect(profile.scope.operations.filter((operation: { selected: boolean }) => operation.selected).map((operation: { id: string }) => operation.id)).toEqual([
      'create-fund', 'release', 'automatic-timed-actions', 'pull-withdrawal', 'cancel-refund', 'dispute', 'resolve-settle', 'dispute-timeout', 'intake-pause', 'role-administration',
    ]);
    expect(profile.statusGates.testnetBroadcastAuthorized).toBe(false);
  });

  it('rejects PRF or other artifacts outside the 13-entry SewCoreVault boundary', () => {
    const altered = structuredClone(profile);
    altered.artifacts.entries.push({ id: 'prf/registry', fqn: 'contracts/PrfVerifierRegistry.sol:PrfVerifierRegistry', kind: 'deploy', required: true });
    expect(validateSewCoreProfile(altered).valid).toBe(false);
  });

  it('rejects a missing linked library binding', () => {
    const altered = structuredClone(profile);
    const vault = altered.artifacts.entries.find((entry: { id: string }) => entry.id === 'sew/sew-core-vault');
    delete vault.libraryBindings['contracts/libraries/EscrowCreationLogic.sol:EscrowCreationLogic'];
    expect(validateSewCoreProfile(altered).errors.join(' ')).toContain('bind every selected linked library');
  });

  it('rejects enabling execution while policy and signer gates remain open', () => {
    const altered = structuredClone(profile);
    altered.statusGates.profileExecutable = true;
    expect(validateSewCoreProfile(altered).valid).toBe(false);
  });

  it('cross-checks asset, engine, fork, and Governor-linked governance evidence', () => {
    expect(validateSewCoreEvidence(profile, retainedEvidence())).toEqual([]);
  });

  it('rejects a stale asset pointer or mismatched governance wiring', () => {
    const alteredProfile = structuredClone(profile);
    alteredProfile.externalDependencies[0].observation.blockNumber = '1';
    expect(validateSewCoreEvidence(alteredProfile, retainedEvidence()).join(' ')).toContain('USDC evidence pointer');

    const evidence = retainedEvidence();
    evidence.governanceWiring.governor.timelock = '0x0000000000000000000000000000000000000001';
    expect(validateSewCoreEvidence(profile, evidence).join(' ')).toContain('existing Base Sepolia Governor/token/Timelock');
  });
});
