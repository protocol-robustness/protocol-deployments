import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { assertProtectedProRataResumeIsBound } from '../src/deployment/protected-pro-rata-resume-guard';

const tempDirs: string[] = [];
function makeProfile(profileId: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dqi-resume-profile-'));
  tempDirs.push(dir);
  fs.writeFileSync(path.join(dir, 'base-sepolia.profile.json'), JSON.stringify({ profileId }));
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe('protected pro-rata Base deployment resume guard', () => {
  it('blocks the actual protected Base resume path until trusted plan bindings are approved', () => {
    const profileDir = makeProfile('prf/pro-rata-v2-entitlement/base-sepolia');
    expect(() => assertProtectedProRataResumeIsBound({ environment: 'base-sepolia', profileDir, resume: true }))
      .toThrow(expect.objectContaining({ code: 'DQI_RESUME_PLAN_BINDING_REQUIRED' }));
  });

  it('blocks the real deploy CLI before the incomplete profile or runtime can be resolved', () => {
    const root = path.resolve(__dirname, '..');
    const profileDir = path.join(root, 'config/pro-rata-v2-entitlement');
    expect(() => execFileSync(process.execPath, [
      '-r', 'ts-node/register/transpile-only', path.join(root, 'src/cli/deploy.ts'),
      'base-sepolia', '--profile', profileDir, '--legacy-flat', '--resume', '--dry-run',
    ], { cwd: root, encoding: 'utf8', env: { ...process.env, RPC_URL: '' } }))
      .toThrow(/Protected pro-rata Base resume is disabled/);
  });

  it('leaves local successor sessions and other Base profiles unchanged', () => {
    const profileDir = makeProfile('prf/pro-rata-v2-entitlement/base-sepolia');
    expect(() => assertProtectedProRataResumeIsBound({ environment: 'local', profileDir, resume: true })).not.toThrow();
    const otherProfile = makeProfile('prf/pro-95/base-sepolia');
    expect(() => assertProtectedProRataResumeIsBound({ environment: 'base-sepolia', profileDir: otherProfile, resume: true })).not.toThrow();
  });

  it('does not affect new deployments or invocations without the protected profile', () => {
    expect(() => assertProtectedProRataResumeIsBound({ environment: 'base-sepolia', profileDir: makeProfile('other'), resume: false })).not.toThrow();
    expect(() => assertProtectedProRataResumeIsBound({ environment: 'base-sepolia', resume: true })).not.toThrow();
  });
});
