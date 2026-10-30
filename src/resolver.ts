import { ConfigError } from './errors';
import type { BundleConsumer } from './artifacts/bundle';
import type { ResolvedArtifact } from './artifacts/types';
import type { LoadedConfig } from './config/load';
import type {
  RawLogicalContract,
  RawParameter,
  RawArtifactSource,
  RawBinding,
  RawEnvironment,
  RelationshipKey,
} from './config/raw-types';
import { RELATIONSHIP_KEYS as REL_KEYS } from './config/raw-types';
import type {
  ResolvedSpec,
  ResolvedContract,
  ResolvedParameter,
  ResolvedGovernanceGroup,
  ResolvedLane,
  ResolvedGovernor,
  ResolvedVerification,
  ResolvedVerificationProfile,
  ResolvedVerifierInstance,
  ResolvedChain,
  ResolvedDeploymentPlan,
  DeploymentPlanStep,
  ResolvedRelationship,
  ResolvedBinding,
} from './canonical';

const REL: readonly RelationshipKey[] = REL_KEYS;

export interface ResolveInput {
  config: LoadedConfig;
  environment: RawEnvironment;
  bundle: BundleConsumer;
}

export interface ResolveOptions {
  /** provenance tag for the chain binding (e.g. environment name). */
  environmentSource?: string;
  /** Authenticated plans require full linked-library identity closure before execution. */
  validateLinkedLibraries?: boolean;
}

function requireKnown(
  id: string,
  known: ReadonlySet<string>,
  code: string,
  what: string,
): void {
  if (!known.has(id)) {
    throw new ConfigError(code, `Unknown ${what} '${id}'`, { details: { id } });
  }
}

function paramValueToJson(v: RawParameter['value']): string | number | boolean {
  if (typeof v === 'bigint') return v.toString();
  return v;
}

function bigintToJson(v: bigint): string {
  return v.toString();
}

function resolveBinding(
  binding: RawBinding,
  logicalId: string,
  parameters: Record<string, RawParameter>,
  contractIds: ReadonlySet<string>,
  externalAddresses: Record<string, string> | undefined,
): ResolvedBinding {
  if ('literal' in binding) return { kind: 'literal', value: paramValueToJson(binding.literal) };
  if ('parameter' in binding) {
    if (!parameters[binding.parameter]) {
      throw new ConfigError('UNKNOWN_BINDING_PARAMETER', `Constructor binding '${logicalId}.${binding.parameter}' references an undeclared parameter`);
    }
    return { kind: 'parameter', parameter: binding.parameter };
  }
  if ('contractAddress' in binding) {
    requireKnown(binding.contractAddress, contractIds, 'UNKNOWN_BINDING_CONTRACT', 'constructor binding contract');
    return { kind: 'contract-address', contract: binding.contractAddress };
  }
  if ('runtimeCodeHash' in binding) {
    requireKnown(binding.runtimeCodeHash, contractIds, 'UNKNOWN_BINDING_CONTRACT', 'runtime code hash binding contract');
    return { kind: 'runtime-code-hash', contract: binding.runtimeCodeHash };
  }
  if ('deployer' in binding) return { kind: 'deployer' };
  if ('externalAddress' in binding) {
    if (!externalAddresses?.[binding.externalAddress]) {
      throw new ConfigError('UNKNOWN_EXTERNAL_ADDRESS', `Constructor binding '${logicalId}' references unknown external address '${binding.externalAddress}'`);
    }
    return { kind: 'external-address', name: binding.externalAddress };
  }
  return { kind: 'array', values: binding.array.map((v) => resolveBinding(v, logicalId, parameters, contractIds, externalAddresses)) };
}

