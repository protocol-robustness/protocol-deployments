# Sew full-appeal local qualification

This profile is the full Sew escrow deployment with BondLedger-backed resolver
appeals. It is independent of PRF and pro-rata. It includes two Sew resolver
rounds; Kleros round 2, Aave/yield, staking/slashing, EAE assurance, and other
L2 integrations are excluded.

## Qualification evidence

The package uses `@sew/deployables@0.2.0`, built from clean Sew revision
`633baec2c951476483b5469e4d6f6e72f16a0463`, with solc
`0.8.37+commit.f401782d`, Osaka EVM, optimizer 200, and `viaIR`. Its root is
`4d38a210d035a7e5372d4a035eabfb5ba13694cb5010b35b072198e34ca8c854`.
The allowlist has 20 deployable artifacts. The artifact evidence contains two
builds from the primary clean checkout and a third build from a separate clean
Jujutsu workspace with a fresh `pnpm install --frozen-lockfile`; all three
exports match the pinned release byte-for-byte. This is not a hermetic or
independently administered build environment.

The local deployment record is
`deployments/sew-full-appeal-local-20261031-r9.deployment.json`; its immutable
manifest is `deployments/sew-full-appeal-local-20261031-r9.ccdaefd28c0a.deployment-manifest.v1.json`.
The deployment is complete at local chain block 174 and has 21 contracts
(including the local ERC-20 fixture), 100 verified bootstrap actions, and 71
final-state assertions. Its local lifecycle
rehearsal is recorded at
`observations/full-appeal-local-rehearsal-20261031.json`: 135 checks and 64
successful transactions, including post-handoff Timelock changes, guardian
pause/recovery limits, create/release, mutual cancellation, resolver appeal
success/refund, failed appeal/resolver payout, a nonzero escrow fee, duplicate
and unauthorized withdrawal rejection, participant-triggered auto-release,
and an underfunded payout retry with claim liability preserved.

The rehearsal report binds to the final deployment record SHA-256 and to
canonical block 174; rerunning `deploy --resume` after the rehearsal changes the
record digest, so the recorded digest must be refreshed and rechecked before
using the report as evidence.

## Deployment graph and external dependencies

The deploy order in `architecture.edn` and `environments/local.edn` is
authoritative. It contains:

1. Local ERC20Mock fixture and OpenZeppelin TimelockController.
2. The eight explicitly linked Sew libraries used by EscrowVault and
   EscrowCreationLogic.
3. ModuleSnapshotRegistry, EscrowCreationPolicy, BondCollector,
   DefaultReleaseStrategy, BondTokenRegistry, DRMAdminFacet, and
   DecentralizedResolutionModule.
4. BondLedger, ResolverIncentiveModuleV2BondLedger, and the full EscrowVault.

`EscrowAppealEnabled` and other abstract lifecycle pieces are compiled into
EscrowVault; they are not separate deployments. The selected profile has no
runtime external contract dependency: the ERC-20 is a local-only fixture, and
TimelockController is pinned in the artifact bundle. No live token, arbitrator,
yield venue, staking system, PRF registry, or pro-rata deployment is assumed.

## Initial configuration and authority

The local profile explicitly sets escrow, yield, and appeal-bond protocol fees
to zero; uses the configured local token as the appeal-bond asset; sets the
minimum dispute escrow value to 1 token unit and the sender dispute limit to 10
per day; and selects the default release strategy. The configured timeout
tuple is `(0, 0, 7,776,000, 172,800)` seconds for default auto-release,
default auto-cancel, maximum dispute duration, and appeal window. Zero timeout
defaults are intentional; the rehearsal separately supplies and exercises an
explicit per-escrow auto-release time. Yield is disabled. The initial registry,
facade, BondLedger, DRM, guardian, fee recipient, resolver, and module bindings
are checked by the 71 recorded final assertions.

