# Protocol and Source Review Plan

## Purpose and boundary

Review every protocol composition in this repository that can produce a
deployment specification, fork rehearsal, or staged deployment plan. Review the
actual Solidity source in the authoritative repository at the exact revision
that produced the selected artifact bundle. Do not infer source safety from
configuration validation, bytecode hashes, local tests, or a different source
revision.

This plan is an audit/review workflow, not deployment authorization. Keep
local-only, testnet, demonstration, and production scopes separate. A pass for
one artifact release or chain must not be reused as approval for another.

## Initial inventory

This inventory is based on the checked-in deployment configurations and is
being reconciled against the current environment files and deployment plans.
Keep profiles with failed resolution in the inventory; a failed resolver is
evidence of a blocked configured profile, not a reason to omit it.

| Composition | Configured scope | Primary source repository | Review note |
|---|---|---|---|
| Root/legacy composition | `config/architecture.edn`; Base Sepolia, fork, and local environment files | `/home/user/Code/prf-evm` (`protocol-robustness/prf-evm`) and `/home/user/Code/sew-protocol` (`sew/sew-protocol`) | Review PRF and SEW packages as separate releases, including shared contracts sourced from SEW. |
| Pro-rata V1 | `config/pro-rata/` | `/home/user/Code/prf-evm` | Local composition; verify its legacy roots, authorization bindings, and deployed operation paths independently. |
| Pro-rata V2 ratification | `config/pro-rata-v2-ratification/` | `/home/user/Code/prf-evm` | Local ratification topology; do not treat it as the successor entitlement release. |
| Pro-rata V2 entitlement | `config/pro-rata-v2-entitlement/` | `/home/user/Code/prf-evm` | Review the local 0.4.2 composition and Base profile's 0.4.0 release as distinct pins. The fork plan is explicitly local-only. Review SP1 and governance/registry dependencies; Base Sepolia selects Circle USDC, while its proposed Safe authority has no selected address or approved instance and remains unresolved. |
| PRO-95 demonstration | `config/pro-95-base-sepolia-demo/` | `/home/user/Code/prf-evm` plus Circle's configured `circlefin/stablecoin-evm` source | 0.4.3 candidate is demonstration-only and currently has environment-derived source provenance. Review only as a separate Base Sepolia test profile; never call it production. |
| SEW core standalone | `config/sew-core/` | `/home/user/Code/sew-protocol` (`sew/sew-protocol`) | Review the Base Sepolia profile and local plan separately, including existing Governor, Timelock, Safe-labelled addresses, USDC and role handoff. |
| SEW core full appeal | `config/sew-core-full-appeal/` | `/home/user/Code/sew-protocol` | Local composition using a different deployables release and expanded appeal modules. Compare its deployed contracts to the SEW core composition; do not extrapolate results across releases. |
| SEW core Monad | `config/sew-core-monad/` | `/home/user/Code/sew-protocol` | Monad Testnet candidate. Check its own release, test asset, runtime, role policy, broker boundary and chain-specific behavior. No mainnet qualification is implied. |

### Environment and plan inventory

Review each entry independently. The root Base Sepolia fork is a local-kind
rehearsal at chain ID 84532; it does not qualify the public Base Sepolia
profile. The root public profile currently fails resolution and remains in scope.

| Composition | Configured environment or plan | Current inventory status |
|---|---|---|
| Root/legacy | `config/environments/local.edn` | Fresh local resolution is crosswalked; the selected SEW vault rejects the deployer EOA module-registry binding, PRF admission binds EOAs for genesis/executor, and no creation policy is deployed or installed, so construction/creation paths are blocked. The vault roles also remain with deployer and declared governed parameters have no matching selected-source setters. Exact SEW 0.1.0 rebuild matches 25/25 artifacts/root; PRF 0.2.0 provenance and mixed role/source closure remain open. |
| Root/legacy | `config/environments/base-sepolia-fork.edn` | Fresh resolution recorded separately; local-kind fork only. It shares the SEW module-registry, missing creation-policy and role-handoff issues plus PRF admission EOA constructor mismatches with root local; no public-chain qualification. |
| Root/legacy | `config/environments/base-sepolia.edn` | Resolution fails `PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`; expected set unresolved/noncanonical. The deploy CLI selects npm/pinned bundles for non-local chains (`preferFixtures=false`, `requirePinnedProvenance=true`); the package also has a dedicated `resolve:base-sepolia-pinned` invocation. That pinned resolver was directly run and fails at the same authority guard. Architecture also omits an escrow creation policy and vault role handoff; do not infer chain deployment state. |
| Pro-rata V1 | `config/pro-rata/environments/local.edn` | Local composition crosswalked; dirty package provenance and lifecycle finding block acceptance. |
| Pro-rata V2 ratification | `config/pro-rata-v2-ratification/environments/local.edn` | Local composition crosswalked; dirty package provenance blocks acceptance. |
| Pro-rata V2 entitlement | `config/pro-rata-v2-entitlement/environments/local.edn` and `successor-fork.plan.v1.json` | Plan resolution requires authenticated initial-input approval; local composition evidence is not a plan qualification. |
| Root/legacy default config | `config/environments/local-clean.edn`, `local-revised.edn` | Both are byte-identical to the entitlement profile aliases but fail under default root architecture with `UNKNOWN_REGISTRY_ROOT` (`shortfall/source-bound-entitlement-assurance-v1`). Retain as blocked/stale invocation paths unless removed or wired to the entitlement profile. |
| Pro-rata V2 entitlement | `config/pro-rata-v2-entitlement/environments/local-clean.edn`, `local-revised.edn` | Both aliases are byte-identical (SHA-256 `588d976e…`). Direct resolution without a plan still produces the 14-contract spec with a zero-root `sealGenesis` action, but the current non-dry-run deploy CLI rejects this action before bundle loading or RPC setup unless the invocation carries a plan requiring authenticated PRF initial-input approval. Keep the planless resolution result classified as blocked configuration, not as an executable or deployable route. |
| PRF Base entitlement | `config/pro-rata-v2-entitlement/base-sepolia.profile.json` | Disabled and blocked with unresolved readiness inputs; review separately from local 0.4.2. |
| PRO-95 demonstration | `config/pro-95-base-sepolia-demo/profile.v1.json` | Deployment, operation and broadcast disabled; candidate artifact inventory is not a selected plan. |
| SEW core | `config/sew-core/environments/local.edn`, `local.plan.v1.json` | Local composition crosswalked; no public qualification. |
| SEW core | `config/sew-core/standalone-profile.v1.json` | Base Sepolia candidate blocked with readiness and governance observations. |
| SEW full appeal | `config/sew-core-full-appeal/environments/local.edn`, `local.plan.v1.json` | Local-only full-appeal composition; separate 0.2.0 source closure. |
| SEW Monad | `config/sew-core-monad/standalone-profile.v1.json` | Testnet candidate disabled pending source provenance, dependencies and operational approvals. The profile's Circle USDC address remains an unapproved candidate. Its implementation executable runtime now matches a pinned official Circle release after live library linking; metadata/source-map identity, linked-library qualification, authority custody and selected actor funding/allowances remain open in the blocked external-dependency row. |
| SEW Monad full appeal (proposal only) | `config/sew-core-monad/full-appeal-deployment-plan.md` | Proposed and explicitly blocked; no resolved deployment spec, selected artifact release, or pinned corrected source revision. Track as a future candidate, separate from the 0.1.1 standalone profile and the 0.2.0 local full-appeal profile. Do not treat its unpinned source-working-copy fixes or Kleros option as reviewed deployment scope. |

No checked-in profile is currently a production-qualified mainnet plan. A testnet
or local pass cannot be promoted to production scope without a separate target
chain profile, exact artifact/source closure, plan and approvals.

The proposed Monad full-appeal topology is tracked here so it is not conflated with the disabled 0.1.1 standalone candidate. It remains outside the 12 resolved/crosswalked profile inventories until a clean source release and executable spec select its full contract graph; then add a separate crosswalk profile before review. The existing SEW 0.2.0 local full-appeal review does not transfer to that proposed Monad release.

## Review execution queue

Use `docs/protocol-source-review-crosswalk.json` as the row-level inventory and
source-to-artifact index. Its `sourceRepo`, `sourceCommit`, package version,
FQN, and artifact hashes identify the source to inspect for each selected
contract. Resolve repository names to the authoritative checkouts under
`/home/user/Code` (PRF: `prf-evm`; SEW: `sew-protocol`). Do not use the current
checkout's branch head when it differs from the crosswalk commit. For mixed
compositions, inspect both repositories and keep each package revision
independent.

Source-checkout recheck (2026-11-21): the plain
`/home/user/Code/sew-protocol` worktree is not at the selected SEW commits, but
its `.git` pointer resolves to the Jujutsu repository at
`/home/user/Code/hardhat-deploy-hybrid`. Both selected commits are present
there, and direct `jj file show` hashes for representative 0.1.2 and 0.2.0
source files match the crosswalk/report. For items 7–9, inspect with JJ at the
crosswalk commit; do not use the plain worktree's current file contents as a
substitute for the selected revision.

Run the queue in this order. A profile can be closed as locally reviewed while
its public-chain counterpart remains blocked; record those statuses separately.

| Order | Crosswalk profile(s) | Protocol source to inspect | Review focus and completion evidence |
|---|---|---|---|
| 1 | `root-legacy-local`, `root-legacy-base-sepolia-fork`, `root-legacy-base-sepolia` | `prf-evm` PRF deployables 0.2.0 and `sew-protocol` SEW deployables 0.1.0, at each crosswalk revision | Reconstruct the mixed contract/library closure and authority handoff. Root architecture now selects `SP1VerifierGroth16`, binds it to the PRF adapter and deploys it first; the adapter schema is corrected to `evm-bytes32-v1`. Local and Base Sepolia fork resolutions pass with nine contracts. Public Base resolution remains blocked by the Timelock-admin deployer placeholder. The guest source emits a 32-byte statement root and declares that schema, but its source revision/build is not pinned to configured ELF/VKey and no root bootstrap registers the matching adapter/schema entry. Add the selected SEW DRM facet and escrow registration path if disputes remain in scope. Resolve the public profile failure and dirty-source provenance before treating the full PRF 0.2.0 bundle as reproduced; its 29 artifact bytecodes and compiler metadata now match isolated exact-source builds, but artifact-file hashes and the package root still differ because immutable-reference AST-id keys are unresolved. The root-local governor quorum is now set to 100,000 against the 1,000,000-token local supply, with bootstrap assertions for quorum and total supply; the fork remains a local-kind rehearsal. The root PRF registry now binds its governor to the actual Timelock caller; local and fork resolution pass with refreshed spec hashes. Public Base still fails the unresolved Timelock-admin authority guard, and no registry setup or target-chain role handoff is evidenced. Exact SEW 0.1.0 source review confirms the DRM constructor grants deployer `DEFAULT_ADMIN_ROLE` but no `ROLE_TIMELOCK`; all root environment files omit facet installation, the DRM role grant, and vault registration. `EscrowVaultCoverage.t.sol::test_constructor_revert_no_code_module_management` passed 1/1 at the exact pin, confirming the root architecture’s deployer-EOA registry binding is rejected. Include a deployed registry/policy, setup assertions, and reviewed facet identity before treating dispute operations as configured. |
| 2 | `pro-rata-v1-local` | `prf-evm` PRF deployables 0.2.0 | Exact-pin source review of the V1 reserve, controller and allocator call paths is complete, including direct funding, activation, cancellation, expiry, claim and close. The uncommitted candidate supports admission-backed activation after funding and exact cancellation/expiry refunds; its guards reject allocator configuration, funding, and activation at/after the immutable reservation deadline. The latest configuration guard is untested; prior reserve suite was 20/20 before this final guard, and `ProductionProRataAllocatorV1.t.sol` passed 11/11. See the report for scope and dependency details. Candidate source is not independently released, and the selected 0.2.0 artifact remains unchanged. Proof admission is unconfigured in the selected profile; the selected graph omits `SourceBoundProRataControllerV1` and binds reserve authority to the deployer, so keep that controller unselected unless composition changes. Close the row only after independent patch review/release, clean-source/artifact provenance, and proof-admission/configuration blockers are resolved or dispositioned; recovery evidence must be dependency-qualified. |
| 3 | `pro-rata-v2-ratification-local` | `prf-evm` PRF deployables 0.2.0 | Review ratification-specific controller, assurance, reserve and allocator paths as one composition. The uncommitted candidate now rejects assurance receipts outside the prepared operation’s committed configuration/verifier scope and blocks all reserve ratification routes until permanent binding. Its one-time reserve bind requires a code-bearing controller whose reserve, assurance, prepared-controller and reciprocal finalized binding getters agree; the assurance bind applies reciprocal checks, and its constructor rejects no-code immutable dependencies. Exact candidate deterministic suite passed 267/267 across 25 suites (two manifest-gated deployment-derived Gate E files excluded); focused assurance suite passed 11/11. These checks mitigate scope, pre-binding and accidental EOA/unrelated-controller errors, subject to independent review. They do not authenticate a controller that deliberately implements the same getter graph; the one-time application authority must still select the intended reviewed code unless the expected controller address/code identity is independently pinned. The legacy route still lacks an entitlement claim lifecycle, bootstrap has no execution caller, and artifacts are not rebuilt. Remaining blockers: the legacy route funds an allocator record without activation/claim methods; bootstrap has no execution caller; no selected dispatcher tolerates permissionless prior `registerPrepared` calls. Candidate is uncommitted and artifact/package provenance has not been rebuilt; selected 0.2.0 source/artifacts remain unpatched. The source `foundry.lock` pins OpenZeppelin v5.7.0 revision `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`; shared Forge Std qualification must be confirmed for final release evidence. Keep item 3 open pending independent patch review, a selected beneficiary-claim lifecycle, complete deployment bindings/dispatcher, clean artifact provenance, and disposition of remaining findings. |
| 4 | `pro-rata-v2-entitlement-local` | `prf-evm` PRF deployables 0.4.2 plus the exact SP1 guest source revision/toolchain identified by the configured ELF/VKey | The 13 non-SP1 Solidity FQN paths, SP1 verifier source, and both selected guest source files now byte-match their declared JJ revisions; actual ELF/VKey build identity remains unproven. Reproduce the guest and Solidity artifacts and resolve the configured ELF mismatch before proof-path review can pass. Exact coprocessor Cargo.lock pins SP1 crates at 6.3.1, but no rust-toolchain.toml or cargo-prove version is pinned and the checked-in Dockerfile is empty; the selected-source build yields ELF 0900f138… rather than configured 636330de…. An offline disposable-copy build with exact Git dependency source trees substituted as local paths yielded 3c8624f6… under a changed lock graph; it is not exact locked-workspace evidence and further demonstrates build provenance is unresolved (see report). The local bootstrap also supplies an all-zero chain-instance root that exact 0.4.2 source rejects; require a nonzero independently derived root before deployment rehearsal. The allocator no-code proof-mode-source finding has a tested, uncommitted 0.4.2 patch candidate; the analogous 0.4.0 Base source remains affected unless separately patched and released. Review operation qualification and successor plan separately. The exact 0.4.0 and 0.4.2 no-code proof-mode-source constructor issue has tested, uncommitted patch candidates in both source workspaces; each allocator suite passes 5/5 and each withdrawal suite 6/6. The 0.4.0 run used the local physical OpenZeppelin tree while its JJ workspace reports the tracked subtree deleted. Artifacts were not rebuilt, and the selected Base deployment remains blocked. The deployables-only PRF workspaces do not contain the registry-root namespace, but a separate clean PRF integration root at JJ revision `85983ba2766908d8c68792b090fcfafb378ea468` contains it and the actual Clojure command returned the expected `0x9164…` golden root. The CLI/replay accepts this root through `--prf-root` but does not pin or verify its repository revision; no full deployment/replay was run with it (see report). An earlier Clojure/Solidity schema-mismatch finding was withdrawn after exact-source and golden-vector review. The root-level `local-clean`/`local-revised` aliases fail against the root architecture; direct profile resolution without the successor plan omits authenticated-input preflight and carries a zero genesis root, so retain that alternate path as blocked. |
| 5 | `prf/pro-rata-v2-entitlement/base-sepolia` | `prf-evm` PRF deployables 0.4.0; exact Circle USDC, SP1 verifier and other external dependencies selected by profile | Review the Base-specific contract closure and verify current chain implementation/admin/role state. A fresh 2026-11-23 read from Base's official public RPC at block 62668400 (hash `0xf6747e4e33189a5384caea22acd63c51360abd4b46b3b7ceb21275a8d03a610d`) records current Circle-specific proxy implementation/admin slots and getters, proxy/implementation/library runtime hashes, USDC metadata and issuer role addresses; see `observations/circle-base-sepolia-usdc-read-20261123.json`. A second public RPC corroborated its block header and implementation/admin/paused/owner getters; runtime hashes and remaining issuer-role reads came from the official endpoint only. The block is not finalized. Proxy and implementation hashes match the prior observation. It does not establish role key custody, selected-account blacklist status, payer balances or allowances. The operation-token and PRF contract/runtime decisions remain unresolved because the profile supplies no approved deployment locators/actor checks; the bundle records 16 unresolved dependencies and two transitive Circle entries as QUALIFIED with remaining unresolved-input notes. Resolve the 12 readiness blockers, including the 0.4.0 reserve pre-binding route, admission instance-binding gap, genesis authority-root drift window, and the empty operation-approval trust-root set that currently makes all approval-requiring operations fail closed, before any production decision. Bounded 0.4.0 immutable-table/claim source trace found no additional claim bypass. Exact-source reserve suite passed 13/13 after forced offline compile; a disposable real-allocator regression separately passed 1/1 and confirmed the constructor-set application authority can fund caller-chosen entitlement roots before ratification-authority binding, without proving activation, payout, unprivileged access, or live exposure. Source identity is now checked for all 13 selected deployed artifact paths (12 protocol files plus SP1); the 0.4.0 focused tests still lack exact Forge Std qualification because the shared tree differs from the pinned source parent gitlink. The initial registry-root issue cannot be repaired in place by an executor update: admission immutably pins config root/epoch and the allocator immutably pins that admission, so a valid registry transition requires a replacement downstream stack. Supply a valid sealed/canonical initial registry root or review the replacement plan before deployment. Guest proof identity and current runtime/state qualification remain open. The successor-root derivation path still invokes a namespace absent from the selected PRF checkout; the previously recorded Clojure/Solidity nonempty-root mismatch was withdrawn after exact-source and golden-vector review (see report). An uncommitted 0.4.0 admission candidate now checks no-code executor/registry and cross-binds executor genesis, registry and chain-instance identity; source regressions were added but not run in the latest review increment. The candidate verifier-registry source also rejects no-code adapters, without a matching new test. Selected artifacts remain unchanged; see crosswalk/report for source hashes and candidate limitations. The same uncommitted candidate adds code-presence checks for assurance/controller dependencies and reciprocal assurance/prepared-controller binding, with negative tests for no-code dependencies and wrong getter values. It still does not pin the intended controller identity, and the selected Base topology lacks an execution-caller/dispatcher binding; selected artifacts remain unchanged and no tests were run in this recheck. |
| 6 | `prf/pro-95/base-sepolia-demonstration` | `prf-evm` PRF deployables 0.4.3 and exact Circle source/deployment pins | Establish manifest provenance and reproduce artifacts first. The profile references `fa91f060`, while the artifact manifest is overridden to `f23fcfc`; JJ comparison showed the revisions differ only in `config/deployable-allowlist.json`, leaving inventory/provenance reconciliation open. A fresh crosswalk-FQN comparison also found all 32 candidate Solidity source files byte-identical to the selected PRF 0.4.2 source pin; this transfers only exact source bytes, not composition, artifact provenance, guest/verifier closure, or Base readiness. A bounded trace of the candidate V3 reserve records two separate findings: one-time ratification-controller misbinding can authorize chosen entitlement roots, and an unsolicited token donation after claim closure can permanently block the exact-balance refund to the fixed beneficiary (Low unprivileged liveness griefing; no recovery sweep). Its 8/8 focused reserve suite covers the normal terminal/refund path but neither wrong-controller arbitrary-root claims nor post-close donations. The candidate V2 reserve also permits an arbitrary nonzero one-time ratification-authority bind; its test explicitly binds an EOA, while the reserve delegates proof/admission enforcement to that controller. Resolve the expected-controller identity and threat model before selecting either route. Keep all 32 rows candidate-only and this profile demonstration-only; it cannot close production readiness. |
| 7 | `sew-core-local`, `sew/standalone-core/base-sepolia-candidate` | `sew-protocol` SEW deployables 0.1.2 and its locked OpenZeppelin/Safe dependencies | Complete core escrow/governance/library review and source tests. Keep escrow creation unavailable until the `RESOLUTION` module is active: the checked-in local plan currently enables creation before the module's seven-day activation delay. Confirmed source consequence: early escrows snapshot `resolutionModule=0`; activation does not repair the snapshot. A dispute raised before activation remains without a resolver and cannot be normally authorized later because resolver authorization checks the per-escrow snapshot; the configured disputed timeout is its refund path. A dispute raised after activation can use the selected `DefaultResolutionModule` (whose initialization/finalization hooks are no-ops), but that resolution module is not pinned in the escrow snapshot. The checked-in snapshot regression covers a populated release snapshot, not this zero-resolution/pre-activation dispute case; a temporary exact-source test confirmed the path 1/1. The 2026-11-23 exact-dependency follow-up byte-matched all 72 Forge Std source files used by this SEW workspace against a clean JJ checkout at pinned revision `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`; this qualifies the Forge Std input for the focused suites, but does not add the missing zero-resolution regression. For Base, verify live token distribution/delegation and Timelock runtime/roles, and resolve profile decisions. The structured operation profile/README now include recipient `withdrawEscrow`; existing local and Base-fork rehearsals each show five successful withdrawals and reconcile 13,900 claimable units to zero. Exact Base actor, asset-transfer, and operation-approval qualification remain open. Circle’s current address list confirms the configured USDC address but not current proxy/source/authority state; those chain checks remain open. The 0.1.2 pull-claim trace updates accounting before the non-reentrant transfer; exact recipient deltas and current token behavior still need qualification. The profile crosswalk now explicitly inventories Circle test-USDC, the selected SEW token, and Governor as external dependencies (Timelock is already a contract row). The fresh 2026-11-21 two-provider reads confirm the token owner has delegated 999,992,120 SEW (99.999212% of supply) to an unreviewed delegate, enough for the 5,000 SEW proposal threshold and 4,000,000 SEW quorum; establish owner intent, delegate identity/key custody and approved concentration policy before relying on governance. The selected token remains unqualified for deployed-source parity/owner custody, and Circle proxy/admin/runtime and account balances/allowances remain open. Exact 0.1.2 source inspection found that the Base candidate operation list omitted beneficiary `withdrawEscrow`; the structured profile and README matrix now include this pull step. The selected Base `SewCoreVault` does not expose `partialRelease`; that function belongs to the unselected appeal-enabled `EscrowVault`. The selected `SewCoreVault.withdrawFees` method is now explicitly listed in the README operation matrix; Base fee-recipient identity, actor, token scope and disposition of a nonzero fee remain unresolved. At exact SEW 0.1.2 source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, focused `PartialRelease.t.sol` (16/16), `WithdrawEscrow.t.sol` (6/6), and `FeeScenarioFlows.t.sol` (3/3) suites passed with Foundry 1.7.1 / solc 0.8.37 on 2026-11-23; see the report for hashes and scope limits. These local tests do not supply Base operation approvals or live token qualification. The README now maps exact fee withdrawal, policy setters, pause/recovery, and registry administration selectors to their source roles. Resolve Base role holders, nonzero-fee policy, Timelock calldata/postconditions, and operation approvals before qualification. |
| 8 | `sew-full-appeal-local` | `sew-protocol` SEW deployables 0.2.0 and its locked dependencies | Review appeal, dispute, bond, resolver and delegatecall/facet paths; exact local deployment/role/journey rehearsal is evidenced at 21 contracts, 100 verified bootstrap actions, 71 passed assertions and 135/135 local checks. All 20 non-OpenZeppelin deployed source paths now byte-match their individual JJ crosswalk revisions, and TimelockController resolves from locked OpenZeppelin 5.4.0; full transitive dependency/source closure, exact dependency/test evidence and independent disposition of findings remain open. Remaining full-appeal gates include: after appeal, resolver-timeout `forceProgress` is blocked because module status remains Decided; independently, the configured 90-day timeout can refund while a successor-round BondLedger position remains pending (`onResolverTimeout` is inherited as an empty no-op; only `onDisputeFinalized` cleans pending positions); a failed disputed-mutual-split cleanup can also be terminal; partial-release/dispute/release/refund cross-feature tests are absent; two delayed BondTokenRegistry queues can make the default unaccepted and the fallback can be quoted but the selected BondLedger facade rejects an appeal when it differs from the escrow token already recorded for the dispute; BondLedger exposes `BondStatus.FORFEITED` but reports forfeitures as `SETTLED`; the BondCollector underfunded-ETH branch is not called by the selected composition and remains a dormant role-gated API hazard; selected lifecycle tests/dependency closure remain incomplete. Resolve terminal cleanup atomically/retryably, add the missing cross-feature and failure-path regressions, confirm the intended forfeiture API, and obtain independent finding disposition before closing this row. |
| 9 | `sew/standalone-core/monad-testnet-candidate` | `sew-protocol` SEW deployables 0.1.1 and its dependencies | Corroborate the env-supplied manifest source revision against the exact JJ source pin, selected artifact/source hashes, and independent replay. This check confirms the source tree and all seven artifact/source pairs, with two matching replay roots; the commit field remains override-derived and Forge test dependencies are not fully pinned. The Circle USDC implementation executable runtime matches official stablecoin-evm release-2026-08-12T202509 after live library linking; 31 CBOR metadata bytes differ and metadata retrieval failed. The profile validator now consumes the profile-selected current-state observation and enforces a 14-day freshness window; validation, typecheck, and diff check pass, but proxy parity, linked-library identity, proxy-admin key custody, issuer governance, signer and broker review remain open. The pinned source gives the proxy admin unrestricted implementation replacement subject only to the new address having code. Keep testnet distinct from production. The profile now links `config/sew-core-monad/operation-matrix.md` and includes pull-based `withdrawEscrow`; the local rehearsal records five successful pulls and zero remaining claimable balance. Resolve remaining operation scope for callable `partialRelease` and `withdrawFees` (which the local rehearsal exercises but the authority matrix leaves unresolved), `unpause` (no explicit recovery action appears in scope; the rehearsal has later Timelock schedule/execute transactions but no target calldata or recovery postcondition; the same `intake-pause` operation also blocks `raiseDispute` despite the source comment promising existing disputes remain available), and mutual split (`proposeSplit`/`acceptSplit`/`cancelSplit`). The complete selected seven-contract mutable surface also includes timed-action aliases, resolver release/cancel, bond-fee and excess-ETH claims, bond-fee configuration, module queue/activation and registration, resolver-policy and DRM administration, and Timelock scheduling/role methods; map every scoped label/exclusion to exact entrypoints and role/postconditions. Align profile, exclusions, role assignments, recipient balance assertions and incident recovery rehearsal. The local rehearsal remains no-broadcast evidence only. |

The queue follows the 12 profile rows in the crosswalk (three root scopes,
three PRF local scopes, two SEW local scopes, and four public/testnet/demo
candidates). It intentionally includes unresolved profiles and candidate-only
inventories. If the config changes during review, regenerate the inventory and
add a new row before evaluating the changed composition. Do not silently drop a
profile because it fails resolution or is disabled.

SEW full-appeal scope check (2026-11-23): `config/sew-core-full-appeal/local.plan.v1.json` explicitly excludes `kleros-round-2`, and its selected deployment graph contains no Kleros arbitrator or proxy. The 0.2.0 local review therefore covers the two Sew resolver rounds only; Kleros source and integration paths require a separate selected profile/plan before review. This agrees with the profile README and does not close the proposed Monad full-appeal/Kleros scope.

Queue item 8 BondCollector ETH-path reachability recheck (2026-11-23): exact selected `EscrowAppealEnabled` validates the ETH bond value against `msg.value` and sends ETH bonds through `BondHandlingLibrary.handleETHBond`; for ERC-20 bonds it pulls tokens and uses `handleERC20BondAfterPull`. No selected call site invokes `BondCollector.collectBond`, whose ETH branch can use the collector's preexisting balance when `msg.value < bondAmount`. The selected EscrowVault exposes no arbitrary-call route to invoke it directly. Keep this as an unselected, role-gated dormant API risk, not a reachable full-appeal finding; revisit only if a future composition adds a caller path.

Queue item 2 PRF V1 verifier-configuration recheck (2026-11-23): exact selected `config/pro-rata/verification.edn` has empty applications, verification profiles, and verifier implementations; the architecture selects no verifier adapter, and local bootstrap contains no registry registration/activation/sealing or configuration action. The executor starts with a literal registry root that differs from the exact source's canonical empty-registry root, so admission has no usable active verifier configuration; later root mutation is incompatible with admission's immutable expected root/epoch. The report records this as a separate profile-completeness/redeployment blocker in addition to the V1 reserve funding/activation dead end. Queue item 2 remains open.

Queue item 3 PRF V2 ratification call-path recheck (2026-11-23): exact source confirms `registerPrepared` is permissionless but only mirrors an upstream Prepared state; ratification/refund on the controller require a one-time code-bearing execution caller. The selected local bootstrap binds the reserve and assurance but neither the prepared controller's reverse ratification-controller reference nor an execution caller, and selects no dispatcher. Separately, reserve `ratificationAuthority` initially equals `applicationAuthority`, while both ratification routes check only that address and do not require `ratificationAuthorityBound`; the checked-in bootstrap binding limits intended operation but does not remove the privileged pre-binding source path. No additional permissionless funding route was established in this trace. Queue item 3 remains open for complete bindings, a selected entitlement-claim path, and finding disposition.

Queue item 3 PRF V2 receipt-scope continuation (2026-11-26): exact source review found the V2 assurance validates adapter/program identity, public-values digest, operation ID, statement root and prepared-operation root, but does not compare the admission receipt's configuration root/epoch or verifier ID with the scope committed by that prepared operation. The prepared root commits those values, while the admission contract records its own immutable configuration and active verifier identity; these two scopes are never equated before assurance consumption. This creates a conditional cross-scope proof-authorization gap if a valid proof is admitted under a different configuration/verifier scope and then used for the prepared operation. Added a Medium finding to the report. The positive checked-in assurance fixture uses matching zero config/epoch and verifier values; no mismatch regression exists. No tests run. Queue item 3 remains open for scope-binding remediation/review, the selected entitlement-claim path, bindings, provenance, and finding disposition.

Queue item 3 PRF V2 scope-fix continuation (2026-11-26): an uncommitted patch in isolated JJ workspace `/home/user/Code/.workspaces/prf-v2-assurance-scope-fix`, parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, stores source identity fields in the legacy prepared-operation controller path and rejects assurance receipts whose configuration root/epoch, verifier ID, VKey/ELF, or schemas differ from that operation. New regressions reject mismatched configuration root, epoch and verifier ID. Assurance, prepared-controller and ratification-controller suites passed 9/9, 4/4 and 13/13 (26/26, Foundry 1.7.1 / solc 0.8.33); exact details and changed-file hashes are in the report. The cross-scope gate finding appears addressed in this working copy, but the patch is uncommitted and artifact/package provenance has not been rebuilt. Queue item 3 remains open for independent review, legacy allocator payout/claim path, missing local bindings/dispatcher, provenance and disposition of other findings.

Queue item 3 PRF V2 reserve-binding continuation (2026-11-26): the same candidate now checks code and reciprocal reserve/assurance/prepared-controller bindings before granting ratification authority. I corrected stale test fixtures that bound before assurance finalization or used an EOA authority. Focused reserve, assurance, entitlement-ratification, ratification-controller and registry-configuration suites pass 46/46. The deterministic full run passed 268 tests; five opt-in Gate E tests fail at setup because their proof-fixture environment variables are absent. The isolated candidate workspace lacks its SP1 submodule; the run used a temporary link to an available v6.1.0 source file whose hash matches the recorded source, without independently verifying the pinned submodule checkout. Candidate parent remains the exact 0.2.0 source pin, but edits are uncommitted and no artifacts were rebuilt. This narrows the reserve-binding finding for the candidate only; queue item 3 remains open for independent review, the selected legacy allocator payout/claim path, selected local bindings/dispatcher, provenance and finding disposition.

Queue item 3 candidate reserve-binding recheck (2026-11-27): the current
uncommitted 0.2.0 candidate's `_isExpectedRatificationAuthority` rejects
no-code addresses and requires a code-bearing controller, assurance, and
prepared controller to report reciprocal, finalized links to this reserve.
Its checked-in regression rejects an EOA and an unrelated allocator. This is
useful wiring validation, but the reserve has no immutable expected controller
identity: a self-consistent unauthorized contract graph can implement the same
getters and pass the structural checks. The privileged first binder can still
select such a graph, whose controller can call the direct reserve ratification
route. Keep the finding open for a pinned/immutable expected identity (or an
equivalent authenticated binding) and a regression that uses a self-consistent
but unauthorized graph. Candidate source SHA-256
`64fb4f45bc3aa5a8e802b12638e83dae7a039100189abc35a1cb166d4dbd8053`, test SHA-256
`148bd22c62dc55500bd6fd6175045614e5a80171610c4fed69566c80feee52d5`; no tests
were run for this recheck. The selected 0.2.0 source remains unpatched.

Queue item 2 PRF V1 candidate lifecycle recheck (2026-11-27): static review of
the current candidate confirms the reserve allows terminal cancellation by
the application authority or permissionless expiry after the deadline from
both Active and Funded states, and the funded path verifies the allocator
state, returned token delta, and terminal Cancelled state. Funding, allocator
configuration, and proof-backed activation each reject at or after the same
reservation deadline; funding and activation remain atomic under the reserve's
reentrancy guard. The checked-in test diff adds funded cancel/expire recovery,
successful activate-and-claim coverage, and boundary tests for funding and
activation. Static review also found that the new “activate and pay claims”
test constructs `PrfRealizedExecutionVerifierAdapter` with
`ISP1Verifier(address(1))`, a no-code target. Since `verifyProof` returns no
data, the Solidity external call requires code at that address and cannot
serve as a successful proof-verifier fixture. Thus this added test does not
currently establish the successful funded-to-claim lifecycle. Use a
code-bearing deterministic verifier mock and valid mock commitment. The test
file also has no matching boundary regression for `createAllocatorOperation`
at the reservation deadline, so the final added configuration guard lacks
direct test coverage. Candidate source SHA-256 is
`bae970eb6e34610181e715b036bfd90d712143bbc3daea2d30cdfe9e710d8857`; test SHA-256
`2be26b359b3641f730495215b0371eb520e0e0402a3f88873fdcf1a5e8211efb`. No tests
were run for this recheck. Candidate lifecycle repair remains unverified by a
fresh run, uncommitted, and unreleased; selected 0.2.0 source/artifacts remain
affected. Proof admission is still unconfigured in the selected composition.

The `config/pro-rata-v2-ratification/environments/local.edn` bootstrap now binds the prepared controller before assurance and binds the reserve last, matching those source preconditions. `npm run resolve:pro-rata-v2-ratification-local` succeeds with 13 contracts and spec hash `0xac83b84b98d606c3fc25cd967a379fdb64362bf15fedcb366f1cdf2b06bc72eb`. This is resolver evidence only; queue item 3 remains open for runtime execution-caller binding, payout/claim path, independent review and release provenance.

## Progress snapshot (2026-11-26)

Independent review disposition (2026-11-27): reviewer read the packet and cited
source evidence, but did not rerun tests or replays. Reviewer accepted the
selected PRF V1 funding/recovery liveness finding, selected PRF V2 pre-binding
ratification and assurance-scope findings, the conditional `registerPrepared`
dispatcher hazard, and the selected 0.4.0/0.4.2 no-code proof-mode-source and
admission/registry weaknesses. Reviewer accepted the 0.4.2 ELF/VKey mismatch
as a proof-identity blocker while leaving intended identity to the protocol
owner. Candidate fixes remain separate from selected artifacts. More evidence
is needed for the final PRF V1 deadline guard and its recovery-to-claims test
fixture, authenticated PRF V2 controller identity or an explicit trust model,
and dependency-qualified PRF 0.4.0/0.4.2 candidate regressions/rebuilds. The
reviewer cautions that these are source/configuration or privileged
authority-selection risks, not proof of deployed impact or unprivileged theft.
No protocol source/artifacts were changed and no tests/replays were run for the
independent review disposition. See the report's full section.

Verification follow-up (2026-11-27): candidate-only PRF V1 lifecycle tests
pass 21/21 after replacing the no-code happy-path verifier with an explicit
test stub and adding the reservation-deadline configuration regression.
Candidate PRF 0.4.0 focused suites pass 87 tests (including assurance V1 and
V2 coverage) and `forge build` succeeds; candidate PRF 0.4.2 focused suites
pass 79 tests and `forge build` succeeds. The SP1 and OpenZeppelin revisions
are declared in each candidate lockfile, but Forge could not read physical
dependency git revisions; exact local dependency provenance is not proven.
These are candidate source/test and compiler checks, not selected-artifact
provenance qualification. Controller
implementation identity remains open: reciprocal getters do not authenticate
the intended controller. The owner must accept the one-time authority trust
model or approve an independently checked identity and a spoofed-graph
regression. The configured-versus-rebuilt PRF 0.4.2 guest ELF/VKey choice also
requires owner decision. Base approvals, runtime/actor qualification, registry
bootstrap and dispatcher selection remain production blockers; see the report.

