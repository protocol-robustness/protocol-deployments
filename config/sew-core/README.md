# Standalone Sew core deployment package

This package describes and rehearses the minimum local Sew escrow core through
the existing `protocol-deployments` plan executor. It is independent of PRF and
pro-rata deployment units. The local rehearsal is not a Base Sepolia release or
live-chain qualification.

## Resolved topology

`config/sew-core/local.plan.v1.json` selects the standalone core and excludes
PRF assurance, protected operations, and pro-rata successor entitlements. Its
14 contracts comprise the pinned Sew bundle's 13 deployable artifacts plus a
local-only ERC-20 fixture:

| Order | Contract | Purpose / binding |
| --- | --- | --- |
| 1 | `sew/test-token` | Local ERC-20 fixture; not a production dependency |
| 2 | `shared/timelock` | Timelock governance and configuration authority |
| 3 | `sew/settings-validation-library` | Linked by creation logic |
| 4 | `sew/escrow-creation-logic` | Linked to settings validation; creation path |
| 5 | `sew/escrow-dispute-logic` | Dispute lifecycle logic linked into the vault |
| 6 | `sew/escrow-settlement-logic` | Settlement and accounting logic linked into the vault |
| 7 | `sew/dispute-initialization-library` | Resolver initialization linked into the vault |
| 8 | `sew/dispute-raise-library` | Dispute opening linked into the vault |
| 9 | `sew/state-management-library` | Escrow state transitions linked into the vault |
| 10 | `sew/module-snapshot-registry` | Slow-lane registry for selected runtime modules |
| 11 | `sew/escrow-creation-policy` | Vault creation policy |
| 12 | `sew/default-resolution-module` | Module-selected default resolver; per-escrow `customResolver` can override it as the sole authority. No appeals/escalation. |
| 13 | `sew/default-release-strategy` | Default release rules |
| 14 | `sew/sew-core-vault` | Core custody, escrow lifecycle, configuration and accounting |

The vault is the concrete `SewCoreVault` inheriting the abstract lifecycle
components. `EscrowCreation`, `EscrowDisputes`, `EscrowSettlement`,
`EscrowAccounting`, `EscrowConfiguration`, and related abstract bases are not
separate deployment targets. Their behavior is composed into the vault and its
linked libraries. `EscrowVault` is the appeal-enabled alternative; it is not
the selected minimal core. The standalone profile does not deploy a separate
cancellation strategy: bilateral `senderCancel` / `recipientCancel` uses the
core refund accounting. The zero cancellation module is intentional.

## Selected operation dependency closure

| Operation | Selected call path and configuration | Rehearsal result |
| --- | --- | --- |
| Create and fund | ERC-20 `approve`; `SewCoreVault.createEscrow`; installed creation policy; active registry snapshots. The supplied `EscrowSettings` may include a nonzero `customResolver`, which becomes that escrow's sole resolver authority, plus one explicit `autoReleaseTime` or `autoCancelTime` even though global defaults are zero. Each term must be approved or explicitly excluded. `resolverMustBeContract` only checks for code; it does not enforce an address allowlist. | Passed with non-deployer sender; custom-resolver and explicit timed settings were not part of the Base candidate rehearsal |
| Release and pay | Sender-authorized `release` credits a pull claim; separately, an approved per-escrow auto-release may be executed through `automateTimedActions`; recipient then calls `withdrawEscrow`. | Manual path passed; timed auto-release is source-callable but not approved/rehearsed for the Base candidate |
| Automatic timed actions | `automateTimedActions` executes a snapshotted auto-release, auto-cancel, or eligible dispute timeout; sender, recipient, `ROLE_KEEPER`, or `ROLE_TIMELOCK` may invoke after the time. Explicit auto-release and auto-cancel times are mutually exclusive and capped at one year. | Defaults are zero; explicit per-escrow values remain accepted. No Base operation approval or rehearsal covers these branches. |
| Pull claims | Beneficiary calls `withdrawEscrow` after release, bilateral refund, resolver settlement, or timeout credits a claim | Five successful recipient withdrawals in the local and Base-fork rehearsals; all 13,900 claimable units cleared |
| Fee withdrawal | `ROLE_FEE_RECIPIENT` calls `SewCoreVault.withdrawFees(token)`; proceeds go to the configured `escrowFeeAddress` | A separate local 100 bps fee-path rehearsal withdrew the 1% fee and then restored the configured rate to 0. The Base candidate has no explicit approved fee recipient, actor, token scope, or fee-withdrawal operation disposition; resolve these before using a nonzero fee. |
| Cancel and refund | Sender and recipient consent through `senderCancel` / `recipientCancel`; sender withdraws refund claim | Passed |
| Open dispute | Participant calls `raiseDispute`; vault snapshots the active `DefaultResolutionModule`; a nonzero per-escrow `customResolver` instead selects the sole authority for that escrow | Default module path passed; Base resolver and custom-resolver approval remain unresolved |
| Resolve and settle | The escrow's selected resolver calls `releaseAsDisputeResolver` or `cancelAsDisputeResolver`; if the snapshotted appeal window leaves a pending ruling, an authorized participant/keeper/Timelock calls `executePendingSettlement`; each beneficiary then calls `withdrawEscrow` | Default resolver path and pull payouts passed locally; Base resolver, per-escrow override policy, delay, and operation approval remain unqualified |
| Dispute timeout | Snapshotted maximum duration is 7,776,000 seconds; participant or authorized keeper/governance may trigger `resolveDisputeByTimeout`, its `autoCancelDisputedEscrow` alias, or the dispute-timeout branch of `automateTimedActions`; sender withdraws refund | The direct path passed locally; alias and automated-timer branches are not separately rehearsed for the Base candidate |
| Pause and recover | Guardian may pause intake; guardian cannot unpause; Timelock can restore operation | Passed |