Supplemental source and engine verification passed: SewCoreVaultProfile 10/10,
BondLedger 25/25, and the focused deployment/recovery Vitest suite 71/71. The
Foundry cases exercise explicit configuration, timelock/guardian boundaries,
escrow fee accounting and failed-transfer recovery; the deployment tests cover
bootstrap action recovery, replacement, canonical receipts and reorg rejection.
These are local test results, not target-chain qualification.

The local authority assignment is test-only:

| Authority | Local holder | Verified boundary |
| --- | --- | --- |
| Timelock proposer and executor | Anvil account 1 | Schedules and executes a permitted configuration update after handoff |
| Contract admin roles | Timelock contract | Holds protected Sew admin roles; deployer admin roles are absent |
| Guardian | Anvil account 2 | Can pause; cannot unpause; Timelock can recover |
| Primary resolver | Anvil account 3 | Resolves the first dispute round |
| Senior resolver | Anvil account 4 | Resolves the appeal round |
| Fee recipient | Anvil account 5 | Can withdraw configured escrow fees |
| Deployer | Anvil account 0 | No remaining protected admin role |

The guardian also holds the DecentralizedResolutionModule timeout-recovery role
used by `forceProgress`; the rehearsal verifies rejection before timeout,
rejection from an unregistered caller, and successful bounded timeout recovery.

These deterministic Anvil identities do not qualify Monad signers or establish
multisig ownership, signer availability, or live governance reachability.

## Reproduction

Run from `protocol-deployments`. The local chain must use the 128 KiB runtime
limit, not a disabled code-size limit:

```sh
anvil --chain-id 31337 --host 127.0.0.1 --port 8545 --code-size-limit 131072
npx ts-node src/cli/resolve.ts --env local --profile config/sew-core-full-appeal --plan config/sew-core-full-appeal/local.plan.v1.json --fixtures fixtures/releases/sew-full-appeal-0.2.0/packages --out /tmp/sew-full-appeal.resolved.json
npx ts-node src/cli/deploy.ts local --profile config/sew-core-full-appeal --plan config/sew-core-full-appeal/local.plan.v1.json --fixtures fixtures/releases/sew-full-appeal-0.2.0/packages --deployment-key sew-full-appeal-local-repro --yes
```

The first deployment invocation intentionally remains partial at the delayed
module activation. After its ETA:

```sh
cast rpc evm_increaseTime 604801 --rpc-url http://127.0.0.1:8545
cast rpc anvil_mine 0x1 --rpc-url http://127.0.0.1:8545
npx ts-node src/cli/deploy.ts local --profile config/sew-core-full-appeal --plan config/sew-core-full-appeal/local.plan.v1.json --fixtures fixtures/releases/sew-full-appeal-0.2.0/packages --deployment-key sew-full-appeal-local-repro --resume --yes
SEW_DEPLOYMENT_KEY=sew-full-appeal-local-repro SEW_LOCAL_CODE_SIZE_LIMIT=131072 node scripts/rehearse-sew-full-appeal-local.cjs
```

The pinned artifact rebuild comparison is reproducible with:

```sh
node scripts/verify-sew-full-appeal-artifacts.mjs observations/full-appeal-artifact-rebuild-20261031/build-a observations/full-appeal-artifact-rebuild-20261031/build-b observations/full-appeal-artifact-rebuild-20261031/build-clean fixtures/releases/sew-full-appeal-0.2.0/packages/@sew/deployables observations/full-appeal-artifact-rebuild-20261031/report.json
```

The clean third build used the pinned Sew workspace and a fresh frozen-lockfile
install; its exported package is retained under
`observations/full-appeal-artifact-rebuild-20261031/build-clean`.

## Limits of this qualification

This qualifies the selected local deployment and operational profile only. The
rehearsal does not establish Monad EVM compatibility, gas budget, target-chain
runtime policy, live authority identities, token approval, or public deployment
readiness. It does not cover false-return/reentrant token behavior, every
bootstrap interruption point, transaction replacement in a live RPC, or chain
reorganization. Those remain explicit local/testnet gates; this package does
not authorize a public-network broadcast.