Deployment-unit inventory reconciliation (2026-11-27): the six entries in
`config/deployment-units.v1.json` were compared with the 12-profile
crosswalk. `external/base-sepolia-usdc` is represented in the reviewed profile
inventories under the display name “Circle Base Sepolia USDC”; the ID
difference is a naming normalization issue, not a missing external-dependency
review. `fixture/local-threshold-safe` is declared as a local fixture in the
`prf-assurance` unit and appears in the successor-graph documentation, but no
resolved profile, selected deployment plan, or crosswalk artifact row selects
it. Treat it as an unselected proposed fixture; its exact implementation and
configuration are not part of a selected deployment composition. Reconcile
the unit declaration when the successor plan selects or removes that fixture.
The same pass found one selected source-revision metadata omission: the
Monad candidate's OpenZeppelin Timelock row had its exact upstream commit in
manual evidence but an empty `sourceCommit`. The crosswalk now names
`openzeppelin/openzeppelin-contracts` at
`c64a1edb67b6e3f4a15cca8909c9482ad33a02b0`; rechecking all 127 selected
artifact rows (130 selected rows total, including three external dependencies)
found no remaining missing source repo/revision, FQN, artifact path, or
artifact hash fields. The 15 root-profile SEW 0.1.0 rows now use the resolved
full commit hash and retain their JJ change ID in `sourceRevision`. The seven distinct selected
PRF/SEW source revisions resolve in their authoritative JJ checkouts; the
eighth is the lock-integrity-matched OpenZeppelin v5.4.0 source with its exact
upstream commit recorded in the row. Recomputing each selected fixture file
hash yielded 127/127 matches with no missing selected artifact files. This
metadata/hash audit does not close
the 12-profile review or change any profile disposition.

The crosswalk contains 162 contract/artifact rows across the 12 profile
inventories. All 130 selected rows have an individual evidence note; the other
32 PRO-95 rows remain `CANDIDATE_NOT_SELECTED` because no deployment plan
selects them. Current crosswalk statuses are 130 `IN_REVIEW` and 32
`CANDIDATE_NOT_SELECTED`; no selected row or profile has passed the full review
criteria below. The `IN_REVIEW` status means evidence is recorded but closure
criteria remain unmet; blockers and findings are described in each row's note
and the report. An evidence note is not a pass. The report
records source findings, configuration blockers, test history, and provenance
limits. The current continuation inspected the pinned PRF 0.4.0 verifier registry and admission constructor. The 0.4.0/0.2.0 admission source also accepts zero/no-code immutable configuration-executor or verifier-registry addresses at deployment, causing a permanently unusable admission instance; this Low privileged misbinding risk is recorded on all six selected matching rows and in the report. Exact PRF 0.4.2 source was then checked: it rejects a no-code configuration executor through its constructor getter call but still accepts a no-code verifier registry. The same immutable registry dependency is unchecked in `SewConfigurationExecutor` across selected 0.2.0/0.4.x compositions; a bad binding disables admission and configuration transitions. Crosswalk evidence now records the finding on each selected executor row. No tests were run. Latest source continuation re-traced the PRF 0.2.0 V1 controller,
reserve, and allocator together: any caller can prematurely invoke funding, and
the selected composition has no reachable post-funding cancellation/refund path
if activation is unavailable or reverts. This confirms a composition-level
custody/liveness blocker; no tests were run for this continuation. The 130
selected profile rows resolve to 89 distinct package/version/
artifact/source rows. All 89 checked-in release fixture artifacts match their
crosswalk hashes, and their embedded source hashes match the pinned repository
source or dependency bytes. Exact builds reproduce SEW 0.1.0, 0.1.2, and 0.2.0
selected artifacts; PRF 0.4.2 reproduces ABI and executable bytes but not the
exact bundle root. The isolated PRF 0.2.0 replay matches ABI,
creation/deployed bytecode, compiler metadata, link references, and
immutable-reference offsets/lengths for all 29 fixture artifacts. Raw
immutable-reference AST-id keys match only 3/29, so artifact files and the
canonical bundle root remain unreproduced; the full 158-file source/test/script
build did not complete in this runner, and the manifest dirty-source claim
remains unresolved. Continue with clean provenance, source-family review,
exact-pinned source tests and runtime evidence; do not infer production
readiness from metadata or local test history.

An additional crosswalk integrity pass decoded the embedded Solidity metadata
for the 104 distinct artifact hashes represented in selected and candidate
rows and compared each `compilationTarget` with its FQN. Four mismatches were
corrected (two SP1 contract names and two pnpm Timelock source paths); the
recheck found no missing artifact files or remaining FQN/metadata mismatches.
This closes that inventory consistency check only, not source review or runtime
qualification.

Current inventory recheck (2026-11-26): the crosswalk contains 12
profiles and 162 contract/artifact rows: 130 selected rows remain `IN_REVIEW`,
32 PRO-95 rows remain `CANDIDATE_NOT_SELECTED`, and the 127 selected rows map
to 89 distinct package/version/artifact/source identities. Profile dispositions
remain 9 `BLOCKED`, 2 `IN_REVIEW`, and 1
`BLOCKED_CANDIDATE_INVENTORY_ONLY`; no profile is `PASS`. Queue item 7's Circle
Base Sepolia USDC address was corroborated against Circle's current published
address list, while current proxy implementation, admin and role state remain
unverified. Queue item 5's Base PRF dependency observer now records the USDC
proxy, implementation, proxy admin and role addresses at block 61849134 from
Base's official public RPC; it is a single-provider latest-state read, and 16
of 18 dependency rows remain `UNRESOLVED`. Queue item 9's exact SEW 0.1.1
source and tests confirm the mutual split lifecycle is implemented and
unit-tested, but the Monad candidate neither selects nor explicitly excludes
it and the retained rehearsal has no split calls. These updates add evidence
and blockers without changing profile status.

SEW Monad queue item 9 lifecycle verification (2026-11-22): at exact SEW
0.1.1 source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, disposable
Foundry regressions passed for direct `appealDispute` rejection and for both
partial-release terminal branches: dispute -> resolver release -> appeal-window
finalization -> seller withdrawal; and dispute -> resolver refund ->
appeal-window finalization -> seller and buyer withdrawals. Evidence is
recorded on the EscrowVault crosswalk row and in the report with test hashes.
This closes those bounded runtime-test gaps for the selected default module and
standard token mock. Operation-matrix approvals, source/dependency closure,
custom-token/module variants and live testnet readiness remain open; no profile
status changes.

Crosswalk evidence-link integrity recheck (2026-11-21): all 257 declared
`sourceTestFiles` references on selected rows exist at the source revision
recorded in the crosswalk (127 selected rows; 0 missing paths and 0 unresolved
revisions). This verifies only that the cited test files are present in the
pinned source trees. It does not establish test execution, test relevance to
each finding, dependency closure, or source-review completion; all selected
rows remain `IN_REVIEW`.

Selected FQN path integrity recheck (2026-11-21): 117 protocol-owned selected
source paths exist in their pinned PRF or SEW source trees. Three PRF FQNs
refer to the SP1 verifier under the `lib/sp1-contracts` submodule rather than
files tracked by the parent repository; the crosswalk records that dependency
revision and exact source hashes. Seven OpenZeppelin Timelock FQN instances
are external dependency paths whose version is resolved by the SEW package
lockfile; one dependency-only crosswalk row has no standalone parent
`sourceRepo`/`sourceCommit` value. These path checks support source-location
integrity only; they do not replace dependency artifact/build parity or
runtime qualification.

The exact SEW 0.1.2 core review now also traces terminal settlement, yield
unwind and pull withdrawal. Review of `ModuleSnapshotRegistry` identified the
same silent `YIELD_DIST` queue/activation no-op in SEW 0.1.1, 0.1.2, and 0.2.0;
the finding and exact source/test hashes are in the report and all four
selected registry rows. Those profiles remain `IN_REVIEW`; this targeted path
review does not close each full contract family or deployment composition.
The same pinned review compared `EscrowCreationLogic`'s optional resolver
lookup against its equivalence test. The test covers revert and short return,
but omits arbitrary full-length data. Solidity 0.8.37 accepts noncanonical
padding/trailing data for this static tuple, so the previously suspected
escrow-creation decode failure is unsupported. Module identity and
governance-controlled replacement remain configuration review gates; the
noncanonical-return concern is withdrawn.

The PRF 0.4.2 entitlement guest-to-adapter ABI was also compared at the pinned
coprocessor and EVM source revisions: both use the same public-values schema,
nine-word order, and 288-byte encoding, with the adapter enforcing the fixed
descriptor root. This found no source-level ABI mismatch, but no shared vector
had yet been executed at that point; the 2026-11-26 follow-up below records a
shared vector passing on both sides. This does not resolve configured
ELF/VKey provenance. Keep the proof boundary and related source/artifact rows
`IN_REVIEW` pending exact reproducible guest build and proof-identity evidence.

For the PRF V2 entitlement guest at coprocessor parent
`18b477b6408f701cafb127072d327c3fc1c52819`, the conformance bundle is tracked
at `vectors/source-bound-entitlement-v1.json` and matches its provenance hash,
but the test, controlled-source helper, and proof CLI use relative
`include_str!` paths that resolve outside the checkout. This blocks those
helper/test/CLI targets at the exact pin; it does not affect the thin selected
guest target. The earlier working-copy test result therefore remains
unattributable to the exact source parent, and exact-pin tests remain open.

The separate PRO-95 demonstration candidate has now had its source revision
compared against the profile's local qualification revision: 30 shared EVM
source files and the local qualification test are byte-identical, while two
SP1 submodule files are unavailable at the older revision. This is partial
source/test alignment only; all 32 rows remain `CANDIDATE_NOT_SELECTED`, and
the profile remains blocked and demonstration-only. Queue item 7 has additional
targeted SEW 0.1.2 resolver-composition evidence in the report: the selected
DefaultResolutionModule returns canonical ABI data, while its nonzero resolver
identity is not code-checked and still requires Base approval/runtime
verification. This does not close the full core source families, Base roles,
token policy, readiness inputs or local/Base operation review. Queue item 8
continues with SEW 0.2.0 appeal-scope composition: the local plan excludes
Kleros round 2, yield, staking/slashing, and PRF assurance; its selected
BondLedger appeal path is traced in the report, while Kleros handoff and
remaining source closure stay open.

For queue item 9, exact SEW 0.1.1 source mapping confirms that the selected
operation names do not specify `partialRelease`, pull payout `withdrawEscrow`,
`withdrawFees`, or mutual split. The local rehearsal records five
`withdrawEscrow` calls and one `withdrawFees` call, but those remain outside
the stated operation policy; it contains no direct transaction rows for
partial release, mutual split, unpause, or timeout entrypoints, and Timelock
target calldata is absent. The 2026-11-21 two-provider observation refreshes
USDC and deployer state for the recorded block, but it is not finalized state
or a deployment preflight; the asset remains unapproved, governance/resolver
identities are unresolved, and the authorized deployment key is unavailable.
The profile validator now enforces a 14-day current-observation window. Source
provenance, operation/authority disposition, external dependency qualification,
and source/test closure remain blocked.

Root/legacy source composition review also confirmed a root-local governance
liveness defect: its 1,000,000 fixed SEW supply is paired with a 4,000,000
absolute quorum, while the selected Governor returns that quorum unchanged.
The Base Sepolia fork overlay raises token supply to 1 billion, so keep this
finding scoped to root local. The crosswalk and report now record the exact
configuration/source relationship. The root PRF proof-admission composition
also selects no chain-instance genesis or configuration executor, while its
admission constructor bindings point both slots at the deployer. Root/fork/Base
deployment blockers and full mixed-protocol review remain open.

The exact PRF 0.2.0 V1 source reconfirmation adds an important reachability
detail: both the controller and reserve funding entry points are permissionless
once the operation is configured. Any caller can therefore trigger the funded
state that the reserve cannot activate or refund. The profile is local-only,
and dirty artifact provenance still prevents attributing these exact source
bytes to the selected deployable bundle.

For the Base-selected PRF 0.4.0 SP1 verifier, I read the pinned v6.1.0 wrapper
and its Groth16 verifier source. The wrapper enforces the verifier selector,
public-value digest, exit code and recursion VK root before pairing verification.
This does not substitute for a cryptographic audit or live Base runtime and
precompile checks; those remain profile-level blockers.

The selected SEW source releases explicitly treat `resolutionHash` as non-binding metadata: authorized-resolver outcome controls settlement, and the same exact regression test asserts that varying the hash cannot alter payout/finality. Preserve this as a trust-boundary/product assurance note, not a defect. Any requirement for an independently authenticated outcome root remains a separate PRF/protocol design gate.

The SEW 0.2.0 BondLedger terminal path has now been traced through operator-bound settlement, allocation conservation, forfeiture accounting and recipient-bound claims. Its deposit path enforces exact token receipt, but its claim path cannot guarantee the recipient receives the nominal amount for fee-on-transfer or mutable-behavior tokens. Before production, restrict the accepted-token set to reviewed compatible assets and establish how token upgrades/administrative controls are handled; the local profile's ERC20Mock does not demonstrate an active loss. Checked-in unit/differential test sources were inspected but not executed. Preserve the explicit forfeiture-policy approval and full cross-module review as open items.

For PRF V1, clarify whether `reservationDeadline` cuts off funding/activation or only enables permissionless expiration. The current code lets funding and activation race with expiration even after the deadline; the checked-in test only exercises expiry-first ordering. Preserve as an unresolved policy and regression-test requirement until the owner selects the intended semantics.

The PRF 0.2.0 ratification local composition and PRF 0.4.2 entitlement local composition both lack a bound contract execution caller and a selected dispatcher for their gated ratification operations. The 0.2.0 local environment now configures and asserts its prepared-controller reverse binding; bootstrap execution is unverified. Add a reviewed forwarding contract and explicit execution-caller binding before claiming either local capital path is executable. The PRF 0.4.2 entitlement assurance also shares the one-time no-code/wrong-consumer misbinding risk recorded in the report.

For SEW full-appeal 0.2.0, exact source inspection found that the selected bond-ledger incentive facade requires a nonzero but not code-bearing BondLedger address. A no-code immutable binding permits deployment then disables bond operations; the selected local binding points at the deployed artifact. Recorded as a Low privileged liveness finding on the facade row; no tests were run.

The same source pass found a cross-queue state invariant in `BondTokenRegistry`: removing an accepted token and selecting it as the new default can be activated in either order, leaving the default outside the accepted set. When an escrow-specific configuration uses registry fallback, the DRM uses that default for bond selection; the recorded local bootstrap does not establish this path as active. Recorded as a Low governance-state integrity/liveness finding; the existing removal test does not cover the sequence. Tests were inspected, not run.

The exact SEW 0.2.0 BondTokenRegistry queue race leaves a removed token as the default and causes the selected DRM fallback to quote it for an escrow whose token is not accepted. A temporary exact-pin regression against the selected BondLedger-backed facade confirmed that the quote reaches appeal submission but `InvalidPayoutToken(escrowToken, fallbackBondToken)` rejects it; transaction rollback leaves no appeal bond recorded. This refines the impact to appeal liveness under fallback, not successful collection outside the accepted set. The race still requires two delayed, authorized governance actions. The checked-in `BondTokenWhitelist.t.sol` suite passed 13/13 with Foundry 1.7.1, solc 0.8.37 and lock-integrity-matching OpenZeppelin 5.4.0, but lacks the conflicting queue order and selected-facade regression; the temporary end-to-end test also used a Forge Standard Library symlink that was not independently requalified. A full-suite retry compiled 160 remaining files without output for about 13 minutes and was interrupted (exit 130); no full-suite result is claimed. The temporary end-to-end test passed 1/1 and was removed; exact hashes and command/dependency limits are in the report and BondTokenRegistry crosswalk row.

The exact SEW Monad 0.1.1 default-resolution (no custom resolver) path was traced through dispute initialization and authorization: the module-selected resolver is stored per escrow at dispute opening, and mid-dispute authorization uses that escrow-local value until a successful escalation updates it. This rules out an active-dispute takeover by a later global resolver setter in the inspected path; identity and live testnet qualification remain open. Current official Circle/Monad pages corroborate the configured testnet token/network identity, but this environment could not resolve the public RPC, so no fresh chain state was obtained.

For SEW Monad 0.1.1, exact inherited-source and test-source inspection confirms that partial release credits recipient-specific pull claims while the escrow may remain pending, and `withdrawEscrow` is the separate payout step. The focused `PartialRelease.t.sol` suite later passed 16/16 using the selected OpenZeppelin 5.4.0 dependency plus locally supplied Forge Standard Library; the selected source pins forge-std at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, but the supplied checkout was not verified against that pin. The stored rehearsal contains five `withdrawEscrow` calls but no `partialRelease`, while the profile operation list omits both. Preserve the operation-matrix and partial-release rehearsal decision; the full source suite and partial-release/dispute/refund combination remain open.

The PRF 0.2.0 V2 reserve also retains `applicationAuthority` as `ratificationAuthority` until the later bind action, but its two funding entry points do not require the binding flag. This permits the configured deployer authority to fund caller-selected roots before binding; the exact reserve test reaches the route. Record both a source guard and negative tests for both funding functions as required remediation.

This earlier PRF 0.2.0 finding is resolved at the configuration level: the local environment now declares the reverse-binding bootstrap action and asserts the bound flag and selected controller address. Fresh resolution passes; actual bootstrap execution remains unverified. The execution-caller/dispatcher and legacy payout lifecycle findings remain open.

The PRF 0.2.0 V2 prepared-operation source review found that its one-time governance binding accepts no-code ratification addresses. A bound EOA can call `finalizePreparedOperation` directly, blocking later assurance-backed ratification for that operation. This requires governance misconfiguration; the selected profile remains blocked pending a code/identity guard and regression. Evidence is in the prepared-controller crosswalk row and report.

The SEW 0.2.0 appeal payment path was traced from its public non-reentrant entry points through bond handling and resolver/Kleros handoff. Caller identity, payment minima, ERC-20 received deltas, pull-credit treatment of fees/excess, and transaction rollback on failed handoff are documented on the EscrowVault row. This closes only that targeted path trace; full lifecycle invariants and external integration review remain open. If Kleros is added to a selected profile, also resolve the conditional evidence-indexing gap recorded in the report: the pinned `KlerosArbitrableProxy.submitEvidence` emits a custom event, and no ERC-1497 event or compatible UI/indexer evidence is currently recorded.

The PRF 0.4.0 genesis initialization path was traced through the executor: the executor adopts genesis `initialConfigurationRoot` directly, and the authority interface has no separate current-configuration-root getter. Keep that value and the sealer-supplied canonical instance root in the approved, independently recomputed deployment-input set; no additional runtime defect was established.

The candidate entitlement guest was also compared with the exact Base 0.4.0
allocator and immutable-table sources. Claim-string encoding, commitment words,
duplicate-last Merkle ordering, and table-root summary align at source level.
The configured ELF mismatch and absent executed cross-language vector still
block proof qualification.

The SEW 0.2.0 full-appeal local composition now has a verified historical
deployment record bound to the fresh spec hash: all 21 deployment records,
100 bootstrap actions and 71 final assertions are complete/passed. Its linked
local-only rehearsal records 135/135 checks and 64 local transactions across
role handoff, pause/recovery, release/refund, resolver escalation, bond
settlement/claims and dispute timeout. This closes the local composition and
role/journey rehearsal evidence item for that profile only. It does not close
the exact source test suite, complete FQN security review, dependency
reproducibility, bond-forfeiture policy approval or any public-chain readiness.
The resolved specification was independently regenerated at this continuation
and matches the recorded hash; tests were not run.

The 0.2.0 BondCollector ETH path was traced through its selected
EscrowAppealEnabled caller. The composed appeal path does not call
`BondCollector.collectBond` for ETH, so the direct collector's underpayment
behavior is not reachable through configured user operations. However, its
role-gated `collectBond` API fails to reject `msg.value < bondAmount` and may
subsidize the requested amount from collector-held ETH. Record this as a Low
privileged integration/accounting risk and add a short-value regression; no
source tests were run in this continuation. The selected appeal path forwards
only the bond amount to the incentive module and credits any escalation surplus
as a pull refund. Full bonded lifecycle review remains open.

The exact PRF 0.2.0 V1 allocator constructor was also traced at the selected
source pin. It rejects zero but accepts no-code immutable admission and
operation-authority addresses, which can permanently disable activation or
disconnect the reserve from allocator control after funding. This is a Low
privileged misbinding risk; existing constructor-test source has no no-code
binding case and tests were not run. See the finding and crosswalk evidence in
the report.

The SEW 0.2.0 incentive-facade rotation path is now traced across
`DRMAdminFacet`, `DecentralizedResolutionModule`,
`ResolverIncentiveModuleV2BondLedger`, and `BondLedger` at the selected source
commit. Timelock replacement does not check pending positions; BondLedger
settlement remains bound to the posting facade. A later appeal resolution can
revert, and terminal cleanup can leave an old position pending after the DRM
marks the dispute final. The selected local composition does not rotate this
module. Record a Low source finding and require an old-position drain/migration
guard or a retryable settlement route; the checked-in module-switch test does
not exercise rotation while a bond is pending. Terminal reachability is
confirmed through `EscrowOptionalSplits.acceptSplit`: it accepts disputed
escrows without a pending resolver settlement, then closes the DRM dispute
before completing the mutual split; the DRM catches incentive cleanup failure
after setting its status to final. The disputed-split unit test raises a
dispute but does not post an appeal bond. Exact source hashes and test scope
are recorded in the report and the four relevant crosswalk rows.

For every queue row, the reviewer should finish these artifacts before changing
its status to `PASS`:

1. A clean exact-revision source checkout record, including dependency and
   submodule revisions, plus a source tree hash/cleanliness result.
2. A contract-family review record that cites source files and relevant source
   tests, distinguishes verified behavior from inference, and lists findings.
3. A reproducible artifact comparison tied to that row's selected package and
   build settings.
4. A plan/config crosswalk for selected contract FQNs, constructor and library
   bindings, roles, operation paths and external dependencies.
5. Test and runtime evidence appropriate to the scope. Local/fork evidence must
   be labeled as such; public-chain evidence must identify chain, block, RPC
   source and observation time.
6. Independent reviewer disposition for findings and production approvals.

Keep findings in the report and update the relevant crosswalk contract rows;
the queue is complete only when every row has a disposition and linked evidence.
`BLOCKED` is a valid final disposition for a profile whose source, inputs,
approvals or readiness evidence cannot be established.

External-source checks must use each selected package manifest, dependency lock,
and profile's declared external contract pins to identify the exact source
revision. Expected source families include SP1 contracts vendored/pinned by
`prf-evm`, OpenZeppelin dependencies, Safe contracts, and Circle USDC. Where a
source checkout is absent, stale, dirty, or does not match the artifact
manifest, record the source review as blocked and obtain the immutable source
revision before continuing.

Classify lockfile dependencies before treating them as deployed contracts. At
the exact SEW 0.1.2 and 0.2.0 pins, `@safe-global/safe-contracts` is a
`devDependency`, and the selected Solidity contract and deployment-script
trees do not import or deploy Safe bytecode. For those SEW releases, review
actual Safe-labelled target addresses as external governance authorities
(code/proxy, owners, threshold, modules, and granted roles); do not count the
package pin as a selected runtime contract source row. The source and scope
evidence is recorded in the report.

The latest Base-selected PRF 0.4.0 source continuation traced the source-bound entitlement adapter and confirmed its source bytes match selected local PRF 0.4.2. The adapter constructor permits a nonzero no-code SP1 verifier binding, which makes later proof calls revert; record this as a Low privileged liveness risk, not a proof bypass. The same assurance source bytes also carry the previously documented one-time no-code/wrong-consumer binding risk into the Base 0.4.0 scope. Corresponding report and crosswalk evidence was added. No tests were run; PRF guest/VKey/ELF provenance, Base runtime and deployment bindings, source-family completion, full test evidence, and approvals/readiness remain open.

The latest continuation added bounded source evidence for two selected scopes. SEW 0.1.2 `DefaultReleaseStrategy` was traced through `BaseEscrow.release`: the vault checks PENDING state, uses canonical stored escrow fields, and only terminalizes after the sender/delegate strategy approves. PRF 0.2.0 V1 deadline review reconfirmed that expiry is deadline-gated while funding and activation are not; the exact test covers expiry-first ordering only. The hard-cutoff policy remains unresolved, and no test was run. See the report and crosswalk for source hashes and limits.

Root/legacy queue item 1 also now records a conditional escrow-authority finding: the SEW 0.1.0 vault constructor grants deployer DEFAULT_ADMIN_ROLE and ROLE_TIMELOCK, while root environment bootstrap does not hand vault roles to the declared Timelock or revoke deployer authority. The constructor currently fails earlier because moduleManagement is bound to a deployer EOA; this finding describes the authority state if that blocker is corrected and is not evidence of deployment exposure. Exact source/config scope and hashes are in the report/crosswalk.

The same root source/config pass found no selected `EscrowCreationPolicy` artifact or `setCreationPolicy` bootstrap action. Exact `EscrowCreation._createEscrow` reverts before token transfer whenever the policy pointer is zero, so escrow creation remains disabled after a registry binding repair unless policy is deployed and installed. Local/fork are directly evidenced; public Base remains unresolved. This additional composition blocker is recorded in the report/crosswalk.

The selected root vault source also has no implementation for the three governed parameter names assigned to it (`interestRateBps`, `liquidationThresholdBps`, `maxProtocolFeeBps`). Configuration resolution checks declarations but not callable ABI setters, so those governance records do not prove executable controls. The low configuration/source mismatch and required disposition are in the report/crosswalk.

The root/legacy governance continuation inspected the exact SEW 0.1.0
`SewToken` and `GovGovernor` sources at `ukqvkxyqpvpxzlolusynwzronwkqooqq`.
The fixed-supply/no-mint behavior and absolute quorum confirm the existing
root-local 4M quorum versus 1M supply liveness finding. The historical
circulating-supply helper's delegate-vote accounting issue is already recorded
as a Low analytics finding; no additional voting-path defect was found in this
bounded review. Source tests were not run in this continuation. Root/legacy
remains `IN_REVIEW`/`BLOCKED` pending full source-family and imported dependency
closure, constructor/role composition, and target-chain evidence.

Queue item 3 received an exact-source and test-scope continuation for PRF 0.2.0 ratification. The selected reserve/controller create and fund the legacy allocator `Operation`; the allocator payout methods require a separate `EntitlementOperation` created through `createEntitlement`, which the selected reserve/controller never call. The selected ratification tests cover legacy cancellation/refund, while entitlement-withdrawal tests initialize that separate record; no test bridges the selected ratification flow to claims. This confirms the composition capability gap and keeps item 3 blocked pending a compatible selected path and source/build qualification. No tests were run.

Queue item 3's controller and reserve focused suites were subsequently executed at the exact PRF 0.2.0 source content: 13/13 `SourceBoundProRataRatificationControllerV2` tests and 13/13 `OnchainShortfallReserveV2` tests passed. They cover context/commitment rejection, atomic rollback, legacy refund accounting and funding invariants, but do not close the gap between legacy funded `Operation` records and the separate `EntitlementOperation` payout lifecycle. The selected local bootstrap now includes the prepared-controller reverse binding and assertions, but still omits the gated execution-caller binding and selects no dispatcher; permissionless prior `registerPrepared` calls must be tolerated by any dispatcher. Test and source hashes plus command details are recorded in the report. Queue item 3 remains blocked.

Queue item 4 received another focused source/test continuation at the exact PRF 0.4.2 pin: genesis (10/10), entitlement assurance (10/10), entitlement ratification controller (13/13), and allocator withdrawal (6/6) suites passed. The selected local environment still supplies zero to `sealGenesis`, which exact source rejects, and still lacks a bound execution caller/selected dispatcher; the configured guest ELF identity remains unreproduced. The genesis suite has no zero-root test, and these runs do not validate the environment or proof identity. Queue item 4 remains blocked.

Queue item 5's exact Base-selected PRF 0.4.0 source boundary was rechecked. Its V2 reserve initializes `ratificationAuthority` to `applicationAuthority`, guards `ratifyAndFund` only by that current address, and does not require `ratificationAuthorityBound`; the admission constructor snapshots the genesis root but does not compare the configuration executor's instance root. This confirms that 0.4.0 findings must remain scoped to Base and must not inherit the 0.4.2 fixes. Existing focused source suites and the profile's empty operation-approval trust-root/readiness blockers remain as recorded; queue item 5 is not closed.

Queue item 8 received an additional exact-source trace of the SEW 0.2.0 incentive-module rotation boundary. The timelock setter accepts zero or a no-code address without validation. On a higher-round appeal ruling, the DRM makes an uncaught call to the current nonzero incentive module; a no-code replacement reverts the resolution, while setting zero skips distribution and can strand the previous facade’s pending BondLedger position. This is an extension of the existing privileged rotation finding; the selected local plan does not rotate the facade. Evidence and source hashes are recorded in the report/crosswalk; tests were not run. Follow-up (2026-11-23): an exact-pin full-composition temporary regression passed 1/1 and demonstrated the zero-pointer path through reversed appeal ruling and successful escrow refund while the bond remains PENDING and unclaimable. Test SHA-256 `281eb5c97fac8f0a5c9a3efc5a84ce32506e022e2f7d41cd81a5e378257a6416`; temporary fixture SHA-256 `74bfc568afa4307bd18f90317c301142c74164af433db017244ac6b3b13014be`. The edits were not checked in. This confirms the privileged source-level lifecycle risk, not configured or deployed exposure; drain-before-rotation or retryable settlement and independent disposition remain open.

Queue item 8 records a cross-feature coverage gap in the full-appeal source tests: partial release and withdrawal are tested, and partial-then-mutual-cancel is tested, but no test combines a prior partial claim with dispute resolution/refund. The inspected remaining-principal arithmetic appears consistent; add combined lifecycle cases before closing the escrow family. No tests were run.

Queue item 8 now records a Low selected-composition mismatch: the full-appeal profile binds an incentive facade while setting escrow fee to zero; its inherited `onDisputeOpened` rejects zero fees, so every dispute emits a caught `OperationFailure`. Disputes continue and bond handling is separate. Add a no-op/skip policy and an integration assertion. The report contains the exact source/config path and hashes.

Queue item 8 now also has bounded SEW 0.2.0 traces through `EscrowSettlementLogic`, `EscrowDisputeLogic`, `EscrowAppealEnabled`, and `StateManagementLibrary`. The selected DRM quote rejects expired appeals and execution binds to the recomputed quote root; settlement checks pending/deadline/state, and split settlement checks participant, proposal, pending-decision, partial-release, and principal-conservation conditions before terminal accounting. No new selected-path bypass was found. Generic malformed-module-return compatibility and external Kleros/incentive/token behavior remain open; these traces do not close the source family or independent verification requirements. Exact source hashes and limits are in the report/crosswalk; tests were not run.

Queue item 7 now records an exact SEW 0.1.2 caller trace for `StateManagementLibrary`: release/cancel, resolver, pending-settlement and timed-action guards were checked in `BaseEscrow`/`EscrowSettlement`, and the optional split path was checked through `EscrowOptionalSplits`. No bypass was established in this bounded trace; full lifecycle and runtime coverage remain open. Source hashes and scope are in the report/crosswalk; tests were not run.

Queue item 8 also received a bounded pull-accounting trace through SEW 0.2.0 `EscrowAccounting`, `EscrowSettlement`, and `EscrowVaultAccountingLibrary`: claims debit before SafeERC20 transfer, partial-release claims are permitted in PENDING, and terminal settlement reclassifies the remaining principal/yield to claims and fees. Yield is disabled in the selected full-appeal local plan; its dual-unwind-failure recovery requirement remains documented for any future yield-enabled scope. No additional accounting bypass was found, and tests were not run. These additions do not close queue item 8's source, dependency, test, or composition review.

Root/legacy queue item 1 gained a Timelock role-handoff finding from exact configuration and pinned OpenZeppelin source review. The root constructor binds the optional Timelock admin to deployer; local and fork bootstrap grant Governor proposer rights but never remove deployer admin or assert its absence. This preserves a deployer route to alter proposer/executor roles and schedule non-Governor operations subject to the configured delay. The Base profile declares the same binding but remains unresolved. Report/crosswalk contain scope and source evidence.

## Review phases

### 1. Freeze scope and provenance

For every composition above:

1. List every deployable contract FQN, linked library, proxy/implementation,
   external contract, and staged operation selected by the environment/profile
   and deployment plan.
2. Record chain ID, `localOnly`/testnet/production classification, artifact
   package/version/root, compiler and build settings, source repository, exact
   source commit, submodule/dependency commits, and source tree cleanliness.
3. Resolve and retain the canonical deployment spec, spec hash, selected plan,
   operation policy root, and constructor/library bindings used for review.
4. Confirm that every bytecode artifact in the deployable package maps to the
   exact source FQN and source revision. Treat absent or environment-overridden
   provenance as a blocker.

**Output:** a composition-to-artifact-to-source manifest. It must be sufficient
for another reviewer to check out each exact source revision and reproduce the
artifact inputs.

### 2. Review actual contract source and tests

Review only the selected deployable source closure, but include inherited
contracts, linked libraries, modifiers, interfaces that affect trust, and all
reachable external calls. Read source and tests in the relevant source repo,
not copied artifacts alone.

For each contract, inspect:

- constructor/initializer behavior, immutable values, proxy and upgrade
  assumptions, storage layout, and deployment ordering;
- role assignment, owner/governor/timelock powers, role renunciation, emergency
  controls, and whether configured signers can bypass the intended authority;
- arithmetic, accounting, rounding, caps, replay protection, domain separation,
  state transitions, and invariants over the full lifecycle;
- token behavior, callbacks/reentrancy, returndata handling, external-call
  failure modes, denial-of-service boundaries, and recovery paths;
- pause/unpause, invalidation, refunds/withdrawals, replacement and migration
  behavior, and all public methods that bypass the intended operation gate;
- test coverage and adversarial gaps in the source repository, including fuzz,
  invariant, differential, and integration tests where available.

Protocol-specific focus:

- **PRF/pro-rata:** genesis and authority binding, configuration executor,
  verifier registry/seal/selection, SP1 verifier and adapters, proof statement
  and key/ELF identity, allocation/reserve accounting, entitlement commitments,
  ratification, funding, activation, claims and refund paths. Review the V1,
  V2/ratification and V3/PRO-95 source closures separately.
- **SEW:** escrow and vault lifecycle, deployed library links, dispute/appeal
  accounting, resolver and module registries, bond ledger, fee and token
  configuration, Timelock/Governor integration, role transfer and deployer
  revocation. Review core, full-appeal and Monad package revisions separately.
- **External contracts:** verify selected proxy and implementation behavior,
  admin/upgrade authority, implementation pointer, token semantics and
  supported version against the exact upstream source release. A matching
  runtime hash establishes identity, not source correctness or future
  immutability.

**Output:** one source-review record per contract family, with findings,
affected composition/operations, severity, source paths and line references,
and links to the source tests or proofs supporting each conclusion.

### 3. Reproduce artifacts and check source-to-config composition

From clean checkouts at the pinned commits, reproduce the artifact packages
using their authoritative exporters and locked compiler/dependency settings.
Compare creation bytecode, runtime bytecode, ABI, link references, metadata,
package root, and provenance fields. Explain every expected nondeterministic
field; unexplained differences block acceptance.

For each profile/plan, independently check:

- selected units include the full contract and library closure, and exclude
  intentionally excluded protocols;
- constructor arguments and library links match reviewed source semantics;
- chain IDs, proof mode, VKey/ELF, verifier route, token, authority, recipients,
  funding intent, and operation scope all refer to the same approved release;
- bootstrap actions establish the intended authority and remove temporary
  deployer privileges where required;
- the operation matrix covers every externally callable production action and
  distinguishes off-chain checks from on-chain enforcement.

**Output:** a reproducible build report and a reviewed source/config/plan
crosswalk. Release/version mismatches are resolved or explicitly separated,
never silently combined.

### 4. Execute source-level and composed behavior verification

Run tests from the authoritative source repository at the pinned commit, then
test the exact deployable package and composed plan. Record commands and
versions. Test both successful behavior and failure/recovery cases.

Required coverage includes:

- source unit, fuzz, invariant, and differential suites for selected contracts;
- clean artifact rebuild and deployment-artifact equality;
- local deployment and full bootstrap/role handoff using the exact pinned
  bundles;
- fork/read-only checks at an identified block for external dependencies;
- positive and negative proof vectors bound to the deployed verifier, release,
  chain, configuration, and operation; stale, wrong-key, wrong-chain, malformed
  and replayed proofs must reject;
- funding, allocation, pause/failure, partial fill, activation, claim,
  withdrawal/refund, and resume/reconciliation lifecycle behavior as applicable;
- direct-contract-call tests that bypass the off-chain evaluator, to establish
  what the contracts themselves enforce.

Never describe local mocks, deterministic signers, historical observations, or
fork state overrides as live protocol qualification.

### 5. Review external dependencies and operational trust

For Safe, SP1, OpenZeppelin, Circle USDC, RPC providers, and any bridge/oracle or
governance dependency selected by a profile, record:

- exact source and deployed version, proxy/implementation and administrator;
- source/runtime identity checks and upgrade/freeze/pause behavior;
- supported chain and release compatibility;
- trust/finality assumptions and the consequences of provider disagreement;
- owner-approved signer, custody, recovery, emergency and key-rotation policy.

Unselected dependencies remain unresolved. Do not fill missing values from
similar deployments or local environment files.

### 6. Independent review and release decision

Require separate sign-offs for:

1. source-code review by the protocol owners/security reviewers;
2. artifact provenance and reproducibility;
3. deployment configuration, roles and exact transaction plan;
4. proof/verifier and external dependency qualification;
5. operation-specific funding, recipient and governance approvals;
6. operational readiness, monitoring, incident response, backup/recovery and
   rollback/containment procedures.

Record reviewer identities, reviewed revisions, findings and disposition. An
approval for a testnet demo, local topology, or one release cannot satisfy a
production approval for another composition.

## Deliverables and exit criteria

Maintain a matrix with one row per profile and one linked row per deployable
contract. Each row records `NOT_STARTED`, `IN_REVIEW`, `BLOCKED`, `PASS`, or
`PASS_WITH_ACCEPTED_RISK`, plus the reviewer and evidence links.

The overall review is complete only when:

- every deployable contract and external dependency maps to exact source and
  artifact revisions;
- no unexplained source/build/config mismatch remains;
- all critical/high findings are fixed or explicitly accepted by the authorized
  protocol owner, with no self-approval;
- source and composed tests pass from clean pinned revisions, including the
  negative cases above;
- each deployment plan's actual external call paths and on-chain controls are
  independently reviewed;
