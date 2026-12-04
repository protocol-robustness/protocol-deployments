import { describe, expect, it } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { validateAuthorityPolicy } from '../src/validate/authority-policy';

const file = path.resolve(__dirname, '../config/pro-rata-v2-entitlement/base-sepolia-authority-policy.v1.json');
const policy = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, any>;

describe('Base Sepolia authority and signer segregation policy', () => {
  it('accepts an explicitly blocked, unresolved policy with pinned replay evidence', () => {
    expect(validateAuthorityPolicy(policy)).toEqual({ valid: true, errors: [] });
    expect(policy.production.enabled).toBe(false);
    expect(policy.production.authorities).toEqual([]);
    expect(policy.evidence.pinnedArtifact.bundleRoot).toMatch(/^0x[0-9a-f]{64}$/);
    expect(policy.testnetSafeRecommendation).toMatchObject({
      status: 'accepted-for-testnet-planning',
      acceptedOn: '2026-12-03',
      ownerCount: 3,
      threshold: 2,
      governedRoles: ['governanceAdministrator', 'registryGovernor'],
      address: null,
      signerSetId: null,
    });
  });

  it('keeps the accepted Safe model non-authoritative until an owner selects actual identities', () => {
    const altered = structuredClone(policy);
    altered.testnetSafeRecommendation.address = '0x1111111111111111111111111111111111111111';
    expect(validateAuthorityPolicy(altered).valid).toBe(false);
  });

  it('rejects enabling production or assigning a production deployer', () => {
    const altered = structuredClone(policy);
    altered.production.enabled = true;
    altered.production.deployerAddress = '0x1111111111111111111111111111111111111111';
    expect(validateAuthorityPolicy(altered).valid).toBe(false);
  });

  it('rejects approval without custody, recovery and revocation records', () => {
    const altered = structuredClone(policy);
    altered.principals.reviewer.status = 'approved';
    altered.principals.reviewer.address = '0x1111111111111111111111111111111111111111';
    altered.principals.reviewer.signerSetId = 'review';
    expect(validateAuthorityPolicy(altered).valid).toBe(false);
  });

  it('rejects shared signer sets across reviewer and operator roles', () => {
    const altered = structuredClone(policy);
    altered.principals.operator = { address: `0x${'1'.repeat(40)}`, signerSetId: 'same', custodyLocation: 'vault', recovery: 'documented', revocation: 'documented', status: 'approved' };
    altered.principals.reviewer = { address: `0x${'2'.repeat(40)}`, signerSetId: 'same', custodyLocation: 'vault', recovery: 'documented', revocation: 'documented', status: 'approved' };
    expect(validateAuthorityPolicy(altered).errors.join(' ')).toContain('share a signer set');
  });
});
