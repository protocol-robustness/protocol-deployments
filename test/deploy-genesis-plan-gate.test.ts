import { describe, expect, it } from 'vitest';
import { assertZeroGenesisSealRequiresPrfApproval } from '../src/deployment/genesis-seal-plan-gate';

const ZERO = `0x${'00'.repeat(32)}`;
const action = {
  id: 'seal-genesis',
  target: 'prf/genesis',
  function: 'sealGenesis',
  args: [{ literal: ZERO }, { runtimeCodeHash: 'prf/genesis' }, { runtimeCodeHash: 'prf/governance-authority' }],
};

describe('genesis seal plan gate', () => {
  it('rejects unresolved zero-root seal actions without an approval-bound plan', () => {
    expect(() => assertZeroGenesisSealRequiresPrfApproval({
      environment: { bootstrapActions: [action] },
      hasPlan: false,
      planRequiresPrfApproval: false,
      dryRun: false,
    })).toThrow(expect.objectContaining({ code: 'PRF_GENESIS_SEAL_PLAN_REQUIRED' }));
  });

  it('requires the attached plan to carry the PRF initial-input approval policy', () => {
    expect(() => assertZeroGenesisSealRequiresPrfApproval({
      environment: { bootstrapActions: [action] },
      hasPlan: true,
      planRequiresPrfApproval: false,
      dryRun: false,
    })).toThrow(expect.objectContaining({ code: 'PRF_GENESIS_SEAL_PLAN_REQUIRED' }));
  });

  it('allows the zero-root sentinel only for a plan that requires PRF approval', () => {
    expect(() => assertZeroGenesisSealRequiresPrfApproval({
      environment: { bootstrapActions: [action] },
      hasPlan: true,
      planRequiresPrfApproval: true,
      dryRun: false,
    })).not.toThrow();
  });

  it('allows nonzero local roots and non-broadcast dry runs', () => {
    expect(() => assertZeroGenesisSealRequiresPrfApproval({
      environment: { bootstrapActions: [{ ...action, args: [{ literal: `0x${'55'.repeat(32)}` }, ...action.args.slice(1)] }] },
      hasPlan: false,
      planRequiresPrfApproval: false,
      dryRun: false,
    })).not.toThrow();
    expect(() => assertZeroGenesisSealRequiresPrfApproval({
      environment: { bootstrapActions: [action] },
      hasPlan: false,
      planRequiresPrfApproval: false,
      dryRun: true,
    })).not.toThrow();
  });
});