- required live observations, governance approvals, signer controls and
  operational runbooks exist for the intended target chain;
- the final report states the precise reviewed profiles, releases and chains,
  and explicitly excludes all other scopes.

Until then, report each profile separately as blocked or unreviewed. Do not
claim that the repository, all protocols, or a mainnet deployment is production
ready based on a passing deployment-tool test suite.


Queue item 8 received an additional bounded resolver-fee calculation trace at the selected SEW 0.2.0 full-appeal source. The selected incentive facade inherits `ResolverIncentiveModuleV1`; its timelock weight setter accepts arbitrary nonzero `uint256` values, while the configured payment calculator multiplies aggregate weights and fee inputs without overflow-safe arithmetic. Extreme authorized values can revert fee distribution. Recorded as a Low privileged liveness finding in the report and on the PaymentCalculationLibrary crosswalk row. Source tests were inspected, not run; this does not close queue item 8.


Queue item 8 force-progress reachability correction (2026-11-21): exact source and a temporary regression at pin `633baec2c951476483b5469e4d6f6e72f16a0463` show `_executeEscalation` advances the round but leaves `DisputeMetadata.status` as `Decided`; `forceProgress` requires `Open` before reaching its round-1 replacement/no-replacement logic. A valid appeal followed by a warped resolver deadline therefore reverts `DisputeNotOpen` (temporary regression 1/1). Withdraw the earlier claim that a pending post-appeal bond can be stranded by the no-replacement `forceProgress` terminal branch; that branch is reachable at round 0 without an appeal bond. Record the post-appeal replacement liveness defect separately. The max-dispute-duration timeout and disputed-mutual-split cleanup findings remain separately supported. Exact source/test hashes and limitations are in the report. Queue item 8 remains open.


PRF V1 exact-source review confirmed the configuration executor accepts a nonzero but unsealed/noncanonical initial registry root. Admission rejects that snapshot; moving the executor to a new configuration does not repair an admission contract whose expected configuration root/epoch and allocator reference are immutable, so deployment replacement is required. Record as Low liveness/configuration risk on the executor row; require initial root validation and constructor regressions. Tests were inspected, not run.


For PRF V1, the exact local environment binds `PrfLocalAuthorityAdapter.governor_` to the deployer EOA. Source permits that address to authorize/revoke decisions and update the authority root, with no internal voting, quorum or delay. The local-only profile therefore cannot be promoted as a production authority topology; a public profile needs an independently reviewed Governor/Timelock binding and call path. Recorded on the V1 authority row; this is a scope/readiness constraint, not a new source defect.


Root/legacy governance source/config review found that bootstrap grants `PROPOSER_ROLE` but not `CANCELLER_ROLE` to Governor, while the selected OpenZeppelin 5.4.0 GovernorTimelockControl cancellation path calls TimelockController.cancel, which requires the canceller role. Queued Governor proposals therefore cannot be cancelled through normal governance. Add the canceller grant/assertion and complete deployer-admin handoff; record as a Medium governance-safety finding on root Timelock/Governor rows. Exact dependency source was checked; tests were not run.


SEW core 0.1.2 exact-source review traced the default-resolver update into the escrow-local dispute authorization path. Once assigned at dispute opening, the selected resolver remains the active escrow's authority; changing `DefaultResolutionModule.resolver` affects later assignments and does not replace an active dispute resolver. Record this negative reachability result on the core `DefaultResolutionModule` row. Resolver identity/code qualification and role handoff remain open; no tests were run for this continuation.


The SEW Monad 0.1.1 pause policy remains unresolved across artifacts: exact pinned source blocks `raiseDispute` during pause, despite `EscrowConfiguration.pause` saying existing disputes remain available; `docs/policies/EMERGENCY_POLICY.md` also says pause prevents disputes, and the hard-disabled `PauseLocking.t.sol` expects `raiseDispute` to revert. The suite-level `TestConfig.RUN_PAUSE_TESTS` is false, so that assertion does not execute. Resolve whether the candidate operation is intake-only or a full incident pause, then align the code, policy, operation matrix and runbook. The candidate remains disabled and no live impact is inferred.


Queue item 4 received a further exact-source trace through the PRF 0.4.2 entitlement adapter, admission receipt, assurance, ratification controller, and selected V2 reserve at `0dad4c2790a60ecca9a41c5d518f99522eab94ce`. Admission verifies the adapter proof and stores a configuration/registry/verifier-bound receipt; assurance checks that receipt against the prepared operation before handing its frozen tuple to the controller; the reserve checks the live reserve commitment, full-availability amount, allocator state, and exact token deltas. This yielded no additional finding under the selected controller binding. The existing one-time no-code/misbound assurance and reserve authority risks remain, as do the absent execution-caller binding and unresolved guest ELF/VKey identity. Evidence and hashes are in the report. No tests were run; queue item 4 remains open.


Queue item 6 gained a profile-scoped Circle dependency entry for PRO-95. The profile selects the same Circle Base Sepolia USDC source/release recorded for PRF Base, but its own reads are historical blocks 50091313 and 50204763; no current token or authority state is established. The exact 0.4.3 candidate source includes the V3 reserve, while the 0.4.3 package is still environment-derived, all artifact rows remain candidate-only, and there is no deployment plan. The source review retains the V3 controller-binding risk and limits its claim to the local demo path. Deployment, operation, broadcast, current asset qualification, and candidate release provenance remain open.

Queue item 7's SEW 0.1.2 delayed-resolution activation trace was rechecked against exact source `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` and the local plan. A fresh `forge test --offline --match-path 'test/foundry/core/ModuleSnapshotRaceCondition.t.sol' --summary` run compiled 186 files and passed 1/1 (test SHA-256 `c0c72c83b93aea4e824242dccb79c2ca2ae42281d22a53282c8d1e97ae252119`). It covers preservation of a populated release-strategy snapshot, not the zero-resolution-module escrow creation/dispute path. The local plan still enables escrow creation before the seven-day resolution-module activation, and the zero-module snapshot can leave an intervening dispute without a resolver until the timeout refund. The required zero-module regression and safe plan ordering remain open. Queue item 7 remains blocked.


Queue item 1 received a mixed-source call-path trace at the exact PRF 0.2.0 and SEW 0.1.0 revisions. The root architecture declares a PRF allocation-verifier/registry dependency for the SEW DRM, but the selected SEW DRM and vault do not call PRF admission or consume a PRF receipt; DRM authenticates escrow callers through its own registry. This is now recorded on all three root DRM crosswalk rows and in the report as an unresolved integration assumption. Root deployment remains blocked by the existing EOA bindings, missing creation policy, absent facet/registration and governance handoff, and PRF provenance. Queue item 1 remains open.

The same queue item now has an exact-source trace of SEW 0.1.0's module registry and creation gate. The selected vault requires deployed registry code, the registry requires escrow registration before modules can be queued and activated, and creation reverts until a nonzero creation policy is installed. Root configuration selects none of this path and passes the deployer EOA as the registry. The source references, hashes and exact limitations are in the report and the three root vault crosswalk rows. The exact-source `EscrowVaultCoverage.t.sol::test_constructor_revert_no_code_module_management` test passed 1/1 with Foundry 1.7.1 / solc 0.8.37; dependency qualification limits are documented in the report. Queue item 1 remains open.

The root PRF 0.2.0 constructor path is now traced as well: `PrfStatementAdmission` calls genesis getters during construction, but the selected binding is the deployer EOA, so the admission contract cannot be constructed. Root configuration also omits the chain-instance genesis and configuration executor, and has no verifier-registration bootstrap; the adapter's SP1 verifier is the EOA. This closes the source reachability question for the modeled root proof path, not the profile review: PRF artifact provenance, SEW setup, roles, intended PRF-to-SEW integration and public resolution remain blocked. Evidence is recorded on the three root admission and verifier crosswalk rows. No tests were run.

An additional root authority check found that the registry's `onlyGovernor` caller is configured as `GovGovernor`, but the pinned GovernorTimelockControl executes proposal targets through TimelockController. The registry target therefore receives the Timelock as `msg.sender`; no direct registry relay exists in `GovGovernor`. Its registration/sealing methods are unreachable through the configured governance path. This is recorded on the three root registry rows and in the report, separately from the constructor failure. Exact-source `PrfStatementAdmission.t.sol` passed 17/17 at PRF 0.2.0 after forced compilation of 114 files against the workspace OpenZeppelin 5.7.0 tree; the exact lock commit and all 897 OpenZeppelin files were subsequently verified with JJ against the canonical v5.7.0 tag and PRF submodule. A later exact-Forge-Std rerun covered `PrfStatementAdmission.t.sol` 17/17 within five focused PRF 0.2.0 suites (71/71 total); its test dependency source is qualified, although its test-contract governor fixture still does not exercise the configured Governor/Timelock route. Its fixture authorizes the test contract directly and does not exercise the configured Governor/Timelock route. The root PRF path remains blocked.

Monad external-dependency follow-up (2026-11-18): Circle's official Monad launch announcement identifies `0x534b2f3A21130d7a60830c2Df862319e593943A3` as the Circle USDC testnet address and links Circle's faucet. This establishes issuer/address mapping, not verified source provenance or current contract state. The explorer page did not expose source/runtime details in this review, and the configured RPC hostname could not be resolved. The crosswalk records the stronger identity evidence while retaining `BLOCKED`; obtain a reproducible source pin and fresh independent code, proxy-authority, token-role, balance and allowance reads before testnet use. The report includes the evidence source and limitations. No tests were run.


PRF verifier-registry encoding follow-up (2026-11-18): the pinned EVM code commits `adapter` as a 32-byte `uint256(uint160(adapter))`; one adjacent NatSpec paragraph incorrectly says 20 bytes. The available Clojure counterpart and fixed-root test use 32-byte `uint256`, and the implementation, derivation CLI, and fixed-root test byte-match JJ commit `85983ba2766908d8c68792b090fcfafb378ea468` in `sew-simulation`. The selected EVM package does not identify that commit as its source input, so this corroborates encoding but does not close release-level source linkage. This is recorded on all seven selected PRF verifier-registry rows and in the report. Correct the stale NatSpec and record an explicit source relationship if `sew-simulation` commit `85983ba2766908d8c68792b090fcfafb378ea468` is the intended offchain input; otherwise identify and pin the intended implementation before closing cross-language root equivalence. No tests were run.


SEW settlement-library continuation (2026-11-18): exact `EscrowSettlementLogic` at the selected 0.2.0 JJ source commit was traced through the `BaseEscrow` resolver path and selected DRM getter. The selected module returns the expected tuple. The library falls back for zero/no-code modules, reverted calls and empty data, but malformed nonempty responses revert during ABI decoding. Recorded as a bounded module-compatibility liveness edge on all three selected rows sharing this exact library hash. Test source inspected only; no tests run.


SEW full-appeal timeout/bond continuation (2026-11-18, focused recheck 2026-11-20): at exact source `633baec2c951476483b5469e4d6f6e72f16a0463`, the selected environment configures a 90-day max dispute duration, which snapshots disputed-timeout enablement. A successful appeal can leave a pending BondLedger position in an undecided new round; the timeout refund path proceeds after `finalizeDispute` rejects `NoDecision`, bypassing the facade hook that settles/forfeits pending positions. `DisputeTimeoutRefund.t.sol` passed 2/2 after excluding the unrelated `HalmosEscrowProperties.t.sol`, whose missing `halmos-cheatcodes` dependency otherwise blocks compilation. The timeout suite has no appeal or BondLedger position, so it does not test or clear the lifecycle gap. Recorded as Medium on the five relevant full-appeal source rows and in the report; atomic timeout cleanup plus a pending-bond regression remain required.

SEW core 0.1.2 verification continuation (2026-11-19; fixture repair recheck 2026-11-22): the unmodified exact-pin core run at source parent `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` returned 578 passed, 48 failed, 3 skipped. The 42 `ERC20InsufficientAllowance` failures were test call-order defects: a public `SettingsValidationLibrary.getDefaultSettings()` library call occurred in the `createEscrow` arguments after one-shot `vm.prank`, consuming the prank before the vault call. All five `next call did not revert as expected` failures similarly set `vm.expectRevert` before that public library call, so the call under test was not reached. This includes the max-amount test: after hoisting settings ahead of `expectRevert`, it passes on the expected arithmetic panic; exact `EscrowCreationLogic` computes `(amount * escrowFee) / ESCROW_FEE_DENOMINATOR`, so the prior `ProtocolMathLibrary.Math.mulDiv` explanation was incorrect. In a disposable copy only, settings were cached/precomputed in the affected fixtures. Focused suites passed: `EscrowViewContract` 40/40, `BaseEscrowComprehensive` 29/29, `GuardianPause` 18/18, `UXIntegrationTests` 5/5, and `PerEscrowSettings` 9/9; the expected-revert cases in `EscrowEdgeCases`, `EscrowLifecycle`, and `EscrowVaultAccounting` passed after moving the library call ahead of the expectation. The repaired broad run (`forge test --offline --skip 'test/foundry/halmos/**' --match-path 'test/foundry/core/**' --no-match-path '*disabled*' --summary`) returned 625 passed, 1 failed, 3 skipped. Its sole failure is the stale `EscrowableERC20` appeal-interface assertion: that token inherits `BaseEscrow` without the appeal extension. All fixture edits and dependency symlinks were confined to a disposable JJ workspace and have not been applied to selected source/tests. This improves test evidence but does not close the SEW core review; checked-in test repairs, dependency pinning, remaining source review, and profile readiness remain open.


SEW full-appeal 0.2.0 verification attempt (2026-11-19): exact source parent `633baec2c951476483b5469e4d6f6e72f16a0463` lacks `lib/halmos-cheatcodes/src/SymTest.sol`, required by the Halmos test source. Both `forge test --offline` and `forge build --offline` fail during source resolution. No cross-release dependency substitution was made. Restore the pinned dependency and rerun; queue item 8 remains open and its source findings have no test-run evidence at this pin.


SEW root/legacy source-test continuation (2026-11-22): exact SEW 0.1.0 source change `ukqvkxyqpvpxzlolusynwzronwkqooqq` core test paths returned 595 passed, 0 failed, 4 skipped with Foundry 1.7.1 / solc 0.8.37 using `forge test --offline --skip 'test/foundry/halmos/**' --match-path 'test/foundry/core/**' --no-match-path '*disabled*' --summary`. Halmos was excluded because its `SymTest.sol` source is absent. Skips are the opt-in EscrowLifecycle pause test, explicitly unimplemented EscrowVaultAccounting recovery test, and unconditional setup skips for GuardianPause and PauseLocking. OpenZeppelin 5.4.0 was supplied from the lock-matching 0.1.2 checkout after confirming both pnpm lockfiles have SHA-256 `682550e1120324537bb5a73342999b65f7d45d3efe1a9c7aa7c8c57471a7ce6f`; shared `forge-std` remains unpinned in the selected source. The suite covers broader vault tests and is not by itself a root-composition test. The disposable JJ workspace/dependency symlink were removed, and the selected source checkout is clean. This closes only the test execution slice; queue 1 remains open for source findings, mixed composition, role handoff, artifact/runtime provenance and public-profile blockers.


PRF 0.2.0 source-test continuation (2026-11-20): at crosswalk source pin `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, 244 tests passed and five opt-in Gate E tests failed at setup because live deployment/proof manifest environment inputs were absent. Excluding only the two deployment-derived real-proof test files yielded 244/244 passing across 27 suites. Report records both commands and the exact missing variables. This does not close Gate E integration, profile composition, clean source provenance or chain qualification; queue items 1-3 remain open.


PRF 0.4.2 staged source-test continuation (2026-11-20): phase-appropriate test runs passed 333 executions total: 297 ordinary tests, stage-0 bootstrap export (1), stage-1 genesis export (1), stage-2 controlled settlement (14), and stage-2 AccountingReviewBoundary (20). Running all phase tests under one stage value produces expected setup/export mismatches. The live deployment-derived Gate E tests remain unrun without manifest/proof inputs. Report records commands, counts, exact-source file-hash corroboration, and JJ secure-config limitation. Queue item 4 remains open for source/proof identity, composition and target qualification.
PRF Base 0.4.0 source-test continuation (2026-11-20): at crosswalk pin `353062b667e900b6735fea6fd7ef7a61fd5282e3`, the checked-out `PrfStatementAdmission.sol` hash matches the recorded source. The offline source suite passed 266/266 tests across 30 suites when only the two deployment-derived Gate E test files were excluded. Their external manifest/proof inputs remain unavailable. Existing 0.4.0 same-chain cross-instance Medium finding and unchecked dependency-constructor Low finding are unchanged; Base live-chain/runtime qualification remains blocked. Queue item 5 remains open.

PRO-95 candidate V3 source-test continuation (2026-11-20): focused `OnchainShortfallReserveV3.t.sol` passed 8/8 tests across two suites at the candidate checkout. This tests the local candidate reserve path but does not promote its 32 candidate-only artifact rows or resolve 0.4.3 provenance, external Base dependencies, or deployment qualification. Queue item 6 remains open.

SEW full-appeal core test continuation (2026-11-20): exact 0.2.0 pinned core suites passed 626, skipped 3, failed 0 across 62 suites when excluding only `HalmosEscrowProperties` (its `SymTest.sol` dependency is absent). The focused run uses `/tmp` output/cache. The full-appeal pending-bond timeout regressions are not in the existing selected tests and remain required; queue item 8 stays open.

SEW Monad operation/test follow-up (2026-11-20): at exact 0.1.1 pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `PartialRelease.t.sol` covers `withdrawEscrow` while PENDING, multi-chunk release and cancellation/refund, but has no partial-release -> dispute -> settlement/refund scenario. The stored local rehearsal contains five `withdrawEscrow` calls but no `partialRelease`; the profile matrix lists neither. A fresh exact-pin `PauseLocking.t.sol` run compiled 184 files and skipped its sole test at setup because pause tests are disabled. The exact source/doc contradiction is confirmed: `raiseDispute` rejects during pause although the pause NatSpec says existing disputes remain available, while dispute-timeout and settlement remain callable. Record this as a cross-feature coverage gap and policy contradiction; align the matrix, rehearsal, pause description and incident procedure. Queue item 9 remains open.

PRF V1 source continuation (2026-11-20): traced the selected 0.2.0 reserve/controller/allocator paths and ran the exact-pinned `OnchainShortfallReserveV1.t.sol` (17/17) and `ProductionProRataAllocatorV1.t.sol` (11/11) suites. Tests separately establish permissionless funding, post-funding cancel/expiry rejection, and allocator-only cancellation, but do not combine premature funding with failed activation to demonstrate unrecoverable custody. The Medium lifecycle finding remains; queue item 2 remains open for that regression, the broader selected-composition review, and clean package provenance.

PRF 0.4.2 local qualification and plan continuation (2026-11-20): all three checked-in local environment variants are byte-identical (SHA-256 `588d976e…`) and pass the all-zero chain-instance root to `sealGenesis`, which exact 0.4.2 source rejects. Focused current-worktree deployment tests passed 87 assertions across operation qualification, operation policy, resume reconciliation, successor plan, and the non-PRF adapter unit cases (4 PRF-adapter integration cases skipped without repository configuration). An attempted environment-enabled PRF replay/adapter rerun could not spawn nested Node/Git processes (`EPERM`) in this runner; it did not reach code assertions. Earlier retained replay evidence is documented in the DQI handoff, but this attempt is not a new pass. Queue item 4 remains open for pinned guest/ELF/VKey identity, a valid genesis root, operation execution dispatch, and qualified replay/proof evidence.

PRF Base 0.4.0 readiness refresh (2026-11-20): `npm run validate:base-sepolia-entitlement-profile` reports integrity `VALID`, deployment `BLOCKED`, and the same 12 unresolved readiness dependencies recorded in the profile. `trustedApprovalAuthorityRoots` is empty. Exact-source 0.4.0 reserve, admission, genesis, executor and guest findings remain scoped to the Base profile; local 0.4.2 fixes do not transfer. Queue item 5 remains open for its selected-source review, target-chain external dependency/runtime evidence, and readiness blockers.

PRO-95 candidate readiness refresh (2026-11-20): `npm run validate:pro-95-base-sepolia-demo` reports `VALID / BLOCKED`; the profile has no artifact bundle, deployment plan, or operation list and keeps deployment, operation, and broadcast disabled. The V3 reserve trace remains candidate-only; the 0.4.3 manifest's environment-derived source revision and mismatch with the profile's PRF revision leave release provenance unresolved. Queue item 6 remains open and is not production scope.

SEW readiness/lifecycle continuation (2026-11-20): `npm run validate:sew-core-profile` and `npm run validate:monad-sew-core-profile` both report `VALID / BLOCKED`. At the exact SEW 0.2.0 source pin, the focused `DisputeTimeoutRefund.t.sol` run passed 2/2 after excluding the unrelated Halmos test whose `SymTest.sol` dependency is absent; neither test opens an appeal bond, so the pending-bond timeout finding remains. The exact SEW Monad 0.1.1 operation scope still omits `partialRelease` and pull-claim `withdrawEscrow`, while source tests include them as distinct calls; `raiseDispute` also unconditionally rejects while paused despite the pause documentation promising existing dispute operations. Queue items 7–9 remain open for full source-family coverage, operations/rehearsal alignment, test gaps and external runtime/authority qualification.

Crosswalk test-reference correction (2026-11-20): populated `sourceTestFiles` for all 27 selected SEW 0.1.2 core local/Base rows and verified every listed path exists at exact source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`. The local test token and imported OpenZeppelin Timelock have empty arrays because their test sources are not in the selected SEW source tree. These references identify relevant tests; they do not assert the tests passed or close the rows.

The same correction now covers every selected crosswalk row: all 127 `IN_REVIEW` rows have a `sourceTestFiles` array, and every nonempty path was checked at that row's source workspace. Arrays are empty for selected fixtures/external artifacts with no source-package test file. The 32 PRO-95 candidate-only rows remain unselected and unmapped. This improves test discoverability but does not change row disposition or test results.

Exact-pin rerun (2026-11-20): `PartialRelease.t.sol` compiled and passed 16/16 in the JJ workspace at `6138a9fddf953cd5f651f6367c35cc9410592fd7`, with OpenZeppelin Contracts 5.4.0 and the locally available Forge Standard Library. `PauseLocking.t.sol` compiled and reported 0 passed, 0 failed, 1 skipped due to `TestConfig.RUN_PAUSE_TESTS=false`. This supersedes the earlier missing-result attempt for these focused suites only. Forge Standard Library remains outside the selected lock closure; wider core-suite verification and the partial-release/dispute/refund transition remain open.

SEW Monad pause-path source follow-up (2026-11-20, corrected 2026-11-21): the selected 0.1.1 source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7` stores `BaseEscrow.sol` at `contracts/core/BaseEscrow.sol`; direct `jj file show -r` confirms `raiseDispute` calls `_requireNotPaused` at line 463 and the appeal path also guards at line 612. The source NatSpec in `EscrowConfiguration.pause` says existing disputes remain available, so this is a source-comment mismatch, consistent with `EMERGENCY_POLICY.md` and the disabled `PauseLocking` test, not a runtime-tested assertion. The current workspace `@` is newer (`63cfbc0e1a63e49e5664dfcb15182e537cca8b30`) and must not be used for the selected-source review. Exact pinned source SHA-256 values are recorded in the 2026-11-21 correction below. Queue item 9 remains open.

SEW full-appeal creation-policy source continuation (2026-11-20): at exact source `633baec2c951476483b5469e4d6f6e72f16a0463`, reviewed `SettingsValidationLibrary` and `EscrowCreationPolicy` and identified their checked-in test paths. The validation path covers amount/address/auto-time/custom-resolver constraints; the shared policy grants admin and timelock to its initial owner and separates guardian pause from timelock resume. `resolverMustBeContract` deliberately constrains explicit `customResolver` inputs only; module-selected resolver identity remains separately governed and requires composition/runtime review. Exact source hashes and test references are recorded on the two crosswalk rows. Tests were inspected, not run; both rows remain `IN_REVIEW`, and this bounded slice does not close queue item 8.

SEW full-appeal creation-logic source continuation (2026-11-20): exact 0.2.0 `EscrowCreationLogic` review traced explicit and implicit resolution-config version selection. Explicit selection fails closed on version zero, unselectable versions, and custom-resolver combination. The legacy-compatible implicit path returns version zero if the module's active-version getter fails or has short data; require the selected module's active version to be established whenever config-bound routing is required. `CreationLogicEquivalence.t.sol` covers legacy derivation, resolver lookup and invalid-input branches, but not active-config getter failure or selectable-version integration. Recorded with source hash and test path on the crosswalk row; tests were inspected, not run, no selected-composition vulnerability established in this pass, and queue item 8 remains open.

SEW full-appeal dispute/settlement/accounting continuation (2026-11-20): at source pin `633baec2c951476483b5469e4d6f6e72f16a0463`, inspected `EscrowDisputeLogic`, `EscrowSettlementLogic`, `DisputeInitializationLibrary`, `DisputeRaiseLibrary`, `StateManagementLibrary`, and `EscrowVaultAccountingLibrary` alongside their linked test sources and call sites. The crosswalk now records each function boundary, relevant tests, source hash, and uncovered edge cases. Confirmed dispute opening still succeeds with a zero module (deployment snapshot/activation sequencing is a prerequisite); config-bound initialization bubbles failure instead of falling back; settlement timeout ordering is documented against the separate pending-bond cleanup finding; fee reconstruction in the best-effort hook has rounding/extreme-value edges but no selected fund-transfer impact was established; vault accounting is diagnostic and read-only. Tests were inspected but not run in this continuation. This is a bounded library pass and does not close queue item 8 or the cross-module appeal/bond lifecycle.

SEW full-appeal mutual-split terminal-path continuation (2026-11-20): exact 0.2.0 source shows disputed `EscrowOptionalSplits.acceptSplit` proceeds to `RESOLVED` after `_closeDisputeByMutualAgreement`; DRM marks the dispute Final before invoking the BondLedger facade cleanup hook and catches hook failure. A later escrow finalization attempt cannot retry because the DRM is already Final. Thus an injected cleanup failure with pending appeal bonds leaves the escrow terminal and the BondLedger position pending. `MutualSplit.t.sol` uses `DefaultResolutionModule` and creates no BondLedger position, so it does not test the case. Added this conditional terminal route to the existing Medium pending-bond finding and crosswalk notes for EscrowVault, DRM, and the facade. No test run in this continuation; add a failure-injection regression and make cleanup retryable or required before terminal split settlement. Queue item 8 remains open.

SEW full-appeal BondCollector continuation (2026-11-20): reviewed exact 0.2.0 collector custody/fee/allowance flows and its linked `BondCollector.t.sol` cases, then traced the actual selected escrow call path. `EscrowConfiguration.setBondCollector` accepts nonzero addresses without code/identity validation; an EOA or no-code binding makes ERC20 appeal posting fail when the facade pulls from the configured collector, while ETH appeals follow a separate route. Existing collector tests cover normal collection, excess-ETH governance recovery and failure behavior but use deployed contracts and do not test unsafe nonzero binding. Recorded a Low privileged liveness finding and exact hashes/test references in the report/crosswalk; the selected local deployment record binds the deployed collector. Tests were inspected, not run; queue item 8 remains open.

PRF 0.2.0 V1 foundation continuation (2026-11-20): exact source review of the remaining `pro-rata-v1-local` rows covered `LocalSnapshotToken`, `PrfLocalAuthorityAdapter`, and `PrfChainInstanceGenesis`. The token is a fixed-supply script fixture only. The adapter's selected deployer-EOA governor binding gives local direct authorization and is explicitly excluded from production use; its tests cover signed/epoch/root transition rules but do not qualify deployment authority. Genesis validates chain/protocol/authority/runtime code inputs and one-time sealing, while canonical chain-instance root derivation remains an offchain deployment input; the focused genesis tests do not test zero-root sealing or independently prove that derivation pipeline. Added hashes, relevant test references, and these scope limits to the crosswalk. Tests were inspected, not rerun; queue item 2 remains open for full lifecycle/source provenance review.

PRF 0.2.0 verifier dependency source continuation (2026-11-20): at the package lock's SP1 contracts revision `d3629729c3216eb51bd4859d027a8eb729399fa4`, inspected the selected v6.1.0 `SP1VerifierGroth16` wrapper and Groth16 verifier implementation. The wrapper enforces selector, successful exit code and recursion VK root; hashed public values and five public inputs feed the pairing verifier, which checks field bounds and rejects pairing/precompile failure. No wrapper bypass was established in this bounded pass. The PRF real-proof integration tests include positive proof admission and tampered proof/public values, wrong VKey, inactive verifier and mock-proof rejection cases; exact test paths and source hashes are on both selected 0.2.0 verifier rows. The external dependency's own checked-in Groth16 test sources target v4.0.0-rc.3 and v6.0.0 rather than the selected v6.1.0, so they are not treated as v6.1.0 evidence. Tests were inspected, not rerun; cryptographic audit, full ELF/VKey identity and target-chain precompile/runtime checks remain open.

PRF 0.2.0 V2 verifier-adapter boundary follow-up (2026-11-20): source review found `PrfSourceBoundStatementVerifierAdapterV2` checks a nonzero verifier address but does not authenticate its code or verifier hash before invoking the void `verifyProof` interface. A permissive contract/no-op verifier can return successfully and let the adapter accept a matching public-value root without cryptographic proof verification. The existing adapter unit test includes an empty verifier mock but does not call the verification path with arbitrary proof bytes. Recorded as a Low privileged immutable dependency-misbinding finding with exact source/test hashes in the report and crosswalk; local constructor bindings name the SP1 artifact, but release provenance and proof identity remain open. Add verifier identity validation and a negative regression; queue item 3 remains open pending composition and source closure.

PRF 0.2.0 V2 ratification crosswalk continuation (2026-11-20): populated source-hash-backed notes for the ratification controller, prepared-operation controller, reserve, assurance, allocator, and statement verifier adapter. The notes distinguish the existing source findings (unauthorized pre-binding reserve path; wrong prepared-controller/assurance consumer can irreversibly block the intended flow; legacy funded allocator record has no claim lifecycle; V2 adapter verifier identity is not authenticated) from the selected local bootstrap omissions (prepared-controller reverse binding, execution caller/dispatcher). Relevant checked-in test paths exist at the exact source workspace; the focused test results are already recorded in the report and were not rerun in this continuation. Dirty bundle provenance remains unresolved; queue item 3 remains open.

Root PRF source-adapter crosswalk continuation (2026-11-20): filled the remaining blank selected root adapter row and reconciled the same note across root local, fork and Base scopes. At exact PRF 0.2.0 source, the adapter supports only the bytes32 public-values schema, while root binds `v1` and an EOA as the SP1 verifier; both bindings block the proof path. The tests exercise schema/proof acceptance with source fixtures but do not make the root's configured deployment usable. These rows remain blocked/in review pending corrected bindings, guest/verifier identity and deployment closure; tests were not rerun.


Queue item 4 continuation: re-traced the exact PRF 0.4.2 entitlement adapter and its test. The source accepts any nonzero immutable verifier without authenticating code or identity; no-code binding is a liveness failure, while a permissive code-bearing verifier can return successfully and bypass proof validation if privileged configuration binds it. The pinned test uses an empty no-op verifier and expects adapter success, so it is not a negative identity test. Report and local/Base crosswalk notes now distinguish those risks and require pinned verifier identity/code hash plus a no-op rejection regression. This is a source-level conditional risk, not evidence of a live bad binding. Queue item 4 remains open for exact guest/VKey/ELF provenance, deployment identity, and the remaining local source-family review. No tests were run.

Queue item 4 continuation: traced the PRF 0.4.2 local authority-transition adapter, EIP-191 validator and genesis. The adapter binds transitions to the sealed instance, chain, policy, prior/successor roots and monotonic revision; canonical EVM mutations are applied atomically and legacy writes are irreversibly disabled after transition mode is enabled. The ECDSA validator authenticates the configured signer attestation only; policy-v3 semantics and signer custody remain external trust inputs. Genesis rechecks authority state and runtime code hashes on one-shot sealing, but canonical root derivation remains off-chain and the selected local environment supplies zero. Crosswalk/report evidence added; existing genesis suite evidence is 10 passes but lacks the zero-root regression; transition/validator tests were inspected, not rerun. No new defect established in this bounded trace; queue item 4 remains open.

Queue item 8 continuation: re-traced SEW 0.2.0 `EscrowVault.partialRelease`, `BaseEscrow.raiseDispute`, and terminal refund/release. Partial release is limited to PENDING; dispute opening changes state to DISPUTED, and terminal settlement credits only `amountAfterFee - amountReleased`, leaving prior recipient pull claims separate. No overpayment path was established. `PartialRelease.t.sol` has no combined partial-release/dispute/refund-or-release/withdrawal scenario, so a lifecycle coverage regression remains open. Exact source/test hashes and disposition are added to the report and EscrowVault crosswalk row. No tests were run in this continuation.

PRF 0.4.2 exact-pin test continuation (2026-11-20): offline `PrfEcdsaAuthorityTransitionValidator.t.sol` passed 4/4, `PrfAuthorityStateTransition.t.sol` passed 9/9, and `PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` passed 7/7. The adapter suite validates the real Groth16 fixture and rejects wrong VKey/proof, but also explicitly shows the empty no-op mock can return success; this confirms the conditional verifier-misbinding boundary and is not a negative verifier-identity test. Updated report and local/Base crosswalk evidence. These test results do not qualify the local EOA governance, signer custody, policy semantics, guest identity, or Base deployment. Queue item 4 remains open.

Crosswalk test-reference revalidation (2026-11-20): rechecked every nonempty `sourceTestFiles` path on the 127 selected rows against the mapped exact-version source workspace. All 249 referenced test files exist at their corresponding workspace paths; no missing or unmapped source roots were found. This confirms path availability only, not that the listed tests pass or that every path belongs to the claimed source commit. The 32 PRO-95 rows remain candidate-only.

Pinned-test source-tree check (2026-11-20): `jj --ignore-working-copy diff --summary --from 0dad4c2790a60ecca9a41c5d518f99522eab94ce --to @` in the PRF 0.4.2 source-review workspace returned no tracked or untracked-tree differences, so the three passing focused suites ran against the exact selected source tree. The corresponding SEW 0.1.2 comparison from `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` showed only an added `node_modules` path; the reviewed contract and test files independently match their exact-pin hashes. No source-file drift was found in these workspaces.

PRF V1 deadline semantics continuation (2026-11-20): exact 0.2.0 source comment explicitly defines the immutable reservation deadline as the time after which permissionless expiry becomes available. The expiry helper enforces that time; funding and activation have no timestamp check, and expiry is not automatic. A post-deadline fund can therefore win against a permissionless expiry transaction. The focused reserve test covers expiry-first only. Updated the report/crosswalk to distinguish current implementation semantics from the unresolved owner policy; this is not a source defect unless a hard funding/activation cutoff is intended. The exact source workspace has only a missing OpenZeppelin submodule relative to the selected pin, and the reviewed source/test file hashes match. No test run in this continuation; queue item 2 remains open for recovery defect, semantic acceptance, full source coverage and provenance closure.

SEW core pause-policy continuation (2026-11-20): exact 0.1.2 source confirms `EscrowConfiguration.pause` documentation says existing disputes remain available, while the sole selected `BaseEscrow.raiseDispute` entrypoint immediately calls `_requireNotPaused`. The checked-in pause test expects `EnforcedPause`, but instantiates full `EscrowVault` rather than selected `SewCoreVault`; it is skipped by `RUN_PAUSE_TESTS=false`. The source behavior is clear; selected-profile runtime regression and incident-policy approval remain unresolved. The local `SewCoreVault` crosswalk row now records this inherited-source/test scope and exact hashes. Queue item 7 remains open.

SEW Base 0.1.2 resolver fallback continuation (2026-11-23): exact pinned source shows `EscrowConfiguration.setResolutionModule` immediately writes the legacy resolver fallback under `ROLE_ADMIN_CONTRACT`; resolution selection prefers a nonzero escrow snapshot, then the registry default, then the fallback. Thus the setter cannot override a live registry default or nonzero snapshot, but can choose the resolver for new workflows while both are zero, outside the registry's seven-day activation delay. This is conditional on privileged role/bootstrap state, not an unprivileged bypass or evidence of live exposure. Updated the Base README and report; approve the role holder/delay or prove the role absent after bootstrap, and keep dispute intake closed until the intended resolver is active. No tests run. Queue item 7 remains open.

SEW Monad source/artifact provenance continuation (2026-11-20): current profile/replay records pin source `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `sourceDirty=false`, seven selected artifacts, and two identical replay roots `1fc49898…`. The provenance files explicitly mark `commitOverride=true` / `commitSource=env`; JJ confirms the source workspace tree matches the selected pin. Independently rechecked all seven fixture artifact SHA-256 values and each artifact metadata primary-source Keccak against the exact source bytes (OpenZeppelin Timelock bytes from the lock-integrity-matched 5.4.0 package); all match. Corrected the report/plan to distinguish confirmed source/artifact content equality from the environment-derived commit field. No `foundry.lock` or Forge Standard Library pin exists, so test dependency closure remains open. Queue item 9 remains blocked on source-test/dependency closure and unresolved external runtime, asset, governance, signer and operation-matrix qualification.

SEW Monad current-state recheck (2026-11-20): direct read-only JSON-RPC `eth_chainId` again failed before connection because `testnet-rpc.monad.xyz` did not resolve from this environment. This is not chain-state evidence; keep the 2026-10-27 observations historical and require fresh independent reads before any candidate use. The limitation and exact request are recorded in the report.

SEW Monad live-state and operation review continuation (2026-11-21): the
official Monad RPC and Ankr both returned the same block hash at block
81,595,170. Read-only calls confirmed the selected USDC proxy and current
implementation runtime hashes, proxy admin, token owner/master-minter/pauser/
blacklister, token metadata and pause state; candidate deployer remains a
code-less EOA at nonce 0 with 30 MON and zero USDC. The BlockVision Sourcify
API returned no match for either proxy or implementation, so deployed-source
equivalence and authority custody remain open. Full details are captured in
`config/sew-core-monad/observations/monad-live-review-20261121.json` and the
Monad USDC dependency row. The same exact-source operation check adds two
explicit runbook gaps: `withdrawFees` is called by the local rehearsal but
omitted from approved operations while fee-recipient authority is unresolved;
`unpause` is timelock-only, but pause recovery is absent from operations and
rehearsal. Neither read-only chain observation nor local rehearsal qualifies
testnet execution. Queue item 9 remains open for source/runtime verification,
operation/incident-policy approval, authority/key custody, actor balances and
allowances, complete gas budget, pinned test dependencies, and independent
review.

