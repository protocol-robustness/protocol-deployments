import type { RawEnvironment } from '../config/raw-types';
import { ConfigError } from '../errors';

function isZeroLiteral(value: RawEnvironment['bootstrapActions'][number]['args'][number] | undefined): boolean {
  return !!value && 'literal' in value && typeof value.literal === 'string' && /^0x0{64}$/i.test(value.literal);
}

/**
 * A zero genesis-root sentinel is only valid while an authenticated successor
 * plan replaces it with the independently approved root. Never let legacy-flat
 * deployment reach contract creation with that unresolved placeholder.
 */
export function assertZeroGenesisSealRequiresPrfApproval(input: {
  environment: Pick<RawEnvironment, 'bootstrapActions'>;
  hasPlan: boolean;
  planRequiresPrfApproval: boolean;
  dryRun: boolean;
}): void {
  if (input.dryRun) return;
  const hasZeroGenesisSeal = input.environment.bootstrapActions.some(
    (action) => action.function === 'sealGenesis' && isZeroLiteral(action.args[0]),
  );
  if (!hasZeroGenesisSeal || (input.hasPlan && input.planRequiresPrfApproval)) return;
  throw new ConfigError(
    'PRF_GENESIS_SEAL_PLAN_REQUIRED',
    'A zero-root sealGenesis placeholder requires a bounded plan with authenticated PRF initial-input approval; legacy-flat deployment is disabled for this configuration',
  );
}
