import * as fs from 'fs';
import * as path from 'path';
import { ConfigError } from '../errors';

const PROTECTED_PRO_RATA_BASE_PROFILE = 'prf/pro-rata-v2-entitlement/base-sepolia';

/**
 * Refuse the protected Base pro-rata resume path until an approved plan binds
 * the DQI policy/trust roots to the deployment record. The read-only replay
 * CLI's caller-supplied trust root is not an authorization suitable for this
 * runner boundary.
 */
export function assertProtectedProRataResumeIsBound(input: {
  environment: string;
  profileDir?: string;
  resume: boolean;
}): void {
  if (!input.resume || input.environment !== 'base-sepolia' || !input.profileDir) return;

  const profilePath = path.join(input.profileDir, 'base-sepolia.profile.json');
  if (!fs.existsSync(profilePath)) return;

  let profile: unknown;
  try {
    profile = JSON.parse(fs.readFileSync(profilePath, 'utf8')) as unknown;
  } catch {
    return; // The regular profile loader reports malformed profile input.
  }
  if (!profile || typeof profile !== 'object' || !('profileId' in profile) || profile.profileId !== PROTECTED_PRO_RATA_BASE_PROFILE) return;

  throw new ConfigError(
    'DQI_RESUME_PLAN_BINDING_REQUIRED',
    'Protected pro-rata Base resume is disabled: no approved deployment-plan binding connects this deployment identity to trusted DQI policy, replay-trust and RESUME gate roots. Read-only qualification reports do not authorize runner continuation.',
    { path: profilePath, details: { profileId: PROTECTED_PRO_RATA_BASE_PROFILE, environment: input.environment } },
  );
}