The checked-in Monad profile validator was also rerun directly with the workspace's installed `ts-node` (bypassing pnpm's attempted dependency install); it reports `VALID / BLOCKED`. This confirms the profile's structural/integrity validation still succeeds while its deployment readiness remains blocked. It does not refresh any external-chain evidence or resolve the listed approval/runtime blockers.

PRF 0.4.2 exact-pinned guest test retry (2026-11-20): confirmed `/home/user/Code/.workspaces/source-review-coprocessor-prf-entitlement` is clean at coprocessor parent `18b477b6408f701cafb127072d327c3fc1c52819`. Retried `cargo test --offline -p source-bound-entitlement-sp1-program --lib` with a writable temporary Cargo home populated from the existing cache. Cargo stopped before test compilation because the offline index/cache lacks `sp1-zkvm`, required by another workspace member (`sp1-program`); no test assertions ran. The previously documented fixture path outside the checkout remains a separate test-source issue. Queue item 4 remains open for reproducible guest/ELF/VKey identity and exact-pin conformance evidence.

SEW core 0.1.2 resolver equivalence test (2026-11-20): exact source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` produced 6/6 passing `CreationLogicEquivalenceTest` cases (256 fuzz runs) with `forge test --offline --match-path test/foundry/ops/CreationLogicEquivalence.t.sol --out /tmp/sew012-creation-logic-out --cache-path /tmp/sew012-creation-logic-cache --summary`. Source/test hashes match the crosswalk. The tests cover valid, reverting, and empty resolver returns but not arbitrary full-length return bytes; source/compiler inspection indicates static tuple decoding accepts dirty padding/trailing words, so no defect is established from that omission. Queue item 7 remains open for the rest of the source families, deployed module identity/governance, and complete composition/runtime review.

SEW core 0.1.2 library coverage (2026-11-20): exact selected pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` passed all 21 `LibraryCoverage.t.sol` tests. It covers balance/fee helper behavior, settings validation, and yield preset validation, but not all vault call sites, adversarial token behavior, or complete composition paths. Test SHA-256 `9888714fab8686a8ae8e84c1acaf2e71ec5765a509df7326e24c28c6c01c64a4`. Queue item 7 remains open.

SEW core 0.1.2 resolver rotation regression (2026-11-20): exact pin passed all 5 `EscrowDispute.t.sol` tests, including default and custom resolver behavior after global resolver replacement. This suite deploys full `EscrowVault`, not the selected minimal `SewCoreVault`, so it supports the shared `BaseEscrow` resolver-snapshot path only. Test SHA-256 `5ea57e8406aabfb72208702d7990f3e6a200977f3c48656f74a2e3cd07865872`; `BaseEscrow.sol` SHA-256 `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`. Queue item 7 remains open for selected-composition call-path and runtime review.

SEW core 0.1.2 selected-vault regression (2026-11-20): exact pin passed all 10 `SewCoreVaultProfile.t.sol` tests. The suite exercises the minimal profile contract directly and covers unavailable feature gates, single-resolver settlement, timeout refund, pull settlement/recovery, and test-harness Timelock/guardian/admin behavior. It does not reproduce the checked-in deployment plan's activation ordering or establish Base runtime/authority/asset state; pause tests remain skipped. Test SHA-256 `0b6571fd362c66dc1d628cd48cf686261a1de849411ea89810ef7a082cccc0a1`. Queue item 7 remains open.

SEW core 0.1.2 lifecycle suite (2026-11-20): focused `EscrowLifecycle.t.sol` run returned 2 passed, 1 failed, 1 skipped. The fee-on-transfer regression fails before calling the vault because `vm.expectRevert()` precedes an external `SettingsValidationLibrary.getDefaultSettings()` argument evaluation; the pause test is skipped. Exact source `EscrowCreation.sol` still checks the actual received amount. Recorded as a Low test-coverage finding in the report and crosswalk. Fix the test ordering and add the short-receipt case to selected `SewCoreVault` before relying on the test as evidence. Queue item 7 remains open.

SEW Base governance source follow-up (2026-11-20): exact 0.1.2 `GovGovernor.t.sol` passed 25/25 and `SewToken.t.sol` passed 4/4. This verifies the selected source tests for absolute quorum/settings, governance lifecycle, and token voting/ownership behavior. It does not resolve the Base candidate's missing runtime source match, stale token distribution/delegation reads, nor whether current voting power can meet the configured 4,000,000 SEW quorum. Queue item 7 remains blocked on current chain and governance evidence.

SEW full-appeal 0.2.0 BondLedger source tests (2026-11-21): at exact pin `633baec2c951476483b5469e4d6f6e72f16a0463`, `BondLedger.t.sol` passed 25/25 and `BondLedgerDifferential.t.sol` passed 11/11 with Foundry 1.7.1 / solc 0.8.37 after excluding `HalmosEscrowProperties` (its `halmos-cheatcodes` dependency is absent). The tests cover settlement conservation/authority, claimant payouts, rooted distributions, and appeal outcomes; they do not check the declared `BondStatus.FORFEITED`, which source never writes. The unused status remains a Low API/monitoring ambiguity, not a custody bypass. Queue item 8 remains open for full module/call-path coverage, timeout cleanup remediation, policy disposition, and dependency provenance.

SEW full-appeal source-test mapping correction (2026-11-21): the crosswalk had listed four legacy `ResolverIncentiveModule` tests under the selected `ResolverIncentiveModuleV2BondLedger` artifact row. None deploys the V2 facade; they are related inherited-base coverage only. Corrected that row to point to `BondLedgerDifferential.t.sol`, which imports and deploys the selected V2 facade and passed 11/11. `BondLedger.t.sol` passed 25/25 for the ledger component. This mapping issue and limits are recorded in the report. Queue item 8 remains open for the complete selected appeal lifecycle, failure-path, and external-integration review.


SEW 0.2.0 terminal-bond finding verification (2026-11-21): at exact source
parent `633baec2c951476483b5469e4d6f6e72f16a0463`, focused offline runs passed
`BondLedgerDifferential.t.sol` 11/11, `DRv1Invariants.t.sol` 14/14, and
`DisputeTimeoutRefund.t.sol` 2/2, with Halmos properties excluded because the
pinned checkout lacks `SymTest.sol`. The differential tests cover normal
forfeiture/finalization; force-progress tests cover resolver counters; timeout
tests cover a non-appealable escrow with no bond position. None covers pending
BondLedger cleanup through post-appeal escrow timeout or a failed cleanup
hook during mutual split. A new temporary exact-pin regression shows that
post-appeal resolver `forceProgress` is currently unreachable because the DRM
status remains `Decided`; do not attribute BondLedger cleanup stranding to the
no-replacement branch in the current source. Keep queue item 8 open and
require the timeout and mutual-split regressions plus retryable/atomic cleanup
before closure. Exact commands use `--out /tmp/sew020-bond-ledger-differential-out`
and `--cache-path /tmp/sew020-bond-ledger-differential-cache`; test hashes and
limits are recorded in the report.


Reachability correction (2026-11-21): exact SEW 0.2.0 source confirms
`forceProgress` rejects callers unless they are registered escrow contracts or
have `ROLE_GUARDIAN`. The earlier report phrase calling this route
permissionless was inaccurate; the finding is retained as a privileged
terminal-cleanup/accounting risk. No arbitrary-user bypass is claimed.


SEW 0.2.0 forfeiture status API verification (2026-11-21): exact interface and
implementation inspection confirms `BondStatus.FORFEITED` is unused; all
settlements write `SETTLED`, settlement kind is emitted but not stored, and
there is no per-position settlement-kind getter. The unit and selected-facade
differential suites passed 25/25 and 11/11, but neither checks the status after
`SettlementKind.FORFEIT`. This is an API/monitoring ambiguity rather than a
custody bypass. Require an owner decision to remove/deprecate the enum value or
add a stored disposition query and test, before closing this integration item.


Root public Base invocation/source-selection check (2026-11-21): `deploy:base-sepolia`
uses the production bundle-selection path (`preferFixtures=false`, pinned
provenance required), while plain `resolve:base-sepolia` defaults to fixture
selection. The dedicated `resolve:base-sepolia-pinned` invocation sets the same
production source-selection flags as deploy. Running it to `/tmp` fails closed
with `PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`, before
resolving artifacts. This is the same root Base composition, not a new profile;
once the authority input is corrected, compare the pinned-resolved bundle/root
and constructor bindings against the deploy path. No public deployment state is
inferred from this resolver failure.


Entitlement local alias and planless invocation check (2026-11-21; historical finding, superseded by the 2026-11-26 gate follow-up below): all five entitlement
`local`/`local-clean`/`local-revised` EDN copies share SHA-256
`588d976e770b013d351e3bc9a436ae49aab44f013ad2959a19baff3efc7bccb4`. The
root-level aliases fail under the default root architecture with
`UNKNOWN_REGISTRY_ROOT` for `shortfall/source-bound-entitlement-assurance-v1`.
The entitlement profile's `local-clean` alias resolves when supplied its exact
0.4.2 fixtures, producing spec hash
`0xa3d327c69f36fef2c3bb1dbacf23f4473d22452b587a8ea18cd9a3f988390b8d`, 14
contracts and six bootstrap actions without a plan. `local-clean` produced the
same hash; `local-revised` has identical EDN content. That planless spec includes
`sealGenesis` with a zero root. The configured source rejects that zero value,
but the deploy CLI's successor preflight is selected by the attached plan ID,
so a planless `--legacy-flat` invocation bypasses authenticated-input
preflight and can progress into deployment before the on-chain guard fails.
The checked-in package deployment command attaches the successor plan and is
subject to its input approval; the direct alias is not approved or rehearsed.
No transaction was sent. Keep it blocked and require one fail-closed invocation
policy for this profile, or remove the stale aliases.


PRF V1 focused test rerun (2026-11-21): at selected PRF source content,
`OnchainShortfallReserveV1.t.sol` passed 17/17,
`ProductionProRataAllocatorV1.t.sol` passed 11/11, and
`ProductionProRataAllocatorV1AdmissionIntegration.t.sol` passed 18/18 with
solc 0.8.33. The integration suite contains one generic admission-receipt to
allocator activation case; it does not use the V1 reserve. All runs compiled
against the locally present `lib/openzeppelin-contracts` whose package metadata
says 5.7.0. The selected source `foundry.lock` pins OpenZeppelin Contracts v5.7.0 at
`cab19933c33c2ad1d4c7a84864a3601dddfd16f3`; however, at the time of the earlier run the local submodule content was not
verified against that revision. The 2026-11-23 JJ follow-up verified the exact
tag and all 897 files; shared Forge Std remains unpinned. SHA-256 checksums for
`AccessControl.sol`, `SafeERC20.sol`, and `IERC20.sol` match byte-for-byte
between this review checkout and `/home/user/Code/prf-evm` (AccessControl
`a6893a46…`, SafeERC20 `93685e4e…`, IERC20 `01b6f5c4…`), but neither local
copy had been tied to the locked commit through JJ metadata at that time; the
2026-11-23 full-tree JJ comparison subsequently verified it.
The reserve and allocator suites still do not combine permissionless early
funding with an activation failure and failed recovery. Source/test hashes and
this boundary are recorded in the report and crosswalk.


Queue item 3 focused-source continuation (2026-11-21): exact source content
inspection and tests confirm the selected V2 ratification controller calls the
reserve's legacy `ratifyAndFund`, which calls allocator `create`/`fund`. The
controller has no entitlement-specific forwarding method, and the allocator
stores the legacy `Operation` separately from `EntitlementOperation`; only the
latter has activation and beneficiary withdrawal. The controller suite's
selected-allocator end-to-end test covers funding and cancellation/refund, not
claims. Both focused controller/reserve suites passed 13/13 using unpinned
local OpenZeppelin 5.7.0; source and tests are at the selected PRF 0.2.0
content, but this does not qualify dependencies or the complete composition.
The profile-level crosswalk blocker now names the missing reverse binding,
execution caller/dispatcher, legacy payout mismatch, pre-binding reserve gate,
and dirty release provenance.


Queue item 3 current-spec confirmation (2026-11-21): fresh resolver output for
`--env local --profile config/pro-rata-v2-ratification` matches crosswalk spec
hash `0xc8b76bc31f7efd7cc6ef88b16dcf4c1663ae4cffa6631225f16845aefb093145`
and selects 13 contracts. Its four bootstrap actions seal genesis, bind the
allocator funding authority, bind the assurance controller, and bind the
reserve ratification authority; neither the prepared controller reverse
binding nor execution caller is among them. The resolved composition confirms
the previously recorded blocker at the current config state. Resolution output
was written under `/tmp`; no deploy was attempted.


Primary-alias confirmation (2026-11-21): the entitlement profile's ordinary
`local` alias, invoked without the successor plan but with the exact 0.4.2
fixture root, resolves to the same spec hash, 14-contract graph and six
bootstrap actions as `local-clean`. All three profile environment files and
both root clean/revised copies have the same SHA-256. The primary package script
attaches the plan, but `deploy.ts local ... --legacy-flat` is also a valid CLI
argument path and omits plan-derived initial-input approval. This confirms the
workflow finding applies to the primary environment as well as clean aliases.
No deployment transaction was sent; the zero genesis root's on-chain rejection
remains a late guard that can leave a partially deployed local chain.


Queue item 4 guest-core test continuation (2026-11-21): the exact coprocessor
core source and tracked conformance vector were copied to `/tmp`; staging the
vector at the existing stale `include_str!` path allowed the isolated core
crate to pass 83/83 offline tests (entitlement conformance 8/8). Cargo rejected
the selected root `Cargo.lock` with `--locked` under the isolated/reduced
workspace graph, so this pass uses cached dependency resolution and does not
close exact dependency-lock reproducibility. The full workspace's
`source-bound-entitlement-sp1-program` tests remain blocked before execution
by absent cached `sp1-zkvm`; ELF/VKey/proof identity remains blocked. No source
checkout files were modified. Evidence and hashes are recorded in the report.

Crosswalk scope correction (2026-11-21): applied the same bounded isolated
core/vector result to the Base Sepolia PRF 0.4.0 guest row because it selects
the same coprocessor source commit `18b477b6408f701cafb127072d327c3fc1c52819`.
This records shared source-test evidence only; it does not transfer the local
profile's artifact identity, selected EVM release, or readiness status. The
crosswalk parses as JSON and `git diff --check` passes. All 12 profiles remain
BLOCKED or IN_REVIEW; source/build/proof closure and public-chain readiness
work remain open.

Queue item 1 current root-local resolution/source cross-check (2026-11-21):
fresh resolution retains spec hash
`0x267931d93f4047f74e087bf58002482a95b762b93246f16896713d7d51991dd9` and
eight selected contracts. Deployment ordering follows the declared
DRM-to-allocation-verifier dependency, but the only bootstrap action grants
Governor Timelock proposer role; facet installation, DRM `ROLE_TIMELOCK`, and
vault registration are absent. Exact selected SEW 0.1.0 source confirms admin
stubs fail until facet installation and dispute paths require registered
escrow callers. Report records hashes and limits. This confirms a missing
source integration/setup path; root queue item 1 remains open.

Queue item 2 current V1 resolution check (2026-11-21): the profile resolves
to the recorded spec hash and eight contracts. The graph includes the V1
reserve and allocator but excludes `SourceBoundProRataControllerV1`; reserve
authority is the deployer and the only reserve bootstrap call binds the
allocator. This confirms the current graph does not install the separately
reviewed controller and leaves the V1 funding/activation recovery issue open.
See the report for the resolved output path and scope.

Queue item 3 current topology recheck (2026-11-21): fresh resolution matches
the existing 13-contract ratification spec and four bootstrap actions. Those
actions still omit the prepared-controller reverse binding and gated execution
caller, and no dispatcher is selected. This reinforces but does not close the
source/composition findings; the item remains open for the selected claim
lifecycle, bindings, and provenance.

Queue item 5 current readiness/source-selection recheck (2026-11-21): the Base
entitlement validator reports integrity `VALID`, deployment `BLOCKED` with 12
readiness reasons. Pinned resolution fails closed at
`PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`, before artifact
resolution. No live chain state was refreshed. This reaffirms the profile
blockers but does not qualify selected Base artifacts or runtime state. A
read-only Base Sepolia `eth_chainId` attempt failed at DNS resolution; fresh
runtime verification remains unavailable in this environment.

Queue items 6, 7 and 9 profile gate rechecks (2026-11-21): the PRO-95 demo,
SEW standalone Base, and SEW Monad validators each report `VALID / BLOCKED`.
PRO-95 remains candidate-only and broadcast-disabled; SEW Base and Monad
readiness depend on historical chain observations and a fresh independent
preflight. These validations perform no live reads and do not close source or
runtime review.

Queue item 1 root fork scope recheck (2026-11-21): the root Base fork resolves
to the checked-in spec hash at chain ID 84532 with resolver `kind: local` and
source `base-sepolia-fork`. It selects the same eight-contract root mixed
composition and one Governor proposer bootstrap as root local. Keep this
evidence limited to a local-kind fork rehearsal; public Base readiness remains
independent and blocked.

Queue item 7 local plan ordering recheck (2026-11-21): no-plan resolution with
the exact SEW 0.1.2 fixture root matches the crosswalk's 14-contract spec.
Bootstrap enables escrow creation before queuing/activating the resolution
module, whose activation delay is seven days; this confirms the recorded
zero-module dispute snapshot liveness window. The plan-attached resolver
stops before resolution with `PRF_INITIAL_APPROVAL_REQUIRED`, so authenticated
initial-input readiness for that invocation remains open. No bootstrap was
executed.

Queue item 8 current composition recheck (2026-11-21): fresh resolution of the
21-contract SEW full-appeal profile matches the crosswalk spec and selects the
BondLedger incentive facade while configuring escrow fee to zero. The exact
source callback failure at zero fee is therefore reachable in the selected
composition; the vault catches the callback failure. No transactions were
sent. The earlier fee/incentive integration finding remains open along with
terminal bond cleanup and full selected lifecycle review.

Queue item 9 exact-source operation cross-check (2026-11-21): the selected
SEW 0.1.1 pin contains both `EscrowVault.partialRelease` and
`EscrowAccounting.withdrawEscrow`, but the Monad candidate operation list omits
both; its local rehearsal receipt records withdrawal calls. Keep the operation
scope discrepancy open for explicit testnet owner approval and reconcile the
rehearsal matrix before any candidate use. A direct read-only Monad testnet
`eth_chainId` request failed at DNS resolution on 2026-11-21, so current chain
state remains unverified. The same exact-source pass confirms `EscrowVault.withdrawFees`
is a separate `ROLE_FEE_RECIPIENT` treasury operation. The local rehearsal
calls it and records the recipient's 100-unit balance, but the Monad
`operations` list omits it and the fee-recipient identity remains unresolved.
Add this action and its recipient assertion to approved scope, or explicitly
exclude it with a fee-management policy; the source transfer checks balance
and clears accounting before transfer. See the report and EscrowVault
crosswalk row.

Queue item 7 selected SEW 0.1.2 dispute-timeout trace (2026-11-21):
`automateTimedActions` and `resolveDisputeByTimeout` both reject execution
while a resolver `PendingSettlement` exists, so timeout cannot supersede a
pending ruling. The `maxDisputeDuration` action is enabled only when its
snapshotted duration is nonzero; this matches the creation snapshot's derived
`disputedTimeoutEnabled` bit and the explicit timeout function's guard. The
separate disputed `autoCancelTime` action is per-escrow behavior and is
independent of that global duration flag. The exact selected regression covers
raising a dispute before `autoCancelTime`, ineligibility immediately before
the deadline, and sender-refund claim after it; timeout tests cover pending
settlement rejection and sender withdrawal. No new runtime bypass was
identified in this bounded trace. Source/test hashes and the remaining
unreviewed core paths are recorded in the report; queue item 7 remains open.

Queue item 4 proof-identity provenance follow-up (2026-11-21): the PRF
integration repository's protected-capital local qualification note records
the configured `00d90…` VKey / `636330…` ELF in historical settlement and
refund evidence. Coprocessor `PROVENANCE.md` ties its initial source snapshot
to PRF commit `0c0134c…`; JJ reports no changes to the core, selected guest,
helper/vector or `Cargo.lock` between that extraction and selected commit
`18b477b…`. Thus selected source content is traceable to the historical
snapshot, although the local forensic records do not hash-bind the ELF/VKey to
that tree and the candidate build produces a different ELF without a
reproduced VKey. The selected PRF 0.4.2 test sources and proof fixture instead pin
`003cb0…` / `7e9cf1…`; they do not say that this pair is owner-approved or
supersedes the profile pair. Both identity sources and their limits are linked
from the crosswalk; owner selection and immutable build reproduction remain
open. The source snapshot
pins Cargo dependencies but not the Rust/SP1 toolchain (`rust-toolchain.toml`
is absent and `Dockerfile` is empty), so a reproducible build environment must
also be pinned before treating the ELF mismatch as explained.

Queue item 8 mutual-split BondLedger cleanup retryability trace (2026-11-21):
at exact SEW 0.2.0 pin `633baec2…`, disputed `acceptSplit` calls DRM mutual
closure; DRM marks the dispute Final before catching a failed facade cleanup.
Escrow's subsequent finalize attempt cannot retry an already-final case, and
forceProgress only accepts Open cases. The selected `MutualSplit.t.sol`
disputed-split case uses `DefaultResolutionModule`, not BondLedger. Exact hashes
and the missing regression are in the report and EscrowVault crosswalk row;
queue item 8 remains open for an atomic/retryable cleanup design and test.

Queue item 1 root public Base resolver recheck (2026-11-21): ordinary
resolution and pinned-artifact resolution both stop at
`PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`, before any public
artifact selection. The architecture's deployer admin binding has no explicit
Base authority override; the Governor proposer grant does not supply one. The
profile has no canonical resolved spec and remains fail-closed. No chain read
or transaction was made.


SEW 0.2.0 registry fallback composition continuation (2026-11-22): in a
throwaway workspace at exact pin `633baec2c951476483b5469e4d6f6e72f16a0463`,
a temporary regression passed 1/1 against the selected BondLedger-backed
incentive facade. It confirmed a conflicting delayed removal/default sequence
leaves an unaccepted default which `_bondAsset` quotes for an unaccepted escrow
token. The appeal then reverts `InvalidPayoutToken(escrowToken,
fallbackBondToken)` because the facade recorded the escrow token at dispute
opening; rollback leaves the buyer balance, escrow balance, DRM round and
BondLedger position unchanged. This supersedes the prior report statement that
this fallback was collected outside the accepted set. Severity remains Low,
privileged governance-controlled liveness/invariant risk. Test SHA-256
`c6545b66eed0ca24d77a5ac93961a0c35b6e8d5f92d3e031e24ae7bd7738ee43`; Foundry
1.7.1 / solc 0.8.37; OpenZeppelin 5.4.0 matched the lock, forge-std came from
an unverified review symlink. Temporary file removed and source JJ workspace
clean. The checked-in suite still lacks this regression. Overall inventory
counts and blocked/in-review dispositions are unchanged.


SEW Monad pause-suite verification follow-up (2026-11-21): exact-pin test
execution required temporary harness corrections in `/tmp` only: enabling
`RUN_PAUSE_TESTS` and adding the omitted escrow registration. The corrected
focused suite ran 16 cases (13 passed, 3 failed, 0 skipped). The three failures
assert a maximum pause-cycle count and reset window that the pinned
`EscrowConfiguration` does not implement; `pauseCycles` is monotonic and
`pauseState.lastResetAt` is zero. The committed suite remains disabled and its
setup still lacks registration. This is stale test coverage plus a policy/documentation
question, not a demonstrated production bypass. Pause NatSpec says existing
disputes remain available, but `raiseDispute` and `_appealDispute` reject while
paused. Resolve the intended pause policy and whether cycle limiting/reset is
required, repair the checked-in tests accordingly, and rerun from reproducible
dependencies. Temporary changes and source/test hashes are recorded in the
report. Queue item 9 remains open.

Root/legacy SEW creation-gate follow-up (2026-11-21): exact selected 0.1.0
source confirms a zero `creationPolicy` causes every `createEscrow` to revert
before token transfer, and `setCreationPolicy` is timelock-role gated. The root
composition selects no policy or policy artifact and has no role grant for this
setup action. Attempted focused `EscrowCreationPolicy.t.sol` verification did
not reach assertions: the clean exact-pin source workspace lacks dependencies;
with lock-matching OpenZeppelin 5.4.0 supplied temporarily, compilation stopped
on the absent Halmos cheatcode import from another test file. Do not count this
as a test result. The unresolved root item remains broader: registry/facet
bootstrap, role handoff, PRF adapter/genesis/verifier wiring, source provenance,
and configuration-to-ABI governance mapping still need closure.

Queue item 1 test-coverage note (2026-11-21): inspected the exact selected
SEW 0.1.0 `EscrowCreationPolicy.t.sol`; it has no `ZeroCreationPolicy` guard
assertion. The test runner could not reach that assertion path because the
source workspace lacks the `halmos-cheatcodes` submodule required by a separate
file in the Foundry source set. Add a focused vault regression for creation
before and after installing the policy, then run with pinned source/dependency
closure. This is verification work for an already documented fail-closed
configuration blocker, not a new runtime bypass.

Queue item 1 PRF verifier-binding coverage (2026-11-21): the selected PRF
0.2.0 adapter stores the configured `sp1Verifier` immutably after checking only
that it is nonzero, then makes a no-return-data `verifyProof` call during
admission. Root architecture binds this slot to the deployer EOA. The checked-in
`PrfStatementAdmission` and real-proof suites use a mock or deployed verifier;
inspection found no EOA/no-code binding regression. Add a deployment preflight
and exact-source test that shows a nonzero EOA can be bound but admission then
fails closed. Test hashes and the finding update are in the report. The adapter
schema also supports only `evm-bytes32-v1`, while root config supplies `v1`;
this fails closed during root extraction but remains an independent incorrect
binding that must be corrected. Queue item 1 remains open.

Queue item 3 exact-source lifecycle continuation (2026-11-21): confirmed two
separate blocked paths. Before the selected reserve bootstrap binding, the
constructor leaves `ratificationAuthorityBound=false` while retaining the
application authority as the active caller; both funding functions authorize
that caller without checking the flag. The existing reserve test calls legacy
`ratifyAndFund` in this unbound state and expects success. Separately, the
selected V2 controller routes to legacy `ratifyAndFund`, which creates/funds an
`IShortfallAllocatorV2.Operation`; the allocator's activation and beneficiary
withdrawal methods operate only on the distinct `EntitlementOperation`. No
source call converts or links the former to the latter, and legacy cancellation
returns funds only to the reserve. Report now records exact source/test hashes
and bounds the pre-binding concern to the privileged deployment window. Queue
item 3 remains open for guarded bindings, a supported payout route, regression
coverage, and reproducible dependency/build evidence.

Queue item 4 guest semantic-source trace (2026-11-21): manually inspected the
exact coprocessor guest and derivation core at `18b477b6408f701cafb127072d327c3fc1c52819`.
The guest delegates semantic checks, commits the fixed public projection, and
the core verifies owner-to-beneficiary mapping, exact coverage of positive
realized rows, canonical claim ordering, sum-to-available conservation, and
separate salted table/unsalted claim roots. The checked-in Rust tests cover six
conformance vectors plus order, salt, profile, reserve-commitment and forbidden
input-field behavior; source hashes and detailed limitations are in the report.
No tests are claimed: the fixture include path points outside the checkout and
the exact-pin offline Cargo attempt lacked cached `sp1-zkvm`. This manual trace
found no additional substitution path, but does not resolve ELF/VKey/toolchain
identity or provide executed guest/conformance proof. Queue item 4 remains open.

Queue item 5 PRF 0.4.0 same-instance admission check (2026-11-21): exact
Base-selected admission captures the supplied genesis instance root but never
compares it with the selected configuration executor's public
`chainInstanceGenesisRoot`/`genesis` binding. The executor independently
validates its own genesis, so two valid same-chain instances can be paired and
produce receipts that mix the supplied admission genesis with the executor's
configuration/registry roots. The checked-in admission test deploys both against
the same genesis and has no alternate-instance regression. The later 0.4.2
local source adds this check; that change does not apply to the selected 0.4.0
Base source. Report and all source-sharing admission crosswalk rows record the
exact hashes. Queue item 5 remains blocked pending an approved source/artifact
revision with same-instance validation, regression evidence, and all other
Base readiness gates.

SEW core/full-appeal `YIELD_DIST` scope follow-up (2026-11-21): exact 0.1.2
registry source accepts the enum but has no queue, activation or getter branch
that stores/emits a distribution module. The selected local environment plans do
not configure this enum, and architecture states distribution is handled in
escrow core, so this is currently a delayed admin API no-op/future configuration
liveness risk, not an active user-path failure. The invariant test invokes the
selector without asserting its result; exact hash and scope are in the report
and existing crosswalk rows. Tests were inspected, not run.

Queue item 7 selected SEW core pause-surface trace (2026-11-21): all creation
entrypoints examined route through `_createEscrow` and its pause guard. The
shared core also blocks `raiseDispute`, and the appeal-enabled variant blocks
`_appealDispute`; terminal release, participant cancellation, resolver
settlement, automated timeout, finalized-claim withdrawal, and governance
unpause remain callable subject to their own authorization/state checks. The
selected `SewCoreVaultProfile.t.sol` verifies create rejection and release plus
withdrawal during pause. The broader `GuardianPause.t.sol` asserts dispute
rejection but deploys `EscrowVault`, not the selected `SewCoreVault`. Pause
behavior is therefore only partly exercised in the selected profile, and the
documented intent for dispute/appeal handling of existing escrows still needs
explicit owner disposition. No new unauthorized transition was identified;
see the report's existing pause-policy finding.

Queue item 8 exact SEW 0.2.0 timeout-after-appeal trace (2026-11-21): the
escrow starts `disputeRaisedTimestamp` once in `raiseDispute`; successful
`_appealDispute` escalation does not reset it. Once the original 90-day timeout
elapses with no decision in the current successor round, the timeout entrypoint
still refunds. Its best-effort `finalizeDispute` call reverts `NoDecision`,
which `BaseEscrow._finalizeDisputeInModule` catches; therefore the DRM does not
invoke `onDisputeFinalized` and the BondLedger incentive facade does not forfeit
the pending appeal position. The escrow then terminalizes and clears its local
clock. No selected public escrow operation exposes the facade's
escrow-only `forfeitAppealBondLedger`. Existing appeal and BondLedger tests do
not cover the combined timeout-after-appeal state. Exact hashes and conditions
are recorded in the report. Queue item 8 remains open for a product decision on
timeout versus active appeal and an atomic/retryable bond-cleanup fix plus
integration regression.

Queue item 8 retry-route check (2026-11-21): `DecentralizedResolutionModule.forceProgress`
can only replace a timed-out resolver or mark the module case Final when no
replacement exists; it does not call `onDisputeFinalized`. Once the vault has
refunded and cleared its clock, this guardian/registered-caller path does not
settle the pending appeal bond. It is not a cleanup retry. This strengthens the
already recorded terminal-cleanup finding; no additional defect class is
claimed.

Queue item 7 Base governance source/current-state follow-up (2026-11-21): the
exact selected `GovGovernor` source uses an absolute, block-independent quorum
and permits quorum changes only through the selected Timelock. Its 25/25 source
suite is recorded, but the latest Base Sepolia governance observations remain
dated 2026-10-31. A read-only `cast block-number --rpc-url https://sepolia.base.org`
attempt failed at DNS resolution, and the web page reader could not retrieve
the Base Sepolia explorer address pages. No live refresh is claimed; current
token delegation, Governor/Timelock code and roles, and owner custody remain
unqualified.


Queue item 8 DRM appeal mutation authorization finding (2026-11-21): selected
SEW 0.2.0 `DecentralizedResolutionModule.executeEscalation` and
`executeEscalationWithQuote` are external state-mutating functions with no
`onlyEscrowContract` check or `escrowContract == msg.sender` binding. A public
caller can advance another escrow's DRM round without the selected
`EscrowAppealEnabled` payment, BondLedger recording, or escrow-side resolver
update. The new undecided successor round makes the rightful participant's
appeal quote unavailable; the original pending ruling can execute at its
already scheduled deadline. This is a Medium permissionless appeal-preemption
finding for the selected full-appeal composition. Require registered-caller
and target binding on both mutators and test direct EOA and cross-escrow calls
reject before state mutation. Existing stale-quote coverage calls as
`address(escrow)` and does not cover unauthorized callers. Exact hashes and source path are in the report and crosswalk. A temporary
exact-source regression passed at the selected pin: an unregistered EOA
advanced DRM to round 1 without recording a bond, made the successor quote
non-appealable, and caused the participant appeal to revert. The disposable
suite passed 31/31 (Foundry 1.7.1 / solc 0.8.37); the temporary test was
removed. Forge Standard Library content was not independently requalified.
The checked-in suite still lacks unauthorized EOA and cross-escrow regressions.

Queue item 8 DRM scope follow-up (2026-11-21): the selected 0.2.0 DRM has a
second, conditional shared-module risk. Several `onlyEscrowContract` methods
(`initializeDispute*`, `recordResolution`, `recordReversal`, `finalizeDispute`)
authorize the registered caller but accept an independent escrow target;
`forceProgress` similarly permits any registered escrow or guardian to name a
target. If multiple independent escrow contracts share one DRM, one registered
caller can mutate another target's dispute state. The selected profile evidences
one `EscrowVault` artifact and no second registered selected escrow, so this is
not claimed as a current-profile exploit. Keep single-caller registration an
explicit invariant or bind target to caller, with a two-escrow isolation test
before sharing. Detailed source trace is in the report and the DRM crosswalk
row. Tests were inspected, not run.

Queue item 7 helper/module follow-up (2026-11-21): exact 0.1.2 source traces
cover DefaultReleaseStrategy, DefaultResolutionModule, EscrowCreationPolicy,
SettingsValidationLibrary and StateManagementLibrary. The bounded trace found
no new unauthorized transition and confirms release caller policy, timelock-
only resolver/policy changes, guardian down-only yield pause, default resolver
code admission, and terminal/dispute state guards. Exact hashes and the
remaining pre-activation, deployment-role, resolver-identity and Base readiness
limits are in the report and selected crosswalk rows. Tests were not run.

Queue item 8 appeal funding follow-up (2026-11-21): exact 0.2.0 source trace
covers the selected vault's appeal request checks, participant/opponent rule,
quote-root revalidation, ETH/ERC20 bond handling, pull-credit fees/refunds, and
caller/quote/config-bound Kleros prepare/commit. No new defect was found in that
intended vault route. It does not mitigate the separately recorded public DRM
escalation mutators, which bypass the route. Source/test hashes and test coverage
boundaries are in the report and affected crosswalk rows; tests were inspected,
not run.

Queue item 8 BondCollector API follow-up (2026-11-21): the dormant payable
`BondCollector.collectBond` can return false without reverting/refunding ETH for
missing incentive module or failed fee/record calls, and its ETH branch does not
require exact `msg.value`. It is `ROLE_ESCROW_CONTRACT` gated and is not called
by the selected appeal path (ETH is recorded directly; collector is used for
ERC20 custody), so current-profile user exposure is not claimed. Require atomic
revert/refund semantics and explicit failure-path tests before using this API.
Exact source and scope are in the report and BondCollector crosswalk row; tests
were inspected, not run.

Queue item 6 V3 reserve impact refinement (2026-11-21): exact PRO-95 candidate
V3 reserve source shows a wrong one-time ratification-authority binding can
bypass the source-bound admission gate and submit chosen entitlement roots,
then fund/activate claims against a matching table; allocator consistency
checks do not authenticate who admitted those roots. A privileged misbinding
is required, and PRO-95 remains disabled, unselected and without live exposure
evidence. This refines the earlier liveness-only description; require expected
controller code/identity binding and a wrong-controller arbitrary-root
regression. Exact source and candidate scope are in the report/crosswalk. Tests
were inspected, not run.

Queue items 4/5 entitlement-reserve impact refinement (2026-11-21): selected
PRF 0.4.0 and 0.4.2 reserve sources expose the same proof-admission boundary
seen in candidate V3. An effective but untrusted ratification authority can
submit chosen nonzero entitlement roots directly; commitment, amount, and
allocator consistency checks do not prove the intended source-bound controller
admitted them. 0.4.0 also lacks the bound-flag guard and starts with application
authority active; 0.4.2 gates on binding but accepts any nonzero controller
address without expected identity. This requires privileged misuse or
misbinding, and no live exposure is claimed; the local 0.4.2 plan binds the
intended controller, while Base 0.4.0 is disabled/blocked. Require expected
controller binding and pre-bind/wrong-controller arbitrary-root regressions.
See report and both reserve crosswalk rows for exact scope and hashes.

Queue item 8 appeal-fee custody follow-up (2026-11-21): exact 0.2.0 source
traces the snapshotted fee-credit ledger and recipient-only pull claim. CEI,
non-reentrancy and revert-on-failed-transfer preserve the credit; the checked-in
integration source covers credit, no-push, recipient withdrawal and fee-recipient
rotation. No claim-redirection or double-claim path found. Nonstandard ERC20
recipient deltas remain a token-qualification limit. Exact hashes and test scope
are in the report and escrow-vault row; tests were inspected, not run.

Queue item 9 fee-withdrawal follow-up (2026-11-21): exact SEW 0.1.1 source
requires `ROLE_FEE_RECIPIENT`, which constructor does not grant; the fee role
can trigger withdrawal only to the constructor-bound `escrowFeeAddress` and
cannot redirect proceeds. The historical local rehearsal records a successful
withdrawal, but the candidate operation list omits it and the profile leaves
fee-recipient identity unresolved; the observation does not map caller role and
fixed payee to approved Monad actors. Map both identities, grant/revoke and
postconditions, or exclude the operation. Full hashes and limits are in report
and vault crosswalk row; no tests run.