### Callable configuration and registry operations

The selected vault also exposes protocol-wide configuration selectors that are
not user escrow operations. `ROLE_ADMIN_CONTRACT` controls
`setFeeRecipient`, `setEscrowFeeBps`, `setYieldProtocolFeeBps`,
`setAppealBondProtocolFeeBps`, `setResolutionModule`, `setTimeoutConfig`,
`setMinDisputeEscrowValue`, `setMaxDisputesPerSenderPerDay`, and
`setEscalationCooldown`. `ROLE_TIMELOCK` controls `setCreationPolicy` and
`setBondCollector`; the guardian or Timelock can call `pause`, while only the
Timelock can call `unpause`. `ModuleSnapshotRegistry.registerEscrowContract`
accepts its default admin or Timelock, and `queueModule` / `activateModule`
require Timelock. The selected profile uses the registry for its release and
resolution modules. Resolution lookup prefers a nonzero per-escrow snapshot,
then the registry's current default, and only then the vault's legacy
`disputeResolutionModule` fallback. `setResolutionModule` writes that fallback
immediately after a code check; it does not use the registry's seven-day queue.
It cannot replace a nonzero snapshot or active registry default, but it can
select the resolver for new workflows while both are zero. Approve this role,
holder and delay policy explicitly, and sequence module activation before
dispute intake. The Base candidate still needs explicit final role holders,
Timelock calldata/postconditions, the fee-recipient policy above, and recovery
authorization before this control plane is operationally qualified.

The selected vault also exposes inherited `grantRole`, `revokeRole`, and
`renounceRole`. At the selected SEW 0.1.2 source pin, the vault inherits
OpenZeppelin `AccessControl` without overriding role administrators, so
`DEFAULT_ADMIN_ROLE` administers the other roles and each account can renounce
its own role. The constructor initially grants both `DEFAULT_ADMIN_ROLE` and
`ROLE_TIMELOCK` to the deployer. The Base candidate therefore needs an explicit
role-transition sequence and assertions proving the approved Timelock,
guardian, keeper and configuration-admin holders, plus removal of deployer
authority. The local rehearsal's role selectors do not establish Base calldata
or postconditions.

The selected artifact has no `partialRelease` or mutual-split selectors.
Inherited `claimBondProtocolFees` and `claimExcessEthRefund` exist, but this
profile deploys no BondCollector or appeal-bond stack in its current configuration.
The Timelock can later bind a collector through `setBondCollector`, so keep the
claim exclusion conditional on that configuration and do not treat the selectors
as rehearsed or Base-qualified.

Bonded disputes, appeals, Kleros, Aave/yield, staking/slashing, incentives,
multi-L2 aggregation, EAE assurance, and a Sew Governor/token are outside this
profile. No PRF or pro-rata contract is a dependency.

## Artifact and external dependency register

