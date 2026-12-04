import { z } from 'zod';

const principal = z.object({
  address: z.string().nullable(),
  signerSetId: z.string().nullable(),
  custodyLocation: z.string().nullable(),
  recovery: z.string().nullable(),
  revocation: z.string().nullable(),
  status: z.enum(['unresolved', 'approved']),
});

const policySchema = z.object({
  schema: z.literal('protocol-deployments.base-sepolia-authority-policy.v1'),
  status: z.literal('blocked'),
  chain: z.object({ id: z.literal('base-sepolia'), chainId: z.literal(84532) }),
  production: z.object({ enabled: z.literal(false), deployerAddress: z.null(), authorities: z.array(z.unknown()) }),
  developerKeyPolicy: z.object({ productionAuthorityAllowed: z.literal(false), check: z.string().min(1) }),
  testnetSafeRecommendation: z.object({
    status: z.literal('accepted-for-testnet-planning'),
    acceptedOn: z.literal('2026-12-03'),
    ownerCount: z.literal(3),
    threshold: z.literal(2),
    governedRoles: z.tuple([z.literal('governanceAdministrator'), z.literal('registryGovernor')]),
    address: z.null(),
    signerSetId: z.null(),
    scope: z.literal('testnet planning only; no authority identity, trusted root, or deployment approval'),
    note: z.string().min(1),
  }),
  principals: z.record(z.string(), principal),
  separation: z.object({
    reviewerMustDifferFrom: z.array(z.string()),
    operatorMustDifferFrom: z.array(z.string()),
    noSharedSignerSets: z.array(z.array(z.string())),
  }),
  evidence: z.object({
    required: z.array(z.string()).min(1),
    replayCommand: z.string().min(1),
    pinnedProtocolDeploymentsCommit: z.string().regex(/^[0-9a-f]{40}$/),
    pinnedArtifact: z.object({ package: z.string(), version: z.string(), bundleRoot: z.string().regex(/^0x[0-9a-f]{64}$/i) }),
  }),
}).passthrough();

export interface AuthorityPolicyCheck {
  valid: boolean;
  errors: string[];
}

/** Checks the non-executable signer policy and preserves unresolved decisions as blockers. */
export function validateAuthorityPolicy(raw: unknown): AuthorityPolicyCheck {
  const parsed = policySchema.safeParse(raw);
  if (!parsed.success) return { valid: false, errors: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) };
  const policy = parsed.data;
  const errors: string[] = [];
  const authorities = policy.production.authorities as Array<{ address?: unknown; signerSetId?: unknown; role?: unknown }>;
  if (policy.production.enabled || policy.production.deployerAddress !== null || authorities.length !== 0) errors.push('production authority must remain disabled and unassigned');
  if (policy.testnetSafeRecommendation.threshold > policy.testnetSafeRecommendation.ownerCount) errors.push('recommended Safe threshold cannot exceed owner count');
  for (const role of policy.testnetSafeRecommendation.governedRoles) {
    const principal = policy.principals[role];
    if (principal?.status !== 'unresolved' || principal.address !== null || principal.signerSetId !== null) {
      errors.push('recommended Safe role ' + role + ' must remain unselected until authority approval');
    }
  }
  for (const [name, entry] of Object.entries(policy.principals)) {
    if (entry.status === 'approved' && (!entry.address || !entry.signerSetId || !entry.custodyLocation || !entry.recovery || !entry.revocation)) errors.push(`${name} cannot be approved with incomplete identity or custody controls`);
    if (entry.status === 'unresolved' && (entry.address !== null || entry.signerSetId !== null)) errors.push(`${name} unresolved identity must not carry an address or signer-set id`);
  }
  const checkDistinct = (roles: string[], label: string) => {
    const populated = roles.map((role) => policy.principals[role]?.signerSetId).filter((id): id is string => Boolean(id));
    if (new Set(populated).size !== populated.length) errors.push(`${label} roles share a signer set`);
  };
  checkDistinct(policy.separation.reviewerMustDifferFrom, 'reviewer separation');
  checkDistinct(policy.separation.operatorMustDifferFrom, 'operator separation');
  for (const roles of policy.separation.noSharedSignerSets) checkDistinct(roles, 'signer segregation');
  if (Object.values(policy.principals).some((entry) => entry.status === 'unresolved') && policy.status !== 'blocked') errors.push('unresolved authority decisions require blocked status');
  return { valid: errors.length === 0, errors };
}