Queue item 9 pause source/artifact reconciliation (2026-11-21): exact JJ source
revision `6138a9fddf953cd5f651f6367c35cc9410592fd7` `EscrowConfiguration.sol`
keccak matches the `EscrowVault` artifact metadata source entry. The pinned
source implements pause and timelock-only unpause, confirming the recorded
dispute-intake policy contradiction and missing resume operation are not
working-copy artifacts. Exact hashes are in report and vault crosswalk; the
actor, recovery and policy decisions remain open.

Queue item 9 continuation (2026-11-21): recorded the SEW 0.1.1 Monad scope
boundary showing that selected `DefaultResolutionModule` has no escalation,
appeal bond, or incentive module, so the SEW 0.2.0 full-appeal BondLedger
cleanup findings do not transfer to this composition. The independent mutual-
split scope omission remains open. Also traced the selected OpenZeppelin 5.4.0
TimelockController source: proposers receive both proposer and canceller roles;
`address(0)` in the executor list deliberately opens execution while retaining
operation delay/readiness checks; and bootstrap admin is optional alongside
self-administration. Monad proposer, executor, admin, and delay are unresolved,
so allowed open execution and bootstrap authority still require explicit
approval and deployed-state verification. Exact source hashes, limits and
crosswalk notes are recorded in the report and selected rows. Tests were not
run.

Queue item 4 evidence-attribution correction (2026-11-21): the PRF 0.4.0 Base
entitlement-verifier adapter and its focused test source are byte-identical to
the 0.4.2 local pin (source SHA-256
`5e1a1a6c8f4d0cc9db4b5460b5430838df3a1af148e13a2bb26c2c18559308a9`; test
SHA-256 `53fd691699c6352bf45e195f9bc27e13c3eb487cc1e8cf9c73bc444a130edb9c`).
The recorded 7/7 run was executed at the 0.4.2 checkout; there is no separate
0.4.0-pinned run. Transfer the source finding by identical bytes, not the
execution result. This correction is recorded on the Base adapter crosswalk row
and in the report; the Base profile remains blocked.

Queue item 4 Base allocator source continuation (2026-11-21): at selected PRF
0.4.0 source commit `353062b667e900b6735fea6fd7ef7a61fd5282e3`,
`ProductionProRataAllocatorV2` and `CommittedImmutableEntitlementRepresentationV1`
match reviewed 0.4.2 source bytes. Bounded trace confirms activation checks the
representation's code/root/count/total and every withdrawal requires operation-
bound table membership, replay protection, liability bounds and exact token
deltas. Allocation proof remains additionally policy-controlled; it cannot
replace mandatory table inclusion. No new payout bypass found. Focused tests
were run at 0.4.2 only, not the Base pin. Report and both Base crosswalk rows
record hashes, limits, and evidence attribution; Base remains blocked.

Queue item 6 PRO-95 V3 reserve continuation (2026-11-21): exact candidate
source review found that `finalizeProtectedCapital` requires the reserve's
balance to equal `protectedCapital` exactly. A permissionless direct ERC-20
transfer after entitlement closure bypasses sponsor-only `deposit` and can
permanently block the immutable beneficiary refund because no surplus sweep
exists. Recorded as a Low candidate-only griefing/liveness finding; the profile
has no selected plan or live exposure. The focused `OnchainShortfallReserveV3`
test source covers active holds but not unsolicited transfers; its exact hash
and 8/8 run attribution are now recorded separately from
`PartialFillV3Controlled.t.sol`. The source/test hash mix-up in the earlier
V3 report paragraph is corrected. Define surplus handling and add a post-close
donation regression before selecting this composition.

Queue item 8 partial-release/dispute source continuation (2026-11-21): exact
SEW 0.2.0 settlement arithmetic conserves principal after partial release and
subsequent dispute resolution: terminal release/refund only books
`amountAfterFee - amountReleased`, while previously credited recipient claims
remain. Thus cancel/refund does not claw back those earlier claims. The resolver
payload and minimum dispute-value check still use the original amount; if the
minimum is intended to constrain currently disputed exposure, dust residuals
may still enter dispute. Record this as unresolved product semantics unless
that intended threshold is confirmed. The checked-in test lacks the combined
partial-release/dispute/terminal-settlement case. Exact hashes and source limits
are in the report and EscrowVault crosswalk row; no tests run.


Current external-state refresh (2026-11-21): Circle's official address page currently lists the configured Base Sepolia USDC address and says testnet tokens have no financial value. Attempts to obtain live proxy slots/roles through the linked Blockscout page, BaseScan page/API, and public RPC did not return current state (empty Blockscout page, HTTP 403, inaccessible API, DNS failure). Keep the 2026-10-31 chain observation historical; queue item 7 remains open for live implementation/admin/role and token-state evidence. See the report's SEW Base Sepolia Circle USDC refresh note.


Queue item 8 source follow-up (2026-11-21): the exact SEW 0.2.0 BondLedger facade inherits an empty `onResolverTimeout` hook and does not override it; its `onDisputeFinalized` override is the only selected hook that sweeps pending rounds. This strengthens the timeout cleanup trace but does not resolve the finding. Exact source pin remains `633baec2c951476483b5469e4d6f6e72f16a0463`; no tests run.


Queue item 5 source follow-up (2026-11-21): corrected the initial verifier-registry recovery assessment. An authorized executor transition increments epoch and changes configuration root; the selected admission immutably pins both and the paired allocator pins the admission address. Thus a valid later registry root does not restore the deployed admission path; valid initial constructor state or replacement/rebinding is required. No tests run.


Queue item 8 caller/target surface follow-up (2026-11-21): added the DRM's category setter to the existing conditional multi-registration boundary. It checks registered caller authority but writes a separately supplied escrow target; category is consumed when that target initializes a dispute. No second registered escrow is selected in the current profile; no tests run.


Queue item 9 pause-policy recheck (2026-11-21, correction to the correction): the exact 0.1.1 pin calls `_requireNotPaused` from both `BaseEscrow.raiseDispute` and the appeal path; the earlier note that only creation was guarded read the newer workspace head rather than the selected commit. `jj file show -r 6138a9f...` confirms source lines 463 and 612, and SHA-256 hashes match the pinned evidence in the 2026-11-21 correction below. `EscrowConfiguration.pause` NatSpec says existing disputes remain available, while `EMERGENCY_POLICY.md` and the disabled pause-test expectation say disputes are blocked. This mismatch is verified in source. At the time of this note, tests were not run; a later temporary exact-source regression passed after enabling the suite and repairing its fixture, as recorded in the 2026-11-21 verification continuation. The checked-in suite-level `TestConfig.RUN_PAUSE_TESTS` remains false. Queue item 9 remains open pending owner disposition and incident-policy alignment.


Queue item 9 profile-evidence validation follow-up (2026-11-21): the current two-provider Monad state record is present in the crosswalk, but the standalone profile still references the 2026-10-27 USDC/deployer observations and `validate-monad-sew-core-profile.ts` hard-codes those historical paths without a freshness check. The validator's `VALID / BLOCKED` result is not current-state validation. Add profile-driven observation loading and a freshness gate; keep deployment BLOCKED until current authority/source/actor gates are separately closed. See the report. No tests run.

PRF Base 0.4.0 admission constructor binding follow-up (2026-11-21): confirmed the profile stages admission after governance and requires the expected root/epoch to be independently derived from the active snapshot. The 0.4.0 constructor stores those values but admission rejects unless the executor later matches them. Wrong values therefore fail closed for liveness; this is not a separate acceptance bypass. Keep the existing cross-instance integrity finding and staged orchestration/readiness blockers open. Exact selected source inspected; no tests run.

Queue item 5 PRF 0.4.0 entitlement assurance/ratification follow-up (2026-11-21): exact selected source trace confirms receipt and operation-context checks, one-time assurance consumption, stale replacement generation/commitment checks, and atomic assurance/finalization/funding rollback. Permissionless `registerPrepared` sets only a local marker; any future execution caller must tolerate prior registration. No independent value path was found. Existing wrong-consumer, reserve pre-binding, absent execution-caller, proof identity, staged orchestration, external-state and approval blockers remain. Tests inspected, not run; item 5 remains open.

Queue item 9 operation-matrix continuation (2026-11-21): mapped the SEW 0.1.1 vault's create, release, cancellation, dispute, resolver, timeout and settlement entrypoints to the profile's coarse labels, and enumerated the omitted partial-release, pull-withdrawal, fee withdrawal and split methods plus administrative vault/policy/registry/module/Timelock controls. At the exact 0.1.1 pin, `BaseEscrow.raiseDispute` and `_appealDispute` both call `_requireNotPaused`, although the `pause` NatSpec says existing disputes remain available. `PauseLocking.t.sol` explicitly expects this dispute rejection but is hard-disabled and has a missing escrow registration in setup. A later temporary exact-source regression passed after enabling the suite and repairing that setup; treat this as bounded execution evidence, not checked-in suite coverage. Resolve the documented policy contradiction before deployment. Rehearsal logs pause and later Timelock schedule/execute calls without target calldata, so unpause cannot be credited. Queue item 9 remains open for operation dispositions, recovery postconditions, actor identities, runtime/external checks and approval. No tests run.

Queue item 8 BondLedger authority continuation (2026-11-21): exact 0.2.0 source confirms inherited `AccessControl.revokeRole(AUTHORIZED_CALLER, operator)` bypasses `removeAuthorizedCaller`'s pending-position guard. Revocation blocks `settleBond`; a failed finalization hook can then be caught after DRM finality, with no ordinary retry. Added a Low privileged-liveness finding, exact test gap, and source-to-row references. Tests inspected, not run; queue item 8 remains open.


Queue item 8 authority confirmation (2026-11-21): the selected full-appeal bootstrap grants BondLedger default-admin and timelock roles to `shared/timelock` and removes both from the deployer. The inherited `revokeRole` bypass is therefore an authorized Timelock action after handoff, not a deployer or public path. The custom pending-position guard remains bypassable by that governance role. Queue item 8 remains open.

Queue item 7 cross-release token/pull-claim follow-up (2026-11-21): exact selected SEW vault sources expose permissionless `createEscrow(token, ...)` without an on-chain approved-token registry. The deposit checks vault receipt; the pull-withdrawal path clears the claim then calls SafeERC20 without checking recipient delivery. The pinned withdrawal test uses a standard token and asserts the return amount, not the recipient balance delta. This makes the Base profile's “approved ERC-20” an off-chain gate that direct contract callers can bypass. Added a Low asset-policy/compatibility boundary with source/test evidence; no selected-USDC loss is inferred. Queue items 1, 7, 8 and 9 remain open for further source closure and profile-specific decisions.


PRF selected v6.1.0 verifier test attribution correction (2026-11-21): exact 0.4.2 pin inspection confirms both checked-in real-proof integration tests import `@sp1-contracts/v6.1.0/SP1VerifierGroth16.sol`; their hashes and paths are recorded on selected 0.4.0 and 0.4.2 verifier crosswalk rows. This corrects the earlier implication that selected 0.4.2 lacked v6.1 test-source coverage. Test sources were inspected, not run. Queue item 2 remains open for executed full lifecycle/source provenance review, cryptographic audit, and target-chain verifier/runtime qualification.


PRF verifier test identity boundary (2026-11-21): inspected the exact 0.4.2 real-proof test constants and compared them with the selected local/Base entitlement profile. Both tests import selected SP1 verifier v6.1.0, but the test VKey/ELF pairs differ from selected profile pair `00d90e…` / `636330…`; neither test qualifies the configured guest identity/proof. Recorded exact values and hashes on both selected verifier rows and in the report. Test sources inspected, not executed. Queue item 4 remains open for exact guest provenance, profile-matching proof evidence, and reproducible build.


SEW full-appeal BondLedger authority path follow-up (2026-11-21): checked inherited OpenZeppelin 5.4.0 `renounceRole` as an adjacent route to the pending-count guarded removal. In the selected composition the only `AUTHORIZED_CALLER` is `ResolverIncentiveModuleV2BondLedger`, which has no generic call or self-renunciation forwarder; this does not add another reachable selected bypass. The Timelock `revokeRole` bypass and terminal-cleanup consequence remain open. Exact facade/parent source hashes recorded in the report and crosswalk. Sources inspected, not tests run. Queue item 8 remains open.


Queue item 7 pre-activation module window refinement (2026-11-21): exact 0.1.2 source confirms both RELEASE and RESOLUTION registry defaults remain zero until the two queued seven-day activations. `createEscrow` requires a policy but does not require either module or a paused/disabled creation state; zero module addresses are snapshotted. Before activation release reverts `ReleaseStrategyNotSet`; a dispute can open without a resolver and take the recorded 90-day timeout path. The zero snapshots fall through to the registry current default on later lookups. The selected `SewCoreVaultProfile.t.sol` activates both modules in setup before all creates, leaving the pre-activation window uncovered. Added source/test hashes and impact refinement to report and local crosswalk rows. No tests run. Queue item 7 remains open.


Queue item 9 Monad profile validator scope refinement (2026-11-21): compared the hard-coded validator assertions with the exact current two-provider observation at block 81595170. The current record includes implementation, proxy admin, token authority-role/code states, pause/supply, and source-runtime/proxy parity findings; the validator neither loads this record nor validates those fields, instead checking only October token identity/hash and provider agreement. The existing external-dependency row contains the newer evidence but remains unapproved. Expanded the report and crosswalk validator limitation; repository search found no focused validator test for configured-path or freshness rejection. No tests run. Queue item 9 remains open for profile-driven observation loading, freshness/schema enforcement, and current authority/parity qualification.


Selected source-identity field audit (2026-11-21): across the 124 selected `deploy`/`deployment` rows and three selected external/external-existing rows, no row lacks both `sourceCommit` and `sourceRevision`. The only null `sourceCommit` is Monad `TimelockController`; its `sourceRevision` pins `@openzeppelin/contracts@5.4.0` by the SEW pnpm tarball integrity and records upstream release v5.4.0 / commit prefix `c64a1ed`, while the artifact metadata source hash matches the locked package source. The two root external token rows and Base external Timelock row carry source commits. This is not a missing source identity; keep the Monad package dependency closure caveat limited to absent Foundry test/dependency pinning and live runtime/role qualification. No tests run.


Queue item 9 appeal/escalation exclusion trace (2026-11-21): exact SEW Monad source confirms the public `escalateDispute` and `appealDispute` entrypoints share `_appealDispute`; the selected default module returns an all-zero appeal quote and false/zero for legacy escalation, so the quote path reverts `EscalationNotAllowed`. Custom-resolver workflows fail earlier with `AppealsUnsupportedForCustomResolver`. The pinned test suite asserts `escalateDispute` rejection but has no direct `appealDispute` regression. Added concrete unsupported behavior and test boundary to report and EscrowVault/DefaultResolutionModule crosswalk rows. Keep the operation explicitly excluded; no tests run. Queue item 9 remains open.


Queue item 9 follow-up (2026-11-21): exact SEW 0.1.1 trace confirms `partialRelease` credits recipient pull claims while the escrow remains PENDING, and `withdrawEscrow` allows those claims to be withdrawn before terminal settlement. Existing checked-in tests cover pending withdrawal and partial release then cancellation, but not partial release followed by dispute and terminal resolution/refund plus claim withdrawal. Recorded source/test hashes and the distinct matrix versus cross-lifecycle coverage gaps in the report and Monad EscrowVault crosswalk row. Source tests inspected only; no tests run. Operation disposition and rehearsal alignment remain open.


Queue item 9 mutual-split follow-up (2026-11-21): exact SEW 0.1.1 source confirms mutual split is a reachable settlement path in PENDING/DISPUTED state: counterparty acceptance before expiry transitions RESOLVED and creates pull claims, while prior partial release and a pending resolver settlement block acceptance. Either participant may propose/replace; proposer or guardian may cancel. Added source/test references and the unresolved operation disposition to the report and Monad vault crosswalk. MutualSplit test source inspected only; no tests run. This remains an operation/rehearsal approval gap, not an established contract exploit.


Queue item 9 fee-withdrawal follow-up (2026-11-21): exact SEW 0.1.1 `withdrawFees(token)` is `ROLE_FEE_RECIPIENT`-gated, clears the full token fee ledger before SafeERC20 transfer to the configured fee address, and runs under nonReentrant. The Monad candidate leaves that role identity unresolved; a local rehearsal call does not qualify testnet authority. Added operation-specific actor/destination/token/postcondition requirements and source/test references to report and vault crosswalk. Test source inspected only; no tests run. Queue item 9 remains open.


Queue item 9 appeal-claim surface follow-up (2026-11-21): exact SEW 0.1.1 source shows bond protocol fee and excess-ETH claims are only credited in the successful `_appealDispute` path. The selected default module returns a zero quote, causing escalation to revert before bond transfer or claim credit; caller-bound claim withdrawals therefore have no selected public accrual path in this composition. Recorded code hashes and conditional exclusion in report and vault crosswalk. No tests run. Re-review if resolver/appeal composition changes; queue item 9 remains open.


Queue item 9 resolver-mutation continuation (2026-11-21): exact 0.1.1 source distinguishes seven-day registry queue/activation from immediate `EscrowConfiguration.setResolutionModule`, guarded by ROLE_ADMIN_CONTRACT. `_getResolutionModule` consults the direct fallback only when workflow snapshot/current registry module is zero; it cannot replace an active registry default, but can affect an uninitialized-registry window and zero-snapshot workflows. The Monad role matrix omits ROLE_ADMIN_CONTRACT and rehearsal schedule/execute entries lack target calldata, so role and delay policy remain unresolved. Added exact source hashes and conditional scope to report/crosswalk; no target-chain bypass inferred. No tests run. Queue item 9 remains open.


Queue item 1 PRF registry continuation (2026-11-21): exact 0.2.0 registry source confirms Governor-only, unsealed-only register/activate/deactivate; sealing recomputes all verifier identity/schema fields and permanently disables mutation. The admission test covers setup/seal/root matching but no dedicated registry or governance-path/post-seal regression exists at the pin. Added the test source reference and scope limitation to the three root registry crosswalk rows and report. Test source inspected only; no tests run. This does not cure the configured Governor-versus-Timelock caller mismatch; queue item 1 remains open.


Queue item 2 V1 reserve method-surface review (2026-11-21): exact 0.2.0 source maps permissionless deposit/expiry/funding against application-authority reservation, binding, locking, operation-creation and cancellation methods. Deposit/fund token deltas are checked; capital lock snapshots allocator and available amount. The existing reserve suite covers reservation accounting and expiry-first but lacks per-method unauthorized-caller coverage and funding-first-after-deadline. Updated crosswalk/report; this adds no new exploit claim and retains the existing Medium funding/recovery defect plus unresolved deadline-policy race. Tests inspected only in this continuation. Queue item 2 remains open for full source, lifecycle, artifact and dependency closure.


Queue item 3 permissionless registration coverage check (2026-11-21): exact V2 ratification controller confirms `registerPrepared` only changes local None to Prepared after checking upstream Prepared state; funding/refund remain execution-caller gated. The exact checked-in suite lacks an unrelated-caller pre-registration followed by authorized dispatch regression, and the selected profile still has no dispatcher or execution-caller bind. Recorded this test/integration boundary in report and crosswalk; no tests run. Queue item 3 remains open.


Queue items 4–5 entitlement allocator follow-up (2026-11-21): exact 0.4.0 and 0.4.2 allocator sources store and bind `residualRecipient` but never use it to gate a beneficiary or pay a residual; the exact guest requires positive claim rows to total all reserve availability and also does not compare claim beneficiaries to that prepared field. Both selected withdrawal fixtures use `0xD00D` as residual recipient while paying the full 4+6 amount to other beneficiaries. No shortage is established, but product semantics are ambiguous. Recorded hashes and a conditional semantics disposition on both allocator rows and report. Tests inspected, not run. Resolve the field’s intended meaning and add an aligned regression before closing either source review.


Queue item 8 BondTokenRegistry policy scope continuation (2026-11-21): exact 0.2.0 source shows `bondAssetFixed=true` makes `_bondAsset` bypass registry acceptance and use the config token directly; Timelock-only config publishing accepts that token without allowlist validation. The selected initial config leaves fixed mode false, and the local plan shows no fixed-mode use. Whitelist tests do not exercise this route. Added as a conditional governance policy exception alongside the existing cross-queue invariant finding; decide whether it is intentional and qualify exact token identity. No tests run. Queue item 8 remains open.

Queue item 8 BondLedger recovery-surface confirmation (2026-11-21): exact API inventory confirms BondLedger has no administrative pending-position settlement method; settlement requires the authorized original operator and claims require a settled claimable balance. The facade forfeiture hook is escrow-only, with no selected generic vault call to invoke it after DRM finality. Restoring roles/pointers after terminalization therefore does not provide an ordinary retry. This confirms the existing conditional cleanup finding; no new separate finding. Sources inspected at exact pin, no tests run.

Queue item 8 mutual-split cleanup continuation (2026-11-21): exact SEW 0.2.0 source confirms mutual close marks the DRM dispute Final before its caught BondLedger cleanup hook. The escrow ignores close-call failure and attempts a second finalization, which cannot retry a hook failure after Final state; it can still resolve the split and create claims. The checked-in `MutualSplit.t.sol` uses `DefaultResolutionModule`, not the selected BondLedger facade, and does not cover pending appeal-bond cleanup. Added as confirmation of the existing conditional terminal-bond cleanup finding in the report; no tests run. Queue item 8 remains open.

Queue item 9 Circle source recency check (2026-11-21): Circle's official releases page lists the already reviewed `release-2026-08-12T202509` (`fc85788`) as the latest release. This does not update Base Sepolia proxy implementation/admin or token role observations; those remain open pending fresh target-chain evidence. The report now distinguishes upstream source recency from deployed-runtime qualification.

Queue item 9 exact mutable-ABI reconciliation (2026-11-21): extracted state-changing function names from all seven selected Monad 0.1.1 artifact ABIs and verified each artifact SHA-256 against its crosswalk row. Updated row evidence to map the seven user-operation labels/exclusions to concrete EscrowVault calls and enumerate remaining unscoped claim, split, partial-release, fee, recovery, configuration, registry, resolver, and Timelock methods. The accounting library and default release strategy have no state-changing ABI; Timelock token receiver callbacks are not governance actions. This is ABI-surface evidence only, not runtime reachability or authority qualification. Queue item 9 remains open for approved actor/role/postcondition mapping, testnet runtime/proxy verification, and current deployment readiness.

Queue item 9 constructor-role binding continuation (2026-11-21): exact 0.1.1 source review found the candidate's constructor role effects are not captured by its deployment-order-only profile or null constructor-binding crosswalk rows. EscrowVault gives the deployer DEFAULT_ADMIN_ROLE and ROLE_TIMELOCK; creation policy and module registry grant both roles to their constructor-supplied owner/admin; DefaultResolutionModule grants only DEFAULT_ADMIN_ROLE although `setResolver` needs ROLE_TIMELOCK. Local rehearsal role selectors omit arguments and do not prove candidate role state. Added the conditional Medium authority-model gap and exact source hashes to report and crosswalk. No tests run; queue item 9 remains open pending constructor values and verified role handoff/postconditions.

Queue item 9 Timelock dependency-test review (2026-11-21): inspected the exact upstream OpenZeppelin Contracts v5.4.0 `test/governance/TimelockController.test.js` source (GitHub blob `08410d46081652357732d0e0e97e4d7d5069c399`). It covers role setup/authorization, minimum delay, simple and batch scheduling/execution, cancellation, scheduled delay changes, predecessor ordering, reentrancy and failed target calls. Added the pinned upstream test reference to the Timelock crosswalk row. Source inspected, not run; it does not qualify this candidate's constructor arguments or role handoff. Queue item 9 remains open.

Queue item 9 Circle dependency test review (2026-11-21): inspected five upstream test files at the exact `stablecoin-evm@fc85788bc7c23cefe3df1a757133048bfddadeaa` pin: proxy positive/negative, Pausable, FiatToken positive, and V2.2. They cover proxy admin/upgrade constraints, initialization, pause/unpause, transfer/transferFrom, blacklist, minter/owner, and V2.2 initialization/blacklist behavior. Added exact upstream file paths and GitHub blob IDs to the external-dependency row and report. Tests were inspected, not run; source tests do not qualify live proxy parity or authority custody. Queue item 9 remains open.

Queue item 9 Circle test-coverage precision follow-up (2026-11-21): corrected the dependency test summary after inspecting exact test names/bodies. The pinned negative proxy test rejects the zero-address implementation, but does not directly exercise a nonzero EOA/no-code implementation even though the source checks code presence. Report and external-dependency crosswalk now distinguish those cases. This is an adversarial test-coverage gap, not evidence the source accepts no-code implementations. No tests run.

Shared Timelock test-scope follow-up (2026-11-21): exact OpenZeppelin v5.4.0 source permits open execution when `EXECUTOR_ROLE` is granted to address(0), through `onlyRoleOrOpenRole` on `execute` and `executeBatch` (source lines 146, 363, 390). Upstream tests cover rejection of non-executors but have no explicit open-executor case. Open execution still respects scheduled readiness/delay; each selected profile must decide whether to configure it. Added this feature/test boundary to all selected Timelock crosswalk rows and the report. Tests inspected, not run.

Queue item 1 PRF verifier-root test boundary (2026-11-21): exact 0.2.0 `PrfConfigurationAuthorizationConformance.t.sol` covers direct EOA/authority-adapter registry mutation rejection and sealed-state mutation denial. Both it and `PrfStatementAdmission.t.sol` derive fixture roots by calling `PrfVerifierRegistry.computeCanonicalRoot`; `test_CanonicalRootMatchesRegistry` only checks on-chain self-consistency. This 2026-11-21 finding was withdrawn on 2026-11-26 after exact-source reinspection: the pinned Clojure function includes publicValuesSchema and its existing golden test pins the same nonempty root as the independent byte-level calculation. The earlier 0x1e0fac… value omitted the field due to a review-calculation error. The EVM tests remain self-consistent rather than cross-language; the producer namespace is available in PRF integration revision `85983ba2766908d8c68792b090fcfafb378ea468`, but `--prf-root` revision selection/verification remains open. Exact source/test hashes and correction are recorded in the report. No tests were run in the correction increment; queue item 1 remains open for the namespace/liveness issue and complete registry review.

Readiness refresh (2026-11-21): reran the five repository profile/authority validators. `validate:base-sepolia-entitlement-profile` reports integrity `VALID`, deployment `BLOCKED`, with the same 12 explicit readiness blockers. `validate:base-sepolia-authority-policy`, `validate:sew-core-profile`, `validate:monad-sew-core-profile`, and `validate:pro-95-base-sepolia-demo` each exit 0 and report `VALID / BLOCKED`. These are current repository-input checks, not live chain observations, source tests, protocol-owner approvals, or deployment qualification; profile statuses remain unchanged. No tests were run.


Queue item 4 exact guest build retry (2026-11-21): retried `cargo prove build --locked -p source-bound-entitlement-sp1-program` from the selected coprocessor checkout. Cargo failed during `cargo metadata`, before compilation, because its default Cargo home is read-only and it could not create the pinned `prf-canonical` Git dependency cache under `/home/user/.cargo/git/db/`. A second retry with `CARGO_HOME=/tmp/prf-cargo-build-review` and Cargo offline mode also stopped during metadata resolution because the pinned `prf-canonical` Git dependency was absent from the cache. The isolated workspace has no existing Cargo registry/Git cache or target ELF output. Neither attempt confirms or explains the 0900f138/636330de ELF mismatch; no VKey was produced. Retry only in a writable, dependency-complete environment pinned to an immutable toolchain, then compare ELF/VKey and execute a profile-matching proof.


Queue item 5 Base reserve/allocator composition refinement (2026-11-21): exact PRF 0.4.0 source hash checks in `/home/user/Code/.workspaces/source-review-prf-v040` matched the crosswalk reserve (`91a22512…`), allocator (`6a378e73…`), assurance (`57651958…`) and entitlement ratification controller (`611ce14f…`) evidence. The constructor-set application authority can call both reserve funding functions before `bindRatificationAuthority`; it can also call the reserve's `activateEntitlement` before binding, which forwards to allocator activation after comparing only caller-supplied representation root/count/total. The selected allocator verifies table membership and, depending on live proof mode, allocation proof against the roots stored at creation; those checks do not authenticate a source-bound admission receipt. This extends the pre-binding issue from a funding bypass to a conditional arbitrary-root claim path for that privileged actor. The exact 0.4.0 reserve suite has no `ratifyAndFundEntitlement` or `activateEntitlement` test; its pre-binding case covers only the legacy `ratifyAndFund` route. No test was run in this review continuation. Keep the profile blocked and require an unbound rejection on both funding routes, authorized controller identity binding, and an adversarial composed regression through activation/claim before disposition.


Queue item 7 pre-activation resolution trace (2026-11-21, corrected after call-path recheck): exact SEW 0.1.2 source confirms the local creation window creates permanent zero resolution snapshots, but this alone does not prevent all later resolution. If `raiseDispute` occurs before activation, no resolver is selected and the escrow stores zero; `_isAuthorizedDisputeResolver` later consults only the zero snapshot when the stored resolver is zero, so the dispute cannot be normally resolved after activation and reaches only the configured timeout refund. If `raiseDispute` occurs after activation, `SewCoreVault._getResolutionModule` supplies the current module, which selects/stores its resolver; the selected `DefaultResolutionModule` has no-op initialization/finalization hooks, so ordinary resolution remains available. These early escrows still do not pin a module and later calls can follow the current registry fallback. `ModuleSnapshotRaceCondition.t.sol` (SHA-256 `c0c72c83b93aea4e824242dccb79c2ca2ae42281d22a53282c8d1e97ae252119`) covers a populated release snapshot only. Exact source hashes: BaseEscrow `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; SewCoreVault `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`; EscrowDisputeLogic `53a149d859657b6bc209b7d73e72b5454d20760ea7a935b91e69ad9417da03a6`; DisputeInitializationLibrary `803eed728473fb2a4ffac8380007e09c6ef58bfbb309e8d115def1ea48691693`; ModuleGetterLibrary `79a75045a5fd6f61805d5ff6441a91a35f9bb10143f8106d45abef1fc43827dc`. A temporary exact-source regression passed 1/1 but used shared unpinned `forge-std`; see the verification note below. Item 7 remains open.

Queue item 8 bond-token registry sequence recheck (2026-11-21): re-read exact 0.2.0 `BondTokenRegistry.sol` and `BondTokenWhitelist.t.sol`. Both activation orders are reachable after independent queueing: activate default then remove, or remove then activate default. Queue-time default-removal checks are not repeated at activation; default selection is not revalidated either. The pinned test `test_CannotRemoveDefaultToken` checks only direct removal of the current default and does not cover either two-queue ordering. The selected DRM quotes that fallback, but the BondLedger-backed facade rejects the appeal when its asset differs from the escrow token recorded at dispute opening. This is a governance-controlled accepted-set invariant and appeal-liveness failure, not successful collection of the fallback token or a public token-selection path. Source SHA-256: registry `f18771da7e82a7ee4a937c1d742df0a8964dbfb3c37b1c45221784f5a81420a2`; test `7304e1776e8ac555958700f6341b64f809071354524adfd1d19b2fc46d3f12ee`; DRM `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`. Tests inspected, not run. Item 8 remains open.


Queue item 9 pause/source release-boundary confirmation (2026-11-21, superseded after correction-to-correction): exact pinned 0.1.1 source is at `6138a9fddf953cd5f651f6367c35cc9410592fd7`, not the newer workspace `@` (`63cfbc0e1a63e49e5664dfcb15182e537cca8b30`). The pinned `BaseEscrow.raiseDispute` and appeal path both call `_requireNotPaused`; the workspace head’s split `EscrowDisputes` path was not selected by this profile. This corrects the prior claim that disputes remain callable. Retain the original pause-policy mismatch and exact pinned hashes in the report and crosswalk. `PauseLocking.t.sol` remains hard-disabled and fixture-defective; the later temporary exact-source regression is recorded in the verification continuation. No checked-in test was changed.

Queue item 8 appeal-mutator authorization recheck (2026-11-22): exact SEW 0.2.0 source pin `633baec2c951476483b5469e4d6f6e72f16a0463`; `DecentralizedResolutionModule.executeEscalation` and `executeEscalationWithQuote` omit registered-caller and caller/target binding, allowing an unregistered EOA to mutate round/resolver/deadline state without participant authorization or bond recording. The checked-in `AppealAuthoritativePath.t.sol` stale-quote case calls as the registered escrow and has no unauthorized-caller regression (test SHA-256 `64af63df059fdbd992ef272ce621f9053a7b14bcfd0c47a81add76dfa4a70a3e`). A temporary exact-source regression passed 31/31 under Foundry 1.7.1 / solc 0.8.37; it confirmed round advancement without a bond, successor quote invalidation, and participant appeal revert. The temporary test was removed; Forge Standard Library was supplied through a review symlink and was not independently requalified. It did not assert vault resolver/pending-settlement postconditions or exercise a registered cross-escrow attacker. DRM SHA-256 `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`. Queue item 8 remains open for remediation/independent disposition, checked-in negative regressions including cross-escrow and vault-state assertions, terminal-cleanup cases, remaining lifecycle/test closure, and profile/approval closure.

Queue item 8 forfeiture-status API precision (2026-11-21): exact SEW 0.2.0 `BondLedger._settleBond` writes `SETTLED` for every settlement kind; `BondStatus.FORFEITED` is unused. `BondSettled` carries `SettlementKind` only in the event. The `getDispositionCauseType` getter is not a universal replacement because no-eligible-resolver forfeiture is classified as `RULING_OUTCOME`, matching ordinary payout/refund. `getSettlementAllocations` exposes the facade sentinel recipient, so this is a narrow observability/API-clarity issue rather than absence of all forensic state. Existing `test_settleBond_forfeitMovesToReserve` checks the aggregate reserve, not per-position status or getter-level classification. No tests run. The report finding is narrowed accordingly; item 8 remains open for owner/API disposition and broader lifecycle closure.

Queue item 7 Base Sepolia live-state refresh (2026-11-21): added reusable read-only two-provider observers for the existing Governor/token/Timelock and Circle USDC. At governance block 61842329, both providers agree on Governor getters, quorum/threshold, runtime hashes, 172800-second Timelock delay and proposer/canceller/self-admin/open-executor roles. The token owner now delegates 999,992,120 SEW to `0xE6cCa71447dE25560a3Deea43b06Ab323d557423`; the delegate's prior-block checkpoint is above threshold/quorum and represents 99.999212% of supply. This supersedes the October zero-delegation observation for current liveness, but owner intent, delegate identity/key custody and concentration approval remain unresolved. USDC identity/runtime/pause values agree at block 61842120 and match the October result; live proxy admin, actor balances/allowances and exact selected-source parity remain open. Saved observations to `config/sew-core/observations/base-sepolia-governance-wiring-20261121.json` and `base-sepolia-usdc-read-20261121.json`; updated the profile, crosswalk, report, README and validator inputs. Read-only calls only; no transactions sent and no tests run. Queue item 7 remains open.

Queue item 8 exact-pinned test continuation (2026-11-21): the selected 0.2.0
core suites were rerun in a JJ workspace at `633baec2c951476483b5469e4d6f6e72f16a0463`
with the exact Forge Standard Library and Halmos source trees declared by the
pinned dependency-fetch script; all 34 fetched `src/` files matched commit-tree
blob hashes. OpenZeppelin 5.4.0 came from the lock-integrity-matching package.
`forge test --offline --match-path 'test/foundry/core/*.t.sol'
--no-match-path '*disabled*' --summary` completed 62 suites: 626 passed, 0
failed, 3 skipped. The matching selected module unit and BondLedger runs
completed 6 suites: 73 passed, 0 failed, 0 skipped. These close the previous
dependency-identity uncertainty for those source paths only. Halmos symbolic
checks remain unverified: the Python CLI is unavailable and no Python requirements
or lock file pins its version. The broader
full-repository run compiled but produced no summary; it was stopped with
SIGINT (exit 130) and is not counted as evidence.

The broader selected 0.2.0 module run initially completed 43 suites (482
passed, 5 failed, 1 skipped); all five failures were in
`DirectResolutionConfigSelection.integration.t.sol`. A temporary-only edit
to the exact-pinned fixture moved `SettingsValidationLibrary.getDefaultSettings()`
ahead of the one-shot prank/revert/event expectations. That suite then passed
6/6, and the broader module and BondLedger selection completed all 43 suites
with exit code 0. This confirms a test-harness ordering defect, not a
demonstrated source runtime bypass. The checked-in pinned test remains stale,
so CI will still fail until the test correction is made upstream. No profile
status changes; evidence and exact test hash are recorded in the report.

Additional queue item 8 trace: exact-pinned `PartialRelease.t.sol` passes
16/16. Its source confirms a partial recipient claim can be withdrawn while
the escrow is PENDING; subsequent dispute resolution/refund only settles the
remaining `amountAfterFee - amountReleased`, with no clawback of the earlier
claim. This is not a demonstrated duplicate payout, but operation policy and
dispute minimum semantics must account for the already-paid amount. There is
no checked-in partial-release + dispute + resolver terminal outcome/timeout
regression. Keep that cross-feature case open; exact source/test hashes and
the bounded conclusion are in the report and EscrowVault crosswalk row.

Queue item 8 pause follow-up at the exact 0.2.0 pin: the test is skipped by
`RUN_PAUSE_TESTS=false`, and its fixture is also missing the selected
registry's required escrow registration. A temporary-only enable/fixture
repair ran 16 tests, 13 passed and 3 stale max-cycle/reset expectations
failed. The passing dispute test confirms pause blocks `raiseDispute`; source
also blocks appeal escalation while paused although NatSpec says existing
disputes remain available. Release/refund/withdraw remain available subject
to their own rules. Keep owner disposition and selected-release pause tests
open. Full evidence and hashes are in the report and EscrowVault row.

Queue item 8 BondTokenRegistry cross-queue regression verification (2026-11-21): in a disposable workspace based on exact SEW 0.2.0 pin `633baec2c951476483b5469e4d6f6e72f16a0463`, a temporary regression with test SHA-256 `eb6cdaa62024c28d7765fcf36d0c36303644a7b4e643fc524cd92d4d3e76c00a` passed 1/1 on Foundry 1.7.1 / solc 0.8.37. It queued default selection and whitelist removal independently, activated both after their delays, confirmed the removed token remained the default, and confirmed an unsupported escrow token quotes that fallback. The temporary test was removed; the checked-in test remains unchanged with SHA-256 `7304e1776e8ac555958700f6341b64f809071354524adfd1d19b2fc46d3f12ee`. This verifies the registry state/quote path only; full appeal collection remains covered by source tracing rather than this regression. Queue item 8 remains open.

Queue item 8 timeout-after-appeal regression verification (2026-11-21): a temporary full-composition test in a disposable exact-pin source workspace (test SHA-256 `cd447b5d8213bdebe19ef596439ebb83491f011693e4157c046be7832b9fa932`) passed 1/1 with Foundry 1.7.1 / solc 0.8.37. It used the selected vault, DRM and BondLedger-backed incentive facade; after a round-one appeal bond was posted and the 90-day timeout elapsed, the escrow was REFUNDED while the BondLedger position remained PENDING with no claimable balance and one pending operator liability. The temporary test was removed and the checked-in `AppealAuthoritativePath.t.sol` remains at SHA-256 `64af63df059fdbd992ef272ce621f9053a7b14bcfd0c47a81add76dfa4a70a3e`. This verifies the lifecycle but does not add checked-in coverage; queue item 8 remains open.

Queue item 7 pre-activation resolution regression verification (2026-11-21): a temporary test in a disposable Jujutsu workspace at selected source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` (test SHA-256 `20f9d8042f05511a6fd3687b7cad0aba25d5c693f6a77305f50e590ee716fc56`) passed 1/1 with Foundry 1.7.1 / solc 0.8.37. It created an escrow before activation, verified normal release reverted while RELEASE was unavailable, disputed it before RESOLUTION activation, observed zero snapshot/resolver, activated both modules, verified the assigned resolver remained unauthorized, and reached the 90-day timeout refund. The temporary test was removed; the JJ workspace is clean. OpenZeppelin 5.4.0 matched `pnpm-lock.yaml`; the shared `forge-std` dependency was not independently pinned. This evidence does not close the checked-in test gap or release-dependency qualification. Queue item 7 remains open.

