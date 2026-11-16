import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '..');
const tempDirs: string[] = [];

function tempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'resolve-cli-approval-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe('resolve CLI plan-specific approval gate', () => {
  it('resolves the Sew plan without PRF approval inputs and keeps PRF fail-closed', () => {
    const dir = tempDir();
    const out = path.join(dir, 'sew.resolved.json');
    const cli = path.join(root, 'src/cli/resolve.ts');
    const common = [
      '-r', 'ts-node/register/transpile-only', cli,
      '--env', 'local',
      '--fixtures', path.join(root, 'fixtures/releases/sew-core-0.1.2/packages'),
    ];
    const sew = spawnSync(process.execPath, [
      ...common,
      '--profile', path.join(root, 'config/sew-core'),
      '--plan', path.join(root, 'config/sew-core/local.plan.v1.json'),
      '--out', out,
    ], { cwd: root, encoding: 'utf8', timeout: 120_000 });
    expect(sew.error).toBeUndefined();
    expect(sew.status, sew.stderr).toBe(0);
    expect(Object.keys(JSON.parse(fs.readFileSync(out, 'utf8')).spec.contracts)).toHaveLength(14);

    const prf = spawnSync(process.execPath, [
      ...common,
      '--profile', path.join(root, 'config/pro-rata-v2-entitlement'),
      '--plan', path.join(root, 'config/pro-rata-v2-entitlement/successor-fork.plan.v1.json'),
      '--out', path.join(dir, 'prf.resolved.json'),
    ], { cwd: root, encoding: 'utf8', timeout: 120_000 });
    expect(prf.error).toBeUndefined();
    expect(prf.status).not.toBe(0);
    expect(prf.stderr).toContain('PRF_INITIAL_APPROVAL_REQUIRED');
  }, 180_000);
});
