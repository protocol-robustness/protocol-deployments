import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { validateSewDrV3MonadProfile } from '../src/validate/sew-dr-v3-monad-profile';

const file = path.resolve(__dirname, '../config/sew-dr-v3-monad/profile.v1.json');
const profile = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, any>;

describe('Sew DR v3 Monad candidate profile', () => {
  it('pins the fresh governance and full DR v3 graph while remaining blocked', () => {
    expect(validateSewDrV3MonadProfile(profile)).toEqual({ valid: true, errors: [] });
    expect(profile.artifactBundle.bundleRoot).toBe('87256949ede8ce2f469e1ba67156360f598d1843c871858961faf8d8abac9a92');
    expect(profile.sourceEvidence.hostedCi).toBe('success');
    expect(profile.sourceEvidence.independentCleanRebuild).toBe('success');
    expect(profile.sourceEvidence.independentBuildJobId).toBe(161330273083);
    expect(profile.sourceEvidence.independentBuildBundleRoot).toBe(profile.artifactBundle.bundleRoot);
    expect(profile.scope.artifacts).toContain('ResolverStakingModule');
    expect(profile.scope.artifacts).toContain('ResolverSlashingModule');
    expect(profile.scope.artifacts).toContain('InsurancePoolVault');
    expect(profile.governance.mode).toBe('fresh-deployment');
    expect(profile.governance.recommendedParameters.status).toBe('proposed-not-approved');
    expect(profile.governance.recommendedParameters.votingPeriodBlocks).toBe(2016000);
    expect(profile.governance.governor.votingPeriodBlocks).toBeNull();
    expect(profile.economicControls.reversalSlashBps).toBe(0);
    expect(profile.readiness.broadcastAllowed).toBe(false);
  });

  it('rejects execution enablement and reversal-slashing changes', () => {
    const enabled = structuredClone(profile);
    enabled.readiness.broadcastAllowed = true;
    expect(validateSewDrV3MonadProfile(enabled).valid).toBe(false);

    const reversalEnabled = structuredClone(profile);
    reversalEnabled.economicControls.reversalSlashBps = 100;
    expect(validateSewDrV3MonadProfile(reversalEnabled).valid).toBe(false);
  });

  it('rejects artifact and source pin drift', () => {
    const changed = structuredClone(profile);
    changed.artifactBundle.bundleRoot = '0'.repeat(64);
    expect(validateSewDrV3MonadProfile(changed).valid).toBe(false);
  });

  it('rejects an independent rebuild that does not reproduce the pinned bundle', () => {
    const changed = structuredClone(profile);
    changed.sourceEvidence.independentBuildBundleRoot = '0'.repeat(64);
    expect(validateSewDrV3MonadProfile(changed).valid).toBe(false);
  });
});