Readiness validator rerun (2026-11-21): the installed `./node_modules/.bin/ts-node` was invoked directly for the Base Entitlement, Base authority policy, SEW core, Monad SEW core and PRO-95 profile validators. All five exited 0 and reported `VALID / BLOCKED`; the Base Entitlement profile reports the same 12 readiness blockers. Calling the corresponding `pnpm run` scripts first failed before validation because this environment's pnpm wrapper could not open its SQLite store and attempted a network version fetch; direct invocation avoided that wrapper failure. These are repository-input validations only, not external-state, source-test, approval or deployment evidence. Crosswalk status remains 9 BLOCKED, 2 IN_REVIEW, and 1 BLOCKED_CANDIDATE_INVENTORY_ONLY; no profile is PASS.


Queue item 9 exact-source pause regression (2026-11-21): in disposable JJ
workspace `/tmp/sew011-review-src` at `6138a9fddf953cd5f651f6367c35cc9410592fd7`,
`PauseLocking.t.sol` failed setup because it omitted
`registerEscrowContract(address(escrow))`; the suite is also disabled by
`TestConfig.RUN_PAUSE_TESTS=false`. After temporary enablement and fixture
registration, `test_AllCriticalFunctionsRespectPauseDuration` passed 1/1 and
confirmed pause blocks `raiseDispute`. The exact selected source and checked-in
test hashes, repaired temporary test hash, dependency caveat, and cleanup are
recorded in the report and EscrowVault crosswalk row. Source tree was restored
clean. This is bounded execution evidence only: checked-in test repair,
appeal-path execution, policy/NatSpec alignment, and owner disposition remain
open.


Queue item 7 SEW 0.1.2 Governor historical analytics continuation (2026-11-21):
re-read exact source and test at pin
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea`. `getCirculatingSupply(pastBlock)`
uses `getPastVotes(addr, blockNumber)` as if delegate voting power were the
listed holder's token balance, and iterates the current
`nonCirculatingAddressesList`, not its historical membership. Delegation away,
incoming delegation, or later Timelock add/remove actions therefore make the
reported historical circulating supply inaccurate or retroactively mutable.
The test self-delegates the listed holder and does not cover these cases. Exact
source/test hashes and bounded severity are recorded in the report and Governor
external-dependency crosswalk row. This is a conditional reporting/data
integrity issue, not a quorum path; current Base list state and runtime/source
identity remain unverified. No tests run in this continuation.


Queue item 7 resolver-mode policy correction (2026-11-21): exact 0.1.2
`DefaultResolutionModule` permits any nonzero resolver address; its resolver
entrypoint is the caller authority, and `DisputeInitializationLibrary` skips
callbacks for addresses with no code. The pinned `BaseEscrowComprehensive.t.sol`
uses `address(0x1234)` as the module default and has dispute resolver settlement
cases from that EOA. This confirms contract code is not an inherent default
resolver requirement. The previous report/crosswalk wording requiring a
code-bearing resolver was too strong; it now asks for approval of resolver
identity and custody model, with runtime/interface checks conditional on an
approved contract-resolver policy. Test source SHA-256
`8cf3ba8ad5dce44e1030f337854413dff74040f0e6cb368cd106299b6f8b8581`; inspected,
not run in this continuation. Base profile still has no approved resolver
identity or custody evidence.


Queue item 8 mutual-split cleanup trigger confirmation (2026-11-21): the
conditional failure path has a concrete selected trigger. With a pending appeal
bond, the Timelock (BondLedger DEFAULT_ADMIN_ROLE and ROLE_TIMELOCK holder) can
call inherited `revokeRole(AUTHORIZED_CALLER, facade)`, bypassing
`removeAuthorizedCaller`'s `pendingBondsByOperator` guard. On disputed
`acceptSplit`, the facade's `onDisputeFinalized` then fails BondLedger's
`onlyAuthorized` check; DRM catches it after setting status Final and the vault
still creates terminal split claims. Regranting the role later cannot rerun the
hook after Final, and no selected vault method exposes the facade-only
forfeit call. Exact source traces are recorded in the report: BondLedger
`0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`, DRM
`7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`, and
EscrowOptionalSplits
`2b99b8d4bda90553e4b1992e4009b7903d68c2d7bb0054f539d8887431b868fc`. This
strengthens the existing privileged role-revocation/terminal-cleanup finding;
no new test was run. Item 8 remains open for atomic or retryable cleanup,
regression coverage, and independent disposition.


Queue item 7 SEW Base governance runtime/source comparison (2026-11-21):
compared the current two-provider runtime observation at block 61842329 with
selected SEW 0.1.2 fixture artifact byte strings. Observed/fixture runtime byte
lengths are SewToken 7,171/7,293, GovGovernor 13,938/14,098, and Timelock
5,377/5,451. These size differences prove none of the three observed runtime
strings is byte-identical to its selected fixture artifact. Runtime hashes are
retained in the observation/crosswalk. Raw hash differences are not treated as
source mismatches because constructor immutables can affect deployed hashes;
provenance and compiler settings for the deployed code remain unresolved. Added
an explicit profile readiness blocker and updated the report/crosswalk. No chain
transactions or tests were run. Queue item 7 remains open.


Queue item 7 Base existing-governance bytecode retrieval attempt (2026-11-21):
attempted `cast code` for the existing SewToken at block 61842329 from both
Base public RPC (`https://sepolia.base.org`) and PublicNode
(`https://base-sepolia-rpc.publicnode.com`); each failed DNS resolution before
request execution. The Blockscout smart-contract API could not be read by the
web tool. Thus the retained two-provider observation supplies runtime sizes and
hashes, but not raw runtime bytes for immutable-normalized comparison. This does
not change the byte-length mismatch evidence or prove deployed source identity.
Retry bytecode retrieval in an environment with reachable RPC, then compare all
three code blobs with the selected builds while normalizing immutables and
metadata. Queue item 7 remains open.


PRF 0.4.2 entitlement verifier identity runtime recheck (2026-11-22): at exact allocator/adapter source revision `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, a temporary regression using the checked-in code-bearing no-op verifier mock passed 1/1. Arbitrary proof bytes `0xdeadbeef` and valid public values with a matching statement root were accepted by `PrfSourceBoundEntitlementVerifierAdapterV1.verifyStatementProof`. This verifies the privileged code-bearing wrong-verifier bypass path; it does not establish a live misbinding or proof bypass in the selected profile. A separate nonzero EOA/no-code binding reverted at the typed verifier call under solc 0.8.33, so that subcase is liveness-only. Temporary test SHA-256 `607e498e3e428312527a4de6b19d8c4eac94268ae1e2af4456c3abcfaee1c93d`; Foundry 1.7.1 / solc 0.8.33. The selected source/test hashes remained unchanged and the temporary workspace was removed. Dependency submodule commit identities were not independently requalified.

PRF 0.2.0 V2 statement-adapter verifier identity probe (2026-11-22): exact selected adapter source SHA-256 `5dee1455744847291aaa4cba8dc4382530f496c7dd616080486fee7334d2927b` and checked-in test SHA-256 `a73aa9a9069c0cbd06fece4f7eb46d1fb8df32bef30060e4d8b314f0b443c41d` were confirmed in the 0.2.0 source workspace. A temporary test using the checked-in code-bearing `V2MockSP1Verifier` accepted arbitrary proof bytes `0xdeadbeef` with valid six-word public values and matching allocation root (1/1; Foundry 1.7.1 / solc 0.8.33; temporary test SHA-256 `607e498e3e428312527a4de6b19d8c4eac94268ae1e2af4456c3abcfaee1c93d`). This is privileged wrong-verifier misbinding risk, not a bypass of a correctly functioning SP1 verifier or evidence of live misbinding. The adapter's checked-in suite tests decoding/golden values but not proof verification with the no-op mock. Add verifier code/identity pinning and checked-in rejection coverage; artifact dirty-source provenance and dependency closure remain open. Temporary workspace removed; selected source/test bytes unchanged. Queue item 3 remains open.

PRF 0.2.0 V1 reserve focused suite rerun (2026-11-22): exact `source-review-prf-v020` `OnchainShortfallReserveV1.t.sol` passed 17/17 under Foundry 1.7.1. Reserve source SHA-256 remains `59b4d2754ef3dc25c17bc7d3738730c50c22e4d12e5219eb314291ce51367d7c`; checked-in test SHA-256 `9451769a162ad9a8cd1009ed0ef6e64a62297bef3779aa4dad2ba673a493f7df`. The suite still covers expiry-first at the deadline but not funding-first after the deadline, nor unauthorized callers across every authority-only method. Source inspection confirms `fundOperation` has no deadline check, so after the stored deadline funding and expiry race; if funding wins, the already documented selected V1 controller lifecycle leaves funds stranded. This does not resolve the lifecycle or deadline-policy findings, nor qualify dependencies/artifact provenance. Queue item 2 remains open.

PRF 0.2.0 V1 funded-state regression (2026-11-22): at selected source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary exact-source test passed 1/1 under Foundry 1.7.1 / solc 0.8.33. After lock, allocator-operation creation and permissionless funding, reserve activation reverted `InvalidOperation`; authority cancellation and post-deadline expiry reverted `CannotCancelFunded`; 90 tokens remained in the allocator while the reserve operation remained `Funded`. Temporary test SHA-256 `5ec650a014fa21a8067529ac74638eb63684a9b895a444b156adadf77a0345de`; checked-in source and test bytes unchanged. This directly verifies the selected reserve API's funded-state dead end and strengthens the existing Medium V1 lifecycle blocker. Dependency gitlink identity was not independently requalified. Queue item 2 remains open.

PRF entitlement guest build retry (2026-11-22): exact coprocessor workspace still has the pinned `prf-canonical-codec` Git dependency missing from Cargo's cache. `cargo prove build --locked -p source-bound-entitlement-sp1-program` first failed because the default Cargo home is read-only; rerunning with `CARGO_HOME=/tmp/protocol-review-cargo-home` failed after GitHub DNS resolution failed while fetching revision `5e2b520feca812b049ba397b7b3681963c66a48c`. Neither attempt reached guest compilation. Environment tool versions observed: `cargo-prove sp1 (8252c29, 2026-06-25)` and `rustc +succinct 1.94.0-dev`; these remain unpinned environment evidence. No ELF/VKey result was produced, so the prior mismatch and identity blocker remain unresolved. Queue item 4 remains open.


SEW full-appeal timeout lifecycle exact-source regression (2026-11-22): selected source pin `633baec2c951476483b5469e4d6f6e72f16a0463`. Checked-in suites passed `AppealAuthoritativePath.t.sol` 30/30, `BondLedger.t.sol` 25/25, and `BondLedgerDifferential.t.sol` 11/11 under Foundry 1.7.1 / solc 0.8.37. Two temporary exact-source regressions passed: after appeal, round-1 resolver timeout cannot use `forceProgress` because status stays `Decided`, and the round-1 BondLedger position remains `PENDING`; after the selected 7-day timeout fixture elapses (configured deployment cutoff: 90 days), `resolveDisputeByTimeout` refunds the escrow but leaves the position `PENDING` and operator pending count at one. Temporary combined test SHA-256 `ce5c15ebefbe0c6c5866c1f2e251b05d1a3d6b59300745cf503e721007dffa3e`; test source restored to selected hash `957c1468077c95f43dbc878ba431a363eccb609369a5ca6e9d0a98dfc3c964fb`. OpenZeppelin 5.4.0 matched selected pnpm lock; shared `forge-std` revision was not independently pinned; Halmos tests excluded due absent submodule. This verifies existing liveness and terminal cleanup findings, but not dependency-qualified release evidence. Queue item 8 remains open.


PRF Base 0.4.0 allocator and entitlement representation focused tests (2026-11-22): exact selected source/test copies passed `ProductionProRataAllocatorV2.t.sol` 3/3, `ProductionProRataAllocatorV2Withdrawal.t.sol` 6/6, and `CommittedImmutableEntitlementRepresentationV1.t.sol` 4/4 using Foundry 1.7.1 / solc 0.8.33. OpenZeppelin 5.7.0 was linked at the exact `foundry.lock` revision `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`; the selected workspace dependency itself did not match, so tests ran in a disposable source copy. Shared `forge-std` was unpinned. The test set covers claim proof mode, table and allocation opening mutations/replay, exact funding/rollback, and representation logical-root invariants; it does not qualify configured guest proof identity, all cross-contract governance/ratification paths, live Base state, or the remaining external dependency graph. Source/test hashes and scope are in the report and allocator crosswalk row. Queue item 5 remains open.

SEW Monad 0.1.1 fee-withdrawal suite continuation (2026-11-22): at exact
source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`,
`FeeScenarioFlows.t.sol` passed 3/3 with Foundry 1.7.1 / solc 0.8.37. The
purchase/refund cases explicitly grant `ROLE_FEE_RECIPIENT` to the DAO test
actor, withdraw accumulated escrow fees, and assert the vault fee ledger is
zero and the treasury receives the exact amount. The third case is a
BondCollector appeal-bond event and does not qualify a profile-excluded
feature. OpenZeppelin 5.4.0 was lock-matched; shared `forge-std` was not
independently pinned. The profile still lacks an approved testnet fee actor,
token scope, destination assertion, and operation inclusion/exclusion
postcondition. Queue item 9 remains open.

Queue item 1 PRF 0.2.0 verifier misbinding probe (2026-11-22): at selected
source revision `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary
exact-source Foundry regression passed 1/1 with a code-bearing no-op verifier
whose fallback accepts arbitrary calls. The adapter accepted proof bytes
`0xdeadbeef` and a matching 32-byte public root. This is privileged immutable
verifier-misbinding risk; it does not show acceptance with the configured EOA
or with a correctly functioning SP1 verifier. The EOA case fails closed at
the external call with `call to non-contract address` and is liveness-only.
Temporary test SHA-256 `8d84e0df882a5c1571c0d71883f4cfad94136f51dba8e56d10f9afda379c57a8`;
Foundry 1.7.1 / solc 0.8.33; temporary project removed. The root binding still
prevents usable proof admission, and the adapter has no checked-in verifier
identity rejection regression. Require a source/runtime-qualified verifier
binding and regression coverage. Queue item 1 remains open.

Queue item 9 SEW Monad 0.1.1 pull-claim focused suites (2026-11-22): at the
exact selected SEW source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`,
`forge test --offline --match-path 'test/foundry/core/PartialRelease.t.sol'
--summary` passed 16/16 and the corresponding `WithdrawEscrow.t.sol` command
passed 6/6 (Foundry 1.7.1 / solc 0.8.37). The checked-in tests cover chunked
partial releases, cancellation/refund of the remainder, pull withdrawal while
PENDING, post-release payout, and no-claim rejection. They do not cover the
combined partial-release, dispute, resolver-terminal outcome/timeout, and
remaining-claim withdrawal lifecycle. OpenZeppelin 5.4.0 matched the selected
lockfile; shared `forge-std` revision remains unpinned. No source/test files
were modified. Report test-source hashes are recorded in the SEW Monad
pull-claim section. The 2026-11-22 temporary exact-pin regressions recorded below now cover both
terminal resolution and refund branches for this bounded default-module case.
Queue item 9 remains open for operation disposition, rehearsal reconciliation,
and external/readiness gates.

The same exact-source workspace also ran
`forge test --offline --match-path 'test/foundry/core/EscrowDispute.t.sol'
--summary`, which passed 5/5 under Foundry 1.7.1 / solc 0.8.37. The selected
default-module appeal path is source-traced to an all-zero quote and fail-closed
`EscalationNotAllowed`; the suite covers two `escalateDispute` rejections but
does not directly call `appealDispute`. Thus appeals are excluded by current
behavior, but direct-selector regression coverage remains absent. Exact source
and test hashes, command results and limits are recorded on the Monad vault
row/report. The shared Forge Standard Library revision remains unpinned.

Queue item 2 PRF V1 reserve constructor boundary (2026-11-22): exact selected
source `OnchainShortfallReserveV1` checks that `token_` is nonzero but does
not require deployed code. A nonzero EOA/no-code binding allows deployment,
then causes typed `IERC20.balanceOf` calls to revert, permanently disabling
reserve deposits and availability snapshots. The selected local binding names
`prf/local-token`, so the issue is a privileged misbinding/liveness risk and
does not establish a current bad address. The focused reserve suite passed
17/17 but has no no-code-token constructor regression. Add code validation and
preflight identity/runtime assertions. Exact source/test hashes and the new
Low finding are recorded in the report and V1 reserve crosswalk row. Queue
item 2 remains blocked by this and the previously recorded funding/recovery,
deadline-ordering, and provenance issues.

Queue item 2 PRF V1 cross-contract state trace (2026-11-22): rechecked the
selected reserve and allocator functions together. Reserve
`fundOperation` changes the reserve state to `Funded`, transfers to the
allocator, and clears `activeShortfallOperationId`. Reserve activation
requires that operation ID still be active and its reserve state still be
`Active`, while allocator activation requires its state be `Funded`; the
selected `fundOperation` performs the only reserve-authorized allocator
funding call and makes the reserve preconditions false in that same
transaction. The allocator's `cancel` is authority-only, so no external caller
can bypass the reserve to refund it. This confirms the existing externally
triggerable permanent funded-state dead end; no separate lock, exact-delta,
claim-root or close-path bypass was found in the inspected flow. Source hashes
are in the V1 reserve/allocator report sections. Queue item 2 remains blocked.

Queue item 3 PRF V2 ratification-controller constructor boundary (2026-11-22):
the selected `SourceBoundProRataRatificationControllerV2` constructor rejects
zero dependencies but does not require deployed code for its prepared
controller, assurance, or reserve. A no-code dependency can therefore yield a
deployed but permanently unusable controller when typed state/tuple calls are
made. The selected local bindings point to deployed contract rows, so this is
a privileged misbinding/liveness risk, not an observed profile defect. The
focused controller suite passed 13/13 with deployed dependencies and has no
no-code constructor regression. Require code/identity preflight and negative
tests. Exact hashes and the Low finding are recorded in the report and
crosswalk. Queue item 3 remains blocked by this and the existing payout-path,
binding, orchestration, and provenance gaps.

Queue item 5 PRF Base 0.4.0 verifier-adapter run (2026-11-22): the exact
selected source workspace passed
`PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` 7/7 offline with solc
0.8.33, including real B3 fixture verification and malformed
public-value/schema rejection. The fixture's ELF/VKey differs from the
selected Base profile's unresolved identity; the suite also accepts a
permissive no-op verifier mock and does not assert verifier identity. Exact
source/test hashes and the limited conclusion are recorded in the report.
Queue item 5 remains open for proof identity/source provenance, target-chain
runtime qualification, and profile readiness.

Queue item 6 PRO-95 V3 reserve exact-source rerun (2026-11-22): JJ inspection
with a temporary XDG config confirms the candidate workspace is clean at
parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`. Its
`OnchainShortfallReserveV3.t.sol` suite passed 8/8 under Foundry 1.7.1 / solc
0.8.33, with outputs/caches redirected to `/tmp`. The source proves the
terminal refund and immutable beneficiary paths covered by those tests; the
suite still omits unsolicited post-close token donation and wrong-controller
arbitrary-root attempts. Symlinked dependency contents were not matched to
the source lockfile revisions. Queue item 6 remains candidate-only and
unqualified because package provenance, plan, Base state and deployment gates
remain unresolved.

PRF entitlement guest build follow-up (2026-11-22): exact pinned Rust source
was copied to `/tmp` and built offline after substituting its two exact pinned
Git dependency trees as local paths. Cargo re-resolved a temporary lock graph;
the resulting ELF hash was `3c8624f6…`, different from both the configured
`636330de…` and previously recorded locked-build `0900f138…`. This is not
locked-workspace reproduction and does not close queue item 4. The selected
coprocessor `Cargo.lock` hash was rechecked unchanged.

Queue item 7 SEW core exact-pin profile-suite rerun (2026-11-22): an isolated
JJ workspace at selected SEW 0.1.2 commit
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea` ran
`forge test --offline --skip Halmos --match-path
test/foundry/core/SewCoreVaultProfile.t.sol`; all 10 tests passed with solc
0.8.37. The skip was needed because the selected checkout lacks
`lib/halmos-cheatcodes`, imported by an unrelated Halmos property test.
Available OpenZeppelin reported 5.4.0 and `forge-std` was a shared symlink;
their source contents were not independently qualified. The temporary JJ
workspace and Foundry outputs are disposable; the original source workspace's
unrelated `references/sew` addition was left untouched. This does not close
other core source families, pause-policy disposition, dependency closure or
the Base candidate. Queue item 7 remains open.

Queue item 7 SEW 0.1.2 settlement-derivation suite (2026-11-22): exact-pin
`SettlementLogicEquivalence.t.sol` passed 6/6 fuzz tests (256 runs each) under
solc 0.8.37. Coverage compares normal cases against the legacy reference,
including well-formed module data, but does not exercise successful malformed
return data. The selected default module returns canonical `(0, 0, false)` and
uses the snapshotted global appeal-window fallback; no bypass was found in
that path. Generic malformed-module decoding remains a compatibility/liveness
constraint. Dependency contents remain unverified. Exact hashes and limits
are recorded in the report; item 7 remains open.

Queue item 7 SEW fee-on-transfer selected-vault regression (2026-11-22): a
temporary test at exact source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`
precomputed settings, used a fee-on-transfer token, and asserted exact
`EscrowCreation.AccountingDeficit(token, 1)` from the selected `SewCoreVault`.
It passed 1/1 under solc 0.8.37. This verifies the shared received-balance
guard in the selected minimal composition; the checked-in `EscrowLifecycle`
test still has a stale cheatcode ordering issue and was not changed. Exact
hashes and disposable-test limits are in the report. Queue item 7 remains
open for other source families, policy disposition, dependency closure and
Base candidate qualification.

Queue item 8 SEW 0.2.0 BondLedger inherited-role regression (2026-11-22):
at exact source parent `633baec2c951476483b5469e4d6f6e72f16a0463`, a temporary
unit test posted a pending bond, revoked its operator's `AUTHORIZED_CALLER`
through inherited `DEFAULT_ADMIN_ROLE`, and verified that later settlement
reverted while the bond and pending count remained unchanged. It passed 1/1
under solc 0.8.37. This verifies the administrator-triggered prerequisite to
the existing full-appeal terminal-cleanup liveness issue, but not its DRM
composition consequence; that is evidenced by the separate full-composition
regression. Exact hashes and test limitations are in the report/crosswalk.
Queue item 8 remains open for release-source closure, other failure paths,
dependency qualification and finding disposition.

Queue item 8 SEW 0.2.0 concurrent BondTokenRegistry queue regression
(2026-11-22): at exact source parent `633baec2c951476483b5469e4d6f6e72f16a0463`,
a temporary test added a token, queued it as default and queued its removal
while ETH remained the current default. After both seven-day delays, default
activation followed by removal produced a current default that was no longer
accepted. The regression passed 1/1 under solc 0.8.37. This confirms the
cross-queue invariant failure but does not repeat the separate end-to-end
fallback appeal rejection test. Test/source hashes and limits are in report;
the checked-in suite remains unchanged. Queue item 8 remains open.

Queue item 9 SEW Monad 0.1.1 direct appeal selector regression (2026-11-22):
at exact selected source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, a
temporary direct `appealDispute` call against a buyer-opened dispute and the
selected default module reverted with `EscalationNotAllowed` as expected
(Foundry 1.7.1 / solc 0.8.37; 1/1). Test SHA-256 and limitations are recorded
in the report and EscrowVault crosswalk row. This confirms the direct selector
for the selected composition, not custom resolver behavior or a generally
qualified release. The temporary test was confined to a disposable JJ
workspace. Queue item 9 remains open.

Queue item 9 SEW Monad 0.1.1 partial-release/dispute/withdrawal regression
(2026-11-22): exact selected source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`;
a temporary Foundry test registered and activated the release strategy, then
passed 1/1 for partial release -> dispute -> resolver release decision ->
appeal-window finalization via `automateTimedActions` -> recipient
`withdrawEscrow`. It asserted retained and consolidated claims, exact payout,
and zero remaining claim/liability. Test hash and limits are in the report and
EscrowVault crosswalk row. This closes that bounded default-module lifecycle
case only; partial-release refund and broader token/module/dependency coverage
remain open. Queue item 9 remains open.

Queue item 9 SEW Monad 0.1.1 partial-release/refund/withdrawal regression
(2026-11-22): exact selected source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`;
a temporary Foundry test passed 1/1 for partial release -> dispute -> resolver
refund decision -> appeal-window finalization -> seller and buyer
`withdrawEscrow`. It asserted REFUNDED state, retained seller partial claim,
correct buyer remainder, exact beneficiary transfers, and zero remaining
claims/liability. Hash and scope limits are recorded in report and EscrowVault
crosswalk row. Together with the release branch test, both terminal branches
are exercised for the selected default module and standard token mock. Other
tokens/modules, dependency qualification, and production readiness remain open.
Queue item 9 remains open.

Queue item 3 PRF V2 ratification pre-registration regression (2026-11-22): at
exact source pin `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary test
passed 1/1 under solc 0.8.33 after an unrelated address permissionlessly
registered a prepared operation and the bound execution caller then completed
ratification. Assurance was consumed and the operation reached Funded. This
confirms no controller-level lockout if a dispatcher proceeds from the existing
Prepared state. Test hash and dependency caveat are in the report and controller
crosswalk row. It does not prove a selected dispatcher handles prior
registration; the profile has none, and the checked-in suite remains without
this regression. Queue item 3 remains open for dispatch, binding, payout-path,
and provenance blockers.

Queue item 3 PRF V2 reserve pre-binding entitlement funding regression
(2026-11-22): at exact source pin `88393ad637d5c927b95b7c8a96799cdedba8f5cb`,
a temporary test passed 1/1 under solc 0.8.33 when the initial application
authority called `ratifyAndFundEntitlement` before controller binding. The
reserve remained unbound and funded 90 tokens into the selected allocator with
caller-chosen roots, without consuming source-bound assurance. This confirms
the privileged pre-binding boundary for the entitlement route as well as the
already recorded legacy route. It does not demonstrate an unprivileged path or
beneficiary withdrawal. Test hash and dependency limit are in the report and
reserve crosswalk row. Require the bound flag and complete controller handoff
before capital is at risk; item 3 remains open.

Queue item 3 pre-binding entitlement recovery regression (2026-11-22): at
exact source pin `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary test
passed 1/1 after funding an entitlement through the initial application
authority, binding the reserve to the selected controller, and attempting
recovery. The old authority was rejected; the controller's legacy refund
rejected because its local operation state was None, and no entitlement refund
forwarder exists. The Funded entitlement and 90 tokens remained in the
allocator. This confirms a conditional privileged bootstrap-ordering liveness
hazard; no unprivileged exploit or live loss is inferred. Test hash and
limitations are in the report and reserve/controller crosswalk rows. Queue
item 3 remains open.

Queue item 6 PRO-95 V3 wrong-controller binding regression (2026-11-22): at
exact candidate source pin `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, a
temporary test with the selected reserve and production allocator bound
ratification authority to a code-less EOA. That caller funded and activated an
entitlement from the supplied roots; three represented beneficiaries withdrew
35/21/14 tokens, while 10 protected tokens remained. Passed 1/1, Foundry 1.7.1 /
solc 0.8.33. Test hash and limitations are in the report and V3 reserve
crosswalk row. This verifies the privileged misbinding integrity risk; PRO-95
remains candidate-only, disabled and unselected. Require expected-controller
code/identity binding and a checked-in wrong-binding regression. Queue item 6
remains open.

Queue item 6 PRO-95 V3 post-closure donation regression (2026-11-22): at exact
candidate source pin `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, a temporary
test passed 1/1 after an unsolicited one-token transfer to a closed reserve.
The exact-balance terminal guard reverted `ProtectedBalanceMismatch`; the
fixed beneficiary received nothing and the reserve remained unfinalized. The
test uses the standard ERC-20 mock and does not qualify Circle USDC's live
pause/blacklist state. Test hash and limits are in the report and V3 reserve
crosswalk row. Permit exact refund with surplus or provide recovery; item 6
remains open, and PRO-95 remains disabled and unselected.

Queue item 4 exact-lock guest retry from local Git objects (2026-11-22):
verified the locked canonical and allocation Git commits exist locally and
seeded the temporary Cargo Git cache from those exact objects. The selected
coprocessor source workspace remained clean. Online `cargo prove build --locked`
stalled without producing target output; the offline retry failed at metadata
resolution because the crates.io index/cache lacks `hex`, before compilation.
No ELF/VKey output. This narrows the blocker to missing registry packages and
unresolved build toolchain; identity mismatch remains open. Full details are in
the report and both local/Base proof-program crosswalk rows.

Queue item 1 PRF verifier binding regression rerun (2026-11-22): exact PRF
0.2.0 source at `88393ad637d5c927b95b7c8a96799cdedba8f5cb` passed a temporary
2-test Foundry 1.7.1 / solc 0.8.33 suite. The EOA-style configured verifier
fails closed; a code-bearing permissive fallback accepts arbitrary proof bytes
with the matching statement root. Updated the existing root finding and all
three root verifier crosswalk rows with test/source hashes and limits. The
shared `forge-std` dependency was not independently pinned. No live verifier
exposure is inferred; queue item 1 remains open for the root proof-admission
composition and other source/release gates.

Queue item 6 PRO-95 candidate V2 assurance/controller tests (2026-11-22):
At exact candidate pin `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, the assurance
suite passed 10/10 and ratification-controller suite passed 13/13 with Foundry
1.7.1 / solc 0.8.33. A temporary exact-pin harness made unrelated actor
`0x1234` call permissionless `registerPrepared`; the intended execution-caller
ratification test passed 1/1 afterward. This confirms controller tolerance of
pre-registration, but no selected dispatcher is available to verify its state
recovery. Existing tests still lack unsafe initial EOA/wrong assurance-controller
binding coverage. Hashes and dependency limits are in report and crosswalk.
PRO-95 remains disabled, candidate-only and unselected; queue item 6 remains
open for candidate composition, source provenance, proof identity and readiness.

Queue item 6 PRO-95 V2 prepared-controller tests (2026-11-22): exact candidate
`SourceBoundProRataControllerV2.t.sol` passed 4/4 with Foundry 1.7.1 / solc
0.8.33. Existing cases cover identity preparation, initiator encoding,
abandonment and duplicate operation IDs, but not unsafe EOA/wrong prepared-
controller binding followed by finalization. Recorded hashes and this gap in the
report/crosswalk; shared forge-std is unpinned. The privileged binding finding
and disabled/unselected candidate status remain. Queue item 6 remains open.

Queue item 6 PRO-95 V2 allocator and representation suites (2026-11-22): at
exact candidate pin `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, the V2 allocator
unit/withdrawal suites passed 3/3 and 6/6; committed and public packed
representation suites passed 4/4 and 3/3. Foundry 1.7.1 / solc 0.8.33. The
coverage and source/test hashes are recorded in report/crosswalk. This verifies
bounded candidate source behavior, not bundle provenance, proof identity, or a
deployed runtime. PRO-95 remains disabled and unselected; item 6 remains open.

Queue item 6 PRO-95 unsafe assurance-binding regression (2026-11-22): at
exact candidate source pin `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, a
temporary test bound the assurance to EOA `0xBEEF`, prepared a valid assurance,
consumed it as that EOA, and confirmed the intended ratification controller's
later consume reverted. Passed 1/1 under solc 0.8.33. This verifies irreversible
consumption after a privileged wrong binding; it is not an unprivileged bypass
or live exposure. Test hash and limits are recorded in report/crosswalk. No
source changes retained; candidate remains disabled and unselected.

Queue item 8 SEW 0.2.0 partial-release/dispute regression (2026-11-22): a
temporary exact-pin test passed release and refund branches after partial
release, prior claim withdrawal, dispute, resolver decision and appeal-window
finalization. Both outcomes paid only the post-fee remainder and cleared claim
liability after pull withdrawal. The fixture used legacy ResolverIncentiveModule,
not selected ResolverIncentiveModuleV2BondLedger; it does not cover appeal-bond
cleanup or BondLedger finalization hooks. Test/source hashes and dependency
limits are in report/crosswalk. This closes only core partial-claim accounting
for those branches; queue item 8 remains open for selected BondLedger lifecycle,
terminal cleanup/failure paths, dependencies and independent disposition.

Queue item 8 SEW 0.2.0 mutual-split BondLedger failure regression (2026-11-22):
a temporary exact-source full fixture passed 1/1 with the selected BondLedger
facade. After appeal-bond posting, inherited admin `revokeRole(AUTHORIZED_CALLER,
facade)` caused finalization cleanup to fail; disputed mutual split still
resolved, DRM became Final, and the BondLedger position remained pending. Even
after restoring authority, retrying finalization reverted and did not settle the
position. This confirms the conditional authorized-admin terminal-cleanup
finding. Test/fixture/source hashes and dependency limits are recorded in
report/crosswalk. No changes retained; queue item 8 remains open for remaining
lifecycle/failure paths, dependency closure and independent disposition.

Queue item 9 Monad operation-surface continuation (2026-11-22): re-read the
selected SEW 0.1.1 vault, inherited lifecycle/accounting/settlement paths,
creation policy, registry, default modules and Timelock at exact pin
`6138a9fddf953cd5f651f6367c35cc9410592fd7`. Added a profile-label-to-entrypoint,
authority and postcondition crosswalk to the report. It confirms the seven
labels do not disposition partial release, `withdrawEscrow`, fee withdrawal,
mutual split, unpause/recovery, or the full admin/module/Timelock surface. The
local rehearsal contains five `withdrawEscrow` calls and one fee withdrawal;
it does not establish target actors or target-chain postconditions. The
immediate `ROLE_ADMIN_CONTRACT` `setResolutionModule` fallback remains outside
the profile authority matrix alongside the timelock queue/activation route.
No additional exploit finding or test result was added. Item 9 remains open for
operation inclusion/exclusion, named authorities, target-state rehearsal,
external dependencies, provenance, and independent approval.

SEW full-appeal selected-facade regression dependency check (2026-11-22):
checked whether the planned partial-release-plus-dispute regression could run
against the SEW 0.2.0 pin in this environment. The shared Forge Standard
Library checkout is at `e3386f2f9cc5ebf16ec5370869d5a49cdb85a0cb`, while the
selected SEW fetch script pins `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`;
a JJ clone of the local dependency repository does not contain that pinned
revision. I did not run a test using the mismatched dependency. The earlier
exact-dependency suite results remain bounded to the tests already recorded;
the selected BondLedger-facade cross-feature test gap remains open pending the
pinned dependency source.

Superseding result (2026-11-22): the exact `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`
Forge Standard Library commit was found in the PRF checkout's local submodule
object database and checked out using JJ. A disposable exact-SEW-pin workspace
then ran the selected-facade partial-claim/appeal-refund regression; it passed
1/1 under Foundry 1.7.1 / solc 0.8.37. The report records the command, test and
fixture hashes, behavior asserted, Halmos exclusion and the initial broad-run
failures (two inherited legacy-facade expectations and the new case before its
release strategy was activated; the corrected targeted run passed). This closes only that
bounded test gap; SEW item 8 remains open for other lifecycle/failure paths,
independent finding disposition, and full composition/approval closure.


Queue item 8 SEW 0.2.0 incentive-module zero-pointer regression (2026-11-23): at exact selected source pin `633baec2c951476483b5469e4d6f6e72f16a0463`, a temporary exact-dependency composition test passed 1/1 (Foundry 1.7.1 / solc 0.8.37). It posted a round-one BondLedger appeal position, cleared the DRM incentive pointer through Timelock, reversed the ruling, and completed appeal-window escrow refund; the bond remained PENDING and unclaimable. The test and temporary fixture hashes, asserted state, and privileged-risk boundary are recorded in the report and crosswalk. Temporary source edits and disposable workspaces were removed. The test confirms this source-level terminal-stranding branch but does not establish configured or deployed rotation. Queue item 8 remains open for cleanup/migration design, timeout and remaining failure-path regressions, dependency/source closure, and independent disposition.