The included `@sew/deployables@0.1.2` package has 13 fully qualified artifacts
and bundle root
`b7c2b93d1d4913425792d6e8cbb663824d672137d0ba5744c5d103bb718ef6a9`. Provenance
pins clean Sew source revision
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, solc
`0.8.37+commit.f401782d`, Osaka EVM, optimizer 200, and `viaIR: true`. The
separate `@sew/local-fixtures@0.1.0` bundle contains only `ERC20Mock` and is
explicitly local-only. Bundle manifests carry source paths, fully qualified
names, ABI, creation-bytecode, runtime-bytecode, and artifact-file digests.

| Dependency | Local rehearsal | Public testnet status |
| --- | --- | --- |
| ERC-20 | Pinned `@sew/local-fixtures` mock | Base Sepolia USDC is approved for Sew core test use; refresh live identity, balances and allowance before execution |
| Timelock | Pinned artifact used for local rehearsal | Reuse existing Governor-linked Timelock `0xD62A…1fDD1`; no second controller is deployed |
| Governance | Local Timelock fixture | Reuse existing `GovGovernor` `0xa9d5…d2fA` and its linked SEW token `0x62BD…b2ba`; current token voting power is not delegated |
| PRF / pro-rata | Excluded | Not required |
| Yield, Kleros, staking/slashing, multi-L2 | Excluded | Not required for this topology |

Every artifact in the pinned Sew bundle is used in the 14-contract local graph.
Alternative or optional concrete implementations are not unresolved library
dependencies. In particular, this profile uses `SewCoreVault`, not the
appeal-enabled `EscrowVault`, and the single-resolver module, not the
decentralized/Kleros resolution stack.

## Authority and handoff

The local rehearsal uses a fresh OpenZeppelin Timelock directly and does not deploy a token or Governor. Base Sepolia instead reuses the existing Governor-linked Timelock and Sew Token as external contracts. Local rehearsal accounts are Anvil's deterministic accounts and must never be reused as public-network keys.

| Authority | Expected final holder | Observed capability |
| --- | --- | --- |
| Timelock proposer and executor | Local account 1 | Scheduled and executed configuration changes after deployer handoff |
| Guardian | Local account 2 | Paused escrow intake; could not unpause |
| Resolver | Local account 3 | Resolved a dispute; unauthorized resolver call reverted |
| Fee recipient | Local account 4 | Withdrew the 1% fee in the nonzero-fee case |
| Deployer | Local account 0 | No remaining protected vault roles or default-admin roles on core authorities |

The ordered, restart-safe bootstrap in `environments/local.edn` covers module
registration and delayed activation, initial configuration, successor-role
grants, a Timelock liveness call, Timelock schedule/execute handoff proofs, and
deployer role removal. The deployment record reports 49/49 bootstrap actions
verified and 31/31 final assertions passed. Renunciation is guarded by live
successor-role reads and successful canonical Timelock receipts.

## Configuration commitment and verification

The expected local initial state is declared in the profile and checked by
final assertions; the observed readbacks are in
`observations/local-rehearsal-20261030.json`:

| Setting | Expected local value |
| --- | --- |
| Escrow fee | 0 bps; a separate 100 bps fee-path rehearsal was restored to 0 |
| Fee recipient | Local account 4 |
| Default auto-release / auto-cancel | 0 / 0 (disabled) |
| Maximum dispute duration / appeal window | 7,776,000 / 0 seconds |
| Minimum dispute amount / daily sender limit | 1 token base unit / 10 |
| Yield / appeal-bond fee | 0 / 0; no yield or appeals module |
| Creation policy `resolverMustBeContract` | false; resolver is explicitly configured |
| Release / resolution modules | Active pinned snapshots in registry |
| Cancellation / yield modules | Zero address (intentionally omitted) |
| Pause | Unpaused after governance recovery |

The operational checks assert real ERC-20 balances against custody, held,
claimable, and fee ledgers. After all tested releases, cancellation, dispute
settlements, timeout refunds, and withdrawals, the fixture token's vault
balance, held amount, claimable assets, and fee liabilities are all zero.
The mock token was also used to remove payout liquidity deliberately: the
withdrawal reverted without consuming the recipient's claim, and the recipient
successfully retried after liquidity was restored.