export function resolve(input: ResolveInput, options: ResolveOptions = {}): ResolvedSpec {
  const { config, environment, bundle } = input;
  const { architecture, governance, verification } = config;

  if (environment.chain.kind === 'testnet' || environment.chain.kind === 'mainnet') {
    assertPublicEnvironmentHasNoPlaceholders(
      architecture.contracts,
      // External contracts (e.g. an already-deployed governance token) are not
      // constructed by this deployment, so their constructor bindings are not
      // public-environment identity/role placeholders.
      new Set(Object.keys(environment.externalContracts ?? {})),
    );
  }

  const contractIds = new Set(Object.keys(architecture.contracts));
  const sourceIds = new Set(Object.keys(architecture.artifactSources));

  // ---------------------------------------------------------------------
  // 1. Validate artifact source references and bind artifacts.
  // ---------------------------------------------------------------------
  const artifacts: Record<string, ResolvedArtifact> = {};
  const rawContracts: Record<string, RawLogicalContract> = {};

  for (const [logicalId, rc] of Object.entries(architecture.contracts)) {
    requireKnown(rc.artifactSource, sourceIds, 'UNKNOWN_ARTIFACT_SOURCE', `artifact source '${rc.artifactSource}' for contract`);
    const srcDef: RawArtifactSource = architecture.artifactSources[rc.artifactSource]!;
    const key = `${rc.artifactSource}/${rc.artifact}`;
    if (!artifacts[key]) {
      const resolvedArtifact = bundle.bindArtifact(
        rc.artifactSource,
        srcDef.package,
        srcDef.version,
        rc.artifact,
      );
      artifacts[key] = resolvedArtifact;
    }
    rawContracts[logicalId] = rc;
  }

  // ---------------------------------------------------------------------
  // 2. Validate relationships (known targets + dependency cycles).
  // ---------------------------------------------------------------------
  for (const [logicalId, rc] of Object.entries(rawContracts)) {
    const rels = rc.relationships ?? {};
    for (const key of REL) {
      const targets = rels[key] ?? [];
      for (const t of targets) {
        requireKnown(t, contractIds, 'UNKNOWN_DEPENDENCY', `relationship '${key}' target`);
        if (t === logicalId) {
          throw new ConfigError('DEPENDENCY_CYCLE', `Contract '${logicalId}' references itself in relationship '${key}'`);
        }
      }
    }
  }
  detectDependencyCycles(rawContracts);

  // ---------------------------------------------------------------------
  // 3. Apply environment overlay to parameters.
  // ---------------------------------------------------------------------
  const appliedParams: Record<string, Record<string, RawParameter>> = {};
  for (const [logicalId, rc] of Object.entries(rawContracts)) {
    appliedParams[logicalId] = { ...(rc.parameters ?? {}) };
  }

  const overlays = environment.overlays ?? ({} as Record<string, { parameters: Record<string, RawParameter> }>);
  for (const [logicalId, overlay] of Object.entries(overlays)) {
    requireKnown(logicalId, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', 'overlay target');
    const base = appliedParams[logicalId]!;
    for (const [pname, op] of Object.entries(overlay.parameters)) {
      if (base[pname] === undefined) {
        throw new ConfigError(
          'UNKNOWN_PARAMETER',
          `Environment overlay sets parameter '${pname}' on '${logicalId}' which is not declared`,
        );
      }
      const baseP = base[pname]!;
      base[pname] = { ...baseP, value: op.value };
    }
  }

  // ---------------------------------------------------------------------
  // 4. Validate parameter values against constraints.
  // ---------------------------------------------------------------------
  validateParameterConstraints(rawContracts, appliedParams);

  // ---------------------------------------------------------------------
  // 5. Resolve governance.
  // ---------------------------------------------------------------------
  const governanceResult = resolveGovernance(governance, contractIds, rawContracts);

  // ---------------------------------------------------------------------
  // 6. Resolve verification.
  // ---------------------------------------------------------------------
  const verificationResult = resolveVerification(verification, contractIds, rawContracts);

  // ---------------------------------------------------------------------
  // 7. Resolve chain binding.
  // ---------------------------------------------------------------------
  const chain: ResolvedChain = {
    logicalRole: environment.chain.logicalRole,
    chainId: environment.chain.chainId,
    kind: environment.chain.kind,
    source: options.environmentSource ?? environment.environment,
  };
  if (!Number.isInteger(chain.chainId) || chain.chainId <= 0) {
    throw new ConfigError('UNRESOLVED_CHAIN_BINDING', `Invalid chainId ${chain.chainId} for environment '${environment.environment}'`);
  }

  // ---------------------------------------------------------------------
  // 8. Resolve deployment order (explicit) + dependency satisfaction.
  // ---------------------------------------------------------------------
  const externalContractIds = new Set(Object.keys(environment.externalContracts ?? {}));
  const deployment = resolveDeploymentOrder(environment, contractIds, rawContracts, externalContractIds);
  validateConstructorBindings(rawContracts, artifacts, deployment, externalContractIds);
  // Planned deployments require link closure before any transaction. Preserve
  // legacy local resolution compatibility for profiles not using plan execution.
  if (options.validateLinkedLibraries || environment.chain.kind === 'testnet' || environment.chain.kind === 'mainnet') {
    validateLibraryBindings(rawContracts, artifacts, deployment, externalContractIds);
  }

  // ---------------------------------------------------------------------
  // 9. Assemble resolved contracts.
  // ---------------------------------------------------------------------
  const contracts: Record<string, ResolvedContract> = {};
  const orderOf: Record<string, number> = {};
  deployment.steps.forEach((s) => {
    orderOf[s.logicalId] = s.order;
  });

  for (const [logicalId, rc] of Object.entries(rawContracts)) {
    const srcDef = architecture.artifactSources[rc.artifactSource]!;
    const artifact = artifacts[`${rc.artifactSource}/${rc.artifact}`]!;
    const params = appliedParams[logicalId]!;

    const parameters: ResolvedParameter[] = Object.entries(params).map(([name, p]) => {
      const baseDeclared = (rc.parameters ?? {})[name] !== undefined;
      const overriddenByEnv = environment.overlays?.[logicalId]?.parameters[name] !== undefined;
      return {
        name,
        value: paramValueToJson(p.value),
        mutability: p.mutability,
        constraint: p.constraint
          ? 'range' in p.constraint
            ? { type: 'range', min: p.constraint.range[0].toString(), max: p.constraint.range[1].toString() }
            : { type: 'oneOf', values: p.constraint.oneOf.map((x) => x.toString()) }
          : undefined,
        overriddenByEnv,
        valueSource: overriddenByEnv ? 'environment' : baseDeclared ? 'architecture' : 'architecture',
      };
    });

    const relationships: ResolvedRelationship[] = [];
    for (const key of REL) {
      for (const target of rc.relationships?.[key] ?? []) {
        relationships.push({ key, target });
      }
    }

    contracts[logicalId] = {
      logicalId,
      scope: rc.scope,
      artifactSource: rc.artifactSource,
      artifactName: rc.artifact,
      artifact,
      parameters,
      constructorBindings: rc.constructorBindings
        ? Object.fromEntries(Object.entries(rc.constructorBindings).map(([name, binding]) => [
            name,
            resolveBinding(binding, logicalId, params, contractIds, environment.externalAddresses),
          ]))
        : undefined,
      libraryBindings: rc.libraryBindings,
      relationships,
      deploymentOrder: orderOf[logicalId] ?? -1,
      deploymentKind: externalContractIds.has(logicalId) ? 'external' : 'deployment',
      externalAddress: environment.externalContracts?.[logicalId]?.address,
      governedByGroups: governanceResult.contractToGroups[logicalId] ?? [],
    };
  }

  // ---------------------------------------------------------------------
  // 10. Intended state snapshot (chain + params). Observed is separate.
  // ---------------------------------------------------------------------
  const intendedParams: Record<string, unknown> = {};
  for (const [logicalId, rc] of Object.entries(contracts)) {
    intendedParams[logicalId] = {
      logicalId: rc.logicalId,
      parameters: Object.fromEntries(rc.parameters.map((p) => [p.name, p.value])),
    };
  }

  const spec: ResolvedSpec = {
    specVersion: 1,
    environment: environment.environment,
    chain,
    externalAddresses: environment.externalAddresses,
    externalContracts: Object.fromEntries(Object.entries(environment.externalContracts ?? {}).map(([id, value]) => [id, value])),
    artifacts,
    contracts,
    governance: governanceResult.governance,
    verification: verificationResult,
    deployment,
    intended: {
      chainId: chain.chainId,
      contracts: intendedParams as ResolvedSpec['intended']['contracts'],
    },
  };

  return spec;
}

const authorityBindingNames = new Set([
  'admin', 'initialOwner', 'moduleManagementAddress', 'governor_', 'genesis_',
  'configurationExecutor_', 'verifierRegistry_', 'sp1Verifier_', 'authority_',
  'sealer_', 'applicationAuthority_', 'governance_',
]);

function isZeroBytes32(value: unknown): boolean {
  return typeof value === 'string' && /^0x0{64}$/i.test(value);
}

function hasDeployerBinding(binding: RawBinding): boolean {
  if ('deployer' in binding) return true;
  if ('array' in binding) return binding.array.some(hasDeployerBinding);
  return false;
}

/** Public-network resolution fails closed until identity and privileged roles are explicit. */
function assertPublicEnvironmentHasNoPlaceholders(
  contracts: Record<string, RawLogicalContract>,
  externalContractIds: ReadonlySet<string> = new Set(),
): void {
  // Report identity placeholders before role configuration so an operator can
  // correct the proof/config commitment first, even when both are invalid.
  for (const [logicalId, contract] of Object.entries(contracts)) {
    if (externalContractIds.has(logicalId)) continue;
    for (const [name, binding] of Object.entries(contract.constructorBindings ?? {})) {
      if ('literal' in binding && isZeroBytes32(binding.literal)) {
        throw new ConfigError(
          'PUBLIC_PLACEHOLDER_BINDING',
          `Public-network contract '${logicalId}.${name}' cannot use a zero bytes32 placeholder`,
        );
      }
    }
  }
  for (const [logicalId, contract] of Object.entries(contracts)) {
    if (externalContractIds.has(logicalId)) continue;
    for (const [name, binding] of Object.entries(contract.constructorBindings ?? {})) {
      if (authorityBindingNames.has(name) && hasDeployerBinding(binding)) {
        throw new ConfigError(
          'PUBLIC_DEPLOYER_ROLE_BINDING',
          `Public-network authority binding '${logicalId}.${name}' must name an explicit role holder, not the deployer`,
        );
      }
    }
  }
}

function validateConstructorBindings(
  contracts: Record<string, RawLogicalContract>,
  artifacts: Record<string, ResolvedArtifact>,
  deployment: ResolvedDeploymentPlan,
  externalContractIds: ReadonlySet<string>,
): void {
  const order = Object.fromEntries(deployment.steps.map((step) => [step.logicalId, step.order]));
  for (const [logicalId, contract] of Object.entries(contracts)) {
    if (!contract.constructorBindings) continue;
    const artifact = artifacts[`${contract.artifactSource}/${contract.artifact}`]!;
    const constructor = (artifact.abi as Array<{ type?: string; inputs?: Array<{ name?: string }> }>).find((entry) => entry.type === 'constructor');
    const inputs = constructor?.inputs ?? [];
    const expected = new Set(inputs.map((input) => input.name ?? ''));
    for (const name of Object.keys(contract.constructorBindings)) {
      if (!expected.has(name)) throw new ConfigError('UNKNOWN_CONSTRUCTOR_BINDING', `Constructor binding '${logicalId}.${name}' is not an ABI input`);
    }
    for (const input of inputs) {
      if (!input.name || !contract.constructorBindings[input.name]) {
        throw new ConfigError('UNRESOLVED_CONSTRUCTOR_ARG', `Constructor input '${input.name ?? '<unnamed>'}' for '${logicalId}' has no typed binding`);
      }
    }
    const checkOrder = (binding: RawBinding): void => {
      if ('contractAddress' in binding || 'runtimeCodeHash' in binding) {
        const referenced = 'contractAddress' in binding ? binding.contractAddress : binding.runtimeCodeHash;
        if (externalContractIds.has(referenced)) return;
        const referencedOrder = order[referenced];
        const currentOrder = order[logicalId];
        if (referencedOrder === undefined || currentOrder === undefined || referencedOrder >= currentOrder) {
          throw new ConfigError('CONSTRUCTOR_BINDING_ORDER', `Constructor binding '${logicalId}' references '${referenced}' before it is deployed`);
        }
      }
      if ('array' in binding) binding.array.forEach(checkOrder);
    };
    Object.values(contract.constructorBindings).forEach(checkOrder);
  }
}

function libraryReferenceIds(...referenceSets: Array<ResolvedArtifact['linkReferences']>): string[] {
  return [...new Set(referenceSets.flatMap((refs) => Object.entries(refs ?? {}).flatMap(([sourcePath, libraries]) =>
    Object.keys(libraries).map((name) => `${sourcePath}:${name}`))))].sort();
}

export function validateLibraryBindings(
  contracts: Record<string, RawLogicalContract>,
  artifacts: Record<string, ResolvedArtifact>,
  deployment: ResolvedDeploymentPlan,
  externalContractIds: ReadonlySet<string>,
): void {
  const order = Object.fromEntries(deployment.steps.map((step) => [step.logicalId, step.order]));
  for (const [logicalId, contract] of Object.entries(contracts)) {
    const artifact = artifacts[`${contract.artifactSource}/${contract.artifact}`];
    const refs = libraryReferenceIds(artifact?.linkReferences, artifact?.deployedLinkReferences);
    const bindings = contract.libraryBindings ?? {};
    const expected = [...refs].sort();
    const provided = Object.keys(bindings).sort();
    if (expected.length !== provided.length || expected.some((id, index) => id !== provided[index])) {
      if (expected.length > 0 || provided.length > 0) {
        throw new ConfigError('LIBRARY_BINDING_SET_MISMATCH', `Library bindings for '${logicalId}' must exactly match artifact link references`, {
          details: { expected, provided },
        });
      }
    }
    for (const [reference, libraryId] of Object.entries(bindings)) {
      if (!Object.hasOwn(contracts, libraryId)) {
        throw new ConfigError('UNKNOWN_LIBRARY_CONTRACT', `Library binding '${logicalId}.${reference}' targets unknown contract '${libraryId}'`);
      }
      const libraryContract = contracts[libraryId]!;
      const libraryArtifact = artifacts[`${libraryContract.artifactSource}/${libraryContract.artifact}`];
      if (libraryArtifact?.fullyQualifiedName !== reference) {
        throw new ConfigError('LIBRARY_ARTIFACT_IDENTITY_MISMATCH', `Library binding '${logicalId}.${reference}' targets '${libraryId}' with artifact FQN '${libraryArtifact?.fullyQualifiedName ?? 'missing'}'`);
      }
      if (libraryId === logicalId) {
        throw new ConfigError('LIBRARY_BINDING_CYCLE', `Contract '${logicalId}' cannot link itself`);
      }
      if (!(contract.relationships?.dependsOn ?? []).includes(libraryId)) {
        throw new ConfigError('LIBRARY_DEPENDENCY_UNDECLARED', `Library '${libraryId}' linked by '${logicalId}' must also be declared in its dependsOn relationships`);
      }
      if (!externalContractIds.has(libraryId) &&
          (order[libraryId] === undefined || order[logicalId] === undefined || order[libraryId]! >= order[logicalId]!)) {
        throw new ConfigError('LIBRARY_BINDING_ORDER', `Library '${libraryId}' must be deployed before '${logicalId}'`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Dependency cycles
// ---------------------------------------------------------------------------

function detectDependencyCycles(
  contracts: Record<string, RawLogicalContract>,
): void {
  const GRAY = 1;
  const BLACK = 2;
  // Unvisited nodes have color undefined; GRAY = on the current DFS stack.
  const color: Record<string, number | undefined> = {};
  const dependents = (id: string): string[] => contracts[id]?.relationships?.dependsOn ?? [];

  const visit = (id: string, trail: string[]): void => {
    color[id] = GRAY;
    for (const dep of dependents(id)) {
      if (color[dep] === GRAY) {
        const cycle = [...trail, dep].join(' -> ');
        throw new ConfigError('DEPENDENCY_CYCLE', `Dependency cycle detected: ${cycle}`);
      }
      if (color[dep] === undefined) visit(dep, [...trail, dep]);
    }
    color[id] = BLACK;
  };

  for (const id of Object.keys(contracts)) {
    if (color[id] === undefined) visit(id, [id]);
  }
}

// ---------------------------------------------------------------------------
// Parameter constraints
// ---------------------------------------------------------------------------

function validateParameterConstraints(
  contracts: Record<string, RawLogicalContract>,
  applied: Record<string, Record<string, RawParameter>>,
): void {
  for (const [logicalId, params] of Object.entries(applied)) {
    void contracts;
    for (const [pname, p] of Object.entries(params)) {
      if (p.constraint === undefined) continue;
      const c = p.constraint;
      const v = p.value;
      if (typeof v !== 'bigint') {
        throw new ConfigError(
          'PARAM_OUT_OF_CONSTRAINT',
          `Parameter '${logicalId}.${pname}' has a constraint but its value is not an integer`,
        );
      }
      if ('range' in c) {
        const [lo, hi] = c.range;
        if (v < lo || v > hi) {
          throw new ConfigError(
            'PARAM_OUT_OF_CONSTRAINT',
            `Parameter '${logicalId}.${pname}' value ${v} outside range [${lo}, ${hi}]`,
          );
        }
      } else {
        if (!c.oneOf.includes(v)) {
          throw new ConfigError(
            'PARAM_OUT_OF_CONSTRAINT',
            `Parameter '${logicalId}.${pname}' value ${v} not in allowed set [${c.oneOf.join(', ')}]`,
          );
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Governance resolution
// ---------------------------------------------------------------------------

interface GovernanceResult {
  governance: ResolvedSpec['governance'];
  contractToGroups: Record<string, string[]>;
}

function resolveGovernance(
  governance: LoadedConfig['governance'],
  contractIds: ReadonlySet<string>,
  contracts: Record<string, RawLogicalContract>,
): GovernanceResult {
  const governorIds = new Set(Object.keys(governance.governors));
  const laneIds = new Set(Object.keys(governance.lanes));
  const tokenIds = new Set(Object.keys(governance.tokens ?? {}));

  // token id -> logical contract id
  const tokenContracts: Record<string, string> = {};
  for (const [tid, t] of Object.entries(governance.tokens ?? {})) {
    requireKnown(t.contract, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', `token '${tid}' contract`);
    tokenContracts[tid] = t.contract;
  }

  const governors: ResolvedGovernor[] = Object.entries(governance.governors).map(
    ([id, g]) => {
      requireKnown(g.contract, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', `governor '${id}' contract`);
      requireKnown(g.token, tokenIds, 'UNKNOWN_TOKEN', `governor '${id}' token`);
      return {
        id,
        contract: g.contract,
        token: tokenContracts[g.token]!,
        tokenSource: g.token,
        quorum: g.quorum !== undefined ? bigintToJson(g.quorum) : undefined,
        proposalThreshold: g.proposalThreshold !== undefined ? bigintToJson(g.proposalThreshold) : undefined,
      };
    },
  );

  const lanes: ResolvedLane[] = Object.entries(governance.lanes).map(([id, l]) => {
    requireKnown(l.governor, governorIds, 'UNKNOWN_GOVERNOR', `lane '${id}' governor`);
    requireKnown(l.timelock, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', `lane '${id}' timelock`);
    return { id, governor: l.governor, timelock: l.timelock };
  });

  const groups: ResolvedGovernanceGroup[] = [];
  const contractToGroups: Record<string, string[]> = {};
  // Track which (contract, parameter) are governed by some group.
  const governedParams = new Set<string>();

  for (const [gid, g] of Object.entries(governance.groups)) {
    requireKnown(g.lane, laneIds, 'UNKNOWN_GOVERNANCE_GROUP', `group '${gid}' lane`);
    const operations = Object.entries(g.operations).map(([oid, op]) => {
      requireKnown(op.target, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', `group '${gid}' operation '${oid}' target`);
      const cparams = contracts[op.target]?.parameters ?? {};
      if (cparams[op.parameter] === undefined) {
        throw new ConfigError(
          'UNKNOWN_PARAMETER',
          `Group '${gid}' operation '${oid}' targets parameter '${op.parameter}' not declared on '${op.target}'`,
        );
      }
      contractToGroups[op.target] = [...(contractToGroups[op.target] ?? []), gid];
      governedParams.add(`${op.target}.${op.parameter}`);
      return { id: oid, target: op.target, parameter: op.parameter };
    });
    groups.push({ id: gid, lane: g.lane, operations });
  }

  // Validate governed parameters have authority; immutable not assigned governance.
  for (const [logicalId, rc] of Object.entries(contracts)) {
    for (const [pname, p] of Object.entries(rc.parameters ?? {})) {
      if (p.mutability === 'governed' && !governedParams.has(`${logicalId}.${pname}`)) {
        throw new ConfigError(
          'GOVERNED_PARAM_NO_AUTHORITY',
          `Parameter '${logicalId}.${pname}' is governed but no governance group assigns it authority`,
        );
      }
      if (p.mutability === 'immutable' && governedParams.has(`${logicalId}.${pname}`)) {
        throw new ConfigError(
          'IMMUTABLE_ASSIGNED_GOVERNANCE',
          `Parameter '${logicalId}.${pname}' is immutable but a governance group attempts to govern it`,
        );
      }
    }
  }

  return {
    governance: { governors, lanes, groups },
    contractToGroups,
  };
}

// ---------------------------------------------------------------------------
// Verification resolution
// ---------------------------------------------------------------------------

function resolveVerification(
  verification: LoadedConfig['verification'],
  contractIds: ReadonlySet<string>,
  contracts: Record<string, RawLogicalContract>,
): ResolvedVerification {
  const implIds = new Set(Object.keys(verification.verifierImplementations));
  const profileIds = new Set(Object.keys(verification.verificationProfiles));

  const profiles: ResolvedVerificationProfile[] = Object.entries(
    verification.verificationProfiles,
  ).map(([id, p]) => {
    requireKnown(p.verifierImplementation, implIds, 'UNKNOWN_VERIFIER_IMPLEMENTATION', `profile '${id}' implementation`);
    return {
      id,
      verifierImplementation: p.verifierImplementation,
      programId: p.programId,
      vkHash: p.vkHash,
      statement: p.statement,
    };
  });

  const verifierInstances: Record<string, ResolvedVerifierInstance> = {};
  for (const [id, v] of Object.entries(verification.verifierImplementations)) {
    requireKnown(v.contract, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', `verifier implementation '${id}' contract`);
    const rc = contracts[v.contract]!;
    verifierInstances[id] = {
      contract: v.contract,
      artifactSource: rc.artifactSource,
      artifactName: rc.artifact,
    };
  }

  const applications = Object.entries(verification.applications).map(([id, app]) => {
    requireKnown(app.verificationProfile, profileIds, 'UNKNOWN_VERIFIER_PROFILE', `application '${id}' profile`);
    const profile = profiles.find((p) => p.id === app.verificationProfile)!;
    const impl = profile.verifierImplementation;
    return {
      id,
      verificationProfile: app.verificationProfile,
      profile,
      verifierInstance: verifierInstances[impl]!,
    };
  });

  return { applications, profiles, verifierInstances };
}

// ---------------------------------------------------------------------------
// Deployment order
// ---------------------------------------------------------------------------

function resolveDeploymentOrder(
  environment: RawEnvironment,
  contractIds: ReadonlySet<string>,
  rawContracts: Record<string, RawLogicalContract>,
  externalContractIds: ReadonlySet<string>,
): ResolvedDeploymentPlan {
  for (const id of externalContractIds) {
    requireKnown(id, contractIds, 'UNKNOWN_EXTERNAL_CONTRACT', 'external contract');
  }
  for (const root of environment.registryRoots) {
    requireKnown(root, contractIds, 'UNKNOWN_REGISTRY_ROOT', 'registry root');
  }
  const order = environment.deploymentOrder;
  const seen = new Set<string>();
  const steps: DeploymentPlanStep[] = [];

  if (order.length === 0) {
    throw new ConfigError(
      'UNRESOLVED_DEPLOYMENT_ORDER',
      `Environment '${environment.environment}' declares an empty deployment order`,
    );
  }

  order.forEach((id, idx) => {
    requireKnown(id, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', 'deployment order entry');
    if (seen.has(id)) {
      throw new ConfigError('DUPLICATE_LOGICAL_ID', `Deployment order lists '${id}' more than once`);
    }
    seen.add(id);

    const dependsOn = rawContracts[id]?.relationships?.dependsOn ?? [];
    const prior = order.slice(0, idx);
    const priorSet = new Set(prior);
    for (const d of dependsOn) {
      if (!priorSet.has(d) && !externalContractIds.has(d)) {
        throw new ConfigError(
          'DEPENDENCY_ORDER_VIOLATION',
          `Contract '${id}' (step ${idx}) depends on '${d}' which is not deployed earlier in the explicit order`,
        );
      }
    }
    steps.push({ logicalId: id, order: idx, dependsOn });
  });

  // Every logical contract is either deployed in order or supplied as an
  // independently verified external dependency by this environment.
  for (const id of contractIds) {
    if (!seen.has(id) && !externalContractIds.has(id)) {
      throw new ConfigError(
        'UNRESOLVED_DEPLOYMENT_ORDER',
        `Contract '${id}' is declared in architecture but missing from the explicit deployment order`,
      );
    }
  }
  for (const id of externalContractIds) {
    if (seen.has(id)) throw new ConfigError('EXTERNAL_CONTRACT_IN_DEPLOYMENT_ORDER', `External contract '${id}' must not also appear in the deployment order`);
  }

  const resolveBootstrap = (action: { id: string; target: string; function: string; args: RawBinding[]; afterAction?: { id: string; delaySeconds: number }; signer?: { type: 'deterministic-local'; accountIndex: number } | { type: 'private-key-env'; env: string; address: string } }) => {
    requireKnown(action.target, contractIds, 'UNKNOWN_LOGICAL_CONTRACT', 'bootstrap action target');
    return {
      id: action.id,
      target: action.target,
      function: action.function,
      ...(action.afterAction ? { afterAction: action.afterAction } : {}),
      ...(action.signer ? { signer: action.signer } : {}),
      args: action.args.map((binding) => resolveBinding(
        binding,
        action.target,
        rawContracts[action.target]?.parameters ?? {},
        contractIds,
        environment.externalAddresses,
      )),
    };
  };
  return {
    steps,
    bootstrapActions: environment.bootstrapActions.map(resolveBootstrap),
    bootstrapAssertions: environment.bootstrapAssertions.map((assertion) => ({
      ...resolveBootstrap(assertion),
      expected: assertion.expectedBinding
        ? resolveBinding(assertion.expectedBinding, assertion.target, {}, contractIds, environment.externalAddresses)
        : paramValueToJson(assertion.expected!),
    })),
    registryRoots: environment.registryRoots,
    localOnly: environment.localOnly,
  };
}