Queue item 8 SEW timeout-after-appeal exact-dependency confirmation (2026-11-23): a temporary regression against exact source `633baec2c951476483b5469e4d6f6e72f16a0463` passed 1/1 on Foundry 1.7.1 / solc 0.8.37 with Forge Std pin `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` and lock-matching OpenZeppelin 5.4.0. It exercised the configured 90-day path through the existing BondLedger differential fixture and confirmed timeout refund with the successor-round bond still PENDING and unclaimable. Test and pinned dependency hashes/command are in the report and crosswalk. The test was temporary and removed. This supersedes the earlier evidence's unpinned-Forge-Std caveat for this focused case; the cleanup defect, checked-in coverage gap, dependency/source closure for the full selected suite, and independent disposition remain open.


Queue item 8 SEW appeal-mutator authorization exact-dependency follow-up (2026-11-23): at source pin `633baec2c951476483b5469e4d6f6e72f16a0463`, two temporary state regressions passed 2/2 under Foundry 1.7.1 / solc 0.8.37, exact Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, and selected-lock OpenZeppelin 5.4.0. One unregistered EOA advanced the target dispute without bond, left the vault resolver snapshot and old pending settlement unchanged, made the successor quote non-appealable, and caused the participant's appeal to revert. A registered non-vault caller also mutated the selected vault target. Hashes and command are recorded in report/crosswalk. Temporary tests were removed. This closes the prior Forge Std uncertainty and adds vault-state/caller-target evidence; remediation, checked-in negative tests, and independent disposition remain open.


Queue item 8 SEW checked-in appeal/BondLedger suites exact-dependency rerun (2026-11-23): `AppealAuthoritativePath.t.sol` passed 30/30, `BondLedger.t.sol` 25/25, and `BondLedgerDifferential.t.sol` 11/11 at exact source pin `633baec2c951476483b5469e4d6f6e72f16a0463`, Foundry 1.7.1 / solc 0.8.37, Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, and lock-matching OpenZeppelin 5.4.0. Hashes and coverage limits are recorded in report/crosswalk. Halmos-dependent tests were excluded because the pinned submodule is unavailable. The checked-in suites still lack the public DRM mutator regression and selected-facade timeout/mutual-split failure cases. This closes only focused dependency-qualified source test runs; queue item 8 remains open for remediation, remaining paths, full dependency/test closure, and independent disposition.


Queue item 8 BondTokenRegistry cross-queue appeal regression exact-dependency follow-up (2026-11-23): the checked-in `BondTokenWhitelist.t.sol` suite passed 13/13, and a temporary full selected-facade test passed 1/1 at SEW source pin `633baec2c951476483b5469e4d6f6e72f16a0463`, Foundry 1.7.1 / solc 0.8.37, exact Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, and lock-matching OpenZeppelin 5.4.0. Concurrent delayed removal/default queues produced a default token outside the accepted set; the selected BondLedger facade rejected the appeal and the transaction left no token transfer or ledger position. Hashes/limits are recorded in report/crosswalk. Temporary test removed. The governance-state and appeal-liveness finding remains open for remediation, production governance disposition, and independent review.


Queue item 7 SEW core pause/dispute selected-profile regression (2026-11-23): at exact source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, a temporary test against selected `SewCoreVault` passed 1/1 (Foundry 1.7.1 / solc 0.8.37, Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, lock-matching OpenZeppelin 5.4.0). It created an escrow, paused as Guardian, and confirmed `raiseDispute` reverted while escrow state remained PENDING and its dispute timestamp remained zero. Test/source hashes and the conflicting policy statements are recorded in the report and crosswalk. The temporary test was removed. This confirms the selected-profile runtime behavior but does not resolve whether pause should block dispute opening; owner policy disposition and Base authority/runtime checks remain open.


Crosswalk provenance audit (2026-11-23): all 127 selected rows across the 12 profile inventories contain `sourceRepo`, FQN, review status, and `manualReviewEvidence`; the remaining 32 rows are explicitly `CANDIDATE_NOT_SELECTED`. The only selected row without a Git `sourceCommit` is the Monad candidate `shared/timelock`; its evidence instead identifies OpenZeppelin Contracts 5.4.0 by the SEW pnpm-lock integrity, upstream release reference `c64a1ed`, source metadata hash, and artifact comparison. This is an explicit dependency-source pin boundary, not an empty review note. The lock does not contain a full upstream Git commit, and runtime role/delay observations remain open. The row remains IN_REVIEW; no profile is promoted to PASS by this structural audit.


Queue item 1 root PRF schema-binding regression (2026-11-23): at exact PRF deployables 0.2.0 source revision 88393ad637d5c927b95b7c8a96799cdedba8f5cb, a temporary dependency-free adapter test passed 1/1 under Foundry 1.7.1 / solc 0.8.33. The architecture's literal v1 constructor binding fails verifyStatementProof with PublicValuesSchemaMismatch; the supported evm-bytes32-v1 control accepts the same 32-byte statement root. Test and architecture hashes plus limits are recorded in the report/crosswalk. The temporary file was removed. This verifies the schema configuration blocker, not proof or guest identity; root composition, verifier binding, deployment setup, and provenance remain open.


Queue item 1 root PRF verifier-EOA semantics confirmation (2026-11-23): a temporary dependency-free regression at exact source revision 88393ad637d5c927b95b7c8a96799cdedba8f5cb passed 1/1 with Foundry 1.7.1 / solc 0.8.33. The configured-style nonzero EOA verifier causes proof verification to fail closed despite valid schema/value shape. This confirms the root deployer-bound verifier is a liveness blocker, not a bypass; the separate code-bearing permissive-verifier binding risk remains privileged. Test/source hashes and caveat are in report/crosswalk. Temporary file removed. Root verifier deployment and source/runtime identity remain unresolved.

Queue item 2 PRF V1 premature-funding composition regression (2026-11-23): at exact PRF source pin `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary test appended to `OnchainShortfallReserveV1.t.sol` passed 1/1 under Foundry 1.7.1 / solc 0.8.33. A third-party caller funded the configured operation; the reserve and allocator became `Funded`, 90 tokens remained in the allocator, reserve activation reverted `InvalidOperation`, authority cancellation and permissionless expiry reverted `CannotCancelFunded`, and direct allocator cancellation failed the reserve-only authorization check. The original suite was restored and its hash verified. The foundry lock identifies OpenZeppelin v5.7.0, matching the locally installed package version, but the dependency source content was not verified against the locked revision; preserve this provenance caveat. This closes the previously missing executed composed regression only. Remediation, exact dependency checkout, build provenance, remaining tests, and independent disposition remain open.

Queue item 6 PRO-95 0.4.3 deterministic source-suite continuation (2026-11-23): at exact candidate parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, Foundry 1.7.1 / solc 0.8.33 ran with `PARTIAL_FILL_STAGE=2`; excluding Gate E real-proof contracts and the stage-0/1 bootstrap/genesis exporters yielded 349/349 across 36 suites, including 23/23 controlled V3 tests. The full stage-2 run had nine excluded failures: five real-proof tests missing required manifests/input and four exporter tests requiring stage 0 or 1. This pass reused cached compilation. A clean rebuild attempt after `forge clean` stopped while compiling 170 files without producing artifacts or a test summary. Dependency/source closure and successful clean-build reproduction remain open; PRO-95 stays disabled, candidate-only, and demonstration-only.

Queue item 8 SEW 0.2.0 mutual-split rerun attempt (2026-11-23): the current clean workspace is at the exact source parent `633baec2c951476483b5469e4d6f6e72f16a0463`. Its Foundry OpenZeppelin submodule checkout is absent; the pnpm-locked 5.4.0 package is available through `node_modules`, while Forge Std resolves to an unpinned shared 1.14.0 checkout. A focused `MutualSplit.t.sol` run with a temporary narrowed config stopped at `Compiling 100 files with Solc 0.8.37` without a test summary or artifacts. The original config was restored and `jj status` is clean. This is not a test pass and does not supersede prior exact-dependency results; test reproduction and the selected-facade failure-path regression remain open.

Queue item 6 PRO-95 Base Sepolia observation freshness audit (2026-11-23): the candidate's only two USDC observations are both from 2026-10-25 (blocks 50091313 and 50204763), 28 days old at this audit, with no newer PRO-95-specific read checked in. `validatePro95DemoProfile` checks static profile fields and does not load the read observations; its result was rerun as `VALID / BLOCKED` on 2026-11-23 and is not current token-state evidence. Added the age and validator scope to the external-dependency crosswalk/report. The profile already requires reconfirmation at the chosen run block and remains disabled; new two-provider proxy/implementation/role/pause/funding reads remain open.

Repository gate revalidation (2026-11-23): all six configured validators exited zero. Base entitlement integrity is VALID and deployment BLOCKED with 12 reasons; Base authority, SEW Base, SEW Monad, and PRO-95 report VALID / BLOCKED. The successor fork plan is structurally valid/local-only, with `authorize-successor-configuration` as the first unimplemented prerequisite. These results are declaration/evidence checks only; they do not resolve approvals, current chain state, proof identity, or broadcast authority.

Queue item 3 current resolution cross-check (2026-11-23): fresh outputs were generated under `/tmp` for root local (`0x267931d9…`, 8 contracts), root Base Sepolia fork local-kind (`0x7a3f86ee…`, 8), Pro-rata V1 local (`0x1e18a2b7…`, 8), and V2 ratification local (`0xc8b76bc3…`, 13). Each spec hash differs from its checked-in resolved file; the fork file is missing 55 artifact metadata fields present in fresh resolution, including FQNs, link references and immutable-reference offsets. Pinned Base Sepolia resolution still fails `PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`; entitlement local plan resolution still fails `PRF_INITIAL_APPROVAL_REQUIRED`. No checked-in resolved output was overwritten. Exact hashes, comparison scope and caveats are in the report; temporary outputs remain in `/tmp` only.


Queue item 1 root PRF verifier-EOA semantics confirmation (2026-11-23): a temporary dependency-free regression at exact source revision 88393ad637d5c927b95b7c8a96799cdedba8f5cb passed 1/1 with Foundry 1.7.1 / solc 0.8.33. The configured-style nonzero EOA verifier causes proof verification to fail closed despite valid schema/value shape. This confirms the root deployer-bound verifier is a liveness blocker, not a bypass; the separate code-bearing permissive-verifier binding risk remains privileged. Test/source hashes and caveat are in report/crosswalk. Temporary file removed. Root verifier deployment and source/runtime identity remain unresolved.

Queue item 5 PRF 0.4.0 entitlement pre-binding regression (2026-11-23): a disposable exact-source test using the real allocator reproduced funding through `ratifyAndFundEntitlement` before controller binding (1/1); the test was removed after the run. 90 tokens and caller-chosen entitlement roots reached a Funded allocator record while the bound flag remained false. This strengthens the existing privileged boundary finding; no beneficiary withdrawal or deployed exposure is inferred. Dependency provenance remains qualified as noted in the report. The selected Base profile remains blocked.

Queue item 7 SEW 0.1.2 Base operation-scope check (2026-11-23): exact pinned source and profile comparison found omissions for partial release, beneficiary pull withdrawal and fee withdrawal. Pinned regression source exists for partial release, pull withdrawal and fee scenarios; those tests were inspected but not run in this check. The review report and SewCoreVault crosswalk row record the source hashes and the profile-specific limits. This adds a Low operation-matrix/readiness gap; no payout bypass was found. Queue item 7 remains open for full source/dependency closure, external governance/runtime qualification, and full core-profile disposition.

Queue item 1 SEW root 0.1.0 recheck (2026-11-23): exact source and root config reconfirm that the vault constructor rejects the configured deployer-EOA module registry, while the environment omits a registry deployment; after correcting that, escrow creation still reverts until a creation policy is set, which both root local and fork environments omit. Exact hashes and scope are recorded in the report and each selected root vault crosswalk row. No tests run. Root item remains blocked on source closure and corrected deployment/bootstrap composition.

Queue item 1 root local governance recheck (2026-11-23): exact selected Governor and token sources confirm the local fixed supply is 1,000,000 and the configured absolute quorum is 4,000,000, making proposal passage impossible. The Base fork's larger supply is a separate scope and not affected. Source hashes and configuration evidence are in the report and root local Governor crosswalk row. No tests run.

Crosswalk test-reference audit (2026-11-23): 12 selected rows currently have no `sourceTestFiles`: seven locked OpenZeppelin Timelock dependencies and five local/mock-token artifacts. All 12 still have source/package revision, FQN, artifact hash and manual evidence; the gap is test linkage/evidence. The Monad Timelock is resolved to npm `@openzeppelin/contracts@5.4.0` via the lockfile but has no Git commit ID. Close affected rows only after linking/running applicable pinned dependency tests or recording the basis for excluding test-only token artifacts. Details are in the report; affected rows remain `IN_REVIEW`.

Timelock dependency-test follow-up (2026-11-23): the seven selected SEW Timelock rows all lock OpenZeppelin 5.4.0. The exact upstream v5.4.0 test file is now identified at commit `c64a1edb67b6e3f4a15cca8909c9482ad33a02b0`; it covers successful cancellation and rejection for non-cancellers. A local 5.7.0 checkout was excluded. The report and each Timelock crosswalk row link the correct upstream test. Its execution remains open.

Crosswalk test-link correction (2026-11-23): added exact pinned `EscrowLifecycle.t.sol`, `WithdrawEscrow.t.sol` and `PartialRelease.t.sol` references to both SEW local `ERC20Mock` rows; all three exist and import the helper at both 0.1.2 and 0.2.0 source pins. The current rows still lacking `sourceTestFiles` total 10: seven upstream Timelock dependencies, now linked to the exact v5.4.0 upstream test via manual evidence, and three script-local PRF snapshot tokens with no importing tests found. This updates the earlier 12-row count; no test execution is claimed.

Selected-row test-exclusion disposition (2026-11-26): the three PRF `LocalSnapshotToken` rows now record why `sourceTestFiles` is intentionally empty: the helper is script-local, has no importing test, and is retained only as a local rehearsal asset. Exact PRF 0.2.0/0.4.2 source hashes and its fixture limitation are recorded on the rows; this is an explicit exclusion basis, not test coverage or a change to `IN_REVIEW`. Seven OpenZeppelin Timelock dependency rows still have empty `sourceTestFiles` because the test path is outside the selected SEW package tree; the exact upstream v5.4.0 test is now linked in manual evidence and passed 53/53. Package-specific role handoff and release-compiler parity remain open.

PRF local-token review (2026-11-23): exact 0.2.0 and 0.4.2 source pins contain the same script-only `LocalSnapshotToken`; its transfer paths omit required ERC-20 `Transfer` events. The selected snapshot script's approve/deposit flow uses direct balance reads, so this is a Low local fixture fidelity limitation, not a production token finding. No tests import the helper. Evidence is on all three PRF local-token crosswalk rows and in the report; no tests run.

SEW Monad creation API continuation (2026-11-23): at exact 0.1.1 source `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `EscrowVault.createEscrowWithResolutionConfig` requests explicit config selection, which requires `isResolutionConfigSelectable`; the selected `DefaultResolutionModule` does not implement that selector, so the alternate entrypoint fails closed for the configured module. Standard `createEscrow` remains the rehearsed selected path. Updated the operation matrix/report/crosswalk; this is API clarity, not a bypass. Source SHA-256: `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`; `EscrowCreation.sol` `82b0a787901a0a4aa33353d451ea87332a24ee48c8082628c781201ed3a3556f`. Queue item 9 remains open.

SEW Monad operation-matrix correction (2026-11-23): the selected 0.1.1 pause path blocks escrow creation, `raiseDispute`, and appeal escalation while leaving release, cancellation, resolution, timed refunds, and pull withdrawals callable under their own state/caller checks. The previous matrix only stated that claims remain withdrawable. It now records the complete observed pause effect and the conflict with NatSpec saying existing disputes remain available. Checked-in pause coverage remains disabled/stale as described in the report; selected source behavior is confirmed by the corrected temporary suite. Owner policy, unpause calldata/postconditions, and incident-runbook alignment remain open; queue item 9 remains open.

Queue item 2 V1 source-suite forced recompilation (2026-11-23): at exact PRF 0.2.0 source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, the reserve suite passed 17/17 after a forced 116-file compile and the allocator suite passed 11/11 after a forced 117-file compile (Foundry 1.7.1 / solc 0.8.33). Both used the workspace OpenZeppelin Contracts tree reporting 5.7.0; the exact lock commit and all 897 OpenZeppelin files were subsequently verified with JJ against the canonical v5.7.0 tag and PRF submodule. A later exact-Forge-Std rerun at pinned revision `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` passed five focused PRF 0.2.0 suites (71/71 total), including the 17-test V1 reserve, 11-test V1 allocator, and 13-test V2 reserve suites; these focused results are now dependency-source-qualified. The broader V1 suite and V1 admission integration run still lack exact Forge Std qualification. Artifact provenance, the premature-funding dead end, and queue item 2 remain open.

Queue item 3 V2 ratification forced recompilation (2026-11-23): exact PRF 0.2.0 source `SourceBoundProRataRatificationControllerV2.t.sol` passed 13/13 after forced compile of 120 files, and `OnchainShortfallReserveV2.t.sol` passed 13/13 after forced compile of 117 files (Foundry 1.7.1 / solc 0.8.33). Both used the workspace OpenZeppelin source tree reporting 5.7.0; a later JJ comparison verified all 897 files against exact lock revision `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`. The exact-Forge-Std 71-test focused PRF 0.2.0 rerun includes both the V2 ratification controller and reserve suites (13/13 each), so those two test inputs are dependency-source-qualified. The separate V2 allocator legacy and withdrawal suites remain unqualified against exact Forge Std. These suites do not test successful funding before authority binding or the missing execution-caller/dispatcher composition. Queue item 3 remains blocked.

PRF locked-source dependency verification (2026-11-23): JJ resolved the OpenZeppelin v5.7.0 tag to `cab19933c33c2ad1d4c7a84864a3601dddfd16f3` and SP1 main revision to `d3629729c3216eb51bd4859d027a8eb729399fa4`. Full file-tree comparisons found 897/897 OpenZeppelin files and 131/131 SP1 source files identical across exact-tag/revision JJ checkouts and the PRF 0.2.0, 0.4.0, 0.4.2, and PRO-95 source workspaces. Selected SP1 verifier imports are confined to the same pinned SP1 tree. Forge Std remains an unpinned shared test dependency; runtime identity, guest ELF/VKey provenance, and artifact package roots remain open.

Queue item 6 PRO-95 exact-dependency forced rerun (2026-11-23): candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`; stage-2 filtered Foundry run forced compilation of 170 files and passed 349/349 across 36 suites (solc 0.8.33). The five manifest/input-dependent Gate E real-proof tests and four stage-0/1 exporters were excluded. OpenZeppelin 5.7.0, SP1 `d3629729c3216eb51bd4859d027a8eb729399fa4`, and Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` were checked against exact JJ source trees. The temporary Forge Std substitution was restored; candidate JJ status is clean. This supersedes the earlier forced clean-build attempt that produced no result. PRO-95 stays disabled and candidate-only; runtime, proof identity, and production gates remain open.

Pinned dependency source resolution follow-up (2026-11-23): remaining SP1
verifier/mock paths byte-match the exact SP1 lock checkout in PRF 0.2.0,
0.4.0 and 0.4.2 selected workspaces; the selected SEW Timelock package source
resolves to locked OpenZeppelin 5.4.0. Identity hashes and limits are recorded
in the report. This closes only source-path resolution for those dependencies;
upstream test execution and all per-profile behavior, provenance, runtime and
authority reviews remain open.

Queue item 1 PRF admission identity recheck (2026-11-23): the exact selected
PRF 0.2.0 admission captures the supplied genesis instance root but does not
compare it to the separately supplied configuration executor's instance root.
The root local/fork config currently binds both dependencies to the deployer
EOA and selects neither deployed contract, so construction fails earlier; this
is a latent integrity gap for any repaired topology, not evidence of deployed
exposure. Require authenticated selected dependencies and same-instance
binding in the corrected composition. Detailed source/config evidence is in
the report. Queue item 1 remains open.

Queue item 2 V1 proof-path profile completeness (2026-11-23):
`config/pro-rata/verification.edn` is empty, no verifier adapter is selected in
the profile architecture, and its local bootstrap does not register/activate a
verifier, seal the initial registry root, or apply a configuration decision.
The executor starts with literal root `0x4444…`; exact source admission requires
the active registry root to be sealed and canonical, and its expected config
root/epoch are immutable. The selected profile therefore has no specified
usable proof-admission path. Record as a profile/redeployment blocker alongside
the Medium reserve lifecycle defect. Full detail is in the report; queue item 2
remains open.

Queue item 3 verifier setup recheck (2026-11-23): the selected ratification
profile deploys an SP1 verifier and adapter, but `verification.edn` is empty and
its bootstrap does not register/activate/seal a verifier or apply a new
configuration. The executor uses `0x4444…`; exact source computes the selected
empty registry's canonical root as `0x2099fabf…` and admission requires a
sealed canonical root. The selected profile therefore cannot produce the
admission receipt required by its proof/assurance path as configured. See the
report for exact values and source behavior. This is independent of the missing
dispatcher, reverse binding, and legacy payout lifecycle; queue item 3 remains
open.

Queue item 4 zero-root alternate-invocation recheck (2026-11-23): exact
0.4.2 `PrfChainInstanceGenesis.sealGenesis` rejects the zero root used by all
three byte-identical local environment aliases. A 2026-11-26 deploy CLI gate
now rejects non-dry-run use of this zero-root action before bundle loading or
RPC setup unless a plan requiring authenticated PRF initial-input approval is
selected. Direct planless resolution remains possible but is not an executable
deployment route. This closes the planless invocation bypass; the zero-root
profile input, guest build identity, authenticated-input owner decision,
governance and protected-operation execution remain open. Exact hash and
regression history are in the report. Queue item 4 remains open.

Queue item 4 legacy-flat gate follow-up (2026-11-26): `deploy.ts` now refuses a non-dry-run zero-root `sealGenesis` action unless the invocation carries a plan that requires authenticated PRF initial-input approval. Unit regressions passed 4/4, the error-code coverage test passed, and typecheck passed. Direct CLI invocation against the entitlement profile stops before bundle/RPC setup. This closes the planless invocation bypass; the zero-root profile literal still needs approved derivation, and guest ELF/VKey identity and governance readiness remain open.

Queue item 7 callable-path follow-up (2026-11-23): the selected SEW 0.1.2
`SewCoreVault` still accepts explicit per-escrow auto-release and auto-cancel
times although Base global defaults are zero. `automateTimedActions` executes
those snapshotted terms, and `autoCancelDisputedEscrow` aliases the dispute
 timeout path; both are authorized for participants/keeper/Timelock. The Base
candidate matrix omitted these entrypoints and no candidate rehearsal/approval
covers them. Updated the standalone profile and README to expose the timer
operation and limitations. Record Low scope/approval gap; if timers are out of
scope, source or creation policy must enforce that. Exact source hashes and
analysis are in the report. Queue item 7 remains open.

Queue item 7 resolver-selection scope recheck (2026-11-23): exact source
confirms a nonzero `customResolver` supplied to `createEscrow` becomes the
escrow's sole dispute-settlement authority. `resolverMustBeContract` can require
code, but does not enforce the module's approved resolver address; when false,
EOA overrides are also accepted. The Base candidate names a single approved
resolver but leaves it unresolved and had not included custom overrides in its
create operation scope. Updated profile and README to require zero or a
separately approved override. This is a Low operation-approval gap, not an
unprivileged contract bypass. Source hashes and test fixture scope are in the
report. Queue item 7 remains open.

Queue item 9 fee-withdrawal scope follow-up (2026-11-23): the exact SEW 0.1.1
`FeeScenarioFlows.t.sol` fixture directly grants `ROLE_FEE_RECIPIENT`, then
tests purchase/refund fee accounting and withdrawal to the constructor-bound
treasury. It does not verify the Monad candidate's deployment-time role
handoff, final role revocation, or approved caller/payee identities. The local
rehearsal's successful `withdrawFees` transaction omits grant arguments and
role postconditions. Updated the operation matrix to identify these exact
limits; target role holder, destination, token scope and operation disposition
remain open. The exact test source hash and details are in the report; this
continuation did not run tests. Queue item 9 remains open.

Queue item 9 mutual-split scope follow-up (2026-11-23): exact SEW 0.1.1
source confirms either participant may propose or replace a split in PENDING
or DISPUTED state; only the counterparty may accept before expiry, and a
pending resolver settlement or prior partial release blocks acceptance. The
proposer or guardian may cancel. Acceptance resolves the escrow and produces
pull claims for both parties; the selected stateless `DefaultResolutionModule`
has no dispute record requiring separate cleanup. The pinned `MutualSplit`
test source covers the ordinary and rejection cases but was not run in this
continuation, and the retained Monad rehearsal has no split calls. Added the
exact mapping and evidence limits to the operation matrix/report. Whether to
include or exclude this callable path, guardian cancellation authority and
target rehearsal assertions remain open. Queue item 9 remains open.

Queue item 9 appeal-claim reachability follow-up (2026-11-23): exact source
shows `claimableBondProtocolFees` and `claimableExcessEthRefunds` are credited
only after `_appealDispute` succeeds. The selected `DefaultResolutionModule`
returns an empty appeal quote, and `EscrowDisputeLogic` rejects that quote;
both public appeal entrypoints therefore revert before either claim can be
created. Updated the operation matrix to exclude these pulls while the current
appeal-disabled module remains selected, with module/appeal changes as a
reopen trigger. The previously recorded exact-source dispute suite passed 5/5;
no tests were run in this continuation. Queue item 9 remains open for the
remaining callable-surface, role-handoff, target-state and owner-disposition
work.

Queue item 9 timer-scope follow-up (2026-11-23): the exact SEW 0.1.1 source
accepts explicit per-escrow `autoReleaseTime` or `autoCancelTime` even though
the selected global defaults are zero. `automateTimedActions` lets either
participant, keeper or Timelock execute those terms; a reached per-escrow
`autoCancelTime` can refund a DISPUTED escrow before the independent maximum
dispute-duration timeout. The candidate lists `dispute-timeout` but omits
automatic-timed-actions and has no creation-time timer disposition. Updated
the operation matrix and report with the bounded source trace. This is a Low
operation-approval gap; no tests were run. Include and rehearse the timer scope
or enforce its exclusion at creation. Queue item 9 remains open.

Queue item 9 constructor-role handoff assertion follow-up (2026-11-23):
mapped the selected source constructors to concrete deployment postconditions.
`EscrowVault` gives the deployer `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK`;
the registry and creation policy give their supplied initial address both;
`DefaultResolutionModule` gives its initial owner only default admin and needs
a separate Timelock grant. Updated the operation matrix to require Timelock
role possession and deployer/initial-owner revocation assertions, plus named
guardian, keeper, fee-recipient, and Timelock proposer/executor/admin actors.
The candidate profile does not supply those constructor bindings or target
role postconditions, so this remains a Medium authority-model configuration
gap, not evidence of deployed exposure. Exact source analysis is in the
report; no tests were run. Queue item 9 remains open.

Queue item 9 pre-activation dispute liveness recheck (2026-11-23): exact
0.1.1 source confirms creation and dispute opening can proceed while both the
registry default and the vault fallback resolution module are zero. That dispute stores no resolver and
initializes no module state; later activation does not update its snapshot, and
resolver authorization checks that snapshot rather than the registry fallback.
The ordinary resolver path is therefore unavailable for a dispute opened in
the inactive window; absent earlier explicit timer terms, only the maximum
dispute timeout refund remains. Updated the matrix to gate intake on module
activation and the report with the exact source trace. This is a conditional
deployment-order liveness blocker; no exact 0.1.1 test was run here. Queue item
9 remains open.

Queue item 9 zero-snapshot fallback qualification (2026-11-23): traced the
exact `ModuleGetterLibrary` behavior alongside resolver authorization.
Nonzero module snapshots remain fixed, but zero slots fall back to the
current registry default for ordinary module lookups. Dispute authorization
directly checks the stored resolution-module snapshot and does not use that
fallback, so a dispute opened while no resolver module is active remains
unauthorized after activation. The checked-in snapshot-race/forward-only test
sources exercise nonzero snapshots and do not cover this zero-resolution
case. Updated the operation matrix/report with the distinction and coverage
limit; no tests were run. Queue item 9 remains open.

Queue item 9 module-upgrade input qualification (2026-11-23): the exact
`ModuleSnapshotRegistry.queueModule` validates the Timelock role, registered
escrow, nonzero address and code presence, but does not check expected
interface support. The registry constructor has no active-module arguments;
`SlowLaneQueueActivate` adds seven days after the latest queue. The pinned
`ModuleManagementContract.t.sol` source covers role/delay/queue behavior but
not a code-bearing wrong-interface module and was not run in this continuation.
Updated the Monad matrix/report to require exact module identity/interface
review before queueing. This remains a privileged upgrade qualification
requirement, not an unprivileged bypass. Queue item 9 remains open.

Queue item 9 YIELD_DIST API recheck (2026-11-23): exact SEW 0.1.1 source
still accepts `YIELD_DIST` in queue/activate calls but has no active module
storage branch or getter result; the selected invariant test calls the
selector without checking that it took effect. Monad excludes yield, so this
is dormant in the selected profile and remains an API/observability finding,
not a current payout bypass. Updated the operation matrix/report with the
profile-specific applicability and test boundary; no tests were run. Queue
item 9 remains open.

Queue item 4 prepared-policy/realized-statement binding review (2026-11-23):
rechecked the exact PRF 0.4.2 Rust guest at coprocessor source parent
`18b477b6408f701cafb127072d327c3fc1c52819` against the architecture spec in
the selected PRF source snapshot. The production guest hashes
`prepared-operation.policy-root` into the prepared-operation root but does not
require it to equal the independently derived realized-statement root. This
does not establish a source defect: the architecture's
`allocation-entitlement-policy.v1` is a configuration commitment that
deliberately does not commit the realized population, and
`CONTROLLED_ENTITLEMENT_SOURCE_PROFILE_V1.md` defines a separate program
identity that imposes the equality constraint for controlled sources while
explicitly leaving production source authorization as a separate requirement.
The selected profile still lacks reproducible configured ELF/VKey identity and
authenticated source authorization, so do not treat the policy root as
authorizing a particular population. This finding hypothesis is closed as
unsubstantiated; the independent provenance/authorization blockers remain.

Queue item 9 custom-resolver operation-scope continuation (2026-11-23): exact
SEW 0.1.1 source at `6138a9fddf953cd5f651f6367c35cc9410592fd7` confirms
`resolverMustBeContract` only checks that a nonzero `customResolver` has code;
the selected resolver is stored per escrow and is the sole settlement
authority. The Monad matrix now includes this override in creation policy and
records the lack of rehearsal arguments. An owner must require zero overrides
or qualify each allowed resolver. No tests were run. Queue item 9 remains open
for the wider callable-surface, role-handoff, target-state and owner-disposition
review.