`config/sew-core/standalone-profile.v1.json` now selects the clean pinned
`@sew/deployables@0.1.2` bundle and its 13-artifact `SewCoreVault` graph.
The vault runtime is 23,586 bytes, 990 bytes below the standard 24,576-byte
EIP-170 limit. The old 0.1.1 `EscrowVault` size probe is historical evidence for a different
artifact. A fresh read-only Base Sepolia `eth_call` size probe at block
52723496 accepted both a 24,576-byte control and a 23,586-byte runtime probe.
The candidate USDC identity was refreshed from two providers at block
52723471, and its use for Sew core Base Sepolia test qualification is authorized.
The size probe uses synthetic initcode returning the candidate runtime length.
In addition, the exact pinned 0.1.2 deployment graph completed on a local fork
of Base Sepolia at block 52723471, with normal EIP-170 enforcement, all 14
runtimes verified, 49 bootstrap actions, and 31 final assertions. That run used
a local ERC-20 fixture and Anvil `CHAINID` 31337, so it did not exercise USDC
transfers or chain-id-specific behavior. The observations do not establish
public account balances and allowances. The profile remains `blocked`, non-executable, and
broadcast-unauthorized pending those checks and unresolved public role and
policy inputs.


## Execution and qualification boundary

The generic CLI rehearsal used the shared plan executor, artifact binding, bootstrap, transaction journal, manifest generation, and final assertions. The small engine integration is a reusable local-only Anvil detach/resume option so the same development chain can be held across restart-safe CLI invocations; it does not add a Sew-specific execution engine.

Run the local plan with:

```sh
npx ts-node src/cli/deploy.ts local \
  --profile config/sew-core \
  --plan config/sew-core/local.plan.v1.json \
  --fixtures fixtures/releases/sew-core-0.1.2/packages \
  --deployment-key sew-core-local-rehearsal-v3 \
  --resume --yes \
  --source-revision 17bf2f0693367bfa3909a5aa186f4e806a76a5ea
```

The fresh isolated run on `http://127.0.0.1:18546` is recorded in
`observations/fresh-anvil-rehearsal-20261030.json`; its deployment record,
manifest and plan receipt are retained under `deployments/`. It completed 14
deployments, 49/49 bootstrap actions and 31/31 final assertions, then passed
the listed escrow lifecycle, governance, guardian, timeout and payout-recovery
checks on a fresh chain. A separate run through the generic CLI with EIP-170 enforcement enabled is recorded in `observations/engine-rehearsal-20261031.json`; it completed 14 deployments, verified all runtime code, 49 bootstrap actions and 31 final assertions, and advanced the registry slow lane once locally. Two earlier attempts were misrouted to the existing
8545 devnet because the Anvil provider uses `runtime.port`; their journals are
preserved and explicitly marked partial in
`observations/local-misrouted-attempts-20261030.json`. They are not qualification
evidence.

**Artifact reproducibility passed.** Two independent clean builds of the
73-file Sew profile closure were byte-for-byte identical within each of its
two recorded remapping contexts. Combining the generic-remapping profile
artifacts with the Timelock artifact compiled under the pinned OpenZeppelin
remapping reproduced all 13 pinned artifact files, all ABI and creation/runtime
bytecode hashes, and the original bundle root exactly. This explains the
previous mismatch: the release contains one dependency artifact compiled with
a different remapping context, and a single homogeneous rebuild cannot
reproduce that bundle. The complete toolchain, remappings, comparison, and
root are recorded in
`observations/clean-artifact-rebuild-20261030.json`. It records the exact 13
compiler target paths, build configuration file digests, 73 source path/hash
inputs per build, per-artifact file and bytecode digests for all four builds,
and the clean output/cache procedure. The four exported artifact sets are
retained under `observations/artifact-rebuild-20261030/`. An independent
reviewer can verify them from this repository alone with:

```sh
node scripts/verify-sew-artifact-rebuild.mjs
```

The verifier recomputes all four manifest roots, checks the file and bytecode
digests, confirms each pair of repeated builds matches, compares the selected
artifacts byte-for-byte with the pinned package, and reconstructs the pinned
manifest root. Its full digest output is retained as
`observations/artifact-rebuild-20261030/verification.json`. The reconstructed
root matches the bundle used by the fresh local rehearsal, so a new
deployment rehearsal is not needed for this artifact-only check.

## Local test rerun (2026-10-31)

The current generic deployment suite passes **389 tests across 49 files**.
The selected `SewCoreVault` Foundry profile passes **10/10 tests**, covering
the lifecycle, module activation, governance handoff/liveness, guardian
limits, explicit zero configuration, fees, timeout and failed-transfer retry.
The accounting invariant suite also passes its 3 invariants at 256 runs and
128,000 calls per invariant.