Queue item 1 root PRF proof-admission composition continuation (2026-11-23):
exact PRF 0.2.0 source confirms the configured adapter path fails closed at
three separate points: `sp1Verifier_` resolves to the deployer EOA; the
configured `publicValuesSchema_` literal `v1` is rejected because the adapter
supports only `evm-bytes32-v1`; and no selected bootstrap action registers,
activates or seals a verifier entry in the Governor-controlled registry. The
registry's canonical-root seal and entry mutations were inspected at
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`. This is proof-path unavailability,
not a bypass in the configured composition. The separate permissive
code-bearing verifier binding risk remains conditional on privileged
misbinding. No tests were run. Queue item 1 remains open on the genesis and
configuration-executor dependencies, SEW facet/role/registration path, and
source/artifact provenance.

Queue item 2 V1 selected admission composition continuation (2026-11-23): the
exact selected profile has no verifier adapter, its verification maps are
empty, and no bootstrap action registers, activates or seals an entry, while
the executor is constructed with initial registry root `0x4444…4444`. Exact
`PrfStatementAdmission` source requires a sealed/canonical active root and an
active adapter entry before issuing the receipt that the V1 allocator needs.
This means the selected graph cannot activate after the already-confirmed
permissionless reserve funding transition, making the funds-at-allocator
liveness/custody failure concrete for this configuration. No tests were run.
Queue item 2 remains open for source/test closure, repaired lifecycle,
reproduced clean release provenance and selected-composition review.

Queue item 3 ratification-controller call-flow continuation (2026-11-23):
manually rechecked the exact selected controller source. Permissionless
`registerPrepared` only mirrors an upstream Prepared state; both funding and
refund require the separately bound execution caller. Assurance consumption,
prepared-operation finalization, and reserve funding occur in one transaction,
so a downstream revert rolls back the preceding state changes. No new
permissionless funding/refund route was established. The selected bootstrap
still omits the reverse binding/execution caller and selects no dispatcher;
the legacy route still has no beneficiary claim lifecycle. No tests were run.
Queue item 3 remains open.

Queue item 4 selected V2/V3 finalization compatibility recheck (2026-11-23):
at the exact local source pin, the selected
`SourceBoundProRataEntitlementRatificationControllerV1.finalizeProtectedCapital`
calls `scopedOperationId()` and `finalizeProtectedCapital()` through
`IProtectedCapitalFinalizerV3`, while the selected `OnchainShortfallReserveV2`
implements neither selector. The local operation plan does not select this
call, so this is a dormant incompatible endpoint rather than an observed
capital loss; the separate PRO-95 V3 composition must be reviewed independently.
The report already records the exact source/test scope and V3 comparison. No
tests were run. Queue item 4 remains open for guest identity, complete source
and operation review, and profile qualification.

Queue item 6 PRO-95 V3 reserve complete callable-path recheck (2026-11-23):
manual trace at exact candidate parent
`f23fcfc2d0f58e2be5732c0c37ddb179c323d513` found no new unprivileged
withdrawal path across reserve deposit, reservation, ratification, activation,
refund and finalization. Exact delta/allowance checks and the closed-operation,
zero-liability, no-holds and exact-protected-balance finalization gates are
present. Direct token donations remain a permanent finalization grief path;
the wrong one-time authority and donation findings remain candidate-only.
No tests were run. Queue item 6 remains open for provenance, selected status,
external dependencies and release disposition.

### Queue item 5 Base entitlement readiness handoff

The profile currently reports integrity `VALID`, deployment `BLOCKED`,
`deploymentEnabled=false`, and `admissionEnabled=false`. Its 12 readiness IDs
are kept as separate work items below; resolving a code/build item does not
substitute for an owner approval or current chain observation.

| Profile readiness ID | Class | Evidence/action needed to close |
|---|---|---|
| `bounded-demo-configuration-authority-approved-and-bound` | Owner approval + deployment input | Approve the bounded-demo authority model, identify the exact administrator and signer policy, bind the selected code-bearing authority, and assert final roles. |
| `deployment-ledger-staged-genesis-root-and-seal` | Deployment artifact + approval | Produce the staged deployment ledger with the independently derived nonzero genesis root, runtime hashes, sealing transaction, and postcondition evidence. |
| `deployment-ledger-derived-verifier-registry-root-and-governed-selection` | Source tooling + governed input | Provide an executable, pinned registry-root derivation path; derive the canonical root from exact adapter entries; approve the governor selection, registration, activation and sealing evidence. The current selected PRF source does not contain the named Clojure namespace; the separate schema-omission finding was withdrawn after exact-source review. |
| `base-entitlement-deployment-profile-resolver-and-runtime-verifier` | Resolver/build integration | Implement and pin the Base entitlement profile resolver; resolve the exact 0.4.0 artifact bundle and compare deployed runtime identities before enabling admission. |
| `approval-to-use-circle-usdc-for-protected-operation` | Owner / asset policy | Record explicit approval for the testnet asset and protected-operation use; the current chain observation identifies the token but does not supply that approval. |
| `base-usdc-full-cbor-metadata-and-release-artifact-attestation` | External source provenance | Obtain complete implementation metadata/source correspondence and an attestation tying the selected Circle release/artifact to the observed proxy implementation and linked library. |
| `funded-usdc-account-and-allowance-approval` | Funding / operation approval | Name the payer, verify current USDC balance and allowance on the selected chain, and record approval for the exact amount/spender. |
| `fresh-base-deployment-derived-witness-and-groth16-proof` | Build + operation evidence | Reproduce the selected guest ELF/VKey with a pinned toolchain, then produce and verify a fresh witness/proof derived from the exact staged Base deployment and approved operation. |
| `operation-specific-recipient-and-funder-authorization` | Owner / operation approval | Identify and approve exact funder and beneficiary addresses and bind them to the operation commitment and reviewed calldata. |
| `approved-direct-configuration-authority-address-and-signer-policy` | Owner / key custody | Approve the direct authority address, signer threshold/custody, transition policy, recovery and revocation procedure; verify deployed identity and postconditions. |
| `approved-post-deployment-entitlement-execution-caller-contract` | Contract + owner approval | Select and source-pin a code-bearing dispatcher/execution-caller contract, approve its identity, bind it once, and assert the binding. At exact PRF 0.4.0 source, this one-time caller is required for entitlement `ratifyAndFund`, `activateEntitlement`, and pre-activation `cancelAndRefundEntitlement`; the dispatcher must treat permissionless `registerPrepared` as already possibly complete and preserve retryable all-or-nothing transaction behavior. Exercise the refund route as well as successful activation before enabling production operations. |
| `successor-staged-genesis-and-governed-selection-orchestration` | Deployment tooling + governance | Implement and review the ordered staged-genesis, verifier-registry and configuration-selection orchestration, including canonical roots, atomicity/failure recovery and final assertions. |

Current chain observation `observations/circle-base-sepolia-usdc-read-20261123.json`
is block-scoped and not finalized; it does not establish authority key
custody, selected-account blacklist status, payer funds/allowances, or token
source metadata equivalence. The profile remains disabled until both the
technical evidence and the explicitly identified owner approvals are present.

Queue item 7 SEW Core Base role-administration surface continuation
(2026-11-23): the selected 0.1.2 vault ABI exposes inherited
`grantRole`/`revokeRole`/`renounceRole` calls, omitted from the operation matrix.
At exact source commit `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, the vault
inherits OpenZeppelin `AccessControl` without custom role-admin overrides; the
constructor initially grants `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to the
deployer. This is an operation-scope and role-handoff evidence gap, not an
unprivileged exploit finding. The README now records the transition sequence
and required postconditions. Queue item 7 remains open for exact Base calldata,
final role-holder assertions, and review of the remaining operation surface.
Continuation (2026-11-26): the standalone Base profile now lists selected
`role-administration` scope with the three inherited selectors and requirements
for approved holders, ordered deployer-to-Timelock handoff, and post-handoff
role assertions. The profile inventory gap is closed; chain calldata, approvals,
and final role-state evidence remain outstanding. No tests were run.

Queue item 8 SEW full-appeal custody and claim surface continuation
(2026-11-23): fetched `BondLedger.sol`,
`ResolverIncentiveModuleV2BondLedger.sol`,
`BondTokenRegistry.sol`, and `DecentralizedResolutionModule.sol` from the
authoritative `Sew-Protocol/sew-protocol` repository at exact release commit
`633baec2c951476483b5469e4d6f6e72f16a0463`. `BondLedger.claim` debits and
transfers only the named recipient's claimable amount; facade claim methods
also require the caller to be that recipient and filter by the recorded asset.
No claim-redirection route was found. This does not change the inherited
`revokeRole` bypass of the pending-operator removal guard, the permissionless
DRM appeal-mutator finding, BondTokenRegistry cross-queue invariant gap, or
terminal cleanup/stranding findings. The local SEW checkout was not used as
source evidence because its current content hashes differ from the release
pin. Queue item 8 remains open for remediation/disposition and remaining
source/test closure. No tests were run.

Queue item 9 SEW Monad partial-release authority and accounting source trace
(2026-11-23): at exact SEW 0.1.1 pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`,
`EscrowVault.partialRelease` requires `PENDING`, rejects an attached V2.5
yield module, bounds a positive amount by remaining post-fee principal, and
consults the selected release strategy. The selected `DefaultReleaseStrategy`
allows the escrow sender or its nonzero `releaseAddress`; the payout beneficiary
is fixed to the escrow recipient. Full release of the remainder transitions to
`RELEASED`; otherwise the recipient gets a pull claim. This source trace found
no recipient-redirection or over-release path; the unresolved issue remains
that the candidate's owner has not accepted or excluded this callable route.
The Monad operation matrix now states the guards and ledger effects. Exact
source: [`EscrowVault.sol`](https://github.com/Sew-Protocol/sew-protocol/blob/6138a9fddf953cd5f651f6367c35cc9410592fd7/contracts/core/EscrowVault.sol)
and [`DefaultReleaseStrategy.sol`](https://github.com/Sew-Protocol/sew-protocol/blob/6138a9fddf953cd5f651f6367c35cc9410592fd7/contracts/modules/DefaultReleaseStrategy.sol).
No tests were run.

Queue item 1 SEW 0.1.0 root bootstrap exact-source recheck (2026-11-23):
resolved the crosswalk's JJ change ID
`ukqvkxyqpvpxzlolusynwzronwkqooqq` in the clean SEW source workspace to
commit `cb2af2f916d80c3d6c4c4a11b3ba9bc73d4cd308`. At this pin,
`EscrowVault` requires deployed code at `moduleManagementAddress`, while root
architecture binds the deployer EOA and selects no `ModuleSnapshotRegistry`.
`EscrowCreation._createEscrow` independently reverts `ZeroCreationPolicy`
until a policy is bound; root architecture selects none. All three root
environment overlays each have only one bootstrap action, granting the
Governor proposer role; their assertions cover that grant and governance-token
properties but do not cover SEW deployment postconditions. They omit registry
deployment/registration/module activation, creation-policy binding, DRM facet
installation, DRM role setup, and vault registration. The
exact `EscrowVault`, `EscrowCreation`, `ModuleSnapshotRegistry`, and DRM source
hashes match the root findings already recorded in the report. This confirms
the local and fork deployment blockers and the public composition gap; it does
not infer any live-chain state. No tests were run.

Queue item 2 PRF V1 reserve/allocator state trace (2026-11-23): re-read exact
0.2.0 `OnchainShortfallReserveV1` and `ProductionProRataAllocatorV1` at
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`. Permissionless reserve
`fundOperation` changes the reserve record to `Funded`, decrements reservation
accounting, transfers funds into the allocator, then clears
`activeShortfallOperationId`. The reserve's activation wrapper requires that
same ID and an `Active` reserve record, so it cannot activate afterward even
with valid proof-admission data. Reserve cancel/expiry also requires `Active`;
allocator activation/cancellation requires the reserve as its immutable
authority, and no reserve wrapper can reach cancellation in the post-funding
state. This confirms the already-reported V1 custody/liveness failure, not a
new finding. Allocator source SHA-256:
`3fb1f9a5ca5846129a02c2239428bd0c62b5e56cb68d3081f7527a9ab7d49ad0`.
Queue item 2 remains open for source/test closure, lifecycle repair and clean
release provenance. No tests were run.

Queue item 3 PRF V2 legacy-funding versus entitlement-path distinction
(2026-11-23): exact allocator source has separate legacy `_operations` and
beneficiary `_entitlementOperations` storage. The selected
`SourceBoundProRataRatificationControllerV2.ratifyAndFund` calls the reserve's
legacy `ratifyAndFund`, which creates/funds the legacy operation. The
controller's only post-funding operation is `cancelAndRefund`; it has no
entitlement activation, beneficiary withdrawal, or conversion call. The
allocator's `withdraw` path requires an activated entitlement operation, which
this controller never creates. Therefore the legacy fund/cancel test path does
not supply a beneficiary-claim lifecycle. This confirms the existing V2
ratification composition gap; no new contract bypass was found and no tests
were run. Queue item 3 remains open for a selected entitlement-aware lifecycle,
complete bindings, provenance, and finding disposition.

Queue item 4 PRF 0.4.2 bootstrap cross-profile binding check (2026-11-23):
unlike the 0.2.0 ratification profile, the selected 0.4.2 environment does
bind `SourceBoundProRataControllerV2` back to the selected entitlement
ratification controller and asserts that binding, along with the allocator
funding authority, assurance consumer, and reserve ratification authority.
Do not carry the 0.2.0 missing reverse-binding finding onto this profile. The
0.4.2 profile still has no `bindExecutionCaller` action or selected dispatcher;
its `sealGenesis` action also supplies the all-zero instance root that exact
source rejects. Separately, the constructor-set application authority remains
the reserve ratification authority until the later binding action, and the
source ratification routes do not check the bound flag; this remains a
privileged setup-boundary risk. Queue item 4 remains open for a valid approved
genesis, proof identity/reproduction, execution dispatch, test/replay closure,
and owner disposition. No tests were run.

Queue item 5 Base entitlement execution-caller recovery path trace
(2026-11-23): exact PRF 0.4.0 controller source gates all three operational
actions—`ratifyAndFund`, `activateEntitlement`, and `cancelAndRefundEntitlement`—
on the same one-time bound, code-bearing `executionCaller`. The refund path
delegates to the reserve, which verifies a funded, not-yet-activated allocator
record and exact custody/token deltas before returning funds. `registerPrepared`
is permissionless, so a dispatcher must tolerate that state being set before
it runs. The Base profile selects no execution caller and remains disabled;
this is a source-confirmed operation/recovery dependency, not a new bypass.
The Base readiness task now spells out the required dispatcher methods and
recovery exercise. No tests were run.

Queue item 6 PRO-95 current profile gate recheck (2026-11-23): direct
`./node_modules/.bin/ts-node src/cli/validate-pro-95-base-sepolia-demo.ts`
returned `VALID / BLOCKED`. The current profile keeps deployment, operation,
and broadcast disabled; its 0.4.3 bundle is an unpublished local fixture with
an environment-overridden source revision and no deployment plan. The profile
lists nine unresolved deployment, asset re-observation, proof, cost-cap,
funding, header-source, and package-review dependencies. This is a successful
profile validation result, not protocol/source or public-chain qualification.
Queue item 6 remains candidate-only and open.



Root/legacy PRF verifier wiring follow-up (2026-11-26): `config/architecture.edn` now declares `:prf/sp1-verifier-groth16`, makes the allocation adapter depend on and bind to it, and sets `publicValuesSchema_` to `evm-bytes32-v1`. Local and Base Sepolia fork deployment orders include the verifier before the adapter. `npm run resolve:local` passed with 9 contracts and spec hash `0xf3f6918f3a93d970551c4483043baa0150a35f70b2b7bae8dcf3ff1ddc31d3d9`; `npm run resolve:base-sepolia-fork` passed with 9 contracts and spec hash `0x8c486066d2a93cd18fc5e72f48498a74f23d6b0cf59e49c1268899ca23856faa`. `npm run resolve:base-sepolia` remains blocked at `PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`, a pre-existing explicit role-holder requirement. Crosswalk rows and spec hashes were updated for the three root profiles. This fixes deterministic constructor wiring, not verifier ELF/VKey provenance, registry bootstrap/registration, genesis/executor deployment, or SEW readiness.


Root-local governance quorum correction (2026-11-26): the local environment now overrides the governor's 4,000,000-token absolute quorum to 100,000 tokens and asserts both quorum and the 1,000,000-token governance-token supply. `npm run resolve:local` passes at spec hash `0xf3f6918f3a93d970551c4483043baa0150a35f70b2b7bae8dcf3ff1ddc31d3d9`. The Base fork uses a separately configured 1,000,000,000-token external test token and was not changed. No proposal/vote rehearsal or role-custody qualification was performed.


PRF V1 funded-operation lifecycle fix candidate (2026-11-26): exact 0.2.0 source review found that reserve funding clears the active operation ID, while activation requires it and funded operations cannot be cancelled or expired. The worktree patch changes activation to require the persisted Funded operation state, and adds exact-refund cancellation/expiry for funded-but-unactivated operations. `OnchainShortfallReserveV1.t.sol` passes 18/18 and `ProductionProRataAllocatorV1.t.sol` passes 11/11. The reserve lifecycle test uses an admission stub and therefore does not qualify proofs. Five V2 focused suites also pass 40/40 on the same worktree; combined V1/V2 focused count is 69/69. Source and test hashes are recorded in the crosswalk. The PRF 0.2.0 deployable artifact remains unchanged; independent review, release/rebuild, proof admission, and selected-controller/configuration evidence are still required.


PRF verifier-registry adapter-code guard candidate (2026-11-26): for selected PRF 0.2.0 rows, the source worktree now rejects nonzero adapter addresses with no runtime code during registration. The exact `PrfGenesis.t.sol` suite passes 10/10. This removes the no-code registration case only; approved code identity, metadata agreement, registry bootstrap and artifact rebuild remain open.


PRF admission/registry dependency guards (2026-11-26): source candidates for 0.2.0 and 0.4.0 now reject no-code admission executors/registries and no-code registered verifier adapters; 0.4.2 rejects no-code registry and adapter addresses and already rejects a no-code executor through its constructor getter. Exact-focused admission/registry suites pass 19+10 for 0.2.0/0.4.0 and 20+11 for 0.4.2. This does not validate code-bearing instance identity, approved proof metadata, registry bootstrap, artifact release, or current runtime.

PRF 0.2.0 ratification local bootstrap refresh (2026-11-26): the local environment now resolves a prepared-controller reverse-binding action and exact binding assertions. Fresh resolution passed with 13 contracts at spec hash `0x2e5bc2e33342b80486c3bc3d0e3c30d0eee9ac38899dbf7042213a527003bee3`. Earlier queue notes that say this action is absent describe the prior configuration and are superseded for local resolution. Execution caller/dispatcher, legacy beneficiary payout lifecycle, admission registry/genesis configuration, and source/artifact provenance remain open; configuration resolution is not bootstrap execution evidence.

PRF entitlement-assurance binding guard candidate (2026-11-26): PRF 0.4.0 and 0.4.2 source worktrees now reject no-code ratification consumers and require getter agreement for both the assurance instance and prepared controller. Focused assurance suites passed 10/10 and 11/11; real entitlement-ratification integration suites passed 13/13 each. This mitigates accidental EOA/wrong-wiring binding but does not pin consumer runtime identity. The source changes are uncommitted and artifacts remain unreconstructed; queue items 4 and 5 stay open.

PRF 0.2.0 assurance controller-binding guard candidate (2026-11-26): the assurance now checks code presence and both controller wiring getters plus the prepared controller's permanent binding before its irreversible one-time binding. Focused assurance and real ratification-controller suites passed 10/10 and 13/13. This does not authenticate runtime code/artifact identity; the source candidate remains uncommitted with no artifact rebuild. Queue item 3 remains open pending independent source review, selected dispatcher/beneficiary lifecycle, admission configuration and provenance.

PRF admission executor-instance binding candidate (2026-11-26): PRF 0.2.0 and 0.4.0 candidates now compare the executor's chain-instance root with the selected genesis root; mismatched-root regression passes in both 20/20 admission suites. PRF 0.4.2 already contains this check at its selected source pin. The 0.2.0/0.4.0 changes are uncommitted, artifacts remain unchanged, and root/genesis authority drift, registry setup and dependency identity remain open.

PRF genesis authority-state seal check (2026-11-26): PRF 0.2.0 and 0.4.0 candidates now recheck the committed authority state root at `sealGenesis`; the post-construction drift regression passes in both 11/11 genesis suites. PRF 0.4.2 already contains the guard. Source candidates remain uncommitted and artifacts unreconstructed; genesis and authority bootstrap/runtime qualification remain open.

PRF reserve ratification-binding guard candidate (2026-11-26): the 0.4.0 Base-selected and 0.4.2 local candidate reserves now check the permanent authority-bound flag in the shared modifier, covering legacy/entitlement funding and all activation/refund routes. Both reserve suites pass 14/14. The patches are uncommitted and artifacts remain unreconstructed; 0.4.0 dependency checkout provenance remains limited by the deleted tracked OpenZeppelin subtree.

PRF admission dependency identity candidate (2026-11-26): all three source candidates now bind the executor to the exact genesis and verifier-registry instances supplied to admission; 0.2.0/0.4.0 also compare the chain-instance roots. Focused admission suites pass 22/22 (0.2.0/0.4.0) and 23/23 (0.4.2). Source candidates are uncommitted with no artifact rebuild; dependency runtime identity and registry/genesis bootstrap remain open.

Crosswalk selected-row test-reference structural recheck (2026-11-26): the
current crosswalk parses with 12 profiles and 162 contract rows (130 selected,
32 candidate-only). All 130 selected rows now have a `sourceTestFiles` field;
10 arrays are empty (seven Timelock dependency rows and three PRF script-local
token rows). This corrects the prior wording that described the array field as
missing. Evidence disposition is recorded for the 10 empty arrays: the exact upstream Timelock test passed 53/53 and the three script-local token rows have a documented exclusion. No selected package-local test path can be added for the seven external dependencies; row review status remains unchanged.

Root Governor Timelock cancellation wiring continuation (2026-11-26): exact
OpenZeppelin 5.4.0 behavior confirms that granting `PROPOSER_ROLE` after
Timelock construction does not grant `CANCELLER_ROLE`; only constructor-supplied
proposers receive both, and the selected constructor proposer list is empty.
Added an ordered Governor `CANCELLER_ROLE` grant and `hasRole` assertion to the
local, Base-fork, and Base candidate overlays. Local and fork resolution pass
with spec hashes `0xb0790dffa77b340722e3aceb4064c1be3969363a5faf227e4440bbb5183ea300`
and `0x9918c1063c4948f0ad80ae3bf12e46cc90da97b7906c210f5cfaeac2119dc162`;
resolved outputs were kept in `/tmp`. Public Base resolution remains blocked by
the unresolved `shared/timelock.admin` deployer placeholder. The local/fork
wiring gap is addressed at config level, but runtime role assertions and
renunciation of temporary deployer admin remain outstanding. No tests were run.

Base Sepolia read-only observation refresh (2026-11-26): the two-provider SEW
governance observer agreed at block 63968706; roles, linked Governor/token/
Timelock, delay and voting parameters match the earlier snapshot, while the
same delegate retains 99.999212% of supply without authorization or custody
evidence. Updated the standalone profile, README and validator/test observation
pointer to `base-sepolia-governance-wiring-20261126.json`. The PRF observer at
block 63968732 (single provider, canonical recheck true) reports 16/18
unresolved dependencies and two qualified Circle transitive rows with caveats;
retained as `observations/base-pro-rata-dependency-review-20261126.json`.
Neither observation changes readiness or approval status. No transaction was
signed or sent. The updated SEW profile test passed 6/6 and
`npm run validate:sew-core-profile` reports `VALID / BLOCKED`; no readiness or
approval gates were cleared. The PRF bundle verifier accepts the new retained
observation root. A second single-provider PRF bundle at block 63980016 was
also retained and verified, bundle root
`0xd0c43e8ef678a121afeead2795c6499d026d9cc70a92dc9c4374dcbd4cca709b`; its
decision count remains 16 `UNRESOLVED`, 2 caveated Circle `QUALIFIED`.
Multi-provider/actor/runtime qualification is still missing.

SEW Monad 0.1.1 profile operation-disposition continuation (2026-11-26):
compared the structured profile against its exact-pinned operation matrix. The
profile now links the matrix and lists nine callable paths with unresolved or
conditional owner dispositions; the role matrix explicitly covers inherited
`grantRole`/`revokeRole`/`renounceRole`. The validator rejects a missing or
incomplete disposition set. `npm run validate:monad-sew-core-profile` passes
with status `VALID / BLOCKED`; `npm run typecheck` passes. No tests or
transactions were run in this continuation. This closes the profile inventory
omission, not approvals, role-state, target-chain or production-readiness work.

PRF 0.2.0 V1 reserve candidate independent review (2026-11-26): inspected the
uncommitted patch in `/home/user/Code/.workspaces/prf-v2-assurance-scope-fix`,
parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`. Funded activation checks
both reserve and allocator Funded state; cancellation/expiry verifies exact
refund and allocator terminal state. No new unauthorized capital route was
identified in this bounded trace. Recorded a Low owner-policy/semantics item:
`reservationDeadline` enables anyone to expire Active/Funded operations, but
allocator configuration, funding and activation remain callable by the
application authority after that timestamp until expiry is the first
transaction. Existing tests cover funded refund and pre-funding expiry, not
post-deadline activation. Resolve whether the window is a hard activation
cutoff or a permissionless opt-in expiry race; if a cutoff, add timestamp gates
and a boundary regression. No tests were run. Candidate source/test hashes and
artifact limitations are in the report.

PRF candidate diff review continuation (2026-11-26): compared the
security-sensitive changes in the isolated 0.2.0, 0.4.0 and 0.4.2 workspaces.
No additional cross-scope authorization or capital-bypass route was identified
in the bounded review of reserve binding, assurance scope, reciprocal
controller bindings, admission executor/genesis/registry relationships,
registry adapter code checks, genesis sealing, and proof-mode source checks.
This does not close full source/dependency/artifact review. All candidates
remain uncommitted and unreleased; the 0.4.0 workspace still has an unrelated
tracked OpenZeppelin subtree deletion. Candidate test status is historical as
cited elsewhere; no tests were run as part of this bounded diff comparison.
The subsequent V1-only test result is recorded below. The new V1 deadline
semantics question is tracked separately.

PRF V1 candidate test follow-up (2026-11-26): the current reserve suite passed
18/18 using an external SP1 source remapping whose 131-file tree was previously
verified against locked revision `d3629729c3216eb51bd4859d027a8eb729399fa4`.
Foundry reused cached compilation (`No files changed, compilation skipped`),
so this is not a clean-build result. The suite has no post-deadline activation
regression; the policy/semantics question remains open.
The selected `ProductionProRataAllocatorV1.t.sol` suite also passed 11/11 with
the same cached-build limitation; combined selected V1 reserve/allocator
coverage is 29/29, not a full release or artifact qualification.

PRF 0.2.0 candidate rerun (2026-11-26): seven focused suites passed 99/99 at
candidate parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`: V1 reserve 18,
V1 allocator 11, V2 assurance 10, ratification controller 13, V2 reserve 14,
admission 22 and genesis 11. All reruns reused cached compilation; SP1 was
remapped to the separately verified 131-file lock tree. This is focused
candidate regression evidence only, not a clean full-source/dependency build,
artifact/release reproduction, Gate E real-proof run, or deployment approval.
The candidate remains uncommitted.

PRF 0.4.2 candidate rerun (2026-11-26):
`SourceBoundProRataEntitlementAssuranceV1.t.sol` passed 11/11,
`SourceBoundProRataRatificationControllerV2.t.sol` passed 13/13, and
`OnchainShortfallReserveV2.t.sol` passed 14/14 at candidate parent
`0dad4c2790a60ecca9a41c5d518f99522eab94ce`, using Foundry 1.7.1 / solc 0.8.33.
The assurance/controller tests compiled changed test files; reserve reused
cached compilation. The controller emitted one unused-return test-mock warning.
The candidate worktree is uncommitted and the selected package/artifact was not
rebuilt; these results do not close release, deployment-graph, or runtime
authority review.
Three additional 0.4.2 candidate suites passed: V2 allocator 5/5, statement
admission 23/23, and genesis 11/11; the six selected suites total 77/77.
Those three reruns reused cached compilation. Scope remains the focused
candidate regression paths; no clean full-source or selected artifact build,
real-proof run, or target-chain runtime verification occurred.

PRF 0.4.0 Base candidate rerun (2026-11-26): six focused suites passed 75/75
at candidate parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`: assurance
10/10, ratification controller 13/13, reserve 14/14, allocator 5/5, admission
22/22 and genesis 11/11. Five suites compiled; reserve reused cache. Commands
remapped OpenZeppelin to the 0.4.2 workspace, whose 897-file tree was previously
verified against the pinned `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`
revision; SP1 source was previously checked against its lock. This is focused
candidate evidence, not a clean checkout/full release build, artifact rebuild,
Gate E proof run, or Base runtime qualification. The 0.4.0 worktree retains a
pre-existing tracked OpenZeppelin deletion.

Protocol-deployments verification (2026-11-26): the full current workspace
suite passed 483 tests across 63 files, with five opt-in tests skipped and no
failures. `npm run typecheck` and both SEW profile validators pass. The
validators report `VALID / BLOCKED`; these results do not close any source
review row or chain-readiness blocker.

Root governance resolution recheck (2026-11-26): current `local` and
`base-sepolia-fork` resolve successfully with nine contracts (spec hashes
`0xb0790dffa77b340722e3aceb4064c1be3969363a5faf227e4440bbb5183ea300` and
`0x9918c1063c4948f0ad80ae3bf12e46cc90da97b7906c210f5cfaeac2119dc162`).
Public `base-sepolia` remains blocked by `PUBLIC_DEPLOYER_ROLE_BINDING` for
`shared/timelock.admin`; no production role holder is configured.

PRF profile gate recheck (2026-11-26): V2 ratification local resolves with 13
contracts at spec hash
`0x2e5bc2e33342b80486c3bc3d0e3c30d0eee9ac38899dbf7042213a527003bee3`.
V2 entitlement plan resolution fails closed with
`PRF_INITIAL_APPROVAL_REQUIRED` until authenticated source-bound inputs are
provided. The successor fork plan is structurally valid/local-only, with
`authorize-successor-configuration` as the first unimplemented prerequisite.
Base authority policy and entitlement/demo profile validators remain
`VALID / BLOCKED`; Base entitlement names 12 deployment prerequisites. This
does not close source review or public-chain readiness.

PRO-95 Circle USDC observation refresh (2026-11-26): the read-only observer's
two providers agreed at block `63978968`, hash
`0xfe536b881f1496e2e31de3b699dd138f3924339afde3c1e43fe47070661519b6`.
Proxy/implementation runtime hashes are unchanged from 2026-11-23; token
metadata is USDC/6 decimals, `paused=false`, and the fixed payer has zero USDC
and ETH. The observation is checked in under
`config/pro-95-base-sepolia-demo/observations/usdc-read-only-20261126.json`.
It does not cover current roles, allowance, blacklist, finality, source
equivalence or use approval; the candidate remains disabled and blocked.

Circle authority/blacklist refresh (2026-11-26): at canonical block hash
`0xbf4f71009703cc16095a5adaa13fad91cac8904322dabc208f3aac0314834ebd`, two
providers agreed on Circle's proxy admin, token owner/pauser, master minter,
blacklister and rescuer getters plus role-address code presence. The named
PRO-95 payer is not blacklisted. Evidence is
`observations/circle-base-sepolia-usdc-authority-read-20261126.json`. No
operation actor/spender/amount was selected, so key custody, other actors,
allowance/funding, finality and use approval remain open.

PRO-95 V3 focused fresh-compile recheck (2026-11-26): the exact candidate
reserve, interfaces, allocator, representation, mock and test sources used by
the focused path byte-match candidate parent
`f23fcfc2d0f58e2be5732c0c37ddb179c323d513`; the fresh `/tmp` build compiled
118 files with solc 0.8.33 and passed 8/8. SP1 and OpenZeppelin source trees
were previously verified against their lock revisions; Forge Std remains
unverified. No wrong-controller or unsolicited-surplus regression is checked
in. The V3 findings, candidate-only disposition, and unqualified artifacts
remain open.

PRF 0.4.2 entitlement encoding follow-up (2026-11-26): at exact coprocessor
parent `18b477b6408f701cafb127072d327c3fc1c52819`,
`core/src/source_bound_entitlement.rs` defines nine 32-byte words in the same
order and length as the exact 0.4.2 Solidity adapter at
`0dad4c2790a60ecca9a41c5d518f99522eab94ce`. A fresh focused Solidity run
compiled 122 files and passed the adapter suite 7/7. A fixed vector is retained
at `docs/protocol-source-review-vectors/prf-source-bound-entitlement-public-values-v1.json`
(288 bytes; SHA-256 `7cd292ced62859540a9b3647d1c5f54393c7db80ebeba809caa480a6072b59b3`).
The `allocation-kernel` package suite passed 84/84 at the exact coprocessor
source parent, including a temporary Rust assertion against these same bytes;
the Solidity adapter decoded all fields and `abi.encode(values)` reproduced
them exactly in a separate temporary test (1/1). To run the Rust package,
only two fixture include paths were corrected in a disposable JJ workspace;
both checked-in core paths point outside the repository. No protocol source or
lockfile changed. The vector/test confirms one encoding boundary, not guest
proof semantics or build identity. A third outside-repository include remains
in the untested SP1 proof CLI. ELF/VKey identity and exact guest build remain
unresolved.

PRF 0.4.2 fixture path candidate (2026-11-26): in a separate JJ workspace at
the exact coprocessor parent above, the two core `include_str!` paths and the
SP1 proof CLI path were corrected to the checked-in `vectors/` location. The
`allocation-kernel` package passed 83/83 with those three source edits. The
locked `cargo check` passed after fetching the required crates; its build
script produced the source-bound entitlement guest ELF with SHA-256
`4b1018cc999a6ca57fbabdc678d2b480c98f60e3746f5c382a8ffb5373d54b52`, which
differs from the configured `636330de…` identity. The candidate identity-only
run completed using SP1 SDK 6.3.1 and `rustc +succinct
1.94.0-dev`, emitting VKey
`0x000580b44d23fa3c85b9b12eb682c55182749bde476f6631cfbd43f8b85449e4`, which
also differs from configured `0x00d90efa…`. No proof was generated and the
toolchain is not source-pinned. The three-line candidate remains uncommitted in
`/home/user/Code/.workspaces/prf-entitlement-include-path-fix`; the pinned
source checkout remains unchanged. This fixes fixture lookup only and does
not qualify proof semantics.

OpenZeppelin Timelock dependency tests (2026-11-26): the official
`TimelockController.test.js` from OpenZeppelin Contracts tag v5.4.0, source
commit `c64a1edb67b6e3f4a15cca8909c9482ad33a02b0`, passed 53/53 in an isolated
`/tmp` checkout. Its `TimelockController.sol` SHA-256
`4a5946a9ea4abbaef29225dc42da6c50c66bb13cae1b592607222599b0526f64` matches
the package resolved from the selected SEW lockfile. The test used the tag's
locked JS dependencies (Hardhat 2.24.0, hardhat-exposed 0.3.19) and a temporary
review config with solc 0.8.39, optimizer, IR, and Cancun EVM because the
tag's default 0.8.27 compiler could not be fetched. This validates upstream
Timelock behavior; it is not a release-compiler rebuild or profile-specific
role/handoff rehearsal. Selected Timelock rows remain `IN_REVIEW`.

Selected PRF real-proof admission tests (2026-11-26): at the exact local
entitlement EVM source parent `0dad4c2790a60ecca9a41c5d518f99522eab94ce`,
`PrfStatementAdmissionRealProof.t.sol` passed 11/11 and
`PrfSourceBoundEntitlementAdmissionRealProof.t.sol` passed 1/1. At the exact
Base 0.4.0 artifact source parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`,
the same two suites passed 11/11 and 1/1. Both runs used Forge 1.7.1 and solc
0.8.33 in clean JJ workspaces with output/cache under `/tmp`. The adapter suite
`PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` also passed 7/7 at both
parents, yielding 19/19 focused tests per version. All three suites were
rerun against Forge Std revision `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`;
`src/Test.sol` SHA-256 `6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`
matches the fetched JJ workspace at that revision. SP1 v6.1 source
hash `48e1db5b…` matches foundry.lock revision
`d3629729c3216eb51bd4859d027a8eb729399fa4`. OpenZeppelin 5.7.0 Timelock
source hash `50265193…` matches official tag commit
`cab19933c33c2ad1d4c7a84864a3601dddfd16f3`. Forge Std is not in
`foundry.lock`, but its exact source was used for these suites. A broad `test/*RealProof.t.sol`
filter also selected five unrelated Gate E tests that failed because required
fixture environment variables were absent; the two scoped suites passed at
each source parent. These tests exercise verifier/admission behavior, not the
Base profile's configured guest identity or production authority wiring.

PRF V1 lifecycle candidate deadline recheck (2026-11-27): static review found
that `fundOperation` accepted a call at/after `reservationDeadline` while the
operation remained Active, and `activateAllocatorOperation` accepted a funded
operation after that deadline if permissionless expiry had not executed yet.
This left the immutable deadline dependent on transaction ordering. The
candidate now rejects both late funding and late activation with
`ReservationDeadlinePassed`, with regression cases in
`OnchainShortfallReserveV1.t.sol`. The modified source and test hashes are
`3310aa81c3c51758e9938f795e6d8d777f6e11d9e749321a1f762e86ac45945d` and
`2be26b359b3641f730495215b0371eb520e0e0402a3f88873fdcf1a5e8211efb`.
The focused `OnchainShortfallReserveV1.t.sol` suite compiled with solc 0.8.33
and passed 20/20, including both new deadline regressions. The candidate
workspace lacked its SP1 submodule checkout, so the exact verifier file was
temporarily linked from the PRF workspace; its SHA-256
`48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0` matches
the recorded v6.1.0 source. The temporary link was removed. The candidate and
selected 0.2.0 artifacts remain uncommitted and unchanged, respectively.
Queue item 2 remains open.

PRF candidate genesis/admission binding review (2026-11-27): static inspection
of `PrfChainInstanceGenesis`, `PrfStatementAdmission`, and
`SewConfigurationExecutor` found no post-construction pointer rebinding path.
Admission checks its immutable genesis/executor/registry identities at
construction, then rechecks the pinned configuration root and epoch and the
current sealed/canonical registry root on every admission. The executor's
configuration mutation path remains authority-gated and increments the epoch.
No new bypass was found in these candidate changes. Source SHA-256 values:
genesis `f3a5564a08da5e7fef68430c1c52f66857b3e90b2ad6685d463fea454b20dc10`,
admission `6fadaf22525fb955b630d8430fd005614a42c8cdc1988f406005bdb45945d71c`,
executor `184ad5b3b6871194deadcb4cf620bb7157996a9e974b865644ed83c4b119bef6`.
No tests were run for this static review. The candidate remains uncommitted;
selected artifacts and authority/runtime qualification are still open.

PRF 0.4.0/0.4.2 entitlement-ratification controller constructor guards
(2026-11-27): both candidate versions now reject no-code
`preparedController`, `assurance`, and `reserve` dependencies with
`InvalidDependency`, preventing an irreversible deployment around an EOA or
empty address. `SourceBoundProRataEntitlementRatificationControllerV1.t.sol`
passed 14/14 in each version with solc 0.8.33. The 0.4.0 JJ workspace still
reports its OpenZeppelin subtree deleted while Forge sees a physical copy, so
its dependency source is not independently qualified; the 0.4.2 workspace has
no such deletion. Source/test SHA-256 values are 0.4.0
`68f79e96c222821881f34c0847a40765fc62184149912072a06ed84129565dd2` /
`8a26ab064f2392705c589ed7a364b61ea93cf7df3169920c85f67c8116f546c2` and
0.4.2 `57c181f4ca09aadf65d6077ebe7cac6247fefcfa2a94d4adb1daa4fae430e653` /
`34bb04ebc1a41b02e85acac59a3dae34ac575827244380666c58d3d2e15e930c`.
These are uncommitted candidate fixes; they require independent review and do
not establish expected runtime identity for code-bearing dependencies or
qualify selected artifacts. Queue items 4 and 5 remain open.

PRF 0.4.2 entitlement withdrawal trace (2026-11-27): the allocator verifies
the entitlement-table opening on every withdrawal, prevents reuse by both
index and canonical claim-identity hash, applies the required allocation proof
mode as the maximum of live governance mode and caller minimum, and updates
liability/claim state before an exact-delta token transfer under a reentrancy
guard. An invalid optional allocation proof is accepted only when effective
mode is REQUESTED and is recorded as an observation; REQUIRED rejects missing
or invalid proofs. Constructor code-presence and initial-mode checks close the
no-code/undefined-mode deployment path but do not pin the proof-mode source's
runtime identity; its authority and implementation remain configuration trust
inputs. No new unprivileged withdrawal bypass was found in this bounded trace.
Source SHA-256 `eaf392e0d4a1a88f2df927960f6271438ea153c13e319d9ecb0089582eec67b8`;
test SHA-256 `6fb037b89098fa7c5a58413189ba789070bb3e7edaa7ddf66f7e5f538287876d`.
No tests were run for this continuation. Queue item 4 remains open for exact
guest identity/build, full cross-contract lifecycle and artifact provenance.

PRF 0.4.0/0.4.2 entitlement-assurance constructor guards (2026-11-27): both
candidate workspaces now reject no-code `admission`, `sourceAdapter`, or
`preparedController` dependencies at construction with `InvalidDependency`.
This closes the accidental EOA binding path that otherwise deployed an
assurance contract whose receipt, adapter, or prepared-operation calls would
fail later. Regression coverage rejects each of the three dependency slots.
The 0.4.0 focused assurance suite passed 11/11, and the 0.4.2 suite passed
12/12, both compiled with solc 0.8.33. Source/test SHA-256 values are 0.4.0
`a13f5b85e02500832aa6dd128621f1f9467204e1b97f6a2dd113f8252db986df` /
`da2298ddf24d530c44204e4b4bef3db23856b492346271f8490d9fbb46eb1f0b`, and
0.4.2 `a13f5b85e02500832aa6dd128621f1f9467204e1b97f6a2dd113f8252db986df` /
`d1fb9a59db120ae5c4c4af5a56b5ac9db17f4f537ca1fa6b03e414ed7fc113d6`.
These are uncommitted candidate changes; no selected artifacts were rebuilt.
They verify code presence only, not expected runtime identity for code-bearing
dependencies. The 0.4.0 workspace also reports its tracked OpenZeppelin tree
deleted while the physical tree used by Forge was present, so that test's
dependency source is not independently qualified here. Queue items 4 and 5
remain open.

PRF 0.4.0/0.4.2 reserve ratification-controller binding follow-up (2026-11-27):
both candidate `OnchainShortfallReserveV2.bindRatificationAuthority` paths now
reject no-code and unrelated addresses and require the controller's reserve,
assurance, and prepared-controller getters to describe one reciprocal,
finalized binding graph. Tests construct that valid graph, reject an EOA and
unrelated allocator, and route successful ratification through the bound
controller. Focused reserve suites passed 14/14 in each workspace with solc
0.8.33. The 0.4.0 workspace still reports the tracked OpenZeppelin subtree
deleted while Forge compiled against a physical copy, so its dependency
provenance is not independently qualified. Candidate hashes and limitation
are recorded in the report; selected artifacts remain unchanged and unbuilt.

PRF 0.4.2 guest identity locked rebuild (2026-11-27): from the coprocessor
candidate at source parent `18b477b6408f701cafb127072d327c3fc1c52819`,
`cargo +succinct prove build --locked -p source-bound-entitlement-sp1-program`
completed using rustc `1.94.0-dev` and Cargo.lock SHA-256
`acbd6d5c402eda027c91b0078353ee57a9bcad2df1ed5930b4f7b76e34aabe1a`.
Output ELF SHA-256 `4b1018cc999a6ca57fbabdc678d2b480c98f60e3746f5c382a8ffb5373d54b52`
reproduces the prior identity-only build, but differs from the configured
`636330de…`; the recorded VKey `000580b4…` likewise differs from configured
`00d90efa…`. Cargo-prove itself is machine-installed (`8252c29`, 2026-06-25)
and is not pinned by the selected source. This confirms the selected locked
guest source does not reproduce the configured pair under the available
toolchain; it does not establish the provenance of the configured historical
identity or authorize replacing it. Item 4 remains open for owner selection
of the intended identity, reproducible toolchain provenance, and profile
requalification.

PRF readiness validator refresh (2026-11-27): the Base Entitlement validator
reports integrity VALID and deployment BLOCKED with the same 12 unresolved
inputs; the Base authority-policy validator reports VALID / BLOCKED. The
successor-fork plan is structurally valid and local-only, but executable
deployment stops at `authorize-successor-configuration`. PRO-95 reports VALID
/ BLOCKED. These are current repository-configuration checks only; they do not
resolve external approvals, source/artifact identity, chain state or execution
readiness. Profile dispositions remain unchanged.