The initial broad legacy Foundry core run exposed test-fixture call-ordering
errors and one stale interface expectation. Those tests are corrected. The
latest broad run passes **626 tests across 62 suites**, with 3 skipped and 0
failures. The selected `SewCoreVault` profile remains 10/10 passing.

The separately reviewed BondLedger path also passes **25 unit tests and 11
differential tests** after requiring nonzero bond terms commitments,
asset-scoping claims, and preventing authorized-facade removal while its
positions remain pending. Its post-handoff claim path remains available after
settlement. These changes are in a dirty Sew source working copy and have not
been exported into a clean full-appeal artifact package; they do not change the
selected `SewCoreVault` package. Current results and prior-run history are
recorded in `observations/local-qualification-tests-20261031.json`.

The local Sew repository environment also derives the prior deployer/test-admin (`0xE8d7…122f`), guardian/fee candidate (`0x5F13…09bC`), and test resolver (`0x9dA6…76C9`) from named key variables. Read-only balance snapshots for those public addresses and the test buyer/seller are retained in `observations/base-sepolia-signer-preflight-20261031.json`; those values are candidates, not role approvals, and balances can change. The local config repeats the guardian EOA in all five Safe-owner slots with a 3-of-5 threshold, so it is not a valid multisig owner set.

Base Sepolia has two Timelock addresses in its old records. The selected controller is the one returned by `GovGovernor.timelock()` (`0xD62A…1fDD1`), paired with the token returned by `GovGovernor.token()` (`0x62BD…b2ba`). The latest two-provider observation at block 63968706 confirms a 172,800-second delay, Governor proposer/canceller roles, self-admin, open execution, and the same linked addresses. The older registry lists different addresses (`0xF610…305F6a` and `0x7991…2a14`); that alternate Timelock still has the deployer as admin/proposer, and is not selected. The token owner now delegates 999,992,120 SEW (99.999212% of supply) to `0xE6cCa71447dE25560a3Deea43b06Ab323d557423`, enough to exceed the proposal threshold and quorum. The delegation's authorization, delegate identity and key custody remain unreviewed, so governance is not approved for use. See `observations/base-sepolia-governance-wiring-20261126.json`. The GuardianSafe-labelled address still has no runtime code.

The deployment engine now accepts an external contract's explicitly declared
`runtimeCodeKeccak256` pin and checks it both before deployment and during live
verification. This supports the observed historical Timelock runtime without
weakening default artifact matching for other dependencies. The Sew Base
Sepolia environment still needs to bind that pin and assert the live Timelock
interface and roles before the external controller can be used by the runner.

Base Sepolia execution remains blocked pending credential rotation and secure token-owner custody, explicit review of the current delegate and its key custody, owner-intent and concentration-risk disposition, guardian/resolver/fee-recipient confirmation, approved initial policy values, a chain-ID-84532 fork rehearsal for SewCoreVault role handoff, independent review, and explicit broadcast authorization. The current public delegate has enough votes to exceed proposal threshold and quorum, but no public proposal or execution has been tested or authorized. The USDC candidate is approved for test use. The observation scripts sent no transactions.

### Voting delegation and liveness

The current two-provider observation at block `63968706` shows the owner holds
`999,992,120 SEW` and delegates it to
`0xE6cCa71447dE25560a3Deea43b06Ab323d557423`. The prior-block checkpoint gives
that address 99.999212% of total supply, enough for the Governor's 5,000 SEW
proposal threshold and 4,000,000 SEW quorum. This supersedes the October
zero-delegation observation. The owner’s intent, the delegate’s identity and
key custody, and the acceptability of this concentration remain unreviewed;
therefore the existing Governor is not approved as a control until those are
resolved.

`ExistingSewGovernorForkLiveness.t.sol` in the Sew source repository is the
local fork rehearsal; its result is recorded in
`observations/governance-liveness-fork-20261101.json`. It uses Foundry's fork and prank controls to self-delegate
only in the simulated state, then exercises proposal, quorum vote, Governor
queueing, and Timelock execution. The action sets the current quorum to its
existing value, so execution has no state effect. It does not use or expose the
owner's private key and does not send transactions to Base Sepolia. Passing
this rehearsal proves contract-path liveness on the pinned fork; it does not
authorize public delegation or decide who should receive votes.
