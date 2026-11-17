# Protocol and Source Review Report

## Latest review continuation (2026-11-27)

Deployment-unit inventory reconciliation found no omitted selected source:
Circle Base Sepolia USDC appears in the crosswalk under its profile display
name; `fixture/local-threshold-safe` is declared in the `prf-assurance` unit
but is not selected by a resolved profile or deployment plan. The plan records
the fixture as unselected and proposed.

Crosswalk metadata audit found and corrected one selected artifact row with a
missing `sourceCommit`: the Monad candidate's OpenZeppelin Timelock now points
to upstream commit `c64a1edb67b6e3f4a15cca8909c9482ad33a02b0`, alongside the
SEW lockfile's package-integrity pin. Rechecking all selected non-external
artifact rows found no remaining missing source repository/revision, FQN,
artifact path, or artifact hash fields across 127 selected artifact rows (the
130 selected rows also include three external-dependency entries; 32 candidate-only
rows are excluded from this artifact-metadata check). This is an inventory metadata
check, not closure of any row's review findings or dependency provenance.
I also resolved all seven distinct selected PRF/SEW source revisions through
JJ in their authoritative checkouts: three PRF revisions and four SEW
revisions, including the SEW 0.1.0 clean rebuild change ID. The eighth
selected source revision is OpenZeppelin v5.4.0; its full upstream commit and
lock-integrity-matched source bytes are recorded on the Timelock row. No
selected source revision in this crosswalk is currently missing from the
recorded authoritative source evidence. I normalized the 15 root-profile
SEW 0.1.0 rows from the JJ change ID to its resolved full commit hash and
retained the change ID in `sourceRevision`.
I independently recomputed the on-disk fixture SHA-256 for each selected
artifact row: all 127/127 matched, with no missing selected artifact files.
This confirms the recorded artifact-file hashes only; it does not reproduce
all 89 distinct artifact builds or resolve the known PRF 0.2.0 bundle-root
mismatch, source findings, or external dependency state.

The PRF V2 candidate reserve-binding guard was re-reviewed at
`/home/user/Code/.workspaces/prf-v2-assurance-scope-fix`. It rejects no-code
and unrelated-contract addresses and checks reciprocal controller/assurance/
prepared-controller wiring. That does not authenticate the selected controller
identity: a self-consistent unauthorized graph can implement the checked
getters. Keep this candidate finding open pending an immutable/pinned expected
identity or equivalent authenticated binding, plus a regression for a
self-consistent unauthorized graph. Candidate reserve source SHA-256 is
`64fb4f45bc3aa5a8e802b12638e83dae7a039100189abc35a1cb166d4dbd8053`; its test
SHA-256 is `148bd22c62dc55500bd6fd6175045614e5a80171610c4fed69566c80feee52d5`.
No tests were run for this recheck. The selected 0.2.0 source remains
unpatched, and the selected 0.4.0 Base release also remains affected by the
pre-binding route.

The separate uncommitted 0.4.0 candidate at
`/home/user/Code/.workspaces/source-review-prf-v040` uses the same structural
reciprocal-getter validation and has the same residual identity gap. Its
reserve source SHA-256 is
`e039ce512e504f5238da25b5faae92bc41d57df060c919dae35328badb4032ed`; its test
SHA-256 is `76952860483ad1c5b33ea8dd28043bf884b30cd0610a13af7dc3576cc6e3f1c0`.
No tests were run in this recheck. Neither candidate authenticates the
intended controller against an expected immutable identity.

The Base 0.4.0 admission candidate was statically inspected as well. It adds
constructor code checks for the configuration executor and verifier registry,
then requires the executor's chain-instance root, genesis address, and
registry address to match the admission's supplied immutable dependencies.
New admission tests cover no-code executor/registry addresses and each of
those three mismatches. The candidate verifier-registry source now rejects
no-code adapter entries, but the candidate tests contain no regression for
that new guard. Source hashes: admission
`6fadaf22525fb955b630d8430fd005614a42c8cdc1988f406005bdb45945d71c`, registry
`3d2a95456794b05f562309b0da1d182e30f3f84849468e8c00ce03b205f5e65b`;
admission test `9f58d18ef386772d719f6d7ec25440d23ad93a3bc92c4857b49e0852af0059c4`.
No tests were run in this recheck. These patches are uncommitted, artifacts
remain unchanged, and the selected 0.4.0 source still has the documented
constructor-instance and no-code adapter weaknesses.

The same Base candidate adds code-presence checks to the entitlement assurance
and ratification controller. Assurance binding checks reciprocal getters and
requires the prepared controller to have finalized the same ratification
controller; the controller constructor rejects no-code prepared-controller,
assurance, or reserve dependencies. Their tests cover no-code dependencies
and wrong getter values, but the assurance still does not pin the intended
controller identity. A self-consistent unauthorized implementation can satisfy
these checks if governance binds it in the prepared controller. The selected
Base profile also still lacks an execution-caller/dispatcher binding. Current
candidate hashes are assurance
`a13f5b85e02500832aa6dd128621f1f9467204e1b97f6a2dd113f8252db986df`, assurance test
`da2298ddf24d530c44204e4b4bef3db23856b492346271f8490d9fbb46eb1f0b`, controller
`68f79e96c222821881f34c0847a40765fc62184149912072a06ed84129565dd2`, and
controller test `8a26ab064f2392705c589ed7a364b61ea93cf7df3169920c85f67c8116f546c2`.
No tests were run for this recheck; selected Base artifacts remain unchanged.

The corresponding uncommitted PRF 0.4.2 local candidate has the same
controller-identity limitation. Its reserve checks code presence and
reciprocal bindings but has no immutable expected controller identity
(reserve SHA-256 `f91884cc10c7c50ec18a092236fc92e7b227543603c4f2967a9b47229762aa6e`).
The assurance and ratification controller add code-presence/structural checks,
but no such check authenticates controller bytecode or its intended address.
Candidate hashes are assurance
`a13f5b85e02500832aa6dd128621f1f9467204e1b97f6a2dd113f8252db986df`, controller
`57c181f4ca09aadf65d6077ebe7cac6247fefcfa2a94d4adb1daa4fae430e653`, assurance
test `da2298ddf24d530c44204e4b4bef3db23856b492346271f8490d9fbb46eb1f0b`, and
controller test `8a26ab064f2392705c589ed7a364b61ea93cf7df3169920c85f67c8116f546c2`.
No tests were run in this review increment. Selected 0.4.2 artifacts remain
unchanged; the source candidates need an authenticated identity design,
independent review, and release rebuild.

The PRF V1 reserve candidate was also statically rechecked. Its reserve now
guards allocator configuration, funding, and proof-backed activation at the
same deadline and can cancel or expire funded work after returning funds from
the allocator, with exact token-delta and terminal-state checks. However, the
new `test_FundedOperationCanActivateAndPayClaims` uses
`ISP1Verifier(address(1))`. Because `verifyProof` returns no data, this
no-code address is not a valid successful verifier fixture. The test therefore
does not establish the intended activation-to-claim path. The candidate also
lacks a deadline-boundary regression for `createAllocatorOperation`, whose
final deadline guard was added after the recorded focused test run. Current
candidate source/test SHA-256 values are
`bae970eb6e34610181e715b036bfd90d712143bbc3daea2d30cdfe9e710d8857` and
`2be26b359b3641f730495215b0371eb520e0e0402a3f88873fdcf1a5e8211efb`.
No tests were run for this review continuation; the candidate is uncommitted,
unreleased, and selected 0.2.0 artifacts remain unchanged.

## Independent review disposition (2026-11-27)

The independent reviewer read this packet and cited source evidence but did not
rerun tests or replay transactions. Counts and replay results below remain the
report's historical evidence, not independently reproduced results. The
reviewer found the packet useful and appropriately bounded as not a
production-readiness sign-off; selected artifact hashes alone do not establish
build provenance or deployment readiness.

**Accepted at the selected-source level:**

- PRF V1 0.2.0 funding can strand a funded allocator operation with no
  reachable activation/recovery path in the selected composition. This is a
  permissionless liveness/custody-griefing risk, not a theft claim. The current
  candidate's deadline guard remains untested; its activation-to-claims test
  uses a no-code verifier and does not establish a successful proof path.
- PRF V1 admission/authority setup is unconfigured in the selected profile;
  this is a configuration blocker. It does not by itself show deployed loss.
- PRF V2 0.2.0 reserve pre-binding ratification, the selected assurance receipt
  scope gap, and privileged no-code/misbinding risks in the controller graph
  are supported by source traces. The 0.2.0 fixes remain candidates; the
  selected artifact is unchanged.
- Permissionless `registerPrepared` is a conditional dispatcher-liveness
  hazard, not an unprivileged ratification/funding bypass.
- The no-code proof-mode-source constructor weakness exists separately in
  selected PRF 0.4.0 and 0.4.2. Candidate tests do not transfer to either
  selected release.
- The selected PRF 0.4.0/0.4.2 admission and registry code has the reported
  instance/dependency weaknesses. No deployed exploitation is established.
- The PRF 0.4.2 configured ELF/VKey pair differs from the exact-source guest
  build. The intended release identity still requires owner selection; no
  proof was generated and the build toolchain is not fully pinned.

**Needs more evidence or explicit policy/authority assumptions:**

- The candidate's reservation deadline is treated as a hard progress boundary;
  document the intended policy, test the final `createAllocatorOperation`
  guard, and rerun the candidate suite after the last source change.
- The PRF V1 configuration blocker's runtime impact needs exact deployment
  composition evidence; avoid claiming a deployed failure.
- Reciprocal getter checks in PRF V2 candidates do not authenticate controller
  identity. A self-consistent unauthorized graph regression or a documented,
  independently enforced one-time authority trust model is needed.
- PRF 0.4.0/0.4.2 candidate admission, assurance, controller, and registry
  guards need exact dependency-qualified tests, missing negative regressions,
  independent review and rebuilt artifacts. In particular, the 0.4.0
  registry's new no-code-adapter guard lacks a cited test.

The reviewer repeatedly distinguishes source/configuration findings from
authority-selection assumptions and deployed impact. No source or artifact
changes were made for this disposition, and no tests or replay transactions
were run in the independent review continuation. Selected releases remain
unchanged; candidate status and evidence limits remain open.

Review started: 2026-11-16
Plan: [protocol-source-review-plan.md](protocol-source-review-plan.md)

## Executive status

**Overall: IN REVIEW / production acceptance BLOCKED.** This is not a production-readiness sign-off. The repository contains deployable protocol compositions for PRF and SEW at multiple release revisions, plus testnet and local/demo profiles. Scope-specific results cannot be transferred between releases or chains.

The checked-in package manifests identify immutable source revisions for the reviewed release families, with two unresolved provenance caveats: PRF 0.4.1's declared commit is not present in the available authoritative PRF JJ repository; PRF 0.4.3 and SEW Monad 0.1.1 record environment commit overrides. The PRF 0.2.0 manifest reports dirty source. Its 29 artifact bytecodes and compiler metadata now reproduce, but artifact-file hashes and bundle root remain open because immutable-reference AST-id keys differ. SEW 0.1.0 also reports `dirty: true`, but its exporter sets that value unconditionally for Jujutsu builds; the exact source build and artifacts have now been reproduced, so this flag is not evidence of a dirty tree.

Three Medium PRF source finding classes have been identified in selected release families: the 0.2.0/0.4.0 reserve pre-binding ratification path (addressed by an uncommitted 0.2.0 source patch candidate; still present at the selected 0.4.0 Base pin), the 0.2.0 V1 reserve's funded-operation activation/recovery dead end (addressed by an uncommitted candidate, including deadline guards; selected artifacts remain unchanged), and the 0.2.0/0.4.0 admission instance-binding gap. The PRF 0.2.0 V2 ratification composition also funds a legacy allocator record with no selected payout lifecycle. Additional findings include Low PRF verifier-registry, source-bound entitlement adapter and V2 statement-verifier binding, V1 allocator dependency liveness, and V1 reserve no-code token binding, 0.2.0 prepared-controller/assurance/ratification-controller misbinding and 0.4.0/0.4.2 entitlement-assurance misbinding, the 0.4.0 genesis authority-state sealing gap, 0.4.2 reserve-binding boundary, and 0.4.2 controller/reserve compatibility issues. Root configuration now deploys `SP1VerifierGroth16`, binds the PRF allocation adapter to that artifact and uses its supported `evm-bytes32-v1` schema; the prior deployer-EOA and schema mismatches are corrected in the current root spec. Root proof admission remains unavailable because genesis and configuration executor are EOA-bound/unselected and no usable verifier registry entry is registered and sealed. The root also omits the SEW DRM facet, Timelock role handoff and escrow registration path, and retains deployer Timelock admin after bootstrap; the selected SEW 0.1.0 vault likewise keeps deployer admin and ROLE_TIMELOCK despite the declared Timelock administrator. The root architecture default quorum of 4,000,000 exceeded the local token supply, but the local environment now overrides quorum to 100,000 and asserts both quorum and supply. No proposal/vote or role-custody rehearsal is recorded; the Base fork uses a separate one-billion-token external test token. SEW findings include the facet-rotation issue in exact 0.1.0 and 0.2.0 sources, Low open-appeal incentive-facade rotation, no-code BondLedger and BondCollector binding risks in 0.2.0, BondLedger inherited role revocation bypassing its pending-position guard, post-appeal force-progress liveness, and appeal-bond cleanup gaps on timeout and fail-open mutual-split paths, the BondTokenRegistry cross-queue default/allowlist invariant gap, the silent no-op for `YIELD_DIST` in 0.1.1/0.1.2/0.2.0, Base and Monad operation-matrix omissions, the SEW vaults' off-chain-only approved-token policy and non-exact outbound claim delivery, the Monad profile validator's stale hard-coded external-state inputs, the 0.1.1/0.1.2/0.2.0 pause/dispute policy contradiction, the 0.1.1 Monad vault deployer-role handoff gap, and test-harness defects that prevent several checked-in tests from exercising intended calls. The PRF Base operation-approval trust-root set is empty, so required operation approvals cannot pass its gate. Root/legacy readiness also remains blocked by the SEW vault constructor rejecting its configured deployer-EOA module registry and by the absent creation-policy deployment/binding, which prevents both vault deployment and escrow creation even after the constructor binding is corrected. Public-network candidate profiles remain non-executable, and no live exposure is evidenced. The isolated PRF 0.2.0 replay matches ABI, creation/deployed bytecode, compiler metadata, link references, and immutable-reference offsets/lengths for all 29 fixture artifacts. Raw immutable-reference AST-id keys match only 3/29, so artifact files and the canonical bundle root remain unreproduced; full 158-file source/test/script builds did not complete in this runner. The manifest dirty-source flag remains an independent provenance blocker, not a reason to dismiss source findings.

PRF test evidence includes offline source runs at exact PRF 0.2.0, 0.4.0 and 0.4.2 pins. PRF 0.2.0: 244 tests passed; five external Gate E integration tests lacked required setup, and the filtered deterministic run passed 244/244. PRF 0.4.0: 266 passed; five Gate E integrations lacked required setup. PRF 0.4.2: 331 passed in the stage-2 run, with five Gate E integrations lacking setup; separate stage-0 and stage-1 exports passed. Additional focused PRF suites and exact counts are recorded in the source sections below. These tests do not qualify live deployments. SEW 0.1.0 exact-pin selected core paths passed 595 tests with 0 failures and 4 skips on 2026-11-22; halmos-cheatcodes was excluded and shared `forge-std` remains unpinned; SEW 0.2.0 legacy ResolverIncentiveModule appeal/bond unit suites passed 37 tests, but these instantiate the inherited base module rather than the selected V2 BondLedger facade; they are not selected-facade qualification evidence. The selected V2 `BondLedgerDifferential.t.sol` passed 11/11 and the BondLedger component suite passed 25/25 on 2026-11-21; the focused timeout/refund suite passed 2/2 but does not cover a pending appeal bond. SEW 0.1.1 Monad `FeeScenarioFlows.t.sol` passed 3/3 at the exact source pin, including escrow-fee withdrawal accounting; this test evidence does not resolve the candidate operation matrix or unpinned Forge Standard Library. SEW 0.1.2's broad selected core run had 578 passes, 48 failures and 3 skips, with failure causes classified below; the focused populated-module snapshot regression passed 1/1 but does not cover a zero-resolution-module snapshot. Current protocol-deployments focused suites for qualification, operation policy, resume reconciliation, adapter unit cases and successor plans passed 87 tests with 4 PRF-repository integration tests skipped. An environment-enabled PRF replay/adapter retry did not reach assertions because nested process creation failed with `EPERM`; earlier replay evidence is separately identified and not replaced by this attempt. Structural audit finds 10 selected rows with empty `sourceTestFiles` arrays: seven pinned Timelock dependency rows and three script-local PRF token fixtures. The Timelock rows now cite the exact upstream v5.4.0 test in manual evidence; it passed 53/53 in an isolated run. The three token helpers have a documented exclusion rationale. The arrays remain empty because those tests are outside selected package source trees or inapplicable, not because test evidence is absent. These are evidence references only; the report remains a bounded first-pass source review, not a complete per-contract audit or deployment qualification.

Additional PRF 0.4.2 focused verification in the 2026-11-20 continuation passed `PrfGenesis.t.sol` (10), `SourceBoundProRataEntitlementAssuranceV1.t.sol` (10), `SourceBoundProRataEntitlementRatificationControllerV1.t.sol` (13), and `ProductionProRataAllocatorV2Withdrawal.t.sol` (6). A later exact-tree offline run passed `PrfEcdsaAuthorityTransitionValidator.t.sol` (4), `PrfAuthorityStateTransition.t.sol` (9), and `PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` (7), adding 20 focused executions. These 39 passes cover genesis binding, assurance scope/consumption, ratification/rollback/refund/activation, and proof-mode/claim withdrawal behavior. The `PrfGenesis` suite does not include a zero-root seal regression, so it does not validate the selected local bootstrap's zero argument. The controller and allocator suites also do not resolve the configured guest ELF/VKey mismatch or the missing execution-caller dispatcher. Exact selected source and test hashes are recorded in their bounded source sections and crosswalk rows; these focused runs do not clear the profile's production blockers.

## Scope and profile matrix

| Composition/release | Intended scope | Pinned source | Status | Main open work |
|---|---|---|---|---|
| Root/legacy composition | Base Sepolia, fork, local; PRF + SEW | PRF 0.2.0 `88393ad` (dirty); SEW 0.1.0 `ukqvk...` | **BLOCKED** | Current local/fork root specs bind the adapter to selected `SP1VerifierGroth16` and use the supported schema. PRF proof admission still has EOA/unselected genesis and executor bindings and no registered/sealed usable registry entry. SEW vault binds module registry to deployer; DRM facet, Timelock role handoff and escrow registration are absent. PRF 0.2.0 provenance and full source closure remain open. |
| Pro-rata V1 | Local | PRF 0.2.0 `88393ad` (dirty manifest) | **BLOCKED** | A tested, uncommitted source patch candidate repairs funded activation and refund/expiry recovery. The pinned artifact is unchanged; proof admission, selected controller/configuration, and clean artifact provenance remain blockers. See finding below. |
| Pro-rata V2 ratification | Local | PRF 0.2.0 `88393ad` (dirty manifest) | **BLOCKED** | The uncommitted candidate guards reserve authority binding with reciprocal reserve/assurance/prepared-controller checks, constrains assurance receipts to prepared verifier/configuration scope, and rejects no-code immutable assurance dependencies. Current full deterministic run passed 267 tests across 25 suites with no failures or skips; the two manifest-gated Gate E deployment-derived files were excluded. The legacy ratification route still funds an allocator record with no selected payout lifecycle, local bootstrap lacks a selected execution caller/dispatcher, and clean artifact provenance remains pending. This candidate is not the selected release source. |
| Pro-rata V2 entitlement | Local composition | PRF 0.4.2 `0dad4c2` (clean) | **BLOCKED** | Bootstrap likewise omits the execution-caller binding and selected dispatcher. An uncommitted source candidate now rejects no-code and mismatched assurance-controller bindings and requires agreement with the prepared controller; assurance and integration suites pass 11/11 and 13/13. Artifact/package rebuild and code-identity review remain open. Separately, the configured SP1 guest source build at coprocessor candidate `18b477b` yields ELF SHA-256 `0900f138…`, not pinned `636330de…`; the exact guest revision/toolchain that produced the configured VKey/ELF remains unresolved. |
| Pro-rata V2 entitlement | Base Sepolia profile | PRF 0.4.0 `353062b` (clean) | **BLOCKED** | Profile declares 12 unresolved readiness dependencies, including authority, staged genesis/registry, Base-bound witness/proof, Circle asset approval and funded actor. The operation approval trust-root set is empty. The pinned reserve has a Medium pre-binding ratification bypass, admission lacks a same-instance executor binding, and genesis can seal after privileged authority-root drift. Uncommitted source candidates add no-code and assurance-controller wiring guards, but do not resolve those pinned-source findings or artifact provenance; findings are detailed below. |
| PRO-95 demo | Base Sepolia demonstration only | PRF 0.4.3 `f23fcfc` (manifest uses environment override) | **BLOCKED** | Profile explicitly disables deployment/operation/broadcast; source provenance override, source publication/review, Base-bound proof, external asset refresh and operation plan remain unresolved. Not production scope. |
| SEW core standalone | Base Sepolia candidate | SEW 0.1.2 `17bf2f0` (clean) | **BLOCKED** | Profile has nine blocking decisions. The refreshed two-provider observation confirms the governance runtime mismatch and shows 99.999212% of token supply delegated to an unreviewed address; owner intent/key custody and independent governance approval remain unresolved, along with authority/policy inputs and broadcast authorization. Its operation matrix now includes the separate recipient `withdrawEscrow` pull-payment step; local and Base-fork rehearsals each recorded five successful claim withdrawals, but neither qualifies current Base USDC transfer behavior or target actors. |
| SEW core standalone | Local composition | SEW 0.1.2 `17bf2f0` (clean) | **IN REVIEW** | Five exact-revision suites pass (27 tests/invariants, including three 128,000-call accounting invariants); full source closure, dependency review and local deployment/role crosswalk remain pending. |
| SEW core full appeal | Local | SEW 0.2.0 `633baec` (clean) | **IN REVIEW** | Clean artifact rebuild matches 20/20 selected deployables. The local deployment record matches the pinned spec and records 100 verified bootstrap actions, 71 passed final assertions, and a linked 135/135-check local rehearsal. Full FQN source closure, exact dependency/test coverage, and independent review remain open; local results do not qualify Base. |
| SEW core Monad | Monad Testnet candidate | SEW 0.1.1 `6138a9f` (exact source tree; manifest commit field is env-supplied) | **BLOCKED** | Exact selected source and seven artifact/source hashes match; two recorded replay roots match. The manifest commit string is still environment-supplied, and the Foundry test dependency is not pinned. The profile now lists pull-based `withdrawEscrow`, and `config/sew-core-monad/operation-matrix.md` maps each claim-producing path. The callable `partialRelease` and role-gated `withdrawFees` paths remain outside the selected operation list and require explicit scope/role disposition. The five withdrawals were rehearsed on fresh Anvil with chain ID 10143, not on Monad. Governance/signer/asset approvals, funded actors, and live Monad preflight remain unresolved. No mainnet qualification. |

Fixture-only release manifests not currently identified as active deploy profiles: PRF 0.4.1 (`02b7ea5`, exact source revision unavailable in the available PRF repository), and additional packaged roots. They are not treated as active compositions unless a current resolved spec selects them.

### Current environment inventory audit

The source crosswalk includes the root base-sepolia-fork rehearsal (current spec hash 0x8c486066…) and the root base-sepolia configuration, whose current resolution fails closed with PUBLIC_DEPLOYER_ROLE_BINDING. Fresh local and fork specs each select nine logical IDs; the Base environment treats shared/governance-token as external, while the fork is a local-kind rehearsal. The public profile expected contract rows remain noncanonical until its authority binding is corrected and it resolves.

The configured local-clean and local-revised entitlement overlays have identical bytes (SHA-256 `588d976e…`) in both the root and profile directories. The canonical script uses the profile directory's default `local` environment and successor plan; the alternative overlay files are inventoried as unqualified variants until their supported invocation paths and resolved outputs are established. The profile inventory now covers the root local/fork/public configurations, PRF local variants and Base candidate, PRO-95 demo, SEW local/full-appeal/Base/Monad profiles. No checked-in target is a production-qualified mainnet deployment plan.

### SEW 0.1.0 root/legacy governance source inspection

At the recorded SEW package revision `ukqvkxyqpvpxzlolusynwzronwkqooqq`, I inspected the actual `contracts/token/SewToken.sol` and `contracts/governance/GovGovernor.sol` source. `SewToken` combines ERC20Votes, ERC20Burnable and Ownable2Step, mints the entire configured supply to `initialOwner` once, and exposes no mint function; ownership transfer is two-step. Token SHA-256: `c2b3ecac0853fe70bb80b21c9cc128c1ca02aa6de5a344a9ae7c7191af964aa5`. The Governor combines settings, simple vote counting, token votes and Timelock control. It requires positive absolute quorum, caps the non-circulating list at 100, rejects zero/duplicate entries, and restricts quorum/list changes to the Timelock. Its historical circulating-supply helper subtracts `getPastVotes(addr, blockNumber)` for each listed address. In the pinned OpenZeppelin 5.4.0 `Votes` source, `getPastVotes` reads checkpoints keyed by the delegatee; it is voting power delegated to that address, not the token balance it holds ([source](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.4.0/contracts/governance/utils/Votes.sol)). Historical circulating supply can therefore be overstated when listed holders delegate away, or understated when listed addresses receive delegation from other holders. Current supply uses live balances and is not affected by this issue. The checked-in list is empty in root local, fork and public profiles, so no current configured address is misreported; the analytics issue becomes reachable when governance adds entries. Summed checkpoints for distinct delegatees cannot exceed total voting units, so the helper's unchecked subtraction does not introduce a supply-wrap case. This helper does not determine quorum. The inspected source confirms the previously recorded root-local quorum/supply mismatch; no additional voting-path defect was found in these two contracts during this bounded review.

At the exact SEW 0.1.2 source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, the focused `GovGovernor.t.sol` suite passed 25/25 (test SHA-256 `08f57782c9bcb60892dbb0582fd72494014f13344b76f265f26bb529d382ec68`), and `SewToken.t.sol` passed 4/4 (test SHA-256 `d18ff92e7fb0135bacd22f3e08ed4c36b7b4058ba2421451718eefba115efba3`). These exercise source behavior for absolute quorum/settings, basic governance lifecycle and ERC20Votes delegation/burning/ownership. They do not verify that the Base candidate addresses run these artifacts or that the historically observed owner has delegated sufficient votes; current deployment identity and voting state remain blocked.

**Low — root local governance quorum exceeds its entire fixed token supply.** `config/architecture.edn` sets `shared/governance-token.initialSupply` to 1,000,000 SEW and `shared/governor.quorum` to 4,000,000 SEW; `config/environments/local.edn` does not override either value. At the selected exact-source revision, `SewToken` mints only the configured supply and has no mint function, while `GovGovernor.quorum` returns `absoluteQuorum` directly and applies no supply-relative cap. Even if every token votes For, the root local profile cannot meet quorum and pass a proposal. Its bootstrap grants the Governor Timelock proposer role but does not give another proposer a path to lower quorum. This is specific to root local: the Base Sepolia fork overlay sets a 1 billion token supply, and the public profile uses its existing token. Set a coherent local supply/quorum pair and add a resolved-profile assertion that quorum does not exceed reachable voting supply; retain a separate live delegation/quorum check for Base.

**Low — SEW Governor historical circulating-supply analytics use delegate votes as holder balances.** In `GovGovernor.getCirculatingSupply`, the historical-block branch subtracts `token.getPastVotes(addr, blockNumber)` for each non-circulating address. OpenZeppelin 5.4.0 `Votes.getPastVotes` reads the checkpoint for an address as delegatee: it reports voting units delegated to that address, which can include tokens held by other accounts and excludes tokens that the listed holder delegated elsewhere. As a result, the API can overstate or understate historical circulating supply when the non-circulating list is populated. The current-block branch uses `IERC20.balanceOf` and is not affected; the helper is not used by absolute quorum. The pinned `GovGovernor.t.sol:test_getCirculatingSupply_Historical` self-delegates the listed holder, so it does not test incoming delegation or delegation away. The three root profile constructor bindings provide an empty non-circulating list; adding entries is Timelock-gated. This is a reporting/data-integrity issue, not a voting or quorum bypass. Use historical token balances from an account-balance checkpointing source or remove/rename the historical metric; add regressions for delegation to another address and incoming delegation. Exact selected SEW 0.1.2 source for the Base standalone-core candidate has the same implementation and test gap: `GovGovernor.sol` SHA-256 `525078cc4efaeccbfd493f980a07373a05361bc29566328c8d71dc9bfcb00917`; `GovGovernor.t.sol` SHA-256 `08f57782c9bcb60892dbb0582fd72494014f13344b76f265f26bb529d382ec68`. The 0.1.2 implementation also reads the current `nonCirculatingAddressesList` when asked for a historical block, so adding/removing entries changes historical results retroactively; no membership checkpoints exist. This extends the same conditional analytics finding to the 0.1.2 source family, not a separate voting bypass. The current Base observation does not include this list state, so whether the nonempty-list defect is active on that deployment is unverified. Governor source SHA-256 `525078cc4efaeccbfd493f980a07373a05361bc29566328c8d71dc9bfcb00917`; test source SHA-256 `08f57782c9bcb60892dbb0582fd72494014f13344b76f265f26bb529d382ec68`. Tests were inspected, not run in this continuation.

The root Base config reuses a deployed governance-token address and specifies a 4,000,000 SEW absolute quorum in the architecture. Its Timelock begins without proposers and is configured with the deployer as admin; a bootstrap action grants Governor proposer role. The public resolver rejects the deployer admin binding. The later standalone-core Base observation (2026-11-21) shows that the token owner has delegated 999,992,120 SEW to an unreviewed delegate, so sufficient voting power exists but governance ownership and signer authorization remain unresolved. The exact source snapshot contains `test/foundry/token/SewToken.t.sol`, `test/foundry/governance/GovGovernor.t.sol`, and `test/foundry/governance/CirculatingSupplyQuorum.t.sol`. I created a clean JJ workspace at the recorded source change and ran selected root suites with Foundry 1.7.1 / solc 0.8.37: `BaseEscrowComprehensive` 29 passed; `EscrowCreationPolicy` 3; `EscrowLifecycle` 3 passed / 1 skipped; `ModuleSnapshotRaceCondition` 1; `PauseLocking` 0 passed / 1 skipped because its setup is hard-disabled; `SewToken` 4; `GovGovernor` 25; `ForwardOnlyModuleSnapshot` 3; and `EscrowVaultAccounting` 7 passed / 1 skipped. Total: **75 passed, 0 failed, 3 skipped**. The test workspace used ignored symlinks to the lock-matching OpenZeppelin 5.4.0 package and shared Forge Standard Library; the selected source’s `scripts/fetch-foundry-deps.sh` pins forge-std at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, but the supplied checkout was not verified against that pin, so this run is not dependency-qualified. The exact source tests cover fixed supply/metadata, delegation checkpoints, burning/ownership, quorum bounds, authorization, proposal lifecycle, escrow state transitions, module snapshots and accounting. `CirculatingSupplyQuorum.t.sol` was inspected but not run. No source defect was established in the inspected SewToken/GovGovernor paths. Dirty package provenance, a test-supplied Forge dependency copy not verified against the source-pinned commit, skipped cases, and missing runtime/admin reads keep these rows `BLOCKED`, not `PASS`.

The `TimelockController` FQN in the root 0.1.0 package is OpenZeppelin Contracts 5.4.0. SEW 0.1.0 and 0.1.2 lockfiles are byte-identical (SHA-256 `682550e1…`); the lock pins package integrity `sha512-eCYgWnLg6WO+X52I16TZt8uEjbtdkgLC0SUX/xnAksjjrQI4Xfn4iBRoI5j55dmlOhDv1Y7BoR3cU7e3WWhC6A==`. The installed 5.4.0 source `governance/TimelockController.sol` has Keccak-256 `0xa0b43a4e7f6c4e67c518c40e0e75ee66b38a1b077e5f315b0dc7a98d11e778b4`, matching the source hash embedded in the selected artifact metadata; the exact 0.1.0 source/export rebuild matches the 25 artifact records. OpenZeppelin grants the Timelock itself `DEFAULT_ADMIN_ROLE` and also grants it to the configured nonzero admin. That optional admin can immediately manage roles outside the delay, and OpenZeppelin's constructor documentation says to renounce it after bootstrap. The root config instead assigns it to the deployer, which is the already-recorded public resolver failure. Its configured open executor (`address(0)`) allows anyone to execute only operations that have been scheduled and reached their minimum delay; it does not grant proposal authority. The bootstrap proposer grant and eventual deployer-admin renunciation therefore need to be verified on the exact plan and chain. This closes the source-version/artifact-attribution gap for the Timelock row, but its deployment role-state and runtime evidence remain open.

I compared the checked-in release fixture artifacts to every selected crosswalk artifact row. All 89 distinct package/version/artifact/source rows have an artifact file whose SHA-256 matches the crosswalk, and all 89 embedded Solidity metadata source hashes match the exact pinned repository source or the source of the dependency used for comparison. No mismatches were found. For SEW 0.1.0, a clean JJ workspace at `ukqvkxyqpvpxzlolusynwzronwkqooqq` rebuilt 25 deployable artifacts with Foundry 1.7.1 / solc 0.8.37; all 25 artifact records and file hashes match the release fixture, including ABI, creation/runtime bytecode and link references. Recomputing the bundle root over the rebuilt manifest with only its source commit normalized to the pinned `ukq` change ID reproduces `0896e441…` exactly. The native exporter records the empty working-copy child ID instead and always reports `dirty: true` for JJ, so its root differs until the source identity is normalized. This verifies artifact bytes and expected root at the pinned source; it does not fix the exporter metadata behavior. This includes the seven root/legacy files `SewToken`, `GovGovernor`, `EscrowVault`, `DecentralizedResolutionModule`, `PrfVerifierRegistry`, `PrfRealizedAllocationVerifierAdapter`, and `PrfStatementAdmission`. The 130 selected profile rows reuse these 89 distinct artifacts. Metadata/source-hash agreement alone does not reproduce compilation or prove bytecode correctness. Separate clean-build evidence now establishes selected artifact equality for SEW 0.1.2 and 0.2.0; PRF 0.4.2 reproduces ABI and executable bytes but not the exact bundle root. Reproduction/provenance remains open for PRF 0.2.0, PRF 0.4.3 and SEW Monad 0.1.1. SEW 0.1.0 artifact-byte reproduction is now closed at the exact source; its exporter’s JJ source identity/dirty reporting remains a low tooling issue. The SEW 0.1.0 and 0.1.2 pnpm lockfiles are byte-identical; both pin OpenZeppelin Contracts 5.4.0. The test/build used the lock-matching installed package.

I also decoded each artifact's embedded Solidity metadata and checked its `settings.compilationTarget` against the crosswalk FQN for all 104 distinct artifact hashes represented in selected and candidate rows. This exposed four FQN mismatches: the Base and PRO-95 SP1 artifact labels had been treated as the compiled contract name, and the SEW 0.1.2 Timelock FQN omitted pnpm's virtual-store path in the local and Base candidate rows. The checked-in metadata identifies the SP1 contract as `SP1Verifier` in `SP1VerifierGroth16.sol` and the Timelock source under `node_modules/.pnpm/@openzeppelin+contracts@5.4.0/...`. I corrected those four crosswalk FQNs. Rechecking the current crosswalk against the same artifact hashes found **0 missing artifacts and 0 compilation-target/FQN mismatches**. Candidate-only rows are included in this FQN check; it is an inventory consistency check, not source or deployment qualification.

**Root composition gap — declared PRF-to-SEW resolution dependency has no source call path.** `config/architecture.edn` declares that `sew/decentralized-resolution-module` `dependsOn` `prf/allocation-verifier` and `uses` `prf/verifier-registry`. At the selected SEW 0.1.0 revision `cb2af2f916d80c3d6c4c4a11b3ba9bc73d4cd308`, the actual `DecentralizedResolutionModule.sol` imports no PRF interface and contains no verifier call; its dispute entry points gate callers through `registeredEscrowContracts`, and resolver assignment/decision state is handled internally. The selected `EscrowVault.sol` likewise has no PRF verifier call. The PRF `PrfStatementAdmission` independently invokes the registered adapter, but no selected SEW contract consumes its receipt or statement root. Thus the architecture's declared integration is not enforced by the deployed source graph. If PRF proof verification is intended to qualify escrow resolution or settlement, the required bridge and its exact call path are missing; if it is only a separate protocol capability, remove the unsupported `dependsOn`/`uses` relationships and describe the separation. This is a composition/assurance gap, not evidence of a bypass in either standalone contract. Exact source SHA-256 values: SEW `DecentralizedResolutionModule.sol` `add5013f3752fb9995ec985b8376d4469df52674550fecfa405a46182fe02c29`; SEW `EscrowVault.sol` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; PRF `PrfRealizedAllocationVerifierAdapter.sol` `4f759ec37939db41cffddab975cdddaa97cbdd5ead42e46fca63405a9abe980b`. This source scan does not close the root profile's constructor, deployment, role-handoff, artifact-provenance, or public-resolution blockers.

The root SEW setup also has no executable module-registry path in its selected deployment order. The exact 0.1.0 `EscrowVault` constructor requires the `moduleManagementAddress` to contain code, while root `config/architecture.edn` binds that argument to the deployer EOA and does not declare a `ModuleSnapshotRegistry`. At the pinned source, the registry must first be deployed, then the vault registered through `registerEscrowContract`, then release/resolution modules queued and activated through its role-gated seven-day path. The root environment contains none of these registry calls or a resolution-module activation action. Independently, `EscrowCreation._createEscrow` reverts with `ZeroCreationPolicy` until a nonzero creation policy is bound, but neither root architecture nor environment selects/deploys that policy. Thus correcting only the constructor's EOA argument still leaves escrow creation and module configuration unavailable. Exact source SHA-256 values: `ModuleSnapshotRegistry.sol` `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`; `EscrowCreation.sol` `5c7f97449603934a7ef6f2831e2557dd68c014841b29f4cd378ed9aa50a4ff71`; `EscrowCreationPolicy.sol` `0cfe7b789f317516ebae404924db2c53dce992393d0fc1b33681221ef9f7eb66`. This applies to the root local and fork configurations that inherit the architecture; the unresolved public profile remains blocked separately. Exact SEW 0.1.0 source test `EscrowVaultCoverage.t.sol::test_constructor_revert_no_code_module_management` passed 1/1 at JJ parent `cb2af2f916d80c3d6c4c4a11b3ba9bc73d4cd308`, Foundry 1.7.1 / solc 0.8.37. The test compiled with OpenZeppelin 5.4.0 from the 0.1.2 workspace; 0.1.0 and 0.1.2 `pnpm-lock.yaml` are byte-identical (SHA-256 `682550e1120324537bb5a73342999b65f7d45d3efe1a9c7aa7c8c57471a7ce6f`). The dependency symlink was removed and the JJ checkout is clean. Forge Std is a shared external symlink and was not independently pinned. This test confirms the EOA/no-code constructor rejection; the broader root deployment also lacks the registry, policy, registration and activation actions described above.

**Root PRF deployment blocker — statement admission is wired to an EOA genesis.** In the selected PRF 0.2.0 source, `PrfStatementAdmission` calls `genesis_.isSealedState()` and reads `executionChainId`, `protocolGenesisRoot`, and `chainInstanceGenesisRoot` during construction. Root `config/architecture.edn` binds `genesis_` to the deployer EOA. The first typed getter expects ABI return data, so the constructor cannot complete with that no-code binding. The architecture also binds `configurationExecutor_` to the EOA and omits both `PrfChainInstanceGenesis` and `SewConfigurationExecutor` from its artifact sources and deployment order; although the admission constructor only stores the executor, any later admission would call its typed getters and fail. Root does deploy a verifier registry in the model, but no bootstrap registers/seals a usable verifier entry. The allocation adapter now binds to the selected SP1VerifierGroth16 artifact and uses the supported evm-bytes32-v1 schema. Consequently this root configuration does not establish an executable PRF proof-admission path. These are selected-configuration blockers, not evidence of a deployed instance or proof acceptance. Exact source SHA-256: `PrfStatementAdmission.sol` `60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`; `PrfRealizedAllocationVerifierAdapter.sol` `4f759ec37939db41cffddab975cdddaa97cbdd5ead42e46fca63405a9abe980b`. No tests were run.

**Root PRF registry governance target corrected in the current working tree; runtime qualification remains open.** The prior configuration bound `PrfVerifierRegistry.governor_` to `shared/governor`, but `GovernorTimelockControl` executes queued target calls through `shared/timelock`, so the registry received the Timelock caller and rejected the call. `config/architecture.edn` now binds the registry governor to `shared/timelock` and declares that deployment dependency. The existing bootstrap grants the Governor `PROPOSER_ROLE` and `CANCELLER_ROLE` on the Timelock. `npm run resolve:local` passed with 9 contracts at spec hash `0xf3f6918f3a93d970551c4483043baa0150a35f70b2b7bae8dcf3ff1ddc31d3d9`; `npm run resolve:base-sepolia-fork` passed with 9 contracts at spec hash `0x8c486066d2a93cd18fc5e72f48498a74f23d6b0cf59e49c1268899ca23856faa`. Both resolved constructor bindings point to `shared/timelock`. Public Base resolution still fails closed at `PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`; there is no live deployment evidence. The root environment still has no verifier registration/sealing actions, the Timelock retains deployer default admin, and the separate genesis/executor EOA binding leaves proof admission unusable. This change closes the static caller-target mismatch for local and fork config only; it does not close root deployment readiness or qualify the public profile. Exact PRF registry source SHA-256 is `54883a0381cd396a653c0452c026a8bbc09421dec2a23d53f2d036927708eae4`; exact `GovGovernor.sol` source SHA-256 is `525078cc4efaeccbfd493f980a07373a05361bc29566328c8d71dc9bfcb00917`. The pinned OpenZeppelin v5.4.0 call path is in [GovernorTimelockControl](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.4.0/contracts/governance/extensions/GovernorTimelockControl.sol) and [TimelockController](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.4.0/contracts/governance/TimelockController.sol). The source tests exercise registry setup with a test-contract governor and do not test this configured governance path; no dedicated runtime role-handoff regression exists.

## Source provenance and workspace handling

- PRF source was reviewed from isolated JJ workspaces whose parent revisions match manifests for 0.2.0, 0.4.0, 0.4.2, and 0.4.3. The user's PRF source checkout has unrelated working-tree edits; these were left untouched.
- SEW source was reviewed from isolated JJ workspaces whose parent revisions match manifests for 0.1.0, 0.1.1, 0.1.2, and 0.2.0. The nominal `/home/user/Code/sew-protocol` checkout has stale Git worktree metadata; it was not treated as authoritative source evidence.
- PRF 0.4.1's manifest records `commitOverride: false`, `commitSource: git`, `dirty: false`, but commit `02b7ea507e84054fecb422c5a5b56b02b40d0dcb` is absent from the available authoritative PRF JJ repository. Exact source checkout/reproduction remains blocked for that fixture release.
- PRF 0.4.3 and SEW Monad 0.1.1 manifests record `commitOverride: true`, `commitSource: env`. In the PRF exporter, `GIT_SHA` sets `dirty: false` without checking the checkout; the artifact root authenticates that claim only as manifest data, not as repository provenance. The protocol-deployments consumer does reject the 0.4.3 `commitSource: env` bundle when pinned provenance is required, and `test/pro-95-v3-candidate-bundle.test.ts` asserts that rejection. Keep the candidate disabled and require clean independent artifact reproduction before considering a release. SEW Monad remains separately blocked on the same environment-override provenance issue.
- The PRF 0.2.0 root manifests record dirty source and exact package reproduction remains open. SEW 0.1.0's `dirty: true` is a known exporter behavior, not a tree-status signal; selected artifacts and the normalized package root now reproduce from its exact source change.

### Low — SEW deployables exporter reports non-diagnostic JJ provenance

At the exact SEW 0.1.0 source, `scripts/_lib/source-commit.ts:28-45` falls back to `jj log -r @ -T change_id` and unconditionally returns `dirty: true`. A separate clean JJ workspace at the pinned source parent `ukqvkxyqpvpxzlolusynwzronwkqooqq` had `jj status` clean, but its `@` was a newly created empty child with a different change ID. The exporter therefore records a workspace-specific source identity and a dirty flag that does not report tree state. Rebuilding 25 selected artifacts reproduced all fixture artifact fields and file hashes; the bundle root also matches after setting only the rebuilt manifest's source commit to the pinned `ukq` change ID and recomputing the documented canonical hash. The failure is in provenance determinism, not in deployed bytecode. Recommend recording a stable source commit ID and deriving dirty status from the actual JJ working-copy diff. Severity: Low, artifact provenance/reproducibility.

### Dependency versions found in the selected source trees

- PRF Foundry lockfiles at 0.2.0, 0.4.0, 0.4.2 and 0.4.3 all pin OpenZeppelin Contracts tag `v5.7.0` at `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`, and SP1 contracts revision `d3629729c3216eb51bd4859d027a8eb729399fa4` (lock metadata calls it branch `main`). The verifier artifact FQN resolves inside this SP1 source closure.
- SEW pnpm lockfiles at 0.1.0, 0.1.1, 0.1.2 and 0.2.0 pin OpenZeppelin packages to 5.4.0 and Safe contracts package to 1.4.1-2; 0.1.0, 0.1.2 and 0.2.0 lockfiles are byte-identical. The selected TimelockController FQN comes from this locked OpenZeppelin package.
- Exact PRF 0.2.0/0.4.x source-dependency follow-up (2026-11-23): a JJ clone of the OpenZeppelin `v5.7.0` tag resolved to `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`, and its 897-file tree was byte-identical to the canonical PRF submodule plus the 0.2.0, 0.4.0, 0.4.2, and PRO-95 review workspaces. The canonical PRF submodule `HEAD` is the same commit. A JJ clone of the SP1 submodule resolved lock revision `d3629729c3216eb51bd4859d027a8eb729399fa4`; all 131 tracked source files byte-match the 0.2.0, 0.4.0, 0.4.2, and PRO-95 review trees. The selected `SP1VerifierGroth16.sol` imports only its local `ISP1Verifier.sol` interface and `Groth16Verifier.sol`; those exact source hashes are `48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`, `9e918032a5aa799c1319b14b013154d6a40ca6e5f2267c9f540560abd7fd7689`, and `01ab92508b9d56556ee247c7cb6b2ebd9c17835a4618896462b2a3a8708a50bf`. This closes exact source-tree identity for these two pinned contract dependencies. It does not prove deployed runtime identity or guest ELF/VKey equivalence. Forge Std is not recorded in `foundry.lock`, but the selected source parent carries a submodule gitlink. The exact `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` tree was used for the focused PRF 0.2.0 and PRO-95 reruns; earlier broad PRF test runs that used the shared symlink are not fully dependency-qualified.
- PRF Forge Std test-harness pin follow-up (2026-11-23): JJ checked out source revision `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` used by the focused PRF 0.2.0 reruns and PRO-95 rerun. The current shared PRF Forge Std checkout is at `e3386f2f9cc5ebf16ec5370869d5a49cdb85a0cb`; its 68-file tree differs from the pinned 72-file tree in 35 files and omits four, including a different `src/Test.sol` (`2e69383110d088b4c413edf79bb71f9d05e47916` versus pinned `6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`). The five PRF 0.2.0 focused suites were rerun with the exact pinned tree, passed 71/71, and restored the original symlink. The 349-test PRO-95 filtered run also used this exact revision. Earlier broader PRF runs that used the shared symlink retain their dependency caveat.
- These are dependency version/source pins only. They do not establish the identity, implementation/admin state, or current runtime of any external Safe, Circle token, verifier, or governance contract on a target chain. The PRF `forge-std` submodule is listed in `.gitmodules` but not in `foundry.lock`; exact revision is carried by the source parent gitlink. The `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` tree was JJ-checked and used in the focused 0.2.0 and PRO-95 reruns. Earlier broad test runs with the shared symlink remain unqualified.

**Safe dependency scope check:** At exact SEW source commits `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` (0.1.2) and `633baec2c951476483b5469e4d6f6e72f16a0463` (0.2.0), the byte-identical `package.json` (SHA-256 `571e14756262bce839c2d437ba8258bb6bcd3311fbcc0cd7977f2ab5db633b78`) lists `@safe-global/safe-contracts@1.4.1-2` under `devDependencies`, not runtime `dependencies`. The pinned `contracts/` and `script/` trees contain no import or deployment FQN for Safe contracts; test and operational scripts use Safe-labelled external addresses, but do not select Safe implementation bytecode as part of the deployable contract graph. The lockfile package pin is therefore a build/test dependency, not a selected runtime contract audit row. Any Base profile that assigns roles to a Safe-labelled address still needs current chain evidence for its code/proxy implementation, owners, threshold, modules, and role relationship; those external authority checks remain open.

## First-pass source inspection

This is a targeted read of representative high-impact contract paths, not a complete audit of every deployable FQN or inherited dependency.

### PRF 0.4.2 source build/export comparison

In an isolated JJ workspace parented at the exact manifest source commit `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, `forge build --skip test` compiled successfully with Solidity 0.8.33. The two additional verifier artifact builds required by the package compile script also completed. The authoritative exporter then emitted all 31 allow-listed artifacts. The checked-in `fixtures/releases/0.4.2/packages/@protocol-robustness/prf-evm-deployables` fixture was compared against this export:

- Compiler version and settings match (`solc 0.8.33`, Osaka, optimizer 200, via-IR).
- All 31 artifacts match on ABI, constructor ABI, creation bytecode, runtime bytecode, metadata content, link references, and immutable-reference offset/length shapes.
- Exported artifact files and bundle roots do **not** match byte-for-byte. The JJ workspace exporter reports a JJ change ID and `dirty: true`; the fixture records the Git commit and `dirty: false`. In addition, compiler immutable-reference map keys (source IDs) differ while the corresponding offset/length values match. Thus this confirms the executable/interface outputs and code bytes, but does not establish exact package-root equality or clean Git provenance.
- The exporter was run directly with the already-installed `ts-node`; invoking pnpm first attempted an unavailable registry refresh and failed. Build output warned that dependency Git revisions could not be read because the isolated workspace dependency directories have no Git metadata. Dependency source trees were copied from the pinned submodules; this comparison does not replace verifying their exact source commits or producing a clean canonical package.

Focused source tests were run against this same PRF 0.4.2 workspace:

| Test file | Result |
|---|---:|
| `test/OnchainShortfallReserveV2.t.sol` | 14 passed |
| `test/ProductionProRataAllocatorV2.t.sol` | 3 passed |
| `test/SourceBoundProRataEntitlementAssuranceV1.t.sol` | 10 passed |
| `test/SourceBoundProRataEntitlementRatificationControllerV1.t.sol` | 13 passed |
| `test/PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` | 7 passed, including the real B3 Groth16 fixture |

**Focused total: 47 passed, 0 failed.** An initial multi-file `--match-path` expression matched no tests and was discarded; it is not included in this count. I then ran the full exact 0.4.2 suite with `PARTIAL_FILL_STAGE=2`, excluding only the four bootstrap/genesis exporter test instances that require stages 0 and 1. This produced **331 passes** and five failures, all from Gate E integration tests lacking `GATE_E_MANIFEST`, `GATE_E_ENTITLEMENT_INPUT`, or `GATE_E_ENTITLEMENT_MANIFEST`. The separate stage-0 `test_ExportBootstrap` and stage-1 `test_ExportGenesis` each passed (1/1). Therefore the source suite and staged local fixture paths are broadly exercised, while live/deployment-bound Gate E proof integrations remain unverified; no failing contract assertion was observed in the stage-2 run. The full PRF 0.4.0 source suite was run offline at the exact pinned source with solc 0.8.33: 266 tests passed and five fixture-dependent Gate E real-proof tests failed during setup because their required manifest/input environment variables were unset (`GATE_E_MANIFEST`, `GATE_E_ENTITLEMENT_INPUT`, and `GATE_E_ENTITLEMENT_MANIFEST`). These are not passing tests and remain unverified. PRF 0.2.0 has a full source-suite run recorded below; PRF 0.4.2 has focused tests only; PRF 0.4.3 and full SEW release suites remain untested. These results do not qualify PRF 0.4.0 Base or any other protocol profile.

### PRF 0.2.0 source suite for root and local pro-rata profiles

At the exact PRF 0.2.0 source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `forge test --offline --summary` compiled 157 Solidity files with solc 0.8.33 and ran 29 suites: **244 passed, 5 failed**. All five failures are in the opt-in Gate E real-proof integration files and require unset `GATE_E_MANIFEST`, `GATE_E_ENTITLEMENT_INPUT`, or `GATE_E_ENTITLEMENT_MANIFEST`. A rerun excluding `test/GateE*DerivedRealProof.t.sol` passed **244/244 tests across 27 suites**. The complete output and filtered result were captured under `/tmp/protocol-review-prf020-full.json` and `/tmp/protocol-review-prf020-deterministic.json` for this session.

This source revision is selected by root/legacy, Pro-rata V1, and Pro-rata V2 ratification compositions. The source workspace parent is the exact pin, and the admission and V1 reserve source hashes match the recorded files. However, JJ reports the working copy as dirty with the tracked OpenZeppelin `contracts` subtree deleted even though a local dependency directory was present for compilation; the test run is not independent proof of a clean pinned dependency checkout. The PRF 0.2.0 findings remain: V1 funding leaves no activation/recovery route, admission lacks same-chain executor-instance binding, and the registry accepts a non-contract adapter. The full source tests do not clear these gaps because the relevant negative regressions are absent. They also do not verify any composed deployment plan or reproduce the deployables package.

#### PRF 0.2.0 V1 funding-to-activation recovery call-path confirmation

I traced the selected V1 controller, reserve and allocator together at the exact source pin. The reserve `fundOperation` and controller forwarding function are externally callable without an actor authorization check, so any caller can move a configured active operation to `Funded`, decrement `totalReserved`, clear `activeShortfallOperationId`, and transfer the amount into `ProductionProRataAllocatorV1`. The reserve activation wrapper is then unconditionally unreachable: it requires its own operation state to remain `Active`, but `fundOperation` has changed it to `Funded`; even a valid admission receipt cannot pass this wrapper precondition. The underlying allocator accepts activation from `Funded`, but only the reserve is its immutable operation authority. The controller exposes `cancelOperation`/`expireOperation` only while its state is `ReserveLocked`, `SourceAssured` or `AllocatorConfigured`; after funding it remains `AllocatorConfigured`, so it attempts reserve termination, but the reserve rejects because its operation is no longer `Active`. The allocator's own `cancel` can refund the funder only while `Funded`, but its authority is the reserve and the reserve exposes no post-funding route to invoke that cancellation. Thus an arbitrary caller can prematurely force funds into the allocator, and the selected composition has no reachable activation or recovery call after that transition. This confirms the earlier Medium lifecycle finding at the composition boundary; it is a permissionless premature-funding griefing/custody failure, not an arbitrary-user theft path. At source content matching PRF commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `OnchainShortfallReserveV1.t.sol` passed 17/17 and `ProductionProRataAllocatorV1.t.sol` passed 11/11 with solc 0.8.33. `ProductionProRataAllocatorV1AdmissionIntegration.t.sol` passed 18/18; this includes one actual generic-admission receipt activating the allocator, but does not include the V1 reserve. All three runs used the locally present `lib/openzeppelin-contracts` directory whose package version reports 5.7.0; the exact commit and all 897 files have since been verified against the pinned v5.7.0 tree. The later exact-Forge-Std rerun at revision `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` includes the 17-test reserve and 11-test allocator suites, so those test results are dependency-source-qualified. It does not include `ProductionProRataAllocatorV1AdmissionIntegration.t.sol` or the disposable composed regression, whose Forge Std qualification remains open. The reserve suite asserts permissionless funding, the `Funded` reserve/allocator states, and post-funding cancellation/expiry rejection, but never attempts the reserve activation wrapper after funding. The allocator suite confirms only its authority can cancel a Funded operation. The previously missing composed regression was executed on 2026-11-23 and passed 1/1; it confirms the activation/recovery dead end. Test SHA-256 values: reserve `9451769a162ad9a8cd1009ed0ef6e64a62297bef3779aa4dad2ba673a493f7df`; allocator `3e3ffb63d3049bd090a7d772cccbe22034ec58b50797a566188fc8bd8a2c7727`; admission integration `d68643544965199d7efe9181380ed0fd02bfedff6ab51790ac651a2803e5ed4d`. Reserve source SHA-256: `59b4d2754ef3dc25c17bc7d3738730c50c22e4d12e5219eb314291ce51367d7c`.

Exact-source composed recovery regression (2026-11-23): a temporary test added to `OnchainShortfallReserveV1.t.sol` passed 1/1 using Foundry 1.7.1 / solc 0.8.33. After an arbitrary caller funds a configured operation, 90 tokens remain at the allocator, reserve and allocator states are `Funded`, and the reserve activation wrapper reverts `InvalidOperation` because the active operation pointer has been cleared. Authority cancellation and permissionless expiry both revert `CannotCancelFunded`; direct allocator cancellation fails its reserve-only authority check, and the funds remain at the allocator. This confirms the selected source-level custody/liveness dead end in an executed transition, not an arbitrary-user theft path. The temporary test was removed; the original checked-in test hash is unchanged. Compilation used the local OpenZeppelin directory reporting version 5.7.0. The lock pins the v5.7.0 tag, but the local dependency contents were not verified against the locked commit, so this is exact protocol-source evidence with a dependency-provenance caveat, not a fully reproduced dependency closure.

#### PRF V1 exact-source call-path recheck (2026-11-26)

I re-read `OnchainShortfallReserveV1`,
`SourceBoundProRataControllerV1`, and `ProductionProRataAllocatorV1` at exact
source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`. The operation
initiator alone can lock a reserve operation or cancel it before funding;
funding, proof-assurance consumption, allocator-operation creation, and
activation forwarding are permissionless. These public calls remain scoped by
the controller's per-operation state and receipt/public-value identity checks.
The already recorded failure is confirmed: once anyone calls `fundOperation`,
the reserve changes its operation from `Active` to `Funded`, decrements its
reservation and clears the active operation pointer, but its activation wrapper
requires `Active`. The allocator then holds funds in `Funded`, accepts
activation/cancellation only from the reserve, and the reserve exposes no
reachable post-funding route to either. The controller's cancel/expire methods
cannot recover this state. This is the same permissionless custody/liveness
finding documented above, not a new issue. The selected V1 profile also lacks
the active verifier-registry/admission setup required to produce the receipt
for a healthy activation path. No tests were run in this recheck.

Exact source SHA-256: `OnchainShortfallReserveV1.sol`
`59b4d2754ef3dc25c17bc7d3738730c50c22e4d12e5219eb314291ce51367d7c`,
`SourceBoundProRataControllerV1.sol`
`9c96d001d602939968ceca3710134c9eb3c62deb8e35b7e88f0093bc088164bb`, and
`ProductionProRataAllocatorV1.sol`
`3fb1f9a5ca5846129a02c2239428bd0c62b5e56cb68d3081f7527a9ab7d49ad0`.

#### PRF V1 selected proof-admission path is unconfigured

The V1 profile's `config/pro-rata/verification.edn` contains empty
`applications`, `verificationProfiles`, and `verifierImplementations` maps;
its architecture does not select a `PrfRealizedAllocationVerifierAdapter`,
and its local bootstrap contains no registry registration, activation, or
sealing action. Yet the selected `SewConfigurationExecutor` constructor is
bound to initial verifier-registry root `0x4444…4444`. At exact PRF 0.2.0
source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`,
`PrfStatementAdmission.admitStatement` requires the current configuration and
epoch to match its immutable expected values, requires the active registry
root to be sealed and canonical, and looks up an active verifier entry before
calling an adapter. The selected graph therefore cannot produce the
`AdmissionReceipt` required by `ProductionProRataAllocatorV1.activate`.

This makes the selected V1 permissionless-funding lifecycle finding concrete
at the composition boundary: once the application authority configures an
active operation, any caller can invoke `fundOperation`, but the resulting
funded allocator record cannot be activated through this profile's missing
proof-admission path. The reserve's separate `Active`-state precondition and
absence of a post-funding allocator-cancel route make recovery unavailable
even if an admission receipt were supplied. This is a permissionless
premature-funding custody/liveness failure, not an arbitrary withdrawal or
theft path. Keep the fund step inaccessible until both the reserve state
machine and verifier/admission composition are corrected and selected
together. This is a source/configuration trace only; no tests were run in this
continuation.

Exact-source recheck at the same PRF 0.2.0 pin independently confirms the
reserve/allocator edge: `fundOperation` transitions the reserve operation away
from `Active` and clears `activeShortfallOperationId` after transferring, while
the reserve activation wrapper requires both the active ID and `Active` state.
The allocator can activate or cancel a `Funded` record only when called by its
immutable reserve authority, but the reserve's termination wrapper rejects a
post-funding operation. `ProductionProRataAllocatorV1.sol` SHA-256 at this pin:
`3fb1f9a5ca5846129a02c2239428bd0c62b5e56cb68d3081f7527a9ab7d49ad0`.

#### PRF 0.2.0 V2 ratification focused source-test continuation (2026-11-20)

I reran `forge test --offline --match-path 'test/SourceBoundProRataRatificationControllerV2.t.sol' --summary` and the matching `OnchainShortfallReserveV2.t.sol` suite in the PRF 0.2.0 source workspace. The controller suite passed 13/13, including exact assurance consumption, reserve-failure rollback, prepared-context substitution rejection, and the legacy fund/refund accounting path. The reserve suite passed 13/13, including stale-commitment rejection, exact token deltas/allowance clearing, reentry rejection, and reservation revision behavior. Exact source/test SHA-256: ratification controller `6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8`; V2 reserve `e470d1c252cba5f0bfe978f1863fc8a897366fa51e5fa2e5c25472b6d4949e77`; controller tests `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`; reserve tests `0c43632dd7f4949d1497b2bc52bf61af11d5f2a3783cce71164702f9a179d823`.

These suites validate the tested contract paths, not the selected deployment bootstrap. The local environment binds the assurance and reserve to the ratification controller, but still omits both `SourceBoundProRataControllerV2.bindRatificationController` and `SourceBoundProRataRatificationControllerV2.bindExecutionCaller`; no dispatcher is selected to call `registerPrepared` and then the gated ratification/refund transitions. The permissionless `registerPrepared` behavior remains important for any such dispatcher because any caller may register an already-prepared operation first. The composition remains blocked, and the complete source suite, exact bundle provenance, and executable composition rehearsal remain open.

Queue item 3 forced dependency-tree rerun (2026-11-23): `SourceBoundProRataRatificationControllerV2.t.sol` passed 13/13 after forced compilation of 120 files, and `OnchainShortfallReserveV2.t.sol` passed 13/13 after forced compilation of 117 files (Foundry 1.7.1 / solc 0.8.33). A clean JJ checkout of canonical tag `v5.7.0` resolved to the lock commit `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`; its 897 files byte-match the canonical PRF submodule and test-workspace trees. Shared Forge Std remains an unpinned symlink. These suites do not test successful `ratifyAndFund*` before authority binding; the pre-binding regression and missing controller/dispatcher bindings remain unresolved. Test hashes: controller `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`; reserve `0c43632dd7f4949d1497b2bc52bf61af11d5f2a3783cce71164702f9a179d823`. Source hashes: controller `6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8`; reserve `e470d1c252cba5f0bfe978f1863fc8a897366fa51e5fa2e5c25472b6d4949e77`.

#### SEW 0.1.0 root-profile pull-claim accounting trace

At the selected root/legacy SEW source revision `ukqvkxyqpvpxzlolusynwzronwkqooqq`, shared by the local, local-kind Base fork, and unresolved public Base profile, `EscrowAccounting.withdrawEscrow` permits only PENDING, RESOLVED, RELEASED or REFUNDED escrows and requires a nonzero claim for the caller. This source-level trace applies to those selected rows; it does not transfer local runtime evidence to either Base scope. This PENDING allowance is needed for `EscrowVault.partialRelease`, which credits a recipient claim before the escrow reaches RELEASED; the partial-release suite explicitly exercises withdrawal while PENDING. The accounting function clears the caller claim and decrements `totalClaimableAssets[token]` before the vault `SafeERC20.safeTransfer`, under the shared nonReentrant guard; a reverting token call rolls back the state changes. `WithdrawEscrow.t.sol` covers release payout, no-claim rejection, and withdrawal after settlement/refill; `PartialRelease.t.sol` covers pending-state pull withdrawal. No new payout authorization or accounting defect was identified in this bounded path. Source tests were inspected, not run; root deployment remains blocked by the constructor/config mismatch, missing creation-policy/facet/role wiring, and provenance/readiness gaps already recorded. Exact source hashes: `EscrowAccounting.sol` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; `WithdrawEscrow.t.sol` `7a9cd5fd49384df2ba30be253c82508f6c751c36a6ff349f54c09ffa264b3011`; `PartialRelease.t.sol` `7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`.

### PRF 0.2.0 initial artifact comparison with an incomplete dependency tree

An initial `forge build --offline --out /tmp/protocol-review-prf020-build-out --cache-path /tmp/protocol-review-prf020-build-cache` at source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb` compiled 160 files with the pinned solc 0.8.33, optimizer 200, via-IR and Osaka settings. The selected 16 artifacts had matching ABI and executable creation/runtime bytecode after stripping the Solidity CBOR trailer, but full metadata differed. This run used a dependency subtree whose `MerkleProof.sol` source hash did not match the fixture metadata, and its remappings also differed. It was therefore preliminary only; the corrected dependency/remapping replay and current status are recorded below.

Source-content recheck (2026-11-20): I decoded the embedded compiler metadata from all 29 checked-in PRF 0.2.0 fixture artifacts and compared the Keccak-256 hashes for every referenced project `src/` file against the available `source-review-prf-v020` checkout. All 46 unique project source files were present and matched the artifact-embedded source hashes. This strengthens source-to-artifact content attribution for those files; it does not establish the checkout's clean JJ state or reproduce the full artifact files/root. Keep the dirty-provenance/build limitation open.

The original source-review workspace dependency copy was not the one used to produce all fixture artifacts: its `MerkleProof.sol` hash is `0x5e27273c…`, while the artifact metadata expects `0x36a0c409…`. I found another local dependency tree whose `foundry.lock` records the selected OpenZeppelin revision and whose content matches all 47 distinct OpenZeppelin/SP1 source files present in the fixture compiler metadata. This makes a stronger isolated replay possible, but does not establish a clean source checkout or release signature.

Artifact replay continuation (2026-11-20): using the 46 project source files matched above, the dependency files matched to fixture metadata, and the two remapping sets recorded across the fixture artifacts, I rebuilt the package contracts in isolated `/tmp` outputs. Across all 29 fixture artifacts, ABI, creation bytecode, deployed bytecode, compiler metadata, and link references matched exactly; immutable-reference offsets/lengths also matched all 29. The raw immutable-reference AST-id keys matched only 3/29, so the exported artifact files and bundle root are not yet reproduced. Full source/test/script-context builds of 158 files, including a single-thread retry, ended without outputs or exit results in this runner. A direct non-local bundle-consumer check still rejects the 0.2.0 manifest as `BUNDLE_PROVENANCE_UNPINNED` because `dirty: true`; production remains fail-closed on this release. This closes the bytecode and compiler-metadata comparison, while package-file/root reproduction and clean provenance remain open.

### PRF 0.4.0 Base reserve regression check

The exact Base-pinned protocol source commit `353062b667e900b6735fea6fd7ef7a61fd5282e3` is checked out in the `source-review-prf-v040` JJ workspace. Its Foundry lock pins OpenZeppelin `cab19933…` and SP1 contracts `d3629729…`. On 2026-11-22, the selected reserve suite passed 13/13 with solc 0.8.33; a fresh `--no-cache` rerun compiled 118 files before the same 13/13 result. The suite does not test the unbound-authority state. Source inspection confirms the constructor grants the initial application authority as `ratificationAuthority`, while both funding functions omit a `ratificationAuthorityBound` guard. The corresponding 0.4.2 test `test_UnboundReserveRejectsDirectLegacyAndEntitlementFunding` is present and passed as part of its 14-test reserve suite. This version-specific test delta supports the recorded 0.4.0 finding; passing 0.4.0 tests do not clear it. Dependency qualification remains incomplete: the available OpenZeppelin 5.7.0 source directory and Forge Standard Library symlink were used for the rerun, but their contents were not independently verified against the selected gitlink revisions, and the JJ working copy reports a deleted tracked OpenZeppelin subtree. Treat this as exact protocol-source test evidence with unverified test dependencies, not a clean dependency-qualified run.

Additional 2026-11-23 entitlement-route regression: in a disposable exact-source test, the constructor's initial application authority called `ratifyAndFundEntitlement` before `bindRatificationAuthority`, using the real `ProductionProRataAllocatorV2` with its funding authority bound to the reserve. The test passed 1/1 under solc 0.8.33: while `ratificationAuthorityBound` remained false, 90 deposited tokens reached a `Funded` entitlement record with the caller-chosen table and allocation-claim roots. This demonstrates the privileged pre-binding funding path for the entitlement ABI as well as the legacy path. It does not demonstrate activation, beneficiary withdrawal, an unprivileged caller, or deployed exposure. Temporary test SHA-256 `943f0fc2215035f647d3c2b38f45e0490afe16a067aa9195c4db17a02366cc94`; it was removed, and the pinned protocol source and checked-in tests remain unchanged. Dependency limitations above apply.

### PRF 0.4.0 statement admission regression check

At the exact Base-pinned source revision `353062b667e900b6735fea6fd7ef7a61fd5282e3` (`source-review-prf-v040` workspace), `src/core/PrfStatementAdmission.sol` SHA-256 matches the recorded pin. With the pinned OpenZeppelin and SP1 dependencies present, `forge test --offline --match-path test/PrfStatementAdmission.t.sol --out /tmp/protocol-review-prf040-admission-out --cache-path /tmp/protocol-review-prf040-admission-cache -vv` compiled with solc 0.8.33 and passed **17/17 tests**. This confirms the existing admission suite runs at the exact source revision; it does not clear the cross-instance configuration-scope finding because the suite has no same-chain mismatched-executor regression. The finding and Base disposition remain unchanged. A full offline run compiled 162 files with solc 0.8.33 and completed 32 suites: 266 passed; five opt-in Gate E real-proof tests failed setup due to missing `GATE_E_MANIFEST`, `GATE_E_ENTITLEMENT_INPUT`, and `GATE_E_ENTITLEMENT_MANIFEST`. Thus the ordinary test coverage ran, while the live-proof integration paths remain unverified. This source test run does not reproduce deployable bytecode.

#### PRF 0.4.0 Base source and readiness state recheck

At the current checked-out parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`, I rehashed the Base-selected `OnchainShortfallReserveV2.sol` (`91a22512…`), `PrfStatementAdmission.sol` (`60fe50bb…`), `PrfChainInstanceGenesis.sol` (`f3659316…`), and `PrfLocalAuthorityAdapter.sol` (`06108a19…`); each matches the source hashes recorded for the 0.4.0 pin. The profile's current readiness record remains `blocked` with 12 unresolved dependencies, and `trustedApprovalAuthorityRoots` is still empty. The source-level reserve, admission and genesis findings below therefore remain applicable to the selected release, while operation approvals remain configured to fail closed. No tests were run for this recheck.

A direct source diff from this Base pin to the separate local 0.4.2 pin confirms the fixes must not be transferred across profiles: 0.4.2 adds `ratificationAuthorityBound` guards to both V2 funding routes and checks the admission executor's chain-instance root at construction and on each admission; these checks are absent at the selected 0.4.0 Base commit. This corroborates the Base-specific reserve and admission findings above. The Base profile remains blocked and deployment-disabled; the local 0.4.2 changes do not qualify it.

### PRF 0.4.2 entitlement path

Reviewed representative files in the exact `0dad4c2` source snapshot:

- `src/applications/pro-rata/ProductionProRataAllocatorV2.sol`
- `src/applications/shortfall/OnchainShortfallReserveV2.sol`
- `src/applications/shortfall/SourceBoundProRataEntitlementAssuranceV1.sol`
- `src/applications/shortfall/SourceBoundProRataEntitlementRatificationControllerV1.sol`
- `src/core/PrfVerifierRegistry.sol`
- `src/core/PrfChainInstanceGenesis.sol`

Observed protective structure includes authority-gated funding/activation, non-reentrant token-moving paths, exact balance-delta checks for supported conventional ERC-20s, one-time funding-authority and ratification-controller binding, claim identity and index replay protection, liability checks before payout, entitlement commitment/path validation, receipt/verifier-adapter identity checks, and genesis sealing that checks chain/authority/runtime identities and clears the sealer. These controls reduce common replay and authority errors but do not by themselves establish proof-system correctness, economic completeness, source-build equivalence, or safe production configuration. A full review of domain separation, proof public values, accounting invariants, external call semantics and failure/recovery transitions is still required.

Additional lifecycle tracing covered `SourceBoundProRataControllerV2`, `SourceBoundProRataEntitlementAssuranceV1`, `SourceBoundProRataEntitlementRatificationControllerV1`, `OnchainShortfallReserveV2`, and `ProductionProRataAllocatorV2`. The prepared-operation root commits its chain and configured reserve/token/allocator/recipient and source-verifier identity; assurance admission compares those source identities and the proof's prepared root; ratification consumes the assurance and finalizes preparation in the same transaction as reserve funding; pre-activation cancellation verifies allocator source and exact return deltas; activation verifies the immutable table root/count/total; claims enforce both table membership and the governed allocation-proof mode, and close only when both claimed amount and count reach committed totals. Failed postconditions revert state and token movement atomically. Further inspection compared the Rust entitlement source with Solidity: canonical claim-ID bytes use the same string tag/varuint encoding, table and claim Merkle trees use domain-separated ordered paths with duplicate-last padding, and the Solidity withdrawal path requires exact outgoing token deltas. No additional payout/proof-path bypass was established in this bounded trace; the assurance-binding and absent-execution-caller findings are recorded separately. Full guest/ELF identity, proof-circuit correctness, economic invariants, complete local deployment bindings, and adversarial integration coverage remain open.

#### Entitlement proof guest source and identity

The configured program is `source-bound-entitlement-sp1-program.v1`, whose actual Rust source is in the separate `prf-coprocessor` repository, not the EVM repository. Its guest is a thin wrapper over `core/src/source_bound_entitlement.rs`; that module recomputes the realized statement, prepared-operation and reserve commitments, exact beneficiary coverage, ordered claim/table roots, salts, and nine-word public projection. The earlier 83-pass `cargo test --locked -p allocation-kernel` result is not attributable to the exact parent `18b477b6408f701cafb127072d327c3fc1c52819`: the pinned test and controlled-source helper use `include_str!("../../../etc/conformance/vectors/source-bound-entitlement-v1.json")`, while the proof CLI uses the corresponding four-level `../../../../etc/...` path. Those paths resolve outside the checkout and are absent; the same fixture is checked in at `vectors/source-bound-entitlement-v1.json` (SHA-256 `a8a9310fbc439a7d9d21d60078cfce78f714cdaafeebd8d27c2b0a80e2310848`). This is a stale fixture-path defect affecting test/helper/CLI targets, not the thin guest binary itself. The available working-copy result also included changes to `Cargo.lock` and the entitlement test file. Treat those 83 passes as working-copy-only evidence; exact-pin tests remain unverified. The checked-in conformance vector hash matches the `PROVENANCE.md` value `a8a9310f…`.

However, a clean `cargo prove build --locked -p source-bound-entitlement-sp1-program` at that source revision produced ELF SHA-256 `0900f1389b6e9715c4880963aa613b5fa2be812f64752af78e22751ab56e6b9c`; the PRF 0.4.2 profile and its local proof fixture pin `636330de8e7af3485aba50bd3ca4b5e024cc4f977a2bf0f2c005f711e5ffacf8`. The program source/build provenance therefore does not reproduce the configured identity. The verification-key extraction did not complete, so no replacement VKey is claimed.

An offline follow-up build in a disposable copy of that source also completed, but is not an exact locked-workspace reproduction: the two pinned Git dependencies were vendored from their exact revisions and their manifests were changed to local paths because those Git checkouts were absent from the clean offline Cargo cache. Cargo consequently resolved a different temporary lock graph (the source checkout's `Cargo.lock` remained unchanged). That build yielded ELF SHA-256 `3c8624f68effbde170195445182698be4cf17d5f05fb86c8a7e62b3ae588feae`, also different from both the configured `636330de…` and prior `0900f138…` outputs. This reinforces that the build is sensitive to an unresolved toolchain/dependency/build environment; it is not evidence that the selected immutable source produces either candidate identity. The temp copy and target were outside the repository and do not alter the selected source.

Current read-only JJ inspection confirms the PRF EVM source workspace parent is exactly `0dad4c2790a60ecca9a41c5d518f99522eab94ce` and the coprocessor workspace parent is exactly `18b477b6408f701cafb127072d327c3fc1c52819`; both report no working-copy changes. This confirms the source traces below are against the selected immutable inputs. It does not resolve the ELF/VKey mismatch or make the working-copy-only Rust test results attributable to the pinned coprocessor tree.

There is an unresolved identity conflict inside the available PRF evidence. The selected local profile and its 2026-10-10 protected-capital qualification/forensic records specify VKey `0x00d90efa52d17e54670a4248f001e4da443a938f12c55d0d414c125ba68087b9` / ELF SHA-256 `0x636330de8e7af3485aba50bd3ca4b5e024cc4f977a2bf0f2c005f711e5ffacf8`. In the same PRF 0.4.2 source repository, `test/PrfSourceBoundEntitlementAdmissionRealProof.t.sol` and `test/PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` instead pin VKey `0x003cb0ac41d9c5cd78fe461b5ba27dfb08cd74490c9526fa762e7e392ee7bac5` / ELF SHA-256 `0x7e9cf1b3479a4b6fb8836b50b30b55d00736ac860eaba4230f057d4687bc0e39`; the checked-in proof fixture carries that same pair. This confirms competing configured/test identities, but neither source tests nor a fixture declares which pair is owner-approved for release, and this review did not execute the proof test. Do not infer that either pair is the successor or historical release solely from these artifacts. Resolve the intended identity with the protocol owner, then reproduce its source, VKey, ELF, and real-proof verifier path from one immutable release snapshot. This is an artifact/source qualification blocker, not an established semantic defect in guest logic. Neither PRF 0.4.2 local nor the PRF 0.4.0 Base proof path is qualified by current evidence.

### Low — PRF configuration accepts a no-code verifier registry

At exact PRF source commits `88393ad637d5c927b95b7c8a96799cdedba8f5cb` (0.2.0) and `353062b667e900b6735fea6fd7ef7a61fd5282e3` (0.4.0), `PrfStatementAdmission.sol` is byte-identical (SHA-256 `60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`). The constructor checks that genesis is sealed and on the current chain and rejects a zero expected configuration root, but stores both `configurationExecutor_` and `verifierRegistry_` without code or interface validation (`:64-83`). If either is zero or a no-code address, construction can succeed while admission calls later revert on their first typed external call. The immutable misbinding permanently disables admission for that deployment. Require valid dependencies at construction and add no-code deployment regressions. This admission-side risk applies to the five selected PRF 0.2.0 compositions and PRF 0.4.0 Base candidate.

The selected `SewConfigurationExecutor` source is also byte-identical across PRF 0.2.0, 0.4.0, and 0.4.2 (SHA-256 `184ad5b3b6871194deadcb4cf620bb7157996a9e974b865644ed83c4b119bef6`). Its constructor stores `verifierRegistry_` after checking only that the initial registry root is nonzero (`:67-96`), without checking registry code or that the initial snapshot is sealed. A no-code registry dependency therefore permits deployment but makes every configuration transition fail at `verifierRegistry.isSealed(newRegistry)` (`:225-227`); paired with the admission path, it also makes proof admission unavailable. Add constructor code validation and verify the initial registry snapshot is sealed and canonical. This applies to the selected V1 local, V2 ratification local, 0.4.2 entitlement local, and 0.4.0 Base configurations.

The exact PRF 0.4.2 source (`0dad4c2790a60ecca9a41c5d518f99522eab94ce`; `PrfStatementAdmission.sol` SHA-256 `2e66f0872561566ce71c27d183a30a71fec9fbfb57f46816f975552d2e0109f9`) adds a constructor call to `configurationExecutor_.chainInstanceGenesisRoot()` and checks it against the selected sealed genesis (`:78-83`), so the no-code configuration-executor case fails during construction. It still stores `verifierRegistry_` without a code check. A zero/no-code registry can pass construction and makes each admission revert at `verifierRegistry.getVerifier` (`:108-110`). This same Low liveness risk therefore also applies to the selected 0.4.2 local composition, but only for the registry dependency. No tests were run for this continuation; no live deployment impact is claimed.

The exact PRF 0.2.0, 0.4.0 and 0.4.2 `PrfVerifierRegistry` implementations are byte-identical (SHA-256 `54883a0381cd396a653c0452c026a8bbc09421dec2a23d53f2d036927708eae4`). Registry mutation and sealing are governor-only; registration requires a nonzero adapter but does not check deployed code, and the canonical root commits all verifier metadata including the active bit. Once sealed, that snapshot cannot be amended. For a no-code adapter entry, admission's identity getter calls fail before proof verification or receipt creation, so this finding is liveness-only and does not admit an invalid proof. Recovery requires a new valid snapshot and a separately authorized configuration transition. The inspected admission tests cover wrong roots, schemas and verifier paths but do not provide a no-code adapter regression; tests were not run in this continuation.

The selected EVM source's canonical-root documentation contains an encoding contradiction: the first description says the adapter address is a 32-byte big-endian `uint256`, while the immediately following description says 20 bytes. Executable code uses `uint256(uint160(adapter))`, hence 32 bytes. The available PRF Clojure implementation at `/home/user/Code/prf-d282a5fa/src/resolver_sim/genesis.clj` also encodes the adapter with `encode-uint256-be`, and its tests include a fixed single-entry root; this supports the 32-byte encoding and indicates the 20-byte inline description is stale. Hashes: Clojure implementation `f4b335bdda6ffecfcf309b5ca0ee6ebce649d99c7d11c62420b873bfb0d3535b`, derivation CLI `14acecc8c5a98195927c612e6ba84700cbc787b278a759ccaed82ef38c340640`, and test `876d947816599091cefd909c5c5975037272f5e02decb669e0aa824da8dfb333`. The three Clojure files match byte-for-byte at the versioned Jujutsu repository `sew-simulation` commit `85983ba2766908d8c68792b090fcfafb378ea468` (including the implementation, derivation CLI, and fixed-root test hashes above). This pins those exact source bytes. The selected EVM package metadata does not identify this commit as its source input, however, so this is corroborating cross-language evidence rather than proof of release-level source linkage; preserve an explicit source-revision relationship before closing that review. This is a low documentation/provenance issue, not a demonstrated canonical-root mismatch. No tests were run.

#### PRF 0.4.0 configuration transition and admission gate trace

At the exact Base-selected source commit `353062b667e900b6735fea6fd7ef7a61fd5282e3`, I traced `SewConfigurationExecutor` together with `PrfStatementAdmission`. The executor constructor requires a sealed genesis on the current chain and checks that the supplied authority's protocol root and address match that genesis. It initializes configuration root from genesis and registry root from a nonzero constructor argument, but does not itself prove that the initial registry snapshot is sealed. Each subsequent update requires the next epoch, a direct target equal to the sealed chain-instance root or a valid target-set Merkle proof, governance authorization for the exact parent/new configuration and registry roots plus target/epoch, and a sealed new registry snapshot. Decision roots are consumed once; an entitlement proof-mode change is committed atomically with the configuration transition and requires the authority's matching proof-mode authorization.

Admission reads the executor's current configuration, epoch and registry root on every call; it requires the configured C/E pair, nonzero R, a sealed registry whose canonical root equals R, an active verifier entry, and matching adapter/VKey/ELF/schema identities before proof verification and durable receipt creation. Thus an unsealed or noncanonical constructor R fails closed at admission. Although a later authorized executor transition can install a valid registry root, it must also increment the epoch and change the configuration root. The selected `PrfStatementAdmission` pins its expected configuration root and epoch as immutables and rejects any mismatch on every call; its paired allocator also holds the admission address immutably. Therefore that transition does not restore admission in the already-deployed stack: recovery requires a replacement admission/allocator stack with the valid registry snapshot and reviewed reserve/controller bindings. A no-code registry additionally blocks executor transitions at the new-root `isSealed` check and the paired admission path. I identified no unprivileged bypass in this bounded transition trace. The already-recorded Medium Base admission finding remains separate: the selected 0.4.0 admission constructor does not bind the executor's chain-instance root to its own selected genesis. Executor source SHA-256 `184ad5b3b6871194deadcb4cf620bb7157996a9e974b865644ed83c4b119bef6`; admission source SHA-256 `60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`. Tests were not run; the Base profile remains disabled with unresolved actors and registry state.

### Medium — PRF 0.4.0 reserve permits direct pre-binding ratification

The Base Sepolia profile pins PRF 0.4.0 (`353062b`). In that exact source, `src/applications/shortfall/OnchainShortfallReserveV2.sol:104-106` authorizes `ratificationAuthority`; the constructor at lines 119-130 initializes it to `applicationAuthority_`, but the `ratificationAuthorityBound` flag starts false. Both `ratifyAndFund` (lines 189-195) and `ratifyAndFundEntitlement` (257-266) omit a bound-state check. Therefore the initial application authority can call either funding function before the intended controller binding, passing operation roots directly and causing the reserve to create and fund an allocator operation without the prepared-operation/assurance/controller gate. The same unbound authority can also call the reserve’s `activateEntitlement`, which forwards to the allocator after checking only that a supplied representation matches the caller-chosen table root, count, and total. The allocator does not authenticate an admission receipt or assurance during activation; beneficiary withdrawal later checks table membership and applies the live allocation-proof mode against the caller-chosen claim root. Thus, subject to the configured proof mode and a matching representation/proof, this path can progress from direct funding to claims under roots never admitted by the selected source-bound assurance. The authority is not arbitrary public access; this is a direct-call bypass of the protected-operation trust boundary if the application authority is the deployer or any signer not intended to act as ratification controller.

The exact pinned `test/OnchainShortfallReserveV2.t.sol` confirms the path: `setUp` deploys with `authority = address(0xA11CE)`, and `test_RatifyAndFundComparesCommitmentAndClearsEphemeralReservation` calls `ratifyAndFund` as that authority without first binding the ratification controller. The matching source file SHA-256 from the exact revision is `91a22512f51ec8e3bc47aefd0d73c861535d733a58191c35f0b9a1710e63ef71`. This is test evidence for the reachable route, not a claim of public access. The test suite lacks a regression asserting both routes reject while unbound; its existing binding test only verifies one-time controller binding. The exact 0.4.0 reserve suite was run offline at its pinned source and passed 13/13 tests; it still lacks regression cases asserting that both funding routes reject before controller binding. The successful existing test reaches the vulnerable authority route, confirming test setup but not a negative guard.

The exact PRF 0.4.2 source adds `if (!ratificationAuthorityBound) revert InvalidRatificationAuthority();` to both routes (lines 196 and 268). The checked-in Base profile selects 0.4.0, so that fix must not be inferred from the local 0.4.2 composition. **Disposition: block the 0.4.0 Base profile** until it selects a reviewed release containing the checks or the owner approves a source fix/rebuild; also bind the application-authority address and prove the binding occurs before any funding capability is enabled. This is a source-level deployment finding, not a claim that a public deployment exists.

### Medium — PRF V1 funding makes the operation impossible to activate or recover

In the PRF 0.2.0 source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, selected by the Pro-rata V1 local profile, `OnchainShortfallReserveV1.fundOperation` sets the reserve operation state to `Funded` and clears `activeShortfallOperationId` after transferring the reserved capital to the allocator (`src/applications/shortfall/OnchainShortfallReserveV1.sol:320-348`). But `activateAllocatorOperation` requires the same operation ID to remain active and the reserve state to be `Active` (`:271-292`). The repository's `SourceBoundProRataControllerV1.activate` path calls this reserve function after funding and does not restore either value (`src/applications/shortfall/SourceBoundProRataControllerV1.sol:157-170`); the controller itself is not among this profile's selected contract rows, so it documents a caller path but is not claimed as a deployed profile artifact. Independently of that controller, the selected reserve API cannot activate after its successful funding transition. The reserve's cancel/expiry path also requires state `Active` and rejects a funded operation (`OnchainShortfallReserveV1.sol:304-317`), while only the reserve can cancel the allocator operation. Capital sent to the allocator is therefore stranded in a funded, unclaimable operation with no reserve-mediated refund path.

Exact selected-source recheck (2026-11-23): the Pro-rata V1 crosswalk binds `applicationAuthority_` to the deployer, binds the allocator immutable `operationAuthority` to the reserve, and does not select `SourceBoundProRataControllerV1`. At exact source `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `fundOperation` has no caller modifier, marks the reserve operation `Funded`, subtracts its amount from `totalReserved`, transfers tokens to the allocator, and clears `activeShortfallOperationId`. The reserve wrapper `activateAllocatorOperation` requires that ID to remain active and the reserve operation to remain `Active`; the reserve cancel/expiry branch also accepts only `Active`, while allocator `activate`/`cancel` accepts only the reserve as operation authority. The selected graph therefore has no reachable recovery call after permissionless funding. This confirms the composition finding from exact source and bindings; no tests were run in this recheck.

The exact-revision `test/OnchainShortfallReserveV1.t.sol` suite passed 17 tests, but it tests permissionless funding and separately tests that cancellation/expiry fail after funding; it does not test the post-funding activation transition. A temporary exact-source regression filled that gap: after locking and creating an allocator operation, permissionless funding succeeded; activation reverted `InvalidOperation`, cancellation and post-deadline expiry both reverted `CannotCancelFunded`, and the 90 tokens remained in the allocator while the reserve operation stayed `Funded` (1/1, Foundry 1.7.1 / solc 0.8.33). Temporary test SHA-256 `5ec650a014fa21a8067529ac74638eb63684a9b895a444b156adadf77a0345de`; selected source and checked-in test hashes were not changed. Both `SourceBoundProRataControllerV1.fundOperation` and the reserve's `fundOperation` lack caller authorization, so once an operation reaches `AllocatorConfigured`, any address can trigger the irreversible funding transition and strand its capital. This makes the failure externally triggerable, not merely an operator sequencing hazard. No controller V1 integration test is present in this source revision. The selected profile is local-only and the artifact manifest marks PRF 0.2.0 dirty, so no live loss or exact artifact identity is claimed. **Disposition: block the V1 composition** until the lifecycle is corrected, an activation/refund integration regression is added and passed, and a clean source-matched bundle is produced. Severity is Medium because the issue can make funded capital permanently inaccessible when this configured path is used. Dependency gitlink identity was not independently requalified for the temporary test.

I re-traced this finding in the exact `source-review-prf-v020` workspace at parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`. `SourceBoundProRataControllerV1.fundOperation` leaves its controller state `AllocatorConfigured`; the next `activate` invokes `reserve.activateAllocatorOperation`, which requires `operationId == activeShortfallOperationId`. The reserve's successful funding path instead marks the operation `Funded` and clears that active ID. The controller's cancel/expire routes still accept `AllocatorConfigured`, but the reserve termination route accepts only reserve state `Active`, so neither recovers the funded amount. The allocator's own `cancel` can return a funded balance only when called by its operation authority (the reserve), and the reserve exposes no funded-state recovery route. This confirms the earlier finding from both sides of the custody boundary. A direct-method inventory found that deposits and expiry are permissionless; reservation management, allocator binding, capital locking, allocator-operation creation and cancellation are `applicationAuthority`-only; funding is permissionless after configuration. Exact balance-delta checks protect deposits and funding, and the lock snapshot commits the allocator and available amount. The focused `OnchainShortfallReserveV1.t.sol` suite was rerun at this exact source and passed 17/17 under Foundry 1.7.1; it still lacks unauthorized-caller coverage for each authority-only method and funding-first-after-deadline ordering. The separately documented deadline ambiguity remains: after the deadline, either permissionless funding or expiry can win, and funding strands capital on the selected V1 controller route. These are coverage limits around the established lifecycle and deadline defects. Source SHA-256: reserve `59b4d2754ef3dc25c17bc7d3738730c50c22e4d12e5219eb314291ce51367d7c`; allocator `3fb1f9a5ca5846129a02c2239428bd0c62b5e56cb68d3081f7527a9ab7d49ad0`; controller `9c96d001d602939968ceca3710134c9eb3c62deb8e35b7e88f0093bc088164bb`; reserve test `9451769a162ad9a8cd1009ed0ef6e64a62297bef3779aa4dad2ba673a493f7df`.

**V1 expiry-window semantics need an explicit decision.** `lockAvailableFor` stores a fixed `reservationDeadline` (`OnchainShortfallReserveV1.sol:212–219`), and `expireShortfallOperation` allows permissionless termination at or after it (`:299–317`). However, `fundOperation` and `activateAllocatorOperation` check that the operation is still active but do not check the deadline (`:271–292`, `:320–348`). The existing `test_ExpireWinsAtDeadlineAndFundingCannotFollow` covers expiry first and then funding rejection; it does not cover funding first after the deadline. Thus, at the deadline, transaction ordering decides whether the operation expires or enters the already-broken funded state. The source comment describes the deadline as when permissionless terminalization becomes available, so the current code implements expiry eligibility rather than an automatic or hard cutoff. Funding and activation remain possible after that timestamp until a successful expiry transaction wins. Classify the gap as unresolved product policy/test coverage, not a source defect unless the owner requires a hard cutoff. If it is a hard cutoff, enforce the cutoff in funding and activation and test both orderings; if not, document that expiry is a best-effort race and address the funded-state recovery defect above. The exact focused test source (`test/OnchainShortfallReserveV1.t.sol`, SHA-256 `9451769a162ad9a8cd1009ed0ef6e64a62297bef3779aa4dad2ba673a493f7df`) confirms the gap: it tests expiry at the deadline followed by failed funding, but has no case that calls funding after the deadline before expiry. The reserve SHA-256 is `59b4d2754ef3dc25c17bc7d3738730c50c22e4d12e5219eb314291ce51367d7c`; controller SHA-256 is `9c96d001d602939968ceca3710134c9eb3c62deb8e35b7e88f0093bc088164bb`. Source and tests were inspected, not run in this continuation.

I also traced the selected PRF V1 `ProductionProRataAllocatorV1` direct-call surface at the same source pin. `create`, `fund`, `activate`, and `cancel` are restricted to the immutable operation authority; funding and claims enforce exact sender/allocator/recipient token deltas. Activation binds the admission receipt to statement/configuration/epoch/public-values digest, then checks chain, allocator, token, operation ID, amount, allocation total and zero residual. Claims domain-separate the operation and leaf/node hashes, prevent duplicate leaves, bound total claimed value/count, and transfer only to the proof-bound recipient. `close` is permissionless only after all allocation value and count are claimed. This bounded allocator path exposed no additional defect; the composition remains blocked by the reserve lifecycle failure and deadline ambiguity. Allocator source SHA-256 `3fb1f9a5ca5846129a02c2239428bd0c62b5e56cb68d3081f7527a9ab7d49ad0`. Source tests were not run in this continuation.

**Low — PRF 0.2.0 prepared-operation controller can be irreversibly misbound.** At exact source `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `SourceBoundProRataControllerV2.bindRatificationController` is governance-only and one-shot, but rejects only `address(0)`; it accepts an EOA or unrelated contract. `finalizePreparedOperation` then authorizes the bound address to move an operation from `Prepared` to `Ratified`, checking only the stored prepared root. The intended `SourceBoundProRataRatificationControllerV2.ratifyAndFund` requires the operation to remain `Prepared`, so a mistakenly bound EOA can call `finalizePreparedOperation` directly and permanently block assurance-backed ratification for that operation. This is a governance misbinding/liveness boundary, not an unprivileged exploit. The exact `SourceBoundProRataRatificationControllerV2.t.sol` setup binds a deployed intended controller; no no-code or wrong-controller rejection regression was found. Require code and, where composition permits, verify the selected controller identity at binding; add a negative regression. Source SHA-256: controller `4b316acfd9e7369b08504a99adcff0f7d40b85bc27a0dc45f8fc3438ac089d08`; test `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`. The selected ratification profile remains `BLOCKED`; this is an additional source/configuration blocker, not evidence of a deployed instance.

**Low — PRF 0.2.0 ratification controller accepts no-code immutable dependencies.** At exact source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `SourceBoundProRataRatificationControllerV2` rejects zero constructor dependencies but does not require code for its immutable prepared-operation controller, assurance, or reserve. A nonzero EOA/no-code binding therefore permits deployment but typed getter/struct calls fail when registration or ratification is attempted, permanently disabling this controller instance. The selected local crosswalk binds all three dependencies to selected contract addresses, so this is a privileged misbinding/liveness risk and not evidence of a bad current binding. Require code and cross-contract identity checks in deployment preflight, and add no-code constructor regressions. The focused controller suite passed 13/13, but its setup deploys real dependencies and does not test no-code constructor inputs. Source SHA-256 `6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8`; test SHA-256 `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`. The missing prepared-controller reverse binding/execution-caller, legacy payout lifecycle and dirty bundle provenance remain independently blocking.

**Low — PRF 0.2.0 assurance can be irreversibly bound to a no-code or wrong consumer.** `SourceBoundProRataAssuranceV2.bindRatificationController` is governance-only and one-time, but checks only for zero (`:80–86`). A selected EOA can call `consumeForRatification` directly once an assurance is prepared, marking it Consumed without finalizing the prepared operation or funding it; the intended ratification controller then cannot consume it, and neither the binding nor the assurance can be reset (`:139–162`). The same failure occurs with an unrelated contract that never forwards ratification. The checked-in local bootstrap binds the configured ratification-controller deployment and asserts the resulting address, so this is not evidence of a current local misbinding. Add compatibility validation at binding (including its assurance/prepared-controller/reserve relationship) and a negative regression for no-code/wrong consumers. This is a privileged liveness/configuration risk, not an unprivileged proof bypass. Exact source SHA-256 `216ee808fb9586c188fccae50f511bd2de4f5714bfac9008083faa6a67cba61b`; test SHA-256 `2aa865984549a0c23b765f41a5d0412bac8b1e649259218459766f55c9a1a9ad2`. Existing focused assurance tests were inspected historically but not run in this continuation.

The same low-severity binding issue is present in the selected PRF 0.4.2 local successor `SourceBoundProRataEntitlementAssuranceV1`: its one-time `bindRatificationController` rejects zero only (`src/applications/shortfall/SourceBoundProRataEntitlementAssuranceV1.sol:113–121`), and the bound address may call `consumeForRatification` to irreversibly consume a prepared receipt (`:281–310`). The checked-in local bootstrap binds the intended entitlement ratification controller, but there is no negative test for an EOA or wrong consumer. Source SHA-256 `576519584a207e931e65a2e45c88d5b40238fff3eab7a94cbd339b5790b34660`; test SHA-256 `a4135aa6bfd73f516c94e2b007b1ba4e8e2e7ad0c09e1d3381d5e152738a0222`. This does not establish a misbinding in the local plan and does not apply to the selected 0.4.0 Base source without separate verification.

**Configuration blocker — PRF 0.2.0 V2 local bootstrap omits two required ratification bindings.** `config/pro-rata-v2-ratification/environments/local.edn` binds the assurance and reserve to the ratification controller, but does not call `SourceBoundProRataControllerV2.bindRatificationController` or `SourceBoundProRataRatificationControllerV2.bindExecutionCaller`. It asserts neither `preparedController.ratificationController()` nor `executionCallerBound`. The ratification entry point checks both the reverse prepared-controller binding and `executionCallerBound` before proceeding (`SourceBoundProRataRatificationControllerV2.sol:64–70, 92–118`). The execution-caller setter also rejects EOAs (`:64–70`), while the selected deployment contains no forwarding/dispatcher contract with ratification and refund entry points; `SourceBoundProRataControllerV2` exposes preparation/finalization/abandonment but no forwarding ratification method. Thus the checked-in profile has no configured caller capable of invoking ratification or refund, even if the missing reverse binding is added. Add a reviewed caller contract to the composition, bind it and the prepared controller, and assert both bindings plus the caller code identity before enabling operations. This is a local plan/composition blocker; no deployed instance state is inferred.

**Composition blocker — PRF 0.2.0 V2 ratification funds a legacy allocator record with no payout transition.** The selected ratification controller calls `OnchainShortfallReserveV2.ratifyAndFund`, which creates/funds the allocator's legacy `Operation` record through `ProductionProRataAllocatorV2.create` and `fund`. In the exact pinned allocator, that legacy record exposes only create, fund, `cancelAndRefund`, and a getter; it has no activation, claim, or close entry point. The allocator's separate `activateEntitlement`/`withdraw` lifecycle operates on a different `EntitlementOperation` mapping populated only by `createEntitlement`, but the selected legacy ratification controller does not call that route. Consequently, once this composition funds through its selected ratification path, the only terminal path in the selected source is cancel/refund; it cannot distribute the ratified operation. This is distinct from the missing dispatcher binding: adding a dispatcher alone does not provide the missing legacy payout lifecycle. The selected local profile therefore cannot qualify end-to-end pro-rata execution until it selects a compatible allocator/controller flow or removes this profile from deployable use. This is a source/composition capability gap, not evidence of public-chain exposure.  No tests were run for this continuation. The exact selected ratification test (`test/SourceBoundProRataRatificationControllerV2.t.sol`, SHA-256 `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`) exercises a legacy fund/cancel/refund round trip but no payout. The allocator entitlement-withdrawal suite (`test/ProductionProRataAllocatorV2Withdrawal.t.sol`, SHA-256 `de6300bf7ed4bd072622566ffe5b6aa52e1dddbf0320ad6e19749a5d0a8e3cc5`) configures the distinct entitlement record; it does not bridge the selected legacy ratification path to claims. Tests were later rerun on 2026-11-21; the selected controller suite passed 13/13 and the reserve suite 13/13, under the unpinned dependency conditions recorded below.

**Medium — PRF 0.2.0 V2 reserve accepts ratification before its controller is bound.** At exact source `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, the reserve constructor initializes `ratificationAuthority` to `applicationAuthority_` while `ratificationAuthorityBound` remains false. Both `ratifyAndFund` and `ratifyAndFundEntitlement` use only the `onlyRatificationAuthority` address check; neither requires the one-time binding to have occurred. The reserve accepts caller-supplied operation/allocation roots and does not validate them against a prepared operation or assurance receipt. The selected architecture binds `applicationAuthority_` to the deployer, and the checked-in local environment performs `bindRatificationAuthority` later as a bootstrap action. Before that call, the deployer can therefore fund arbitrary roots through the reserve without the prepared-operation/assurance/controller path. The exact `test_RatifyAndFundComparesCommitmentAndClearsEphemeralReservation` reaches and asserts successful funding as the application authority without first binding a controller, confirming this route is present in test setup; this review turn did not rerun tests. This is an authorized setup-boundary bypass, not an unprivileged public exploit or evidence of deployed loss. Require `ratificationAuthorityBound` in both funding routes and add regressions proving each rejects before binding. The selected Pro-rata V2 ratification profile remains blocked. The focused reserve suite subsequently passed 13/13; `test_RatifyAndFundComparesCommitmentAndClearsEphemeralReservation` explicitly calls the direct pre-binding route as `authority`, while the suite still lacks a regression that rejects that route before binding. Source SHA-256: reserve `e470d1c252cba5f0bfe978f1863fc8a897366fa51e5fa2e5c25472b6d4949e77`; test `0c43632dd7f4949d1497b2bc52bf61af11d5f2a3783cce71164702f9a179d823`.

### PRF 0.2.0 V2 ratification source checks

At the same exact source commit, six focused suites passed (43 tests): `SourceBoundProRataRatificationControllerV2.t.sol` (13), `SourceBoundProRataAssuranceV2.t.sol` (6), `SourceBoundProRataControllerV2.t.sol` (4), `ProductionProRataAllocatorV2.t.sol` (3), `OnchainShortfallReserveV2.t.sol` (13), and `PrfSourceBoundStatementVerifierAdapterV2.t.sol` (4). These cover operation identity/configuration checks, controller binding, one-shot assurance consumption, atomic reserve funding and rollback, allocator authority, exact public-value width, and Rust golden-vector decoding. No additional finding was established in these focused paths. This is targeted testing, not a complete PRF 0.2.0 source-suite pass. The artifact manifest's dirty flag remains unresolved, so these source results do not prove the checked-in V2 bundle has these exact bytes.

A fresh source trace of `SourceBoundProRataRatificationControllerV2.ratifyAndFund` at the same pin confirms the call requires the bound execution caller, operation state `Prepared` in both controllers, matching chain/reserve/token/allocator/configuration/epoch/residual recipient, and matching reverse ratification-controller binding before consuming assurance. It finalizes the prepared root and calls reserve funding in the same transaction, so later reserve failure rolls back the prior state changes. Its `cancelAndRefund` route is also execution-caller gated and accepts only the controller's `Funded` state. This does not close the existing local composition gaps: no execution caller or reverse prepared-controller binding is configured, the reserve does not check its bound flag in its legacy `ratifyAndFund` route, and the legacy allocator record has no selected claim/activation lifecycle. No new bypass was established by this bounded trace.

#### Medium — PRF 0.2.0 V2 assurance does not bind admission receipt scope

At exact PRF source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`,
`ShortfallV2Commitments.PreparedOperation` commits `configurationRoot`,
`configurationEpoch`, `sourceVerifierId`, source VKey/ELF and schema identities
into `preparedOperationRoot`. The V2 assurance checks that an admission receipt
exists, uses the selected adapter and its program/schema identities, and has
the supplied public-values digest; it then checks the decoded operation ID,
statement root and prepared root. It does **not** compare the receipt's own
`configurationRoot`, `configurationEpoch`, or `verifierId` with the selected
prepared-operation scope. It records `receipt.verifierId` as metadata without
validating it. The ratification controller checks its caller-supplied
configuration root/epoch against the prepared operation, but consumes the
assurance payload without inspecting the receipt scope, so that later check
does not repair the missing link.

The exact pinned V2 Rust derivation computes `preparedOperationRoot` from the
provided operation fields and emits it in public values; the admission receipt
is created separately from the admission contract's immutable configuration
and the active verifier-registry entry. Since the source assurance does not
bind those receipt fields back to the prepared operation, a valid public-value
proof for one prepared scope can be admitted under a different configuration
or verifier identity and then accepted for ratification under the prepared
scope, provided the adapter identity and proof itself are valid. This is a
cross-scope proof-authorization gap, not a proof forgery or unprivileged
reserve call. This finding is specific to the 0.2.0 V2 assurance: the
successor `SourceBoundProRataEntitlementAssuranceV1._validateSourceAssurance`
at the exact Base 0.4.0 pin `353062b667e900b6735fea6fd7ef7a61fd5282e3` and
local 0.4.2 pin `0dad4c2790a60ecca9a41c5d518f99522eab94ce` compares receipt
configuration root/epoch, verifier ID, program VKey/ELF, and schemas with the
prepared-controller scope (SHA-256
`576519584a207e931e65a2e45c88d5b40238fff3eab7a94cbd339b5790b34660`). Do not
transfer this finding to those later source paths. For 0.2.0, add exact
equality checks for receipt configuration/epoch and verifier identity against
fields committed by the prepared operation (and
ensure all compared values are part of that commitment), with a regression
using a valid receipt/public-values digest whose admission scope differs from
the operation scope.

The original checked-in positive fixture set matching scope values and had no
mismatched-scope case. This finding was exposed after the previously recorded
43 focused tests; those results did not cover it. Exact pinned-source SHA-256:
assurance
`216ee808fb9586c188fccae50f511bd2de4f5714bfac9008083faa6a67cba61b`,
prepared controller
`4b316acfd9e7369b08504a99adcff0f7d40b85bc27a0dc45f8fc3438ac089d08`,
commitment library
`362d8eda59102ac9c9a85a34b43c11333b6444acb32750e45b992895568f7bf2`,
Rust `source_bound_v2.rs`
`003ecd925ed1066af762cbfb3957b1f47f35661bed8b915a29770a8163579a16`, and
assurance test
`2aa865984549a0c23b765f41a5d0412bac8b1e649259218459766f55c9a1a9ad`.

Working-copy remediation (2026-11-26): in isolated JJ workspace
`/home/user/Code/.workspaces/prf-v2-assurance-scope-fix`, based on exact
parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`,
`SourceBoundProRataControllerV2.prepareOperation` now stores the committed
source verifier ID, VKey, ELF and schema fields alongside configuration root
and epoch. `SourceBoundProRataAssuranceV2.prepareSourceAssurance` requires the
receipt configuration root/epoch, verifier ID, VKey, ELF and schemas to match
those stored operation fields before accepting the assurance. Three new tests
reject mismatched configuration root, epoch and verifier ID; fixture fields
now match the operation's committed scope. The focused assurance,
prepared-controller and ratification-controller suites passed 9/9, 4/4 and
13/13 respectively (Foundry 1.7.1, solc 0.8.33; 26/26 total). The run used a
temporary symlink to the existing source-review workspace's SP1 submodule;
that symlink was removed afterward. `jj diff` whitespace check passed. The
three-file patch remains uncommitted and the package artifacts were not
rebuilt, so the checked-in release pin and bundle are not yet updated. Working
file SHA-256: assurance
`9bfb0ef29844b9922933e6af766aca8ae13edebdbe58d4f0498b7dfea3384dfd`,
prepared controller
`e0bb84207fae44a49736ad201e5732763c248507b88f3c73de051ffabb36bf2e`, and
test `220556449d6d8603dcd84a87a9f8f238d668ba25663febd550770d760f47c12e`.
No live instance exposure is established.

#### PRF 0.2.0 V2 allocator funding-authority handoff

At exact source `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, the allocator constructor sets both `operationAuthority` and initial `fundingAuthority` to the configured deployer EOA. This is an intentional bootstrap binding in `config/pro-rata-v2-ratification/environments/local.edn`: that EOA calls the one-time `bindFundingAuthority` with the selected reserve. Thereafter `create`, `fund`, and `cancelAndRefund` are gated by the reserve-backed `fundingAuthority`; the deployer cannot rebind it because `fundingAuthorityBound` is permanent. `ProductionProRataAllocatorV2.t.sol` covers reserve binding, successful reserve funding, rejection of an unrelated caller, and rebinding rejection. No separate authority bypass was identified in this bounded trace. The selected composition remains blocked by the missing prepared-controller reverse binding/execution caller and legacy allocator record’s lack of an entitlement payout path; this finding does not qualify the dirty artifact bundle or operation flow. Test source was inspected, not run. Allocator SHA-256 `6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`; test SHA-256 `da9d555cc57080332c5f9ea5778ae0cff54ed42b0f44121dbca7f9845097d54f`.

**Configuration blocker — PRF 0.4.2 entitlement local composition has no ratification execution caller.** All checked-in local variants (`local.edn`, `local-clean.edn`, `local-revised.edn`) bind the prepared controller, assurance and reserve, but none includes `bindExecutionCaller` or an `executionCallerBound` assertion. The selected `SourceBoundProRataEntitlementRatificationControllerV1.bindExecutionCaller` requires deployed code (`src/applications/shortfall/SourceBoundProRataEntitlementRatificationControllerV1.sol:71–77`); ratification, stale-assurance replacement, activation, refund and protected-capital finalization reject until that binding exists (`:90–93`, `:151–155`, `:183–203`). The 14-contract selected composition contains no forwarding contract that invokes these controller methods, and the prepared controller exposes no such forwarding route. An EOA cannot be used as a substitute because of the code-length guard. Add and review an application/dispatcher contract, bind its address, and assert its identity and code before enabling the profile. This is a local composition blocker in addition to the unresolved SP1 guest identity; no deployed instance state is inferred.

This continuation directly inspected the remaining selected PRF 0.2.0 foundation and V2 sources at commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`. `PrfLocalAuthorityAdapter` restricts authorization mutations to its immutable governor and commits configuration and verifier-registry parent/new roots with the epoch; it does not implement voting, quorum, delay, or proposal execution. `PrfChainInstanceGenesis` checks authority code/protocol/state, chain ID and runtime hashes, then permits a one-time sealer-supplied instance root and clears the sealer; the off-chain root derivation and deployment inputs remain trusted. `SewConfigurationExecutor` applies only the next epoch, checks governance authorization and a sealed target registry, and commits configuration/registry state atomically. Its source is byte-identical to 0.4.2 (`184ad5b3…`); the 0.2.0 genesis and authority adapter differ from 0.4.2, so those later-release findings are not transferred.

The root/legacy profile's `PrfRealizedAllocationVerifierAdapter` was inspected separately at the same revision (source SHA-256 `4f759ec37939db41cffddab975cdddaa97cbdd5ead42e46fca63405a9abe980b`). It pins a nonzero SP1 verifier, VKey and ELF identity, hashes the supplied schema strings, verifies the SP1 proof, then requires the `evm-bytes32-v1` schema and exactly 32 bytes before decoding/comparing the statement root. Its `extractStatementRoot` helper intentionally performs no proof verification; the selected admission gateway calls the proof-verifying function. No additional proof-acceptance bypass was established in this bounded adapter read. The guest and registry findings above, dirty artifact provenance, and the Base profile resolution failure still prevent acceptance.

The V2 prepared-operation controller is explicitly non-exclusive: anyone may prepare only for the named initiating address, and each operation commits chain/configuration/reserve/token/allocator/recipient and verifier context; an initiator can abandon only while Prepared, while a one-time bound ratification controller finalizes the exact root. The assurance contract requires an existing admission receipt, exact verifier/schema/public-values digest, operation ID and prepared root, then permits only the bound controller to consume the frozen assurance once. The ratification controller checks the prepared context against the live reserve/token/allocator and atomically consumes assurance, finalizes preparation, and requests reserve funding; the reserve/allocator paths enforce exact token deltas and pre-activation refund. The statement adapter verifies the SP1 proof and decodes six fixed 32-byte words, requiring the schema and nonzero commitments. However, it immutably binds only a nonzero verifier address and does not authenticate verifier code or identity. A temporary exact-source regression using the checked-in code-bearing no-op verifier accepted arbitrary proof bytes `0xdeadbeef` with otherwise valid public values and matching allocation root (1/1, Foundry 1.7.1 / solc 0.8.33). This demonstrates privileged wrong-verifier misbinding risk, not bypass of a correctly functioning SP1 verifier or a live misbinding. The existing four-test adapter suite tests decoding and golden values, not this verifier boundary. Require a pinned verifier identity/code hash and add a checked-in no-op-verifier rejection test. Temporary test SHA-256 `607e498e3e428312527a4de6b19d8c4eac94268ae1e2af4456c3abcfaee1c93d`; selected source and checked-in test hashes remained unchanged. These are source-level observations, not proof-system or economic-invariant qualification. Source SHA-256 values recorded in the crosswalk include genesis `f3659316…`, authority adapter `06108a19…`, registry `54883a03…`, prepared controller `4b316acf…`, assurance `216ee808…`, ratification controller `6201e41d…`, allocator `6a378e73…`, and statement adapter `5dee1455…`. The dirty artifact manifest still prevents attributing any of these exact source bytes to the configured package.

### SEW 0.1.2 core path

Reviewed representative files in the exact `17bf2f0` source snapshot:

- `contracts/core/EscrowVault.sol`
- `contracts/core/ModuleSnapshotRegistry.sol`
- `contracts/core/EscrowCreationPolicy.sol`
- `contracts/modules/DefaultResolutionModule.sol`
- `contracts/modules/decentralized-resolution-module/DecentralizedResolutionModule.sol`
- `contracts/core/SewCoreVault.sol`, `BaseEscrow.sol`, `EscrowCreation.sol`, `EscrowAccounting.sol`, and `EscrowSettlement.sol`
- `contracts/core/EscrowOptionalSplits.sol`, `contracts/libraries/EscrowCreationLogic.sol`, and `EscrowSettlementLogic.sol`
- `contracts/modules/DefaultReleaseStrategy.sol`

Observed design elements include SafeERC20 transfer wrappers in the vault, role-gated module activation, guardian down-only pause semantics for selected intake/yield controls, and a one-time DRM admin facet transition to timelock-only administration. In this review, five suites were freshly rerun at the exact `17bf2f0` source parent: the selected `SewCoreVaultProfile.t.sol` (10), `EscrowCreationPolicy.t.sol` (3), `ForwardOnlyModuleSnapshot.t.sol` (3), `AccountingInvariants.t.sol` (3 invariants; each ran 256 sequences and 128,000 handler calls), and the shared `EscrowStateMachine.t.sol` (8). All 27 tests/invariants passed. The profile suite checks role handoff, guardian bounds, timelock liveness, escrow settlement, timeout and disabled features; the invariant suite checks balance/fee conservation; the state-machine suite covers create/release, cancellation, disputes, pending settlement and invalid transitions. These results do not cover all reentrancy/callback boundaries, every dispute/appeal transition, or all selected library/dependency code. Independent source review remains open.

The five passing commands were:

- `forge test --offline --match-path test/foundry/core/SewCoreVaultProfile.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`
- `forge test --offline --match-path test/foundry/core/EscrowCreationPolicy.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`
- `forge test --offline --match-path test/foundry/core/ForwardOnlyModuleSnapshot.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`
- `forge test --offline --match-path test/foundry/core/AccountingInvariants.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`
- `forge test --offline --match-path test/foundry/core/EscrowStateMachine.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`

The dispute incentive callback was traced separately at the same source revision. `BaseEscrow.raiseDispute` transitions the workflow to `DISPUTED`, initializes the snapshotted resolution module, and invokes `DisputeRaiseLibrary.callIncentiveModuleHook` afterward. The hook reconstructs a pre-fee amount from the post-fee escrow amount and snapshotted fee, then low-level-calls `onDisputeOpened`; callback failure is reported as `OperationFailure` and does not revert the dispute. The selected `ResolverIncentiveModule` records the supplied escrow fee for the workflow; its hook does not transfer tokens. The integration test source covers dispute initiation and hook-related flows, but does not assert the exact fee reconstructed by this helper. No funds-moving bypass was found in this bounded trace. Exact-source SHA-256: `DisputeRaiseLibrary.sol` `d8c0395357ad2f34da3397add9aeb6e0cabafe07a5f07a621d3a7dccfa1daafe`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; selected `ResolverIncentiveModule.sol` `5f1604802e8d2ad4faf00e206f84ca7232008944ba181e29196a10d43d851d5a`; `IncentiveModuleIntegration.test.t.sol` `20a866662b65f944a0412b469f10b9a69e708001d5ad334f131632e0c8634dd2`. Test source was inspected only; no test was run in this review increment. Full callback composition and dispute economic-invariant review remain open.

The same call path uses `DisputeInitializationLibrary` to make a config-version-bound initialization call for snapshots with a nonzero version; failure reverts with the module's return data, so it cannot silently fall back to a different resolution policy. Legacy version zero uses compatibility selectors. The selected `DecentralizedResolutionModule` records the bound version, selects an active resolver, checks its capacity and (when configured) stake limit, then updates resolver counters and metadata before best-effort incentive notification. If resolver selection yields the zero address, the initializer returns without assigning a resolver; the escrow call itself can still complete. This is a liveness dependency on valid resolver availability, consistent with the already-recorded local bootstrap/readiness blocker, rather than a new finding. Resolver callback failures are also intentionally swallowed. Exact-source SHA-256: `DisputeInitializationLibrary.sol` `803eed728473fb2a4ffac8380007e09c6ef58bfbb309e8d115def1ea48691693`; `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`. This is bounded path inspection only; no test execution or production configuration validation was performed here.

#### SEW Base 0.1.2 immediate resolution fallback — Low control-plane gap

At exact SEW 0.1.2 source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`,
`EscrowConfiguration.setResolutionModule` is an immediate
`ROLE_ADMIN_CONTRACT` setter: it rejects zero/no-code addresses and then writes
`disputeResolutionModule` without the registry's seven-day queue. Resolution
lookup gives priority to a nonzero per-escrow snapshot, then the registry's
current module, then this legacy fallback. Therefore this setter cannot replace
an active registry default or nonzero snapshot, but can choose the resolver for
new workflows while the snapshot and registry value are zero. The registry's
slow-lane delay does not cover every resolver-selection route during that
window. This is conditional on privileged role and bootstrap state; no
unprivileged bypass or live deployment exposure is inferred. Approve and
identify the role holder and its delay policy, or prove the role is absent after
bootstrap, and keep dispute intake unavailable until the intended resolver is
active. The profile README now records this precedence and control.

Exact-source flow: `EscrowConfiguration.setResolutionModule`,
`SewCoreVault._getResolutionModule`, `ModuleGetterLibrary.getModuleAddress`,
and `EscrowCreation` snapshotting, all from the pinned revision above. Exact
SHA-256: `EscrowConfiguration.sol`
(`93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`),
`EscrowCreation.sol`
(`b240fb4a8fea2ba06a7f9636ce4fa389c35a3739250bb6e91e6ac62d83484bfc`),
`SewCoreVault.sol`
(`f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`) and
`ModuleGetterLibrary.sol`
(`79a75045a5fd6f61805d5ff6441a91a35f9bb10143f8106d45abef1fc43827dc`). No
test was run for this continuation.

#### SEW Base 0.1.2 payout operation-matrix gap

The Base candidate profile's `scope.operations` lists `SewCoreVault.release` as the payout operation but omits the recipient's required pull call, `withdrawEscrow`. Exact 0.1.2 `BaseEscrow.release` documents and implements claim creation without automatic delivery; `EscrowAccounting.withdrawEscrow` permits only finalized `PENDING`/`RESOLVED`/`RELEASED`/`REFUNDED` claims, checks the caller-specific balance, clears both claim and aggregate liability before transferring, and relies on the vault transfer hook. Thus release/cancel/dispute settlement is not end-to-end payout until the recipient separately submits `withdrawEscrow`. This is a low-severity assurance and rehearsal gap, not a contract exploit. Add the recipient call and expected claim/transfer assertions to the Base operation matrix and rehearsal; do not infer this Base coverage from the local rehearsal. Exact source hashes: `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`, `EscrowAccounting.sol` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; pinned `WithdrawEscrow.t.sol` SHA-256 `7a9cd5fd49384df2ba30be253c82508f6c751c36a6ff349f54c09ffa264b3011` covers withdrawals but was not run in this review continuation.

The exact pinned `SewCoreVaultProfile.t.sol` also demonstrates the distinction directly: after `release`, it asserts the seller has a claim but a zero token balance, then asserts only the seller's subsequent `withdrawEscrow` call transfers the tokens. Source-test SHA-256 is `0b6571fd362c66dc1d628cd48cf686261a1de849411ea89810ef7a082cccc0a1`. This test source was inspected, not executed in this continuation; it confirms the profile-matrix gap rather than qualifying Base behavior.

### Low — SEW 0.1.2 local bootstrap permits disputes before resolver activation

At exact source `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `EscrowCreation._createEscrow` requires a nonzero creation policy but not a resolution module. If no module is available, `EscrowCreationLogic.resolveResolutionConfigVersion` returns zero and `snapshotModulesForEscrow` records a zero resolution-module address. The selected local environment sets the creation policy first, then queues the release and resolution modules and delays both activations by `604800` seconds (seven days); the core vault has no global resolution-module binding action in that plan. During this interval, a participant can create and dispute an escrow with no custom resolver: `computeDisputeOpening` treats a zero module as a successful opening with no resolver, the escrow transitions to `DISPUTED`, and `DisputeInitializationLibrary.initializeInModule(0, ...)` is a no-op. After activation, `_isAuthorizedDisputeResolver` checks the per-escrow snapshot when `et.disputeResolver` is zero; because that snapshot remains zero, it does not consult the newly active registry default and no resolver can settle the dispute. The configured disputed-timeout path can eventually cancel/refund, but the escrow may remain disputed for the snapshotted maximum dispute period (90 days in the core constructor). This is a Low bootstrap liveness issue, not an unauthorized resolver takeover. The Base candidate is deployment-disabled and has no final broadcast plan, so no public-chain occurrence is established. Move creation-policy activation after both module activations, or otherwise keep escrow creation unavailable until the resolution module is active; add a regression for dispute opening with no module and verify the planned recovery. If an escrow is created before activation but the dispute is raised afterward, the active `DefaultResolutionModule` can return its resolver, which `BaseEscrow` stores per escrow; its initialize/record functions are no-ops by design. Escrows with an explicitly configured custom resolver are outside this path because the custom resolver branch remains authoritative. Exact source hashes: `EscrowCreation.sol` `b240fb4a8fea2ba06a7f9636ce4fa389c35a3739250bb6e91e6ac62d83484bfc`; `EscrowCreationLogic.sol` `2f329d6667ed74dbc1867152537c84e368f2a90b099b8d7b9ae883289059c0e1`; `SewCoreVault.sol` `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `ModuleGetterLibrary.sol` `79a75045a5fd6f61805d5ff6441a91a35f9bb10143f8106d45abef1fc43827dc`; `ModuleSnapshotRegistry.sol` `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`; and `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`. `ModuleSnapshotRaceCondition.t.sol` was run at this source checkout and passed 1/1; it exercises preservation after a populated release-strategy snapshot, not the zero-module resolution path. There remains no regression for the disputed zero-module escrow described above. The same pre-activation window also leaves the release snapshot zero: `_getReleaseStrategy` falls back to `ModuleSnapshotRegistry.getModule`, which returns zero until the queued release strategy is activated, and `BaseEscrow.release` reverts `ReleaseStrategyNotSet`. Therefore a public caller can deposit into an escrow that cannot take the normal release route during the seven-day delay; sender/recipient mutual cancellation is the available immediate terminal route. Because the snapshot remains zero, later release-strategy lookups resolve against the registry current default rather than an address frozen at creation. `SewCoreVaultProfile.t.sol` queues both modules and warps eight days in `setUp` before any escrow is created, so it does not cover this window (SHA-256 `0b6571fd362c66dc1d628cd48cf686261a1de849411ea89810ef7a082cccc0a1`). This is the same Low bootstrap sequencing/readiness issue; no public deployment exposure is established.

### SEW 0.1.2 escrow unwind and payout review

I traced the exact pinned `BaseEscrow` settlement path through `EscrowSettlement`, `EscrowYield`, `EscrowAccounting`, `EscrowVault`, and `EscrowVaultAccountingLibrary` at parent revision `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`. The inspected source SHA-256 values are `BaseEscrow.sol` `ce86c4d3…`, `EscrowSettlement.sol` `7dccef8f…`, `EscrowYield.sol` `a6c68a2e…`, `EscrowAccounting.sol` `93fb4a51…`, `EscrowVault.sol` `f3132c47…`, and `EscrowVaultAccountingLibrary.sol` `d0c8f85a…`. Release, cancellation/refund, resolver settlement, timeout and mutual-settlement routes all converge on `_finalizeClaimableSettlement`: state is transitioned, escrow-held accounting is reduced, and a beneficiary claim is credited. The beneficiary later calls `withdrawEscrow`; it zeroes the per-workflow claim and reduces aggregate liabilities before the SafeERC20 transfer. The transfer is protected by `nonReentrant`, and a reverting token transfer rolls the effects back.

The yield unwind has two recovery calls: normal `unwindToEscrow`, then `emergencyUnwind`. A successful emergency result below recorded principal reverts the entire terminal action atomically. If both calls fail, the escrow deliberately completes terminal settlement for the remaining principal, clears its direct yield-module pointer, and emits `YieldUnwindFailed`; the beneficiary's claim may be underfunded until an authorized recovery operator restores assets. The pinned test sources `YieldUnwindFailedE2E.t.sol` (SHA-256 `6551367d697387a9d32985e5c4249f4e22347d29ba45a25fffcdbbc23692b469`) and `AaveEscrowE2E.t.sol` (SHA-256 `2e3e6588086a155191aa01e4c0ec64c77fbbd4b78b2af6f86c2379426deb3444`) exercise this chronology, including restoration and subsequent claim withdrawal. They were inspected but not rerun in this review increment. The test-only Aave fixture and exact source module (`AaveYieldModule.sol`, SHA-256 `2c07d2b4c376a6173af8d42f4e6717cf9fc9a5d99442517fa96a6d1a5a300d1b`) use the same Aave pool withdrawal path for normal and emergency unwind, so emergency unwind does not bypass pool pause/liquidity failure; Aave is not selected by the standalone SEW core deployment plan. This is a documented recovery dependency, not an independent recovery guarantee: production needs a live, authorized recovery operator and an incident procedure for funding claims. On the dual-failure path any later recovered surplus is treated as principal and is fee-exempt; approve that economic policy for the selected deployment. No additional exploit was established in these paths. The SEW core profile has yield disabled, so this yield-specific recovery behavior is not enabled by that profile as currently configured.

### SEW resolver outcome hash is intentionally non-binding metadata

Across selected SEW 0.1.0, 0.1.1, 0.1.2 and 0.2.0 source releases, the authorized resolver selects `isRelease`; `resolutionHash` is emitted and can be retained with a pending settlement, but `_recordResolutionOutcome` deliberately omits it from the resolution-module call. `EscrowSettlementLogic.computePendingSettlementExecution` uses the appeal deadline and `pending.isRelease`, not the hash, to determine when and how custody settles. The exact `test/foundry/core/ResolutionHashNonBinding.t.sol` source (SHA-256 `7f11c8ffdcc033227b3280eb881659b7a6fea365686ed0238d98fc445bae49fa`, byte-identical in those selected release checkouts) explicitly asserts that changing the hash cannot change authorization, finality, pending settlement or payout. This is an intentional design property, not a contract defect. Production operators must treat the actual decision as authorized-resolver authority, not regard `resolutionHash` as an on-chain verified adjudication commitment. If independent decision-root verification is part of the intended protocol assurance, it remains future work; the source comments label that as a PRF seam. Test source inspected, not run in this continuation.

### SEW 0.1.2 resolver module composition boundary

At exact source `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `EscrowCreationLogic._getDisputeResolverForNewEscrow` uses `staticcall`, returns a zero resolver on call failure or returndata shorter than 64 bytes, and decodes the first two words for longer responses. Solidity 0.8.37 does not enforce strict ABI encoding for this static tuple: dirty high-order padding bits are ignored and trailing returndata is accepted ([ABI specification](https://docs.soliditylang.org/en/v0.8.37/abi-spec.html#strict-encoding-mode)). The selected `DefaultResolutionModule` returns the canonical tuple. The previously suspected full-length malformed-decode failure is unsupported. Module identity and governance-controlled replacement remain configuration review gates; no source defect is established by the omitted malformed-return test.

The more direct resolver identity boundary remains open for the Base candidate: `DefaultResolutionModule` accepts any nonzero initial resolver or timelock-set resolver, including an EOA, and the code-bearing check in `EscrowCreationPolicy` applies only to a user-supplied custom resolver. The module's constructor grants `DEFAULT_ADMIN_ROLE` to its initial owner but does not grant `ROLE_TIMELOCK`; resolver changes require the latter. Consequently deployment must verify the intended timelock role and resolver address on chain, and approve the resolver's code/interface before enabling resolve-and-settle operations. The Base candidate has no approved resolver binding yet. This is an unresolved authority/readiness gate, not a finding that the local rehearsal's EOA resolver bypasses access control.

### Low — SEW module registry accepts unsupported `YIELD_DIST` changes as successful no-ops

In the exact SEW 0.1.2 source, `BaseEscrow.ModuleType` still contains `YIELD_DIST`, and `ModuleSnapshotRegistry.queueModule` accepts that enum value, checks the address/code, and queues it for seven days. `activateModule` then consumes and clears the pending value, but neither stores a distribution-module address nor emits an activation event for this selector. `getModule(..., YIELD_DIST)` always returns zero, and the selected `ModuleSnapshot` has no distribution-module field. The registry source is byte-identical in selected SEW 0.1.1 Monad and SEW 0.2.0 full-appeal packages (SHA-256 `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`). `test/foundry/invariants/ModuleSnapshotInvariants.t.sol` at this pin (SHA-256 `78cd8dd7e2dc9fc43d4760d9766035a006a50017e62ada9e8b9779d2b139bf1d`) queues/activates `YIELD_DIST` but never asserts a stored value or event. A disposable regression added those assertions and passed 1/1 against exact SEW 0.2.0 source with Foundry 1.7.1 / solc 0.8.37: queue state was created, activation cleared it, and `getModule(..., YIELD_DIST)` remained zero. The temporary test was removed and the checked-in file restored byte-for-byte; `jj status` is clean. The same registry source and test bytes are selected by SEW 0.1.2, but Monad 0.1.1 has a distinct test file and was not separately run. Current architecture documentation says distribution is handled by escrow core and there is no separate distribution module; no current deployment plan selects one. Therefore this is a Low governance API/observability defect, not a present payout bypass: a valid-looking timelock operation silently does nothing. Reject this enum value explicitly or restore a fully wired distribution-module path and add assertions that cover the intended behavior. Confirm stale governance documentation no longer advertises a default yield-distribution module before production review.

The additional attempts were:

- `forge test --offline --match-path test/foundry/core/EscrowLifecycle.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`
- `forge test --offline --match-path test/foundry/core/BaseEscrowComprehensive.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`
- `forge test --offline --match-test test_bothPartiesCancel --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vvvv`
- `forge test --offline --match-path test/foundry/core/PauseLocking.t.sol --out /tmp/protocol-review-sew012-out --cache-path /tmp/protocol-review-sew012-cache -vv`

All used Foundry 1.7.1 / solc 0.8.37. The source checkout's parent is the pinned `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`; its only working-copy addition was the `node_modules` dependency symlink. `EscrowLifecycle.t.sol` compiled but had 2 passed, 1 skipped, 1 failed. `BaseEscrowComprehensive.t.sol` had 13 passed and 16 failed, all with ERC20 insufficient-allowance errors. **Low — SEW test cheatcodes are consumed by inline library calls.** In `test_createEscrow_FeeOnTransfer_Deficit`, `vm.expectRevert()` precedes evaluation of `SettingsValidationLibrary.getDefaultSettings()` inside the escrow call's argument list. The trace shows the library call consumes the expected-revert slot and fails before any `createEscrow` call. In `BaseEscrowComprehensive.test_bothPartiesCancel`, `vm.prank(buyer)` similarly precedes the inline library call; the trace shows the delegatecall consumes the prank, so `createEscrow` runs as the test contract and its token pull fails for lack of allowance. The other allowance failures share the same setup pattern. Precompute settings before the cheatcode, then assert the intended outcome. The production creation path does contain a received-balance delta check; these are test-coverage defects, not evidence that the guard is absent. Both suites instantiate `EscrowVault`, not the selected `SewCoreVault` artifact. These failures remain part of exact-release verification and are not counted as passing.

Further targeted path inspection found that creation checks the actual received token delta before recording escrow liabilities; payout is pull-based, with claimable balances debited before SafeERC20 transfer; terminal release/refund clears per-escrow release state before creating claims; and split settlement is absent from the core vault composition. Existing escrows use stored module snapshots, while the timelock-controlled registry delays default-module changes and checks new modules for code. The default resolver and release strategy retain governance-controlled/participant-controlled behavior respectively. No additional finding was established in these inspected paths. This was a manual path review, not exhaustive verification: exact constructor/bootstrap role grants, every state transition and callback/failure path, and the selected deployed module/runtime bindings still require end-to-end composition review.

Additional exact-source inspection of pause and dispute entry points found a policy contradiction that remains a production readiness item: `EscrowConfiguration.pause()` documents that existing escrow disputes remain available, but `BaseEscrow.raiseDispute()` calls `_requireNotPaused()` and the pinned `PauseLocking.t.sol::test_AllCriticalFunctionsRespectPauseDuration` expects a dispute attempt to revert while paused. `release()` has no pause check, and `DefaultReleaseStrategy` permits the sender to release. Separate legacy `EMERGENCY_POLICY.md` also describes pausing disputes. The deployed behavior is unambiguous (the only `raiseDispute` entrypoint rejects while paused), but the intended policy is not. The test deploys full `EscrowVault`, not selected `SewCoreVault`; this behavior is inherited from shared `BaseEscrow`, and the suite is skipped by `RUN_PAUSE_TESTS = false`. A temporary exact-source regression with the suite enabled and the missing escrow registration added passed 1/1, confirming the rejection; the checked-in suite remains skipped and fixture-defective. Exact selected-profile confirmation (2026-11-23): temporary `SewCorePauseDisputeRegression.t.sol` SHA-256 `7fd65d16f4bec7c3b276191a905319aa03d8575955aa08215ff7782018660f92` passed 1/1 on `SewCoreVault` itself with Foundry 1.7.1 / solc 0.8.37, exact Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` (`Test.sol` SHA-256 `6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`), and lock-matching OpenZeppelin 5.4.0. The test created an escrow before pause, paused as Guardian, confirmed `raiseDispute` reverted with the escrow still `PENDING` and no dispute timestamp. The checked-in test source was not modified; this verifies implementation behavior, not which conflicting policy statement should govern production. Resolve which policy governs the SEW core profile, correct the conflicting documentation or code, and explicitly approve the effect on existing escrows before production. Source behavior is established; selected checked-in runtime coverage and owner policy decision remain open; no new code vulnerability is claimed from the documentation contradiction alone. Source SHA-256: `SewCoreVault.sol` `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `EscrowConfiguration.sol` `93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`; `EscrowCreation.sol` `b240fb4a8fea2ba06a7f9636ce4fa389c35a3739250bb6e91e6ac62d83484bfc`; `EscrowAccounting.sol` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; pause test source `fca5429fbd006ace85911782a692f5b8fc5b24a48944f8a0ce8d3ee5929c9334`.

At exact SEW 0.1.2 source commit `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, I traced the state helper's broad terminal guards through its callers. `BaseEscrow.release` and participant cancellation require PENDING; resolver execution requires the authorized resolver and DISPUTED; pending settlement execution requires an existing expired decision and DISPUTED; `EscrowSettlementLogic.computeTimedActions` limits automatic terminal paths to the corresponding PENDING or DISPUTED states. The optional mutual-split path requires a counterparty acceptance, active/unexpired proposal, no pending resolver decision, PENDING or DISPUTED state, and no prior partial release before RESOLVED. No bypass of the selected state checks was established in this bounded caller trace. This does not close inherited lifecycle coverage or runtime testing; tests were not run. Exact caller file hashes: `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `EscrowOptionalSplits.sol` `2b99b8d4bda90553e4b1992e4009b7903d68c2d7bb0054f539d8887431b868fc`; `EscrowSettlement.sol` `7dccef8f58acf474fbbca2196865f9c99f760fad50632001d848b1b96ff8573d`.

The remaining selected core rows were opened at the same exact source revision and are summarized in the crosswalk with source hashes. `EscrowCreationLogic` derives validated fees, resolver defaults, yield eligibility, and per-workflow snapshots without mutating escrow state; its resolver/module calls remain governance-selected, and resolver lookup uses a best-effort fallback for failed or short calls; the selected static tuple decoder accepts noncanonical padding/trailing data, so no malformed-full-length decode failure was established. `EscrowSettlementLogic` derives expiry/timed actions and rejects absent, premature, or non-disputed pending settlements; all storage application is left to `BaseEscrow`. `ModuleSnapshotRegistry` uses a seven-day timelock lane and checks code for queued modules, but escrow registration itself checks only nonzero address. `EscrowCreationPolicy` makes the guardian yield pause down-only and limits the resolver-code policy to custom resolvers; the module's default resolver still needs its own approved binding. `DefaultResolutionModule` grants only default-admin in its constructor, so the configured timelock must receive `ROLE_TIMELOCK` before resolver changes are expected to work. `DefaultReleaseStrategy` authorizes the sender and a nonzero delegated release address from the canonical escrow payload. `SewCoreVault` checks the registry has code and disables yield, appeals, splits, and partial release in this profile; it inherits pull-based escrow claims. These are bounded source observations, not a complete state-machine proof, and the operation, constructor, and role crosswalk remains open.

The resolver branch tests are in exact-revision `test/foundry/ops/CreationLogicEquivalence.t.sol` (SHA-256 `7ad7331d0d4c758cea7d6b2af7a8b1a21739fedc9ff20fbfb3acac14338a3055` at SEW 0.1.2 and byte-identical SEW 0.2.0). They exercise valid resolver output, a reverting lookup, and zero-length return data; the latter takes the explicit `data.length < 64` fallback. The tests do not cover arbitrary full-length return data, but Solidity 0.8.37 static `(address,uint8)` decoding accepts dirty padding and trailing data. The selected module returns a canonical tuple. No escrow-creation failure from the omitted case is established; the prior malformed-full-length decode concern is withdrawn. Module identity and governance-controlled replacement remain configuration review gates. On 2026-11-20, `forge test --offline --match-path test/foundry/ops/CreationLogicEquivalence.t.sol --out /tmp/sew012-creation-logic-out --cache-path /tmp/sew012-creation-logic-cache --summary` passed 6/6 tests (including 256 fuzz runs) at exact SEW 0.1.2 pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`; source and test hashes matched the values above. This confirms the checked-in cases but does not add the omitted full-length return vector or close the remaining SEW core source/composition review.

At the same exact SEW 0.1.2 pin, `test/foundry/libraries/LibraryCoverage.t.sol` (SHA-256 `9888714fab8686a8ae8e84c1acaf2e71ec5765a509df7326e24c28c6c01c64a4`) passed 21/21 tests with `forge test --offline --match-path test/foundry/libraries/LibraryCoverage.t.sol --out /tmp/sew012-library-coverage-out --cache-path /tmp/sew012-library-coverage-cache --summary`. Its direct coverage is limited to balance update, fee recording/withdrawal, settings bounds/recipient checks and yield preset validation; it does not exercise the complete vault creation/settlement composition, adversarial token callbacks, or all library call sites. Exact `SettingsValidationLibrary.sol` source hash is `7fb6c367d661812462f5d909f032fff387ad0ab8f330a53cb2be2f05986e38ef`; the checked suite is supporting evidence for these bounded library cases, not full SEW core qualification.

For the selected SEW 0.1.2 Base candidate, `SewCoreVault.withdrawFees` is callable only by `ROLE_FEE_RECIPIENT`, while its constructor grants the deployer only `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` (exact source SHA-256 `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`, lines 34-45 and 103-105). The profile leaves the fee-recipient assignment unresolved and proposes a zero escrow fee. This is a deployment authority precondition, not a separate source defect: if fees are enabled, the approved recipient must receive the role, and withdrawal transfers the accrued token amount to the constructor-configured `escrowFeeAddress`. The crosswalk records the scope. No test was run for this review increment.

For the selected SEW 0.2.0 full-appeal source at `633baec2c951476483b5469e4d6f6e72f16a0463`, I traced `EscrowSettlementLogic.computeResolutionExecution` through `BaseEscrow._recordResolutionOutcome` and `EscrowSettlement.executePendingSettlement`. The library derives whether to execute immediately or store a pending decision; pending execution requires an existing pending settlement, an expired appeal deadline, and `DISPUTED` state, while `BaseEscrow` remains the state mutator. The selected DRM implementation's `getAppealDeadlineAndRound` returns the deadline for its current round and marks the configured final round for immediate execution; `DefaultResolutionModule` returns the canonical zero tuple to use the snapshotted fallback appeal window. No bypass of the appeal window or duplicate settlement was found in this bounded trace. The generic staticcall fallback decodes any nonempty response as the expected tuple, so a code-bearing but nonconforming governance-selected module can make outcome recording revert; the selected modules return the expected ABI shape, making this a compatibility/liveness constraint rather than an observed selected-profile defect. Exact settlement-library SHA-256 `5d71820a146db541846f0ac3d3cd01cd4c31530ecddc748c3ad4bc7cebd63a6a`; `BaseEscrow` SHA-256 `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; DRM SHA-256 `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`. Source tests were not run for this continuation; the full-appeal source row remains `IN_REVIEW` pending full state-machine, dependency, and composition review.

The same SEW 0.2.0 appeal path was traced from `EscrowDisputeLogic.computeEscalation` through `EscrowAppealEnabled._appealDispute` into DRM quote/execute. The DRM quote is appealable only while the dispute is decided, has an outcome, has an enabled successor round, and `appealDeadline > block.timestamp`; execution recomputes and binds the `resolutionQuoteRoot`, and the escrow checks the returned resolver and round against the quote before applying them. The escrow also binds operator, funder and refund recipient to the caller and the caller must be the participant entitled to challenge the prior outcome. Pending settlement deletion and bond/refund effects remain transaction-atomic with module/Kleros handoff. No new unauthorized escalation or expired-appeal path was found in this bounded trace. External Kleros implementation, selected per-escrow economics, token behavior and full incentive accounting remain outside this trace. Exact source SHA-256: `EscrowDisputeLogic` `53a149d859657b6bc209b7d73e72b5454d20760ea7a935b91e69ad9417da03a6`; `EscrowAppealEnabled` `b1b0773d550ce04df6e1e91ad37973d888dc11194af95abd47de2f2bd656753f`; DRM `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`. Tests were not run in this continuation.

I also traced the selected SEW 0.2.0 state-management library to its terminal transition call sites. The library rejects already-terminal RELEASED/REFUNDED states; the public release path separately requires PENDING, refund/release arise from checked settlement paths, and the disputed transition requires the escrow to be PENDING. `acceptSplit` is the distinct RESOLVED path: it requires an active proposal, counterparty acceptance, an unexpired proposal, no pending resolver settlement, PENDING or DISPUTED state, no partial release, and exact principal conservation before it closes the dispute, applies RESOLVED, unwinds yield and books pull claims. Failed downstream effects revert the entire transaction. No callsite bypass of the state checks or accounting atomicity was found in this bounded trace. This does not close the broader yield/token invariant review or independent test review. `StateManagementLibrary.sol` SHA-256 `eb27f064e94571006b1b39ee3cd3ad30b86ab638c3da8b509c6de2aa5c96b0e5`; tests were not run.

SEW 0.2.0 pull-accounting source review confirmed that settlement converts escrow principal into beneficiary and fee liabilities, withdrawals debit claimable balances before the token transfer under a reentrancy guard, and a reverting SafeERC20 transfer restores the debit by transaction rollback. Partial releases can be claimed while the escrow remains PENDING; terminal settlement credits only the remaining principal plus realized beneficiary yield. The accounting view treats any balance above recorded principal, fees and claims as unclassified yield. The selected full-appeal local plan has yield disabled, and no additional accounting bypass was found in this bounded trace. The dual-yield-unwind-failure undercollateralization/recovery dependency is already recorded; production use of yield still requires the documented recovery operator and procedure. Exact hashes: `EscrowVaultAccountingLibrary` `d0c8f85a8b529efe60d1bf04b2d6b17c6e726ab85eef2732314bf91c380d6707`; `EscrowAccounting` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; `EscrowSettlement` `7dccef8f58acf474fbbca2196865f9c99f760fad50632001d848b1b96ff8573d`; source tests were not run in this continuation.

The SEW 0.1.1 Monad candidate is a separate source scope: a direct comparison of its `contracts/core/EscrowVault.sol` against 0.1.2 shows that 0.1.1 inherits `BaseEscrow`, while 0.1.2 inherits `EscrowAppealEnabled`. Other sampled core files were unchanged between these snapshots, but no full semantic equivalence is claimed. Review the Monad release on its own; the 0.1.2 Base/local review does not transfer.

### Low — DRM admin facet accepts a non-contract target on rotation

In the selected SEW full-appeal source release 0.2.0 (`633baec`), `contracts/modules/decentralized-resolution-module/DecentralizedResolutionModule.sol:128-139` checks only that `newFacet` is nonzero before storing it. Admin wrappers then delegatecall that address at lines 146-157. A delegatecall to an EOA/no-code address succeeds with empty returndata, so admin wrapper calls can appear successful while silently doing nothing. This can disable resolver/configuration administration until the timelock rotates the pointer again.

Scope is limited to the full-appeal DRM path. The selected local bootstrap binds `sew/drm-admin-facet` as a deployed artifact and has a final `adminFacet()` assertion, so this is not evidence of a current deployment bypass. The source setter itself does not enforce that property for later timelock rotations. Recommend rejecting targets without code and adding a non-contract/malformed-facet regression case; consider checking a facet compatibility identifier or approved runtime hash because the module relies on delegatecall storage-layout compatibility. Severity is Low (administrative liveness/configuration integrity), not direct unauthorized asset access.

Additional targeted inspection at the same exact source revision covered `DRMAdminFacet`, `DRMStorageBase`, `BondTokenRegistry`, `BondLedger`, `EscrowVault`, and `EscrowAppealEnabled`. The facet and bond contracts use the configured timelock/authorized-caller checks; `BondLedger` enforces exact ERC-20 receipt, bounded and sorted settlement allocations, and recipient-bound claims. Compiler-derived layout comparison now confirms that all 46 `DRMAdminFacet` storage entries match the prefix of `DecentralizedResolutionModule` by name, type, slot, offset and size. The module has one additional `_adminFacetSet` bool at slot 58; the facet declares no corresponding state and does not access that slot. The checks used the pinned SEW 0.2.0 source and its `foundry.toml` (Solidity 0.8.37), plus OpenZeppelin Contracts 5.4.0. The 0.2.0 and 0.1.2 `pnpm-lock.yaml` files are byte-identical (SHA-256 `682550e1…`), and the lock declares the 5.4.0 package integrity. The exact source checkout initially lacked `node_modules`; the compiler/layout check used the lock-matching 5.4.0 package already installed in the 0.1.2 workspace via an explicit remapping. For tests, ignored symlinks were added to the 5.4.0 package and shared `forge-std` checkout; `jj status` remained clean. The layout itself matches; no regression test has been added to compare future layouts. Appeal/bond lifecycle invariants and exact source test execution also remain open. The exact 0.2.0 JJ workspace was recreated at its pinned commit; the existing SEW source workspace had an unrelated dirty doc edit and was not modified. The checked-in `AdminFacetZeroAddress.t.sol` covers only zero-address bootstrap/rotation rejection; it does not exercise a nonzero EOA/no-code rotation or prove delegatecall compatibility. I ran a disposable, uncommitted probe against the pinned source: after timelock authorization, rotating to `address(0xBEEF)` (zero code) succeeded and `adminFacet()` returned that address (1/1 probe passed). In a second temporary probe, an unauthorized caller then invoked `appointResolver`; the no-code delegatecall returned success with no facet execution. That regression passed 1/1 with solc 0.8.37 after excluding only the unrelated `HalmosEscrowProperties.t.sol` file, whose pinned Halmos `SymTest.sol` dependency is absent. The temporary test was removed and the checked-in file restored byte-for-byte (SHA-256 `79605cb9cb4c3a6e4bafdfce375172e68f5d8a47fe7e8e012206189c447bd99d`); `jj status` is clean. This confirms administrative liveness/integrity impact; the checked-in regression remains missing. A full `forge test --offline --skip HalmosEscrowProperties --summary` run compiled 157 files but did not return a test summary after more than ten minutes; I interrupted it. A DRM-folder-only test run likewise did not return a summary before interruption. Neither attempt provides pass/fail evidence, so full source test coverage remains open.

The same behavior exists in exact SEW 0.1.0 source revision `ukqvkxyqpvpxzlolusynwzronwkqooqq`, selected by the root/legacy profiles: `DecentralizedResolutionModule.setAdminFacet` rejects zero but does not check `newFacet.code.length`; `_delegateAdmin` delegates to the pointer and returns successfully when an EOA returns empty data. A disposable, uncommitted runtime probe against exact 0.1.0 source confirmed that an authorized timelock can rotate the facet to `address(0xBEEF)` and the module stores it (1/1 passed; probe removed). The equivalent disposable probe against exact 0.2.0 source also passed 1/1. The checked-in `AdminFacetZeroAddress.t.sol` tests cover zero-address bootstrap and rotation, not nonzero no-code targets. For 0.1.0, source SHA-256 values are module `add5013f3752fb9995ec985b8376d4469df52674550fecfa405a46182fe02c29`, facet `fc05dddf6b740a44883562a9e9727af1846d787f79b61041a6fdcf59299fd7d8`, and test `79605cb9cb4c3a6e4bafdfce375172e68f5d8a47fe7e8e012206189c447bd99d`. The 0.1.0 artifact/source correspondence is now supported by exact rebuild evidence described above. The root profile also does not select a separate `DRMAdminFacet` contract row; confirm whether the module is meant to support governance administration, and if so include the facet deployment, code-identity binding, and bootstrap/rotation assertions in its exact plan. The root public profile is unresolved, so this is not evidence of live exposure.

Further review in the exact SEW 0.2.0 workspace traced `EscrowAppealEnabled`, `BondHandlingLibrary`, `BondCollector`, `BondLedger`, and `BondTokenRegistry`. The appeal call binds chain, escrow, workflow, appealed-decision root, operator/funder/refund recipient, quote, and snapshotted fee policy into derived roots; it validates independent bond and Kleros payments, and the resolver pointer changes only after the quoted module transition (and Kleros handoff where applicable) succeeds. ERC-20 appeal bonds are balance-delta checked before fee/net amounts are separated; the bond collector approval is reset after recording. `BondLedger` constrains settlements to the position-opening operator, requires nonzero cause root, at most 50 strictly recipient-sorted allocations summing exactly to principal, and uses recipient-bound pull claims. Registry mutations require the timelock and a seven-day delay. No new custody bypass was established in these bounded paths. The exact workspace has the Foundry standard library and enough installed dependency sources to run the focused suites, but no `foundry.lock`; reproducible dependency provenance remains open. The Halmos test source is absent, so the focused runs exclude `HalmosEscrowProperties`.

One bond-policy disposition needs explicit production approval. In SEW 0.2.0, `BondLedger.settleBond(FORFEIT)` credits `forfeitedBondReserve` and creates no claimant; the ledger has no withdrawal function. The selected changelog explicitly says the reserve has no withdrawal authority “in this phase,” so permanent sequestration is intentional in this release rather than a code vulnerability. However, `ResolverIncentiveModuleV2BondLedger.FORFEIT_DESTINATION` is the dead address, while the ledger does not transfer assets there—the value remains held by `BondLedger`. Approve whether forfeits are meant to remain unrecoverable in ledger custody or be burned/assigned to a future treasury, and align the user-facing policy, accounting label and tests before production use. The local test expectation that the amount remains in the ledger is not production policy approval.

### Low — BondLedger forfeiture status is not exposed by position state


At exact SEW 0.2.0 source revision `633baec2c951476483b5469e4d6f6e72f16a0463`, `IBondLedger.BondStatus` includes `FORFEITED`, but `_settleBond` writes `BondStatus.SETTLED` regardless of `SettlementKind`, including `FORFEIT`. The ledger does not store a per-position `SettlementKind` or provide a getter for it; `BondSettled` exposes the kind only in the event. `getDispositionCauseType` is not a complete substitute: a no-eligible-resolver forfeiture is recorded as `RULING_OUTCOME`, the same cause used for refunds and resolver payouts. `getSettlementAllocations` can expose the sentinel destination used by the facade, but callers must infer forfeiture from that allocation and the separate facade constant rather than a position status/kind. The pinned `test_settleBond_forfeitMovesToReserve` checks `forfeitedBondReserve` but does not check `getBond().status`; the normal settlement test asserts `SETTLED`. As a result, integrations relying on `BondStatus` or `DispositionCauseType` alone cannot distinguish all forfeitures from other terminal settlements. This is an API/monitoring ambiguity, not a custody bypass; deprecate the unused enum value or expose an explicit settlement-kind/status query and test it. Exact source hashes: BondLedger `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`; IBondLedger `149b7348083349a3c67155e610b3c9d88282f36e348ccfe6de90415f46a58a36`; `BondLedger.t.sol` `6f7cc7a2aaea0dd966c6edf5cae4fb4db0e0ba73a034c68ffd07c4bc078a3189`. Exact-pin `forge test --offline --skip HalmosEscrowProperties --match-path test/foundry/modules/BondLedger.t.sol --out /tmp/sew020-bond-ledger-out --cache-path /tmp/sew020-bond-ledger-cache --summary` passed 25/25, and the corresponding `BondLedgerDifferential.t.sol` passed 11/11 using the same Foundry compiler/settings. The narrow status/API ambiguity remains: neither suite asserts a `FORFEITED` status or verifies how consumers distinguish `SettlementKind.FORFEIT` from `RULING_OUTCOME` using only on-chain getters.

BondLedger inherited-role recheck (2026-11-22): a temporary test at the same exact pin posted a pending bond, then used the admin's inherited `DEFAULT_ADMIN_ROLE` to call `revokeRole(AUTHORIZED_CALLER, operator)`. The revocation succeeded despite the pending-position count; the operator's next `settleBond` reverted `NotAuthorized`, leaving the position `PENDING` and the pending count unchanged. The temporary regression passed 1/1 under solc 0.8.37. This verifies the trigger for the already documented composition-level cleanup liveness gap; it is an administrator-triggered role-management risk, not an external caller bypass. It does not replay the selected DRM finalization failure, which remains supported by the separate full-composition regression. Temporary test SHA-256 `873cd65d58d0f5181879bb803da2b294dd8ac89a2ff2bec330daa007f5aed945`; production BondLedger/IBondLedger hashes remain as above. The test and workspace were removed.

**Low — selected SEW 0.2.0 incentive test mapping included only the legacy facade.** The crosswalk row for the selected `ResolverIncentiveModuleV2BondLedger` originally listed `ResolverIncentiveModuleComprehensive.t.sol`, `AppealBondRecording.unit.t.sol`, `AppealBondDistribution.unit.t.sol`, and `IncentiveModuleIntegration.test.t.sol`; each imports and deploys `ResolverIncentiveModule`, not the selected V2 facade. Although the V2 inherits the legacy module, these tests do not exercise the V2 constructor or BondLedger overrides and must not be counted as selected-facade coverage. The exact-pinned `BondLedgerDifferential.t.sol` does instantiate `ResolverIncentiveModuleV2BondLedger` and passed 11/11; `BondLedger.t.sol` separately exercises the selected ledger component and passed 25/25. I corrected the V2 crosswalk `sourceTestFiles` to list the selected differential test and retained the legacy tests only as related inherited-base coverage. Full selected appeal lifecycle and failure-path coverage remain open.

#### SEW 0.2.0 local deployment, role handoff and journey evidence

I freshly resolved `config/sew-core-full-appeal` at chain ID 31337 from the current local architecture/environment and the pinned `fixtures/releases/sew-full-appeal-0.2.0/packages`; it selects 21 contracts and reproduces spec hash `0xa5f07315c798f9a92b15353df68aa8c7620a4aa6febf90ec569e2b5b24f8535e`. The environment's `bootstrapActions` are included in the resolved deployment specification even though `local.plan.v1.json` has an empty `authorizedConfigurationActions` list. This avoids mistaking the separate plan field for missing role/bootstrap work. The current resolved spec carries 100 bootstrap actions and 70 bootstrap assertions.

The checked-in deployment record `deployments/sew-full-appeal-local-20261031-r9.deployment.json` is `complete`, binds the same spec hash, and contains 21 deployed contract records, 100 bootstrap actions all marked `verified`, and 71 final assertions all marked `passed`. Its SHA-256 matches the deployment-record digest in `observations/full-appeal-local-rehearsal-20261031.json`. That linked observation records 135/135 checks passing and 64 local transactions. It covers initial deployer role removal, Timelock proposer/executor, guardian pause and timeout recovery, protected post-handoff governance changes, standard release/cancellation/fees and pull payouts, resolver escalation and bond custody/settlement/claims, and dispute-timeout refunds. This is historical local-chain evidence, not a fresh execution in this review pass.

The rehearsal labels its scope local-only and excludes public-network transactions, Kleros round 2, yield, staking/slashing, PRF and pro-rata qualification. The Timelock proposer/executor is a deterministic local EOA and its configured minimum delay is zero; the ModuleSnapshotRegistry's separate module delay is exercised in the local sequence. Therefore this closes the earlier report gap for the local deployment/role/journey crosswalk only. It does not close the SEW 0.2.0 FQN source audit, missing lockfile/dependency reproduction, incomplete exact source test suite, bond-forfeiture policy approval, independent review, or any Base/production qualification. No tests were run for this update.

## Production blockers evidenced in configuration

- **PRF Base entitlement profile:** `config/pro-rata-v2-entitlement/base-sepolia.profile.json` sets `readiness.status=blocked`, `deploymentEnabled=false`, and lists 12 unresolved dependencies. These include approved and bound configuration authority, deployment-derived genesis/seal and verifier selection, deployment resolver/runtime verifier, Circle USDC approval/metadata, funded account and allowance, fresh Base-bound witness/proof, recipient/funder authorization, approved caller and successor orchestration.

**PRF Base operation-approval trust is intentionally unconfigured.** The selected profile's `operationPolicyTrust.trustedApprovalAuthorityRoots` is an empty array. The protected operation gate in `src/deployment/operation-policies.ts` accepts an approval only when its `authorityRoot` is included in that array, in addition to matching the operation, chain, release, deployment and session and passing evidence verification. The checked-in coverage matrix requires approvals for `DEPLOY`, `AUTHORIZE_FUNDING`, `FUND`, `PROPOSE_ACTIVATION`, `ACTIVATE`, `DEPOSITOR_WITHDRAW` and `RESUME`. Therefore no approval for any of those operations can currently satisfy the configured gate, even if the approval record and signature are otherwise valid. This is fail-closed and consistent with the profile's blocked status; it is not a bypass. Before qualification, approve the authority roots, bind them to the policy-set commitment, regenerate/review the coverage matrix and require operation-specific signed evidence. Do not populate roots from an unreviewed signer or infer trust from an address appearing in another profile field.
- **SEW Base Sepolia:** `config/sew-core/standalone-profile.v1.json` sets profile executable and broadcast authorization to false. The current two-provider observation shows the token owner delegated 99.999212% of supply to `0xE6cC…7423`, which exceeds the proposal threshold and absolute quorum; the delegate's authorization and key custody are unreviewed. The profile also records a Timelock runtime hash mismatch, unresolved guardian/resolver/fee recipient and policy values, required fresh fork rehearsal and independent review. A selected-artifact comparison now confirms byte-length mismatches for all three existing governance dependencies at the same two-provider observation: SewToken 7,171 observed vs 7,293 artifact bytes; GovGovernor 13,938 vs 14,098; Timelock 5,377 vs 5,451. Their runtime Keccak hashes are retained in the observation/crosswalk. This proves they are not byte-identical to the selected artifact byte strings, but does not by itself identify the deployed source or compiler provenance; constructor immutables can affect hashes. Keep runtime/source qualification blocked pending an independently verifiable deployed-source explanation. Runtime bytecode retrieval at the observation block was attempted from both `https://sepolia.base.org` and `https://base-sepolia-rpc.publicnode.com`; both failed DNS resolution in this runner. The Blockscout smart-contract API was also inaccessible through the web reader. The review therefore has code sizes and code hashes from the saved two-provider observation, not raw code bytes for immutable-normalized comparison. The profile's configured resolver is still `null`; its preflight labels available resolver candidates as EOAs with no code. In exact SEW 0.1.2 source `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `EscrowCreationPolicy.sol` (`0cfe7b78…`) validates only `EscrowSettings.customResolver`, while `DefaultResolutionModule.sol` (`9a6f9c18…`) requires only a nonzero constructor/setter resolver and `EscrowCreationLogic.sol` (`2f329d66…`) does not code-check the resolver returned by that module. The EOA resolver in the local rehearsal is an explicit local choice, not Base approval. For Base, approve the resolver identity and its custody/operating model before enabling operations. A code-less EOA is supported by this selected default-resolver path: it becomes the direct resolver authority and can call the vault settlement entrypoint, while resolver callbacks are skipped. If the approved policy requires a contract resolver, verify its runtime/interface and enforce that requirement in the module path; the current source does not do so.
- **SEW Monad:** `config/sew-core-monad/standalone-profile.v1.json` sets executable and broadcast authorization to false; asset approval, actors, governance parameters, signer identities/key context, gas budget and independent review remain open. Its resolver authority is `null`. The selected SEW 0.1.1 `DefaultResolutionModule` is byte-identical to 0.1.2 source: it rejects zero addresses but does not require resolver code, and `EscrowCreationPolicy.resolverMustBeContract` applies only to custom resolvers. Approve and bind the resolver identity and its custody/operating model before enabling the listed dispute-resolution operation. A code-less EOA is supported by this default-resolver path as the direct settlement authority, with resolver callbacks skipped. Verify runtime/interface only if the approved policy selects a contract resolver; the current source does not enforce that policy for the module-selected default.
- **PRO-95 demo:** `config/pro-95-base-sepolia-demo/profile.v1.json` explicitly classifies itself as demonstration-only and disables deployment, operation and broadcast. It states no contracts/transactions exist and external source authentication has not been performed.

#### PRO-95 candidate source and qualification revision alignment

The PRO-95 inventory remains candidate-only: all 32 rows in the crosswalk are `CANDIDATE_NOT_SELECTED`, and the profile contains no deployment plan. I compared the profile's `sourceEvidence.prfEvmRevision` (`fa91f060f8b286cedabaa0c758c90fbddb2fe6cd`) against the candidate package/source revision `f23fcfc2d0f58e2be5732c0c37ddb179c323d513` in the exact `/home/user/Code/.workspaces/prf-evm-pro95-deployment` source workspace. All 30 candidate FQN source paths available at both revisions are byte-identical. The local qualification test `test/PartialFillV3Controlled.t.sol` is also identical (`e722d7e0…`), as is `OnchainShortfallReserveV3.sol` (`91bee42d…`). Two candidate source paths are absent at `fa91`: the SP1 submodule's `SP1MockVerifier.sol` and `v6.1.0/SP1VerifierGroth16.sol`; the candidate revision pins SP1 contracts submodule revision `d3629729c3216eb51bd4859d027a8eb729399fa4`. This establishes partial source/test alignment for the shared EVM files only. A second direct file-hash comparison across the candidate's 32 unique crosswalk FQNs found all 32 source files byte-identical to the selected PRF 0.4.2 source checkout at `0dad4c2790a60ecca9a41c5d518f99522eab94ce`; per-file SHA-256 values are recorded on the candidate rows. This establishes exact Solidity-source equality for those FQNs, not package/build provenance, selected deployment composition, external verifier/guest qualification, or target-chain behavior. It does not establish that the local test qualifies Base Sepolia behavior, the SP1 dependency closure, proof identity, external source provenance, or any deployment artifact. The profile itself says the local qualification used chain ID 31337 and is not Base evidence; its historical Base Sepolia test-USDC observation is not a current chain qualification. Keep all 32 rows candidate-only and the profile blocked until an explicitly selected plan and authenticated, reproducible source/artifact/proof evidence exist.
- **Governance and external dependencies:** The PRF Base profile leaves the governing Safe address unset, so no exact Safe instance exists in the selected composition to inspect for deployed code, proxy/implementation, owners, threshold, modules, guards or signer policy. A Safe dependency version pin would not identify or qualify that chain instance. The profile's `governanceArchitectureReview.boundedDemoTopology` previously said a Safe “is bound,” despite both governing authority addresses being null; I corrected it to label the topology proposed and unconfigured. The PRF EVM source binds the governor as a direct address and does not itself establish that the address is a Safe. Circle Base Sepolia USDC is source-reviewed at `circlefin/stablecoin-evm@fc85788bc7c23cefe3df1a757133048bfddadeaa`, but the recorded proxy/implementation observations are block-scoped historical evidence and the implementation's full metadata/source/artifact equivalence is unresolved. Obtain a current independent chain read, approve and bind the exact Safe and token, then verify runtime, implementation/admin, token roles and metadata before any operation. Historical local fork impersonation does not establish authority or live-token qualification.

### Medium — root SEW 0.1.0 vault constructor source and configured binding disagree

The root/legacy `config/architecture.edn:150-153` and each root crosswalk row bind `sew/escrow-vault`'s `moduleManagementAddress` to the deployer EOA. The exact SEW 0.1.0 source at `ukqvkxyqpvpxzlolusynwzronwkqooqq` rejects a zero or no-code module-management address in `EscrowVault`'s constructor (`contracts/core/EscrowVault.sol:31-40`). The checked-in artifact file SHA-256 matches the crosswalk entry (`13a6ff7a…`), and its embedded Solidity metadata source hash for `contracts/core/EscrowVault.sol` (`0xbe13b590…`) matches the exact pinned source bytes. This ties the relevant constructor source to the selected artifact metadata. The exact 0.1.0 rebuild now matches all 25 selected package artifacts and the normalized bundle root; the manifest's `sourceDirty: true` flag is non-diagnostic because the JJ exporter sets it unconditionally. The selected source/config binding is inconsistent: deploying this artifact with the configured EOA causes constructor failure. This blocks root local and fork plans; the public Base profile is additionally unresolved. Bind a deployed `ModuleSnapshotRegistry` (and include its source/artifact/roles) or rebuild from source that matches the intended composition, then reproduce and resolve the profile. This is not evidence that any deployment was exposed.

## Actionable configuration finding: root Base Sepolia spec is not currently resolvable

**Medium — The configured Timelock admin binding fails the public-network guard.** `config/architecture.edn:58-68` binds `shared/timelock.admin` to the deployer, while `config/environments/base-sepolia.edn:26-27` explicitly describes the deployer as Timelock admin. A fresh read-only resolution attempt with the checked-in fixture packages failed with `PUBLIC_DEPLOYER_ROLE_BINDING` at `src/resolver.ts:343-350`, which rejects deployer bindings for public authority fields. The checked-in `deployments/base-sepolia.resolved.json` is stale (also selects PRF 0.1.0 rather than current architecture 0.2.0), so it cannot be used as a substitute for resolving the current config. Supply an explicit intended admin authority or change the design to eliminate temporary deployer administration, then regenerate and review the canonical Base Sepolia spec.

**Medium — Root Timelock retains deployer administration after bootstrap.** `config/architecture.edn` binds the OpenZeppelin TimelockController optional `admin` to the deployer. Each root local, Base-fork and Base Sepolia environment grants `PROPOSER_ROLE` to Governor, but none revokes or renounces the deployer's `DEFAULT_ADMIN_ROLE`, and none asserts that the deployer no longer has it. The selected OpenZeppelin 5.4.0 constructor grants `DEFAULT_ADMIN_ROLE` to the Timelock itself and to any nonzero optional admin; its source says the optional admin is for initial configuration and should subsequently renounce in favor of timelocked proposals. While retained, the deployer can grant/revoke proposer, canceller or executor roles directly, including granting itself proposer, and thereby schedule Timelock operations without a Governor vote. The configured 86,400-second minimum delay still applies to scheduled operations; this is a privileged governance-bypass/control finding, not a timelock-delay bypass or evidence of a deployed instance. Add an explicit post-bootstrap `renounceRole(DEFAULT_ADMIN_ROLE, deployer)` (or equivalent role handoff) and an assertion proving the deployer no longer holds admin. This finding is directly evidenced for root local and the local-kind fork; the public Base profile declares the same binding but remains unresolved and is not a canonical deployment spec. Source: [OpenZeppelin TimelockController v5.4.0](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.4.0/contracts/governance/TimelockController.sol); exact selected source is tied to artifact metadata by the Timelock crosswalk row.

**Medium — Root escrow administration remains with the deployer, outside the declared Timelock.** The root architecture declares `shared/timelock` as the EscrowVault administrator, but exact SEW 0.1.0 `EscrowVault` grants both `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to the deployer in its constructor. `EscrowConfiguration` gates policy setters (`setCreationPolicy`, `setBondCollector`) on `ROLE_TIMELOCK`, while the other configuration setters use `ROLE_ADMIN_CONTRACT`, whose default role administrator is `DEFAULT_ADMIN_ROLE`. The local, Base-fork and Base Sepolia bootstrap actions only grant `PROPOSER_ROLE` on the Timelock to Governor; none grants the vault's authority roles to the Timelock or removes the deployer roles. Therefore the deployer retains direct control over policy setters and can grant itself `ROLE_ADMIN_CONTRACT` to change fees, resolution module, timeout and dispute policy without the declared Timelock delay; the Timelock itself has no vault authority. This is directly established for local and the local-kind fork. Base remains unresolved and the vault cannot deploy with its separate configured EOA module registry, so no live exposure is inferred. Bind the vault to a deployed registry; grant the Timelock `DEFAULT_ADMIN_ROLE`, `ROLE_TIMELOCK`, and `ROLE_ADMIN_CONTRACT` as needed for the intended governance model; renounce deployer admin/role access; and assert the final role state. Exact source SHA-256: `EscrowVault` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; `EscrowConfiguration` `8158d03e480e180d5eceb49b5f41f9520d3bb4775fcd6cfe3b48e0864cf74c0e`; selected source revision `ukqvkxyqpvpxzlolusynwzronwkqooqq`.

**Medium — Root SEW escrow creation is disabled because no creation policy is selected or installed.** The exact SEW 0.1.0 `EscrowCreation._createEscrow` checks `address(creationPolicy) == address(0)` and reverts `ZeroCreationPolicy()` before token transfer or escrow initialization. The root architecture declares no `sew/escrow-creation-policy` contract; root local, fork and Base deployment inventories contain no policy artifact; and none of their bootstrap actions calls `EscrowVault.setCreationPolicy`. Thus, even after correcting the vault's separate no-code module-registry constructor binding, every `createEscrow` call in those compositions fails closed. This is directly established for local and the local-kind fork; the public Base candidate remains unresolved. Select and source-qualify a creation policy, install it before enabling escrow operations, and assert the bound policy identity; alternatively remove escrow creation from the declared capabilities. No deployment exposure is inferred. Exact `EscrowCreation.sol` SHA-256 `5c7f97449603934a7ef6f2831e2557dd68c014841b29f4cd378ed9aa50a4ff71`; `EscrowConfiguration.sol` SHA-256 `8158d03e480e180d5eceb49b5f41f9520d3bb4775fcd6cfe3b48e0864cf74c0e`; selected source revision `ukqvkxyqpvpxzlolusynwzronwkqooqq`.

Root SEW creation-gate verification follow-up (2026-11-21): the exact 0.1.0 source implementation confirms `EscrowCreation._createEscrow` rejects an unset policy with `ZeroCreationPolicy()` before user token transfer. `EscrowConfiguration.setCreationPolicy` is `ROLE_TIMELOCK`-gated and rejects zero, so the deployment must provide a deployed policy and a correct authority handoff; the selected root bootstrap supplies neither. The exact selected `EscrowCreationPolicy.t.sol` contains no `ZeroCreationPolicy` assertion. The focused test attempt did not produce results: the exact source workspace has no dependency installation; after supplying the lock-matching OpenZeppelin 5.4.0 package, the first run was blocked by the absent `halmos-cheatcodes/src/SymTest.sol` imported by another test file. No test pass is claimed. This confirms a fail-closed configuration/readiness blocker rather than a path to unauthorized creation. The source workspace dependency symlink used for this attempt has been removed.

**Low — Root SEW governance declarations do not map to callable parameters on the selected vault.** `config/architecture.edn` declares `interestRateBps`, `liquidationThresholdBps`, and `maxProtocolFeeBps` as governed `sew/escrow-vault` parameters, and `config/governance.edn` assigns each a semantic governance operation. The exact selected SEW 0.1.0 `EscrowVault` and its inherited configuration sources expose none of these names as storage getters/setters or policy inputs; repository search of that exact source found no corresponding setters. Resolver validation only checks that the names are declared in configuration, not that a selected artifact can enact a change. These records therefore do not establish executable governance over those settings and may misstate the selected protocol's controls. Remove them or select a source release with the intended state and explicit ABI-bound setter operation; until then, do not count them as functioning governance controls. Exact vault source SHA-256 `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; selected revision `ukqvkxyqpvpxzlolusynwzronwkqooqq`.

**Root/legacy PRF verifier wiring — previous configuration finding corrected (2026-11-26).**
The earlier root configuration bound sp1Verifier_ to the deployer and used unsupported schema v1. config/architecture.edn now deploys SP1VerifierGroth16 before the allocation adapter, binds sp1Verifier_ to that contract, and sets publicValuesSchema_ to evm-bytes32-v1. Fresh npm run resolve:local and npm run resolve:base-sepolia-fork each pass with nine contracts and spec hashes 0xf3f6918f3a93d970551c4483043baa0150a35f70b2b7bae8dcf3ff1ddc31d3d9 and 0x8c486066d2a93cd18fc5e72f48498a74f23d6b0cf59e49c1268899ca23856faa; resolved bindings contain the artifact reference and supported schema. npm run resolve:base-sepolia remains blocked at PUBLIC_DEPLOYER_ROLE_BINDING for shared/timelock.admin before a public spec is produced. The refreshed crosswalk records the current bindings. The earlier configuration-specific EOA liveness and schema mismatch are closed for local/fork root specs.

**Residual verifier identity boundary.**
Exact PRF 0.2.0 adapter source PrfRealizedAllocationVerifierAdapter.sol (SHA-256 4f759ec37939db41cffddab975cdddaa97cbdd5ead42e46fca63405a9abe980b) rejects only a zero verifier address; it does not check code or pin a verifier runtime hash. The prior exact-source regression showed that a privileged deployment-time substitution to a code-bearing accept-all verifier accepts arbitrary proof bytes with a matching public root. The current architecture selects and deploys the named SP1 artifact, so this is not a bypass in the resolved local/fork configuration. Preserve exact selected-artifact provenance and verify deployed verifier runtime before relying on the adapter; no live deployment or misbinding is evidenced. The checked-in tests still lack a no-code/permissive constructor-binding regression.

**Root PRF statement admission also lacks its selected chain-instance dependencies.** In addition to binding `PrfStatementAdmission.genesis_` and `configurationExecutor_` to the deployer EOA, root `config/architecture.edn` declares no `PrfChainInstanceGenesis` or `SewConfigurationExecutor` contract, and the root deployment orders contain neither. The exact 0.2.0 admission constructor calls `genesis_.isSealedState()` and captures the genesis roots, so the EOA genesis binding fails construction; replacing it requires a sealed, same-chain genesis. The immutable executor binding must likewise point to the selected configuration executor for admission reads to work. Root local/fork currently have no source-bound chain-instance root, executor, or corresponding bootstrap/verification assertions in their selected contract set. Add and review both dependencies and derive their roots/roles from approved inputs before constructing admission; do not treat adding only the SP1 verifier as a complete proof-admission repair.

The root adapter schema mismatch has also been corrected in the current architecture. Root proof admission nevertheless remains unavailable: genesis and configuration executor are EOA-bound/unselected, and no registerVerifier, activateVerifier, or sealRegistry bootstrap action creates a usable registry snapshot. The exact registry source accepts these mutations only from its configured Governor and requires the supplied root to equal the canonical entry commitment at sealing. The architecture's registeredIn relationship only provides the registry address to admission. These remaining conditions fail closed; they are not proof-acceptance bypasses. The exact PRF source review and current resolver outputs are recorded above; no tests were run for this configuration follow-up.

**Medium — Root/legacy SEW dispute administration lacks facet, role handoff and registration.** The exact selected SEW 0.1.0 `DecentralizedResolutionModule` at `ukqvkxyqpvpxzlolusynwzronwkqooqq` initializes `adminFacet` to zero and grants only `DEFAULT_ADMIN_ROLE` to `initialOwner`; it does not grant `ROLE_TIMELOCK`. Its admin wrappers, including `registerEscrowContract`, delegate to the facet and revert `AdminFacetNotSet()` until one is installed. All resolution execution methods are guarded by `onlyEscrowContract`, which requires the escrow address in `registeredEscrowContracts`. `DRMAdminFacet.registerEscrowContract` is the `ROLE_TIMELOCK`-gated path that sets this mapping. The root architecture and all three root inventories select only `DecentralizedResolutionModule`; no `DRMAdminFacet` deployment or `setAdminFacet`/registration bootstrap action is configured, and the local/Base/fork environments contain no DRM `grantRole(ROLE_TIMELOCK, ...)` handoff to the Timelock. Therefore, if the root plan is intended to support disputes, the selected DRM cannot be initialized for its escrow; even adding the facet alone would leave the Timelock unable to register the escrow. Dispute/appeal execution from that escrow then fails the `onlyEscrowContract` check. The root profile is already blocked independently by the vault's no-code module-management binding; fixing only that binding would still leave this subsystem unavailable. Add and source/runtime-qualify the facet, install it through the reviewed initial-admin path, grant `ROLE_TIMELOCK` to the approved Timelock, register the exact EscrowVault, and include role and operation assertions in the deployment plan—or remove the DRM and explicitly exclude dispute operations. This is a root/legacy composition finding, not evidence of deployed impact. Exact module source SHA-256: `add5013f3752fb9995ec985b8376d4469df52674550fecfa405a46182fe02c29`; exact facet source SHA-256: `fc05dddf6b740a44883562a9e9727af1846d787f79b61041a6fdcf59299fd7d8`.

## Earlier verification performed in the source-review pass

- The earlier review pass freshly resolved root local/fork plus Pro-rata V1, Pro-rata V2 ratification, SEW core, SEW full-appeal, and unplanned PRF entitlement profiles. Root local/fork were re-resolved on 2026-11-27 and now produce nine-contract specs at 0xf3f6918f… and 0x8c486066… respectively; both remain local rehearsal only. Public Base default and pinned resolvers both fail closed at PUBLIC_DEPLOYER_ROLE_BINDING for shared/timelock.admin. The other profile hashes in the historical inventory table below have not all been regenerated in this pass.
- Persisted the source/config crosswalk in [protocol-source-review-crosswalk.json](protocol-source-review-crosswalk.json): 162 contract rows across twelve profile inventories, with source FQN, revision, artifact hashes, bindings where available, and per-contract review state. It covers six fresh local resolutions, the root Base Sepolia fork resolution, the root Base Sepolia profile inventoried as unresolved, PRF 0.4.0 Base entitlement, SEW Base and Monad profiles, and the 32-entry PRO-95 candidate artifact inventory (explicitly marked not selected because no deployment plan exists). The full resolved JSON outputs remain in `/tmp` and are not release artifacts.
- Matched source workspace parent revisions to package manifest revisions for the available pins listed above.
- Confirmed the PRF 0.4.1 source commit is absent from the available PRF JJ repository.
- Read representative PRF 0.4.2 and SEW 0.1.2 contract paths listed above.
- Read the 0.4.2 PRF entitlement adapter, statement admission, verifier-registry registration/root logic, and the selected 0.2.0 SEW full-appeal DRM facet setter/delegatecall path.
- Confirmed relevant checked-in PRF source tests exist for `ProductionProRataAllocatorV2`, withdrawal, `OnchainShortfallReserveV2`, entitlement assurance/ratification, genesis, verifier admission and real-proof Gate E. Relevant SEW suites include escrow lifecycle/accounting/reentrancy, resolver/bond invariants, appeal-bond fuzz tests, and cross-module invariants. For SEW 0.1.2, an exact-parent full `forge test -vv` attempt compiled 346 files but emitted no test result before the session was interrupted; this remains inconclusive and does not count as a pass. A later focused exact-pin run using explicit `/tmp` output/cache paths passed `GovGovernor.t.sol` 25/25 and `SewToken.t.sol` 4/4 (details and source/test hashes are recorded in the governance dependency section below). This continuation refreshed five targeted 0.1.2 suites (27 passing tests/invariants); the separate EscrowLifecycle and BaseEscrowComprehensive issues are described above.
- Inspected the profile readiness/status-gate and artifact/source pin fields for the public testnet profiles; reran their current validators on 2026-11-16. Each returned structurally `VALID` but deployment remains `BLOCKED`; detailed blocker counts are recorded above.
- Entitlement local plan resolution was attempted and correctly failed closed with `PRF_INITIAL_APPROVAL_REQUIRED`; the source-bound initial inputs and authenticated approval needed to replace constructor root sentinels were not supplied. The unplanned local architecture resolved, but that does not constitute plan resolution or operation qualification. No placeholder bypass was used.
- Compared checked-in deployment resolved specs with current architecture declarations and fresh local resolutions. The discrepancies below are actionable stale-spec evidence.
- **Still outstanding:** complete exact-pinned source test suites (including the incomplete SEW 0.1.2 runs), deployment-tool tests for every selected plan, clean artifact export/rebuild equality for dirty/override packages, composed local/fork rehearsal, fresh live RPC refresh, external contract source/admin audit, and full FQN-by-FQN source review.

### Clean SEW artifact rebuild evidence

The checked-in SEW 0.1.2 rebuild observation (`config/sew-core/observations/clean-artifact-rebuild-20261030.json` and its verification manifest) records a clean source checkout at `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, frozen-lockfile install, Foundry 1.7.1 / solc 0.8.37, and two independent build contexts for the protocol and OpenZeppelin artifact sets. The reconstructed bundle root equals the selected pin `b7c2b93d…`; all 13 selected deployable artifacts match the profile crosswalk's file, ABI, creation-bytecode, and runtime-bytecode digests. I independently compared the 13 crosswalk file hashes with the checked-in verifier's pinned-artifact selection: 13/13 match for both the standalone Base candidate and the local SEW core profile. This closes their clean rebuild equality evidence for `@sew/deployables@0.1.2`; it does not clear the Base profile's authority, governance-runtime, token-voting, policy, and broadcast blockers, nor does it substitute for the unfinished full source test/deployment rehearsal. The local-fixture token artifact is a separate package and is outside this 13-artifact deployables bundle.

The full-appeal rebuild report (`observations/full-appeal-artifact-rebuild-20261031/report.json`) records clean SEW source `633baec2c951476483b5469e4d6f6e72f16a0463`, package root `4d38a210…`, 20 selected deployables, two repeat builds and a separate clean Jujutsu workspace with frozen-lockfile install. All 20 selected crosswalk contracts match the clean manifest's file, ABI, creation-bytecode, and runtime-bytecode digests. The separate workspace shares the local Jujutsu object store and package registry/cache infrastructure, so this establishes reproducibility across clean builds but not hermetic or independently administered provenance. Its test token is in the separate `@sew/local-fixtures@0.1.0` package, whose release manifest pins clean SEW source `17bf2f0` and root `f3f57a7c…`; that fixture artifact was source/metadata checked but is outside the 20-deployable rebuild comparison and is test-only. A separate checked-in local deployment and role/journey rehearsal is documented below. The rebuild and local rehearsal do not replace the pending exact-release source tests, full source audit, or independent review.

### Low finding (documented step added) — SEW Base operation matrix omitted the payout transfer step

The SEW Base Sepolia candidate lists `SewCoreVault.release` as its release operation and lists cancellation/refund and dispute settlement, but does not list `withdrawEscrow`. At the selected SEW 0.1.2 source revision, `BaseEscrow.release` transitions the escrow and creates a claimable entitlement; its documentation explicitly says it does not deliver the tokens. The inherited `EscrowAccounting.withdrawEscrow` is a separate caller-authorized pull that clears the claim and transfers the ERC-20. Cancellation and dispute settlement also create claimable balances through the same accounting layer. Thus the prior operation matrix covered entitlement creation without naming the recipient's actual payout call. The structured profile and README matrix now list `withdrawEscrow` as a separate pull step for eligible beneficiaries. This closes the matrix omission, while target actor/asset qualification remains open. Local and Base-fork rehearsals record five successful pull calls and reconcile claim accounting, but the exact Base-bound actors, token behavior, and operation approvals remain unqualified; verify these before enabling operations. Evidence: `config/sew-core/standalone-profile.v1.json`; exact source `BaseEscrow.sol` and `EscrowAccounting.sol` at `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`.

#### SEW 0.1.2 token compatibility boundary

The selected `SewCoreVault` accepts an ERC-20 address per escrow. `EscrowCreation._createEscrow` measures the vault's balance before and after `transferFrom` and reverts if the received amount is below the requested amount, which rejects ordinary fee-on-transfer under-deposits. `EscrowAccounting.withdrawEscrow` clears the claimant's recorded balance before calling the vault's `SafeERC20.safeTransfer`, but neither it nor `SewCoreVault._transferTokens` checks the recipient's balance delta. Rebasing or transfer-fee behavior can therefore change backing or recipient proceeds relative to the recorded claim. This is a compatibility assumption rather than a demonstrated issue for the configured Base USDC path: qualify the exact token implementation and live proxy/admin state, and restrict accepted assets to reviewed transfer semantics. Evidence: exact SEW source `EscrowCreation.sol`, `EscrowAccounting.sol`, and `SewCoreVault.sol` at `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`; Base asset selection in `config/sew-core/standalone-profile.v1.json`.

### Refreshed configured-profile gates (2026-11-16)

The current profile validators return `VALID / BLOCKED` for PRF Base entitlement, SEW Base Sepolia, SEW Monad, and PRO-95 demo. PRF Base entitlement has 12 explicit blockers (authority, staged genesis/registry selection, deployment resolver/runtime verifier, Circle test-USDC approval/metadata, funded account/allowance, fresh Base-bound proof, actor authorization and successor orchestration). SEW Base has nine blocking decisions, including exposed RPC credential rotation and token-owner account security, an unreviewed delegate holding 99.999212% of SEW voting power, a runtime-hash mismatch, unresolved guardian/resolver/fee recipient and policy values, fork rehearsal, independent review and broadcast authorization. SEW Monad has four blocker groups covering test-asset/actor approvals, governance/signer approval, absent authorized deployment-key context, and live preflight/gas/reviewer evidence. PRO-95 validates structurally but remains a demo with deployment, operation and broadcast disabled. These are current configuration gates, not source-test results or production approval.

The stored Monad testnet reads are dated 2026-10-27. At review date 2026-11-20, the USDC code/symbol/decimals observation, deployer balance/nonce, and provider agreement are historical observations rather than a fresh preflight; they also explicitly do not approve the asset or qualify actor balances/allowances. The selected asset remains `observed-candidate-not-approved`, all governance/resolver/guardian identities remain unresolved, and the authorized deploy key is unavailable to the runner. Refresh independent chain reads and approvals before relying on those observations for any testnet deployment decision.

#### Repository gate revalidation (2026-11-23)

I reran all six repository validators: Base entitlement integrity was `VALID`
while deployment remained `BLOCKED` with 12 readiness reasons; Base authority,
SEW Base, SEW Monad, and PRO-95 each reported `VALID / BLOCKED`. The successor
fork plan reported `structurally-valid` and local-only, with
`authorize-successor-configuration` as its first unimplemented prerequisite.
These commands exited zero, but validate checked-in declarations and retained
evidence only; they do not supply missing approvals, refresh chain state, run a
proof, or authorize deployment. The static PRO-95 validator also does not load
its 28-day-old USDC observations, as recorded above.

## Generated resolved-spec outputs are local caches, not reviewed inputs

JJ inspection found no deployments/*.resolved.json path in the tracked parent revision. These resolver outputs are ignored/untracked local files. A stale output can mislead a handoff or external consumer, but the repository deploy CLI calls resolveDeployment from current configuration and does not use these files as deployment input.

Fresh PRF resolutions on 2026-11-27 produced:

| Profile | Current resolver result | Spec hash | Contracts |
|---|---|---|---:|
| Root local | Pass | 0xf3f6918f3a93d970551c4483043baa0150a35f70b2b7bae8dcf3ff1ddc31d3d9 | 9 |
| Root Base Sepolia fork (local-kind) | Pass | 0x8c486066d2a93cd18fc5e72f48498a74f23d6b0cf59e49c1268899ca23856faa | 9 |
| Root Base Sepolia, default artifacts | Blocked: PUBLIC_DEPLOYER_ROLE_BINDING for shared/timelock.admin | No spec | — |
| Root Base Sepolia, pinned artifacts | Blocked: PUBLIC_DEPLOYER_ROLE_BINDING for shared/timelock.admin | No spec | — |
| Pro-rata V1 local | Pass | 0x1e18a2b7b10bcaae6ab08165e6e74cebb03192d524d15653ad438e725898c210 | 8 |
| Pro-rata V2 ratification local | Pass | 0xac83b84b98d606c3fc25cd967a379fdb64362bf15fedcb366f1cdf2b06bc72eb | 13 |
| Pro-rata V2 entitlement local successor plan | Blocked: PRF_INITIAL_APPROVAL_REQUIRED | No approved spec | — |

The pre-existing local output files for failed public resolution and the unplanned entitlement aliases may still exist on disk; they are not authoritative and must not be used as approved specs. The active entitlement successor plan cannot resolve until source-bound initial inputs and authenticated approval are supplied. SEW profile outputs were not freshly resolved in this pass because their selected source remediation is under active review.

The resolver results establish configuration consistency only. They do not qualify package provenance, live source/runtime identity, authority custody, operation approvals or deployment readiness. Regenerate local outputs whenever reviewing a profile; retain resulting hashes as session evidence, not as release approval.

## Next review tasks

1. Finish FQN-by-FQN source closure review and exact-pinned source tests for every row still `IN_REVIEW`; resolve source/test dependency gaps for PRF 0.4.2/0.4.3 and SEW 0.2.0/Monad 0.1.1, repair SEW 0.1.2 tests that inline library calls after cheatcodes, enable or replace the opt-in-skipped pause tests for deliberate execution, and execute the remaining source suites. Preserve findings and test commands by exact release.
2. Preserve or replace unresolved provenance for PRF 0.2.0, PRF 0.4.3, and SEW Monad 0.1.1. PRF 0.2.0 now reproduces ABI, bytecode, compiler metadata, link references and immutable offsets/lengths for all 29 artifacts; reproduce the full compile context so immutable-reference AST-id keys, artifact-file hashes and the bundle root also match, then resolve the dirty-source provenance. Reproduce PRF 0.4.3 and SEW Monad packages. Fix SEW 0.1.0 exporter provenance so JJ builds record a stable source commit and determine actual tree cleanliness; artifact bytes and normalized root are already reproduced. The PRF 0.4.1 revision is not present in the available authoritative repository; confirm it is not selected, or obtain its exact source.
3. Complete a canonical spec/plan crosswalk for every intended deployment environment, including selected FQNs, constructor arguments, library links, operation matrix, roles, external addresses and proxies. Regenerate stale resolved specs; resolve the current entitlement plan only with authenticated initial inputs/approval.
4. Resolve the intended entitlement guest release with the protocol owner, then reproduce its Rust source, toolchain, ELF/VKey and real proof against the selected EVM verifier. Resolve the conflicting VKey/ELF identities before qualification.
5. Reproduce the exact builds and close the source/config findings: PRF 0.4.0 reserve pre-binding ratification, admission instance binding and allocator proof-mode-source binding; PRF 0.2.0 V1 funded-operation dead end, allocator immutable dependency code/identity binding, and registry adapter-code validation; SEW 0.2.0 no-code facet rotation and bond-token-registry clearing path; SEW 0.1.2 create-before-resolution-module activation window; SEW 0.1.1/0.1.2/0.2.0 silent `YIELD_DIST` no-op; SEW root vault constructor/config binding. Fix or obtain explicit authorized risk disposition, with regression tests. The Base and Monad operation matrices now include the separate pull-withdrawal step; remaining work is to disposition callable but unscoped Monad partial release and fee withdrawal, qualify target assets/actors, and obtain target-chain operation rehearsals.
6. Verify dependency/submodule revisions and review the selected SP1, OpenZeppelin, Safe, Circle USDC and chain governance source/runtime/admin/proxy behavior. Obtain fresh target-chain reads for code hashes, implementation/admin, token metadata, governance and role state.
7. Close each target profile's readiness inputs: approved authority, actors, assets, proof/witness, funding, operation and broadcast authorization. Add signer custody, role handoff/deployer revocation, monitoring, incident response and recovery runbooks.
8. Obtain independent protocol-owner/security, artifact-provenance, deployment-plan, verifier/dependency, operation-approval and operational-readiness sign-offs for each exact profile/release/chain. No deployment approval is implied by this report.

## Review disposition

The report records three Medium PRF source findings, Low PRF registry-liveness, allocator proof-mode-source binding, PRF 0.4.2 reserve-binding and controller/reserve compatibility findings, a candidate-only PRF 0.4.3 assurance-controller binding finding, and SEW exporter-provenance findings, Low SEW facet-rotation, open-appeal incentive-facade rotation, bond-token-registry clearing, BondCollector underfunded-ETH-call, core create-before-resolution activation, and unsupported-`YIELD_DIST` findings, Low Monad operation-scope gaps for callable partial release and fee withdrawal, Low SEW test-harness defects, and the SEW Governor historical circulating-supply analytics issue. It also records the root SEW constructor/configuration mismatch, root Timelock deployer-admin retention, the root-local fixed-supply/quorum liveness mismatch, and stale deployment-spec/configuration findings. The current crosswalk has 130 selected artifact rows in `IN_REVIEW` and 32 PRO-95 rows in `CANDIDATE_NOT_SELECTED`; none is marked source-review complete. This is not a complete source-code audit: release provenance remains blocked for noted packages and public deployment profiles are explicitly not executable/authorized. Keep the overall status **BLOCKED / IN REVIEW** until findings are dispositioned, source/build review is completed, and the plan's independent sign-offs are complete.

## Per-contract inventory and review state

The rows below are the exact FQNs emitted by fresh local resolutions of the current compositions. Status is per source review: `NOT_STARTED` means only the provenance/FQN was established; `IN_REVIEW` means source was opened and targeted source-to-artifact evidence exists, but the complete contract closure is not audited. `BLOCKED` is reserved for rows whose selected source cannot be meaningfully reviewed against artifact evidence. A row marked `IN_REVIEW` can still have release provenance or deployment-readiness blockers. The contract lists are not production approval.

| Composition | Logical contract | Package/release | Source commit | Source FQN | Status |
|---|---|---|---|---|---|
| Root/legacy local | `shared/governance-token` | `@sew/deployables@0.1.0` | `ukqvkxyqpvpxzlolusynwzronwkqooqq` | `contracts/token/SewToken.sol:SewToken` | `IN_REVIEW` |
| Root/legacy local | `shared/timelock` | `@sew/deployables@0.1.0` | `ukqvkxyqpvpxzlolusynwzronwkqooqq` | `node_modules/@openzeppelin/contracts/governance/TimelockController.sol:TimelockController` | `IN_REVIEW` |
| Root/legacy local | `shared/governor` | `@sew/deployables@0.1.0` | `ukqvkxyqpvpxzlolusynwzronwkqooqq` | `contracts/governance/GovGovernor.sol:GovGovernor` | `IN_REVIEW` |
| Root/legacy local | `prf/verifier-registry` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfVerifierRegistry.sol:PrfVerifierRegistry` | `IN_REVIEW` |
| Root/legacy local | `prf/allocation-verifier` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/verification/adapters/PrfRealizedAllocationVerifierAdapter.sol:PrfRealizedAllocationVerifierAdapter` | `IN_REVIEW` |
| Root/legacy local | `prf/statement-admission` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfStatementAdmission.sol:PrfStatementAdmission` | `IN_REVIEW` |
| Root/legacy local | `sew/escrow-vault` | `@sew/deployables@0.1.0` | `ukqvkxyqpvpxzlolusynwzronwkqooqq` | `contracts/core/EscrowVault.sol:EscrowVault` | `IN_REVIEW` |
| Root/legacy local | `sew/decentralized-resolution-module` | `@sew/deployables@0.1.0` | `ukqvkxyqpvpxzlolusynwzronwkqooqq` | `contracts/modules/decentralized-resolution-module/DecentralizedResolutionModule.sol:DecentralizedResolutionModule` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/local-token` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/LocalShortfallSnapshot.s.sol:LocalSnapshotToken` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/governance-authority` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfLocalAuthorityAdapter.sol:PrfLocalAuthorityAdapter` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/genesis` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfChainInstanceGenesis.sol:PrfChainInstanceGenesis` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/verifier-registry` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfVerifierRegistry.sol:PrfVerifierRegistry` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/configuration-executor` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/integrations/sew/SewConfigurationExecutor.sol:SewConfigurationExecutor` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/statement-admission` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfStatementAdmission.sol:PrfStatementAdmission` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/shortfall-reserve` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/applications/shortfall/OnchainShortfallReserveV1.sol:OnchainShortfallReserveV1` | `IN_REVIEW` |
| Pro-rata V1 local | `prf/pro-rata-allocator` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/applications/pro-rata/ProductionProRataAllocatorV1.sol:ProductionProRataAllocatorV1` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/local-token` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/LocalShortfallSnapshot.s.sol:LocalSnapshotToken` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/governance-authority` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfLocalAuthorityAdapter.sol:PrfLocalAuthorityAdapter` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/genesis` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfChainInstanceGenesis.sol:PrfChainInstanceGenesis` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/verifier-registry` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfVerifierRegistry.sol:PrfVerifierRegistry` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/sp1-verifier-groth16` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `lib/sp1-contracts/contracts/src/v6.1.0/SP1VerifierGroth16.sol:SP1Verifier` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/source-bound-verifier-adapter-v2` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/verification/adapters/PrfSourceBoundStatementVerifierAdapterV2.sol:PrfSourceBoundStatementVerifierAdapterV2` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/configuration-executor` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/integrations/sew/SewConfigurationExecutor.sol:SewConfigurationExecutor` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `prf/statement-admission` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/core/PrfStatementAdmission.sol:PrfStatementAdmission` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `shortfall/prepared-operation-controller-v2` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/applications/shortfall/SourceBoundProRataControllerV2.sol:SourceBoundProRataControllerV2` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `shortfall/pro-rata-allocator-v2` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/applications/pro-rata/ProductionProRataAllocatorV2.sol:ProductionProRataAllocatorV2` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `shortfall/shortfall-reserve-v2` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/applications/shortfall/OnchainShortfallReserveV2.sol:OnchainShortfallReserveV2` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `shortfall/source-bound-assurance-v2` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/applications/shortfall/SourceBoundProRataAssuranceV2.sol:SourceBoundProRataAssuranceV2` | `IN_REVIEW` |
| Pro-rata V2 ratification local | `shortfall/ratification-controller-v2` | `@protocol-robustness/prf-evm-deployables@0.2.0` | `88393ad637d5c927b95b7c8a96799cdedba8f5cb` | `src/applications/shortfall/SourceBoundProRataRatificationControllerV2.sol:SourceBoundProRataRatificationControllerV2` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/local-token` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/LocalShortfallSnapshot.s.sol:LocalSnapshotToken` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/authority-transition-validator` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/core/PrfEcdsaAuthorityTransitionValidator.sol:PrfEcdsaAuthorityTransitionValidator` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/governance-authority` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/core/PrfLocalAuthorityAdapter.sol:PrfLocalAuthorityAdapter` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/genesis` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/core/PrfChainInstanceGenesis.sol:PrfChainInstanceGenesis` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/verifier-registry` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/core/PrfVerifierRegistry.sol:PrfVerifierRegistry` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/sp1-verifier-groth16` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `lib/sp1-contracts/contracts/src/v6.1.0/SP1VerifierGroth16.sol:SP1Verifier` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/source-bound-entitlement-verifier-adapter-v1` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/verification/adapters/PrfSourceBoundEntitlementVerifierAdapterV1.sol:PrfSourceBoundEntitlementVerifierAdapterV1` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/configuration-executor` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/integrations/sew/SewConfigurationExecutor.sol:SewConfigurationExecutor` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `prf/statement-admission` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/core/PrfStatementAdmission.sol:PrfStatementAdmission` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `shortfall/prepared-operation-controller-v2` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/applications/shortfall/SourceBoundProRataControllerV2.sol:SourceBoundProRataControllerV2` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `shortfall/pro-rata-allocator-v2` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/applications/pro-rata/ProductionProRataAllocatorV2.sol:ProductionProRataAllocatorV2` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `shortfall/shortfall-reserve-v2` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/applications/shortfall/OnchainShortfallReserveV2.sol:OnchainShortfallReserveV2` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `shortfall/source-bound-entitlement-assurance-v1` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/applications/shortfall/SourceBoundProRataEntitlementAssuranceV1.sol:SourceBoundProRataEntitlementAssuranceV1` | `IN_REVIEW` |
| Pro-rata V2 entitlement local composition | `shortfall/entitlement-ratification-controller-v1` | `@protocol-robustness/prf-evm-deployables@0.4.2` | `0dad4c2790a60ecca9a41c5d518f99522eab94ce` | `src/applications/shortfall/SourceBoundProRataEntitlementRatificationControllerV1.sol:SourceBoundProRataEntitlementRatificationControllerV1` | `IN_REVIEW` |
| SEW core local | `sew/test-token` | `@sew/local-fixtures@0.1.0` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/mocks/ERC20Mock.sol:ERC20Mock` | `IN_REVIEW` |
| SEW core local | `shared/timelock` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `node_modules/@openzeppelin/contracts/governance/TimelockController.sol:TimelockController` | `IN_REVIEW` |
| SEW core local | `sew/settings-validation-library` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/libraries/SettingsValidationLibrary.sol:SettingsValidationLibrary` | `IN_REVIEW` |
| SEW core local | `sew/escrow-creation-logic` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/libraries/EscrowCreationLogic.sol:EscrowCreationLogic` | `IN_REVIEW` |
| SEW core local | `sew/escrow-dispute-logic` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/libraries/EscrowDisputeLogic.sol:EscrowDisputeLogic` | `IN_REVIEW` |
| SEW core local | `sew/escrow-settlement-logic` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/libraries/EscrowSettlementLogic.sol:EscrowSettlementLogic` | `IN_REVIEW` |
| SEW core local | `sew/dispute-initialization-library` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/libraries/DisputeInitializationLibrary.sol:DisputeInitializationLibrary` | `IN_REVIEW` |
| SEW core local | `sew/dispute-raise-library` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/libraries/DisputeRaiseLibrary.sol:DisputeRaiseLibrary` | `IN_REVIEW` |
| SEW core local | `sew/state-management-library` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/libraries/StateManagementLibrary.sol:StateManagementLibrary` | `IN_REVIEW` |
| SEW core local | `sew/module-snapshot-registry` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/core/ModuleSnapshotRegistry.sol:ModuleSnapshotRegistry` | `IN_REVIEW` |
| SEW core local | `sew/escrow-creation-policy` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/core/EscrowCreationPolicy.sol:EscrowCreationPolicy` | `IN_REVIEW` |
| SEW core local | `sew/default-resolution-module` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/modules/DefaultResolutionModule.sol:DefaultResolutionModule` | `IN_REVIEW` |
| SEW core local | `sew/default-release-strategy` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/modules/DefaultReleaseStrategy.sol:DefaultReleaseStrategy` | `IN_REVIEW` |
| SEW core local | `sew/sew-core-vault` | `@sew/deployables@0.1.2` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/core/SewCoreVault.sol:SewCoreVault` | `IN_REVIEW` |
| SEW full appeal local | `sew/test-token` | `@sew/local-fixtures@0.1.0` | `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` | `contracts/mocks/ERC20Mock.sol:ERC20Mock` | `IN_REVIEW` |
| SEW full appeal local | `shared/timelock` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `node_modules/@openzeppelin/contracts/governance/TimelockController.sol:TimelockController` | `IN_REVIEW` |
| SEW full appeal local | `sew/settings-validation-library` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/SettingsValidationLibrary.sol:SettingsValidationLibrary` | `IN_REVIEW` |
| SEW full appeal local | `sew/escrow-creation-logic` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/EscrowCreationLogic.sol:EscrowCreationLogic` | `IN_REVIEW` |
| SEW full appeal local | `sew/escrow-dispute-logic` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/EscrowDisputeLogic.sol:EscrowDisputeLogic` | `IN_REVIEW` |
| SEW full appeal local | `sew/escrow-settlement-logic` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/EscrowSettlementLogic.sol:EscrowSettlementLogic` | `IN_REVIEW` |
| SEW full appeal local | `sew/dispute-initialization-library` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/DisputeInitializationLibrary.sol:DisputeInitializationLibrary` | `IN_REVIEW` |
| SEW full appeal local | `sew/dispute-raise-library` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/DisputeRaiseLibrary.sol:DisputeRaiseLibrary` | `IN_REVIEW` |
| SEW full appeal local | `sew/state-management-library` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/StateManagementLibrary.sol:StateManagementLibrary` | `IN_REVIEW` |
| SEW full appeal local | `sew/escrow-vault-accounting-library` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/libraries/EscrowVaultAccountingLibrary.sol:EscrowVaultAccountingLibrary` | `IN_REVIEW` |
| SEW full appeal local | `sew/module-snapshot-registry` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/core/ModuleSnapshotRegistry.sol:ModuleSnapshotRegistry` | `IN_REVIEW` |
| SEW full appeal local | `sew/escrow-creation-policy` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/core/EscrowCreationPolicy.sol:EscrowCreationPolicy` | `IN_REVIEW` |
| SEW full appeal local | `sew/bond-collector` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/core/BondCollector.sol:BondCollector` | `IN_REVIEW` |
| SEW full appeal local | `sew/default-release-strategy` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/modules/DefaultReleaseStrategy.sol:DefaultReleaseStrategy` | `IN_REVIEW` |
| SEW full appeal local | `sew/payment-calculation-library` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/modules/decentralized-resolution-module/libraries/PaymentCalculationLibrary.sol:PaymentCalculationLibrary` | `IN_REVIEW` |
| SEW full appeal local | `sew/bond-token-registry` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/modules/decentralized-resolution-module/bond/BondTokenRegistry.sol:BondTokenRegistry` | `IN_REVIEW` |
| SEW full appeal local | `sew/drm-admin-facet` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/modules/decentralized-resolution-module/DRMAdminFacet.sol:DRMAdminFacet` | `IN_REVIEW` |
| SEW full appeal local | `sew/decentralized-resolution-module` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/modules/decentralized-resolution-module/DecentralizedResolutionModule.sol:DecentralizedResolutionModule` | `IN_REVIEW` |
| SEW full appeal local | `sew/bond-ledger` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/shared/BondLedger.sol:BondLedger` | `IN_REVIEW` |
| SEW full appeal local | `sew/resolver-incentive-module` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/modules/decentralized-resolution-module/incentive/ResolverIncentiveModuleV2BondLedger.sol:ResolverIncentiveModuleV2BondLedger` | `IN_REVIEW` |
| SEW full appeal local | `sew/escrow-vault` | `@sew/deployables@0.2.0` | `633baec2c951476483b5469e4d6f6e72f16a0463` | `contracts/core/EscrowVault.sol:EscrowVault` | `IN_REVIEW` |

#### PRF 0.4.2 admission gateway and entitlement adapter

At the exact local composition source revision `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, manual inspection of `src/core/PrfStatementAdmission.sol` and `src/verification/adapters/PrfSourceBoundEntitlementVerifierAdapterV1.sol` found the following fail-closed checks: admission is constructed only against sealed, same-chain genesis; executor and genesis instance roots must match at construction and admission; current configuration root and epoch must equal immutable expected values; the active verifier registry must be sealed and canonical; selected registry entry must be active; adapter identity getters must match registry VKey, ELF, statement schema and public-values schema; the adapter enforces the exact 288-byte nine-word public-values layout, schema and fixed descriptor root; then it asks the SP1 verifier to verify and compares the decoded allocation-binding root to the requested statement root. The admission receipt ID commits contract address, chain ID, genesis/configuration/epoch/registry, verifier identity, statement root and public-values digest. No new bypass was established in these two files. This is a bounded manual pass, not a complete audit of the admission interface, executor, registry mutation paths or SP1 verifier implementation.

The source test `test/PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` contains an actual Groth16 fixture verification and malformed-length/schema/descriptor/wrong-key cases; `test/PrfStatementAdmission.t.sol` primarily uses a mock verifier. The exact 0.4.2 adapter suite (7 tests) and admission suite (19 tests) passed in the full stage-2 run; the focused source-test set also passed 47/47 across selected reserve, allocator, assurance, controller, and adapter suites. The real-proof fixture asserts VKey `0x003cb0ac…` and ELF `0x7e9cf1b3…`, while the selected local deployable constructor binding in the crosswalk pins `0x00d90efa…` and `0x636330de…`. That confirms the identity split exists between checked-in test evidence and the configured profile; resolving it requires an explicit intended-release decision and matching source/build/proof evidence. The adapter/admission rows remain `IN_REVIEW`, and the local profile remains `BLOCKED`.

#### PRF 0.4.2 configuration executor and verifier registry

Manual inspection at `0dad4c2790a60ecca9a41c5d518f99522eab94ce` of `SewConfigurationExecutor.sol`, its `SewGovernanceAuthorityAdapter.sol` integration paths, and `PrfVerifierRegistry.sol` found that configuration transitions require the next epoch, nonzero roots, a direct or Merkle-proven chain-instance target, an unconsumed governance decision matching parent/new configuration and registry roots, and a sealed next registry. Proof-mode changes are included in the same authorized decision path. Registry entries are governor-managed only before sealing; the seal checks the canonical SHA-256 root, and all mutation paths are guarded against a sealed root. Authority transitions check the expected predecessor, policy, validator attestation, revision increment and canonical mutation ordering before applying decision updates and advancing the authority root/revision atomically. No new semantic bypass was established in the inspected paths.

This remains `IN_REVIEW`: I did not execute the source suites or complete the transitive authority-validator, SEW Governor/Timelock, deployer bootstrap, or external OpenZeppelin/SP1 source review. The executor constructor accepts a nonzero initial verifier-registry root without itself requiring that root to be sealed/canonical; the admission gate does check both on every proof admission, so the observed failure mode on a bad initial root is fail-closed admission unavailability. Confirm the exact constructor wiring and initial registry during composition review.

#### PRF 0.4.2 authority-transition signature validator

`src/core/PrfEcdsaAuthorityTransitionValidator.sol` at `0dad4c2790a60ecca9a41c5d518f99522eab94ce` is an immutable EIP-191 signature checker over the transition execution commitment, using OpenZeppelin `ECDSA.tryRecoverCalldata`; it rejects zero policy root and zero signer at construction. It intentionally does not evaluate policy semantics. The adapter commits chain, adapter, instance, predecessor/successor roots, policy root, revisions, mutation root and decision-preimage root before calling it. The trust boundary is therefore the private key configured as `transitionValidatorAddress` plus the independent policy-v3 semantic verifier that decides what to attest. The targeted validator test source covers valid/invalid signers and constructor zero values, but was not executed in this review turn. No source defect established; production custody, signer independence, compromise response and semantic-verifier evidence remain unqualified.

#### PRF 0.4.2 local token, governance boundary, and SP1 verifier source

The selected `LocalSnapshotToken` in `src/LocalShortfallSnapshot.s.sol` is a test fixture: it mints 1,000 units to its constructor recipient and implements basic balances and allowances. It is suitable only for local rehearsal and says nothing about Circle USDC or any production token's transfer semantics.

`PrfLocalAuthorityAdapter` is explicitly a compatibility boundary, not a Governor or Timelock. The local deployable binds its `governor_` to the deployer, so local setup gives that EOA governance mutation power. Mutations are governor-gated; transition mode can be enabled only before genesis sealing, disables legacy mutation routes, then requires the sealed instance, exact predecessor/policy/revision binding and transition-validator attestation. This confirms the local profile is not a production governance topology; production authority needs a separately reviewed SEW Governor/Timelock binding and operational controls.

The selected SP1 source is `lib/sp1-contracts/contracts/src/v6.1.0/SP1VerifierGroth16.sol` plus its `Groth16Verifier.sol`, pinned in the PRF `foundry.lock` to upstream commit `d3629729c3216eb51bd4859d027a8eb729399fa4`. The wrapper binds the proof selector to the v6.1 verifier hash, requires successful exit code and the expected recursion VK root, hashes public values, then invokes the BN254 Groth16 pairing verifier. Invalid selector/exit/root/proof reverts; too-short calldata also reverts during slicing/decoding. The checked-in vendored SP1 V6 test imports v6.0.0 rather than v6.1.0, although the PRF v1 real-proof fixture test constructs the v6.1.0 verifier. Neither was rerun here. The cryptographic implementation remains subject to independent upstream audit and target-chain precompile compatibility verification; no independent proof-system correctness conclusion is made. These contract rows remain `IN_REVIEW`, while the local profile remains `BLOCKED` by proof identity and broader readiness gaps.

#### PRF 0.4.2 prepared-operation controller

At the clean exact `prf-evm` source commit `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, `SourceBoundProRataControllerV2` keeps preparation separate from capital custody: the prepared state has no reserve mutation, operation IDs are one-shot, only the encoded initiator can prepare, and only that initiator can abandon a still-prepared operation. The additive entitlement root commits operation ID, initiator, chain, reserve, token, allocator, configuration root/epoch, source and execution verifier/schema identities, policy, beneficiary profile, and residual recipient. It also rejects a non-current chain and an epoch wider than the stored `uint64`. Ratification is terminal and requires the one-time governance-bound controller plus the exact stored operation root. The legacy V2 path separately canonicalizes `bytes32` address words before storing them.

Inspected `SourceBoundProRataControllerV2.t.sol` cases cover immutable preparation, caller/initiator matching, abandonment, and operation-ID reuse; the entitlement ratification integration suite also checks that a changed execution chain rejects before assurance consumption. The exact 0.4.2 full stage-2 suite passed all four `SourceBoundProRataControllerV2Test` cases; no new source defect was established in this controller path. The one-time governance bindings are deployment-critical: a wrong nonzero controller can permanently prevent ratification, and these bind functions do not independently prove that the bound address is the intended controller. Exact bootstrap addresses, binding order, and role custody remain composition and operational checks.

#### PRF entitlement guest claim uniqueness and source-test provenance

The selected `source-bound-entitlement-sp1-program.v1` source is pinned to `prf-coprocessor` commit `18b477b6408f701cafb127072d327c3fc1c52819`. In the clean exact-revision workspace, `core/src/source_bound_entitlement.rs` hashes the PRF canonical string encoding for claim identities and rejects duplicate beneficiary mappings, duplicate claimant IDs, duplicate positive realized rows, and duplicate opening salts. It requires the beneficiary mapping to exactly cover positive realized rows and each mapped beneficiary to match the allocation-context economic owner. The guest entry point calls this derivation and commits its fixed 288-byte public projection. The checked-in `F-duplicate-claim` vector covers duplicate mapping rejection. These rules address the duplicate-identity liveness concern implied by the allocator's one-time `consumedClaimIdentity` guard; no source defect was established in this bounded guest-data validation path.

The exact pinned source workspace `/home/user/Code/.workspaces/source-review-coprocessor-prf-entitlement` is clean at parent `18b477b6408f701cafb127072d327c3fc1c52819`; JJ reports no source-tree delta. The checked-in core test/helper and SP1 proof CLI contain `include_str!` paths that resolve outside the checkout. The focused `allocation-kernel` suite was rerun at the exact source parent in a disposable JJ workspace after correcting only the two core test/helper paths to the checked-in vector. With the original workspace lock unchanged, `cargo test --manifest-path core/Cargo.toml -p allocation-kernel --locked --offline` passed 83/83 (33 unit, 5 canonical golden, 20 conformance, 4 realized execution, 6 realized statement, 7 statement I/O, and 8 entitlement tests). JJ confirmed those two fixture path edits were the only working-copy changes; the temporary workspace was removed. This supersedes the earlier isolated-crate 83-pass evidence, which was not lock-qualified. The third path in `sp1-script/src/bin/controlled_entitlement_source_prove.rs` remains untested, and the full pinned workspace/guest target still cannot be built offline because `sp1-zkvm` is absent from the cache. The configured ELF still does not reproduce from the candidate source/build inputs, and its VKey has not been reproduced; the core pass does not qualify the configured proof identity or artifact.

#### PRF 0.4.2 entitlement assurance lifecycle

At source commit `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, the assurance checks that the operation is still prepared and uses the successor entitlement path before accepting a receipt. It compares receipt adapter, VKey, ELF, statement/public-values schemas, and `sha256(publicValues)` to the immutable adapter and prepared-operation identities; it then decodes the public tuple, checks its prepared-operation root against the controller's stored root, and requires the admission statement root to equal the tuple's allocation-binding root. Duplicate receipt use for preparation, duplicate operation assurance, and duplicate consumption are prevented by mappings and state. One-shot consumption requires the bound ratification controller plus exact prepared and reserve roots. Stale replacement is limited to a still-prepared, unconsumed assurance; it checks the prior assurance commitment/generation, requires the old reserve commitment to be stale, validates a fresh admitted receipt, and requires the replacement reserve commitment to equal the live one.

I additionally traced the proof receipt into the selected V2 reserve. `PrfStatementAdmission.admitStatement` checks the active registry entry and adapter identity, invokes `verifyStatementProof`, requires the returned root to equal the requested statement root, then stores a receipt bound to the admission instance, chain, genesis/configuration/registry snapshot, verifier identity, statement root and SHA-256 of the public values. The assurance consumes that durable receipt and checks the prepared operation's verifier identity and root before passing the frozen entitlement tuple to the ratification controller. The reserve's entitlement path independently checks its live reserve commitment, requires entitlement total to equal all available capital, verifies the allocator's created/funded state and exact token deltas, and relies on its one-time ratification-authority binding for caller authorization. This matches the recorded reserve misbinding risk: if that privileged binding is wrong, the direct reserve API bypasses assurance proof fields. No additional bypass was found with the selected bindings. Exact-source SHA-256: `PrfSourceBoundEntitlementVerifierAdapterV1.sol` `5e1a1a6c8f4d0cc9db4b5460b5430838df3a1af148e13a2bb26c2c18559308a9`; `SourceBoundProRataEntitlementAssuranceV1.sol` `576519584a207e931e65a2e45c88d5b40238fff3eab7a94cbd339b5790b34660`; `SourceBoundProRataEntitlementRatificationControllerV1.sol` `293bc55a65ac1d34fd970cab489c08bc6fb079a40034dc1822e38f4862abc0e1`; `OnchainShortfallReserveV2.sol` `67c6c9bdb05103800952b0a28dbb5279f6c5f4f1bb0164ed06ad2da5ee1962dd`. Source tests were not run.

Inspected assurance and ratification test sources cover exact tuple handoff, stale reserve rejection, duplicate receipt/consumption rejection, root and statement substitution, configuration/verifier identity mismatch, stale replacement, and rollback when funding fails. No tests were run in this continuation. **Low — PRF 0.4.2 entitlement assurance accepts a no-code ratification controller.** Its governance-set controller binding is one-time and checks only a nonzero address; it has no code or cross-contract identity check. At exact source `0dad4c2790a60ecca9a41c5d518f99522eab94ce` (`SourceBoundProRataEntitlementAssuranceV1.sol`, SHA-256 `576519584a207e931e65a2e45c88d5b40238fff3eab7a94cbd339b5790b34660`, lines 114-120 and 282-298), a bound EOA can call `consumeForRatification` directly for a prepared operation, setting its assurance and receipt to consumed before the intended ratification controller calls it. The intended controller then cannot fund that operation, and the one-shot binding prevents correction. This is a privileged deployment-misbinding/liveness risk, not an unprivileged path; add code and identity validation and a regression rejecting no-code/wrong-controller bindings. The selected local bootstrap binds the intended controller, but that does not mitigate the missing source guard. This finding also applies to Base-selected PRF 0.4.0: its assurance source at `353062b667e900b6735fea6fd7ef7a61fd5282e3` has the same SHA-256 `576519584a207e931e65a2e45c88d5b40238fff3eab7a94cbd339b5790b34660`, including the nonzero-only one-shot controller binding and consume path. The Base deployment binding is unresolved; this records source risk, not an active instance. Source admission and proof identity also remain blocked by the unresolved guest ELF/VKey provenance described above.

**Low — PRF 0.4.2 reserve accepts a no-code ratification authority.** `OnchainShortfallReserveV2.bindRatificationAuthority` is restricted to `applicationAuthority` and is one-shot, but validates only `controller_ != address(0)` before permanently setting `ratificationAuthorityBound`. It does not require deployed code or verify that the selected address is the configured entitlement ratification controller. If deployment binds an EOA or wrong address, that address can call the reserve's ratify/fund and activation methods directly, skipping the assurance/controller path that normally supplies proof-bound entitlement fields; a wrong unusable address can also permanently block the intended flow. This requires an authorized application-authority misbinding, so it is a deployment-configuration/boundary risk rather than an unprivileged exploit. The checked-in `test/OnchainShortfallReserveV2.t.sol:test_RatificationAuthorityCanBeBoundOnlyOnce` explicitly binds `address(0xBEEF)` and asserts that it is accepted; that test preserves one-shot behavior but does not qualify the authority's code or identity. Require code and cross-contract identity checks where possible, and add a regression test rejecting no-code bindings. Evidence: exact PRF 0.4.2 `src/applications/shortfall/OnchainShortfallReserveV2.sol:bindRatificationAuthority`, `ratifyAndFundEntitlement`, and `activateEntitlement` at `0dad4c2790a60ecca9a41c5d518f99522eab94ce`; the sibling `SourceBoundProRataEntitlementRatificationControllerV1.bindExecutionCaller` does require code, showing the intended boundary is enforceable. Tests were inspected, not run in this review continuation.

**Low — PRF 0.4.2 entitlement controller exposes a V3-only finalization path with the selected V2 reserve.** `SourceBoundProRataEntitlementRatificationControllerV1.finalizeProtectedCapital` queries `scopedOperationId()` and calls `finalizeProtectedCapital()` through `IProtectedCapitalFinalizerV3`. The selected local composition binds this controller to `OnchainShortfallReserveV2`, whose source exposes neither selector; calling the controller method after activation therefore reverts before its state can become `Finalized`. The selected plan does not list this as an operation, and the adjacent V3 reserve is not selected, so this is an incompatible dormant API path rather than a demonstrated loss. The full-closure test `PartialFillV3Controlled.t.sol` exercises finalization with `OnchainShortfallReserveV3`, not the selected V2 reserve; no V2 compatibility case was found. Remove/split this V3-only endpoint for the V2 composition, or select and separately qualify V3 with its own artifact and policy. Evidence: exact PRF 0.4.2 controller, V2/V3 reserve and test sources at `0dad4c2790a60ecca9a41c5d518f99522eab94ce`; local artifact selection in `config/pro-rata-v2-entitlement/architecture.edn` and the crosswalk.

2026-11-26 exact-pin recheck of this compatibility boundary: controller source SHA-256 `293bc55a65ac1d34fd970cab489c08bc6fb079a40034dc1822e38f4862abc0e1`, selected `OnchainShortfallReserveV2` source SHA-256 `67c6c9bdb05103800952b0a28dbb5279f6c5f4f1bb0164ed06ad2da5ee1962dd`, and `IOnchainShortfallReserveV2` SHA-256 `bbe1e0c74e9372c4eb3e024ef882215e7c0cb8835b0b1d41f938ecbc312a13e1` were read with `jj file show` at the selected source commit. The interface lists no scoped-operation getter or protected-capital finalizer. The controller marks its own state `Finalized` only after both external V3 calls return, so the selected V2 mismatch reverts without changing that controller state or transferring funds. This confirms a dormant availability/compatibility gap; no tests were run in this recheck.

#### PRF genesis anchor and verifier registry source review

At exact `prf-evm` commit `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, I inspected the complete `PrfChainInstanceGenesis.sol` and `PrfVerifierRegistry.sol` implementations and the related `PrfGenesis.t.sol`, `PrfStatementAdmission.t.sol`, and `PrfConfigurationAuthorizationConformance.t.sol` test sources. The genesis anchor checks nonzero roots/addresses, authority adapter code and initial authority roots, execution chain ID, then allows only its configured sealer to commit a nonzero chain-instance root after rechecking authority state and both runtime code hashes. Sealing is one-shot, records the observed code hashes, and clears the sealer. The instance root itself is trusted from the sealer; correctness of its off-chain derivation and the sealer's deployment-time inputs remain preflight/approval responsibilities. The source tests inspected cover successful binding and rejection when authority state changes before sealing; tests were not run in this continuation.

The registry restricts mutation and sealing to its immutable governor, prevents duplicate IDs per snapshot, commits adapter/VKey/ELF/program/schema/active fields into the registry root, and prevents mutations after sealing. Admission recomputes the sealed root and checks the selected adapter's reported identity before proof verification. The source tests inspected cover root mismatch and mutation of a sealed registry. They do not cover an active entry whose adapter is a nonzero address without code. **Low — registry sealing accepts a non-contract adapter.** `registerVerifier` checks only that `adapter != address(0)` (`src/core/PrfVerifierRegistry.sol:78-99`); it does not require deployed code. Governance can therefore register and seal a canonical active entry pointing at an EOA or empty address. When that verifier is selected, `PrfStatementAdmission._checkAdapterIdentity` calls the adapter's identity getters (`src/core/PrfStatementAdmission.sol:180-190`); a no-code target cannot supply the expected ABI response, so admission reverts and the sealed snapshot is unusable for that verifier. A later registry/configuration transition can recover service, so this is a configuration-liveness failure rather than proof acceptance. Recommend requiring `adapter.code.length > 0` at registration and adding a rejection test. Deployment preflight currently compares the PRF-derived root with the Solidity-computed root before registration, which helps catch a wrong address but does not make the registry contract enforce this invariant.

The registry source SHA-256 is `54883a0381cd396a653c0452c026a8bbc09421dec2a23d53f2d036927708eae4` in PRF 0.2.0, 0.4.0, and 0.4.2; it is byte-identical at those pins. The finding therefore applies to the selected root/legacy, Pro-rata V1, Pro-rata V2 ratification, PRF Base entitlement, and PRF 0.4.2 local entitlement profiles. As above, the root public Base environment is unresolved and the local compositions are not public deployment qualification. The exact 0.2.0, 0.4.0, and 0.4.2 source test files do not establish rejection of a code-less adapter.

The exact PRF Solidity source has conflicting comments about the adapter encoding: one block describes the address as 20 bytes, while the implementation hashes `uint256(uint160(adapter))` as a 32-byte word. A separate comment block and `HASH_BOUNDARIES.md` also omit or describe the `publicValuesSchema` field inconsistently. The executable code includes the public-values schema and hashes the adapter as a uint256 word. At exact `sew-simulation` revision `85983ba2766908d8c68792b090fcfafb378ea468`, `canonical-verifier-entry-hash` includes the schema field and the canonical hash intent lists it. Its existing `test-verifier-registry-root-binds-public-values-schema` pins the one-entry root `sha256:916467e6c603c8e842113e925d85f319277f7d423387db641c3d93dcccd50511` and asserts a schema change changes the result. Independent byte-level SHA-256 reconstruction yields the same root. The previously reported Clojure/Solidity root mismatch was a review error: `0x1e0fac…` is the result of accidentally omitting the schema in the independent calculation, not the Clojure producer. Withdraw that mismatch finding. The EVM-side tests still derive their expected roots through the Solidity method and do not independently consume the Clojure golden; the exact Clojure golden test passed 1/1 with 5 assertions in a disposable JJ workspace at this source revision. Producer invocation is possible from PRF integration revision `85983ba2766908d8c68792b090fcfafb378ea468`; the remaining issue is that the deployment/replay `--prf-root` is user-supplied and its repository revision is not pinned or checked, as detailed in the producer-source follow-up below. Sources: PRF registry `54883a0381cd396a653c0452c026a8bbc09421dec2a23d53f2d036927708eae4`; Clojure genesis `f4b335bdda6ffecfcf309b5ca0ee6ebce649d99c7d11c62420b873bfb0d3535b`; canonical hash intents `3fea7c17cc347f12f6cf2852f77e076c6f272c60842b5381d95df113d8e6bad3`; Clojure golden test `876d947816599091cefd909c5c5975037272f5e02decb669e0aa824da8dfb333`.

### PRF successor registry-root producer source must be pinned

The successor-plan implementation invokes `clojure -M:test -m scripts.deployment.registry-equivalence derive-json <request>` with the user-supplied `--prf-root` as its working directory (`src/deployment/prf-verifier-registry-derivation.ts`, SHA-256 `a4840614baaa78311c7801d0827a571e764b221af610b5ec41f2ab8bf1b0e98d`). The selected local PRF deployables 0.4.2 revision `0dad4c2790a60ecca9a41c5d518f99522eab94ce` and Base PRF 0.4.0 revision `353062b667e900b6735fea6fd7ef7a61fd5282e3` do not contain `scripts/deployment/registry_equivalence.clj`. The namespace is present in a separate, clean PRF integration checkout at JJ revision `85983ba2766908d8c68792b090fcfafb378ea468` (`prf-dqi-current-main-review` parent `e387fab1`): namespace SHA-256 `14acecc8c5a98195927c612e6ba84700cbc787b278a759ccaed82ef38c340640`, `resolver_sim.genesis` SHA-256 `f4b335bdda6ffecfcf309b5ca0ee6ebce649d99c7d11c62420b873bfb0d3535b`, and `deps.edn` SHA-256 `935e1ef1bd0515c36f7ee355fecc9dfc2bd780e8fb7a9d291ec0117cb76e5b29`. The actual Clojure command ran from that root for the shared one-entry request and returned `0x916467e6c603c8e842113e925d85f319277f7d423387db641c3d93dcccd50511`, matching the recorded golden/independent byte-level root. Thus namespace absence from the deployables-only workspaces is not a general inability to invoke the producer.

The deployment and retained-evidence replay paths accept `--prf-root` but do not assert its repository identity or revision. `replayRetainedPrfEvidence` invokes the same namespace (`src/deployment/prf-evidence-replay.ts`, SHA-256 `87329fdb01b1544b8764e3445eb3559b07671ceed58cb358a9a906992afd107f`). An actual TypeScript-wrapper invocation from this sandbox was blocked by `spawnSync clojure EPERM`; direct invocation of the same source command succeeded. No complete deploy or independent replay was run with the integration root. This is an open producer-source provenance/replay evidence gap, not a demonstrated deployment-liveness or on-chain bypass. The integration root revision must be explicitly selected and recorded for any deployment evidence. The wrapper unit test still injects a mocked command runner; its fixture root is now aligned to the real Clojure result but does not test source resolution.

#### Withdrawn — Clojure verifier-registry root omits `publicValuesSchema` (2026-11-26)

This earlier finding was incorrect. At the cited `sew-simulation` JJ revision `85983ba2766908d8c68792b090fcfafb378ea468`, `canonical-verifier-entry-hash` includes `:verifier/public-values-schema-hash` in the encoded entry payload, and the canonical hash intent includes that field (`src/resolver_sim/genesis.clj` SHA-256 `f4b335bdda6ffecfcf309b5ca0ee6ebce649d99c7d11c62420b873bfb0d3535b`; `src/resolver_sim/hash/canonical.clj` SHA-256 `3fea7c17cc347f12f6cf2852f77e076c6f272c60842b5381d95df113d8e6bad3`). The same exact revision contains `test-verifier-registry-root-binds-public-values-schema` in `test/resolver_sim/genesis_test.clj` (SHA-256 `876d947816599091cefd909c5c5975037272f5e02decb669e0aa824da8dfb333`), with the fixed root `sha256:916467e6c603c8e842113e925d85f319277f7d423387db641c3d93dcccd50511` and assertions that changing the public-values schema changes the entry and registry roots. An independent byte-level SHA-256 calculation for the same vector also yields `0x916467e6c603c8e842113e925d85f319277f7d423387db641c3d93dcccd50511`. The prior `0x1e0fac…` value was the result of omitting this field in the independent calculation; it was incorrectly attributed to the Clojure producer. The exact-source test was rerun in a disposable JJ workspace at this revision and passed 1/1 test with 5 assertions, 0 failures, and 0 errors. Withdraw this conformance finding. The separate producer-source selection gap remains open: the CLI/replay can invoke the namespace from integration revision `85983ba2766908d8c68792b090fcfafb378ea468`, but does not pin or verify that root.


#### PRF Base Sepolia Circle USDC source and authority boundary

Reviewed Circle's exact pinned public release source `circlefin/stablecoin-evm@fc85788bc7c23cefe3df1a757133048bfddadeaa` for `FiatTokenProxy`, `AdminUpgradeabilityProxy`, `UpgradeabilityProxy`, `FiatTokenV2_2`, `FiatTokenV1`, `Pausable`, and `Blacklistable`. `FiatTokenProxy` delegates through an admin-upgradeability proxy. The proxy administrator can change the admin and replace the implementation, including with an upgrade-and-call; implementation updates require deployed code. FiatToken's ordinary `transfer`/`transferFrom` return `true` and perform exact balance transfers in the reviewed source, while pausing blocks transfers/approvals and blacklist checks can block sender, payer, spender, or recipient depending on the route. Owner, pauser, blacklister, and master-minter roles therefore remain material external authorities for funding and claims. The source itself does not imply that testnet USDC has mainnet value or redemption rights. As of 2026-11-21, Circle’s official GitHub releases page still lists `release-2026-08-12T202509` (`fc85788`) first, so the reviewed source pin remains the latest listed release; its August change adds the bridged USDC standard. This is upstream release recency only and does not refresh the Base Sepolia proxy implementation, administrator, or token role state.

Current issuer documentation independently lists `0x036CbD53842c5426634e7929541eC2318f3dCF7e` as Base Sepolia USDC and states that testnet tokens have no financial value. This corroborates the profile's nominal issuer/address association, not the code or proxy state at that address. Circle's pinned `FiatTokenProxy.sol` is a forwarding proxy, and Circle's token-design documentation describes implementation upgrades and issuer-controlled roles. The historical two-provider observation and 2026-11-21 read are now superseded for latest-state fields by the 2026-11-23 same-block, two-provider observation below. This still does not provide finality or key custody, and exact deployed-source equivalence remains open. References: Circle's [official release list](https://github.com/circlefin/stablecoin-evm/releases), [USDC contract address list](https://developers.circle.com/stablecoins/usdc-contract-addresses), [pinned FiatTokenProxy source](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v1/FiatTokenProxy.sol), and [pinned token design](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/doc/tokendesign.md).

The Base Sepolia profile pins Circle's test token proxy `0x036CbD53842c5426634e7929541eC2318f3dCF7e`, its implementation `0xd74cc5d436923b8ba2c179b4bCA2841D8A52C5B5`, and linked `SignatureChecker` `0xba3b60c21e28c41df4babd90f228e1d368627da6`. Its source-parity record reports an exact proxy and library runtime/metadata match to explorer-returned source, but only a pre-metadata implementation runtime match; the implementation metadata CID differs and exact implementation-source equivalence is unresolved. That record also notes that some explorer source units differ from the selected public Circle release. A later existing observation at Base Sepolia block `53979368` reports the same proxy and implementation hashes and `paused=false`, but leaves `implementationAuthority` and blacklist capability unresolved. The profile's original source-parity observation is at block `48021662`; neither snapshot qualifies current target state.

No source defect was established in the bounded Circle token path. The dependency remains blocked for production use until exact deployed implementation source/provenance and current proxy admin, owner, pauser, blacklister, master-minter, pause and implementation-pointer state are resolved, the configured token's required exact-transfer behavior is confirmed, and the owner explicitly approves this test asset and funded operation. The external review uses Circle's release source directly ([FiatTokenV2_2](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v2/FiatTokenV2_2.sol), [FiatTokenV1](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v1/FiatTokenV1.sol), [proxy admin](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/upgradeability/AdminUpgradeabilityProxy.sol)).

Additional provenance check: Circle's upstream release page lists `release-2026-08-12T202509` at short commit `fc85788` and displays GitHub's verified-signature badge for that release commit ([Circle releases](https://github.com/circlefin/stablecoin-evm/releases)). This supports upstream release authenticity, but does not replace local signature verification (which the source-parity record says was not performed) or resolve the implementation metadata/source mismatch described above.

Historical Base Sepolia PRF dependency observation (2026-11-21; superseded for latest state by the 2026-11-23 observation below): the repository's read-only observer ran against Base's published public RPC `https://sepolia.base.org` and recorded block `61849134`, hash `0x3ce1c9bb92ad26be02824d486473f51383a9941a6b5ba9275d3816e7cdaae387`, with canonical recheck true. The single-provider observation reports the selected USDC proxy runtime hash `0xedc5281a85c0efecd49999a1ef668390c59b88702f2d4a07029d7f5d63059d6c`, implementation `0xd74cc5d436923b8ba2c179b4bca2841d8a52c5b5` and runtime hash `0x1254951e5483b882fd5def9452f58fe786eb3380c0bf9bb2744fa21a0a97a16c`, proxy upgrade administrator `0xd48f3032f64e3127883fda62bc2c47c698d6baf7`, owner/pauser `0xab7dbf0fc9d32349c484419073098dcd52c14798`, master minter `0xd52081e444544c744b3ecbb0de7ff06e63ef4e1c`, blacklister `0xc8fb65310937cc8790c04bd85f30dbacea2e34b1`, and `paused=false`. The output is stored at `observations/base-pro-rata-dependency-review-20261121.json`. That 2026-11-21 observation used one RPC and was not finalized or independently corroborated; it did not establish key custody, selected-account blacklist status, payer balance/allowances, or exact deployed-source equivalence. The observer evaluates 18 dependency rows: 16 are `UNRESOLVED`, including every selected PRF contract and the operation-token dependency because no approved deployment locators or operation actors are supplied; two Circle transitive rows emit `QUALIFIED` while retaining unresolved-input caveats. No signature or transaction was created. The profile remains blocked.

### Medium — PRF 0.2.0 and 0.4.0 admission do not bind the executor to the selected chain instance

In the exact Base-pinned PRF 0.4.0 source revision `353062b667e900b6735fea6fd7ef7a61fd5282e3`, `src/core/PrfStatementAdmission.sol` stores `genesis_.chainInstanceGenesisRoot()` in the receipt scope but never compares it with `configurationExecutor_.chainInstanceGenesisRoot()` in the constructor or during admission. It does check that genesis is sealed and on the current EVM chain, and that the executor's current configuration root and epoch match its immutable expectations; it also validates that the executor-selected registry is sealed and canonical. Those checks do not prove that the executor's governance/configuration lineage is the one represented by the receipt's genesis. The same source and test files are selected by PRF 0.2.0 profiles: their SHA-256 values match the 0.4.0 files exactly (`PrfStatementAdmission.sol` `60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`; `test/PrfStatementAdmission.t.sol` `b8cdce72843ffa502ccee49365c777f5d9dac51dbff13fc890e2e09a6ab3a863`). Thus the same source gap affects the selected root/legacy, Pro-rata V1, and Pro-rata V2 ratification PRF 0.2.0 compositions. The root public Base profile is unresolved and is not described as deployable; the two pro-rata compositions are local-only.

The pinned 0.2.0/0.4.0 `test/PrfStatementAdmission.t.sol` constructor wiring uses one genesis and one executor, and the checked-in test does not substitute another same-chain instance. A disposable exact-source regression against PRF 0.4.0 did so: it constructed a second sealed genesis and executor with the same chain, protocol, configuration root/epoch, and verifier registry but a different chain-instance root; the selected-genesis admission accepted the valid proof and issued a receipt while its stored root remained the first genesis root. The regression passed 1/1 under solc 0.8.33 and was removed; the checked-in test source was restored byte-for-byte (SHA-256 `b8cdce72843ffa502ccee49365c777f5d9dac51dbff13fc890e2e09a6ab3a863`). PRF 0.4.2 changes the admission source (SHA-256 `2e66f0872561566ce71c27d183a30a71fec9fbfb57f46816f975552d2e0109f9`) to compare instance roots at construction and on each admission; its test source (SHA-256 `9aa0d78751a0655aee38837ca10cc153db95710ecd8b16a07cebe891f59a97f5`) adds both mismatch regressions. The exact 0.4.2 admission suite passed 19/19 in its pinned workspace with solc 0.8.33. This validates the successor fix, not the affected 0.4.0 source.

If deployment wiring supplies an executor from a different same-chain instance with matching configuration root/epoch and a registry snapshot in the supplied registry contract, admission can accept a proof under configuration decisions made for that other instance while minting a receipt whose `chainInstanceGenesisRoot` is the selected genesis instance. This crosses the operation's authority scope at a trust boundary. The deployment must not rely solely on correct constructor wiring when a direct immutable identity check is feasible. PRF 0.4.2 adds `ConfigurationInstanceMismatch` and checks the executor instance root both at construction and each admission; the 0.4.0 `PrfStatementAdmission.t.sol` has no equivalent cross-instance regression. **Disposition: block the 0.4.0 Base profile** until it selects a source release with the instance-binding guard or applies and rebuilds an equivalent fix, and adds a regression test for a same-chain executor from another instance. This is distinct from the separate 0.4.0 reserve ratification-authority finding.

#### PRF 0.4.0 remaining selected source rows

The PRF 0.4.0 Base profile's previously unstarted verifier, entitlement adapter, configuration executor, prepared-operation controller, and immutable representation rows have now been compared byte-for-byte with the reviewed PRF 0.4.2 source snapshot. Their source SHA-256 values match respectively: `48e1db5b…`, `5e1a1a6c…`, `184ad5b3…`, `4b316acf…`, and `c05440e2…`. This establishes source identity for these paths only; it does not qualify the 0.4.0 build, proof identity, selected constructor wiring, target-chain verifier behavior, or whole composition. These crosswalk rows are `IN_REVIEW`, not `PASS`.

The Base-selected SP1 verifier boundary was also read in the 0.4.0 source workspace against the `foundry.lock` pin `d3629729c3216eb51bd4859d027a8eb729399fa4`. The v6.1.0 wrapper checks the four-byte verifier selector, hashes public values with SHA-256 masked to the BN254 scalar-field width, decodes the exit code/VK root/nonce/proof, rejects nonzero exit and a mismatched VK root, and delegates the Groth16 check to the pinned verifier implementation. The Groth16 implementation rejects public inputs outside the scalar field and reverts unless the BN254 pairing precompile succeeds with output one; the wrapper includes the selected `programVKey` among the five pairing public inputs. On-disk source SHA-256 values in the isolated workspace are `SP1VerifierGroth16.sol` `48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`, `Groth16Verifier.sol` `01ab92508b9d56556ee247c7cb6b2ebd9c17835a4618896462b2a3a8708a50bf`, and `ISP1Verifier.sol` `9e918032a5aa799c1319b14b013154d6a40ca6e5f2267c9f540560abd7fd7689`. The adjacent adapter fixes the program VKey/ELF and public-values schema before calling `verifyProof`. This confirms the expected source-level verifier identity checks, not the correctness of the cryptographic implementation or a live Base deployment. The public profile still needs the deployed verifier address/runtime hash and precompile behavior checked against current chain state; no live verifier read is evidenced here. Test attribution correction: the selected 0.4.2 pin contains two real-proof integration tests importing v6.1.0: `test/PrfStatementAdmissionRealProof.t.sol` (SHA-256 `969d70b81abae4d93efe271b4099a6a1849200434793d96d55ef45c7bbb8f07f`) and `test/PrfSourceBoundEntitlementAdmissionRealProof.t.sol` (SHA-256 `0ca01b6acb366292e3e12f250ad693b55b43c1348736332e5a49d3b62dc3c66c`). These test sources were inspected, not executed in this review increment. They cover integration admission and proof/configuration mutations, but do not establish cryptographic audit, target-chain precompile behavior or deployed verifier identity. The earlier caveat overstated the version gap: only the upstream vendored V6 test targets v6.0.0; selected PRF integration tests target v6.1.0. These rows remain `IN_REVIEW`. The dependency directory is a git-submodule checkout that is not itself a JJ repository, so this review records the parent `foundry.lock` revision and verified source-file hashes rather than claiming a JJ working-copy status for the nested source.

The exact genesis-to-executor initialization path was also traced: `PrfChainInstanceGenesis` stores the supplied nonzero `initialConfigurationRoot`, while `SewConfigurationExecutor` initializes `currentConfigurationRoot` from that immutable value. `IPrfAuthority` exposes no configuration-root getter, so genesis cannot compare the supplied root to a separate live authority configuration state. The canonical instance root remains sealer-supplied and its derivation remains off-chain. This is a deployment binding requirement: approve and independently recompute the initial configuration root and canonical instance root before sealing. No separate source-level runtime bypass was established. The Genesis and executor rows remain `IN_REVIEW` pending selected constructor bindings, sealer provenance, deployment inputs and chain-state evidence.

#### PRF 0.4.2 local authority-transition enforcement trace

At exact PRF source commit `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, I traced `PrfLocalAuthorityAdapter`, `PrfEcdsaAuthorityTransitionValidator`, and `PrfChainInstanceGenesis` together. Transition mode can be enabled only by the immutable governor before genesis sealing and before any legacy mutation; it binds the adapter identity, genesis protocol root and initial authority root, policy root, and code-bearing validator. After genesis seals, each transition requires the current authority root and revision, advances the revision by exactly one, and commits chain ID, adapter, sealed instance root, predecessor/successor roots, policy root, ordered mutation list, and decision-preimage root. The validator checks an EIP-191 ECDSA signature over that commitment; the adapter then applies canonical ordered authorise/revoke/proof-mode mutations atomically and updates the authority root/revision. A failed mutation or downstream check reverts the full call.

No additional unprivileged transition bypass was identified in this bounded trace. The validator explicitly does not assess authority semantics: correctness still depends on the configured signing key, policy-v3 semantic process, approved mutation preimages, and governor custody. The 0.4.2 genesis checks the authority root again at sealing; that protection must not be projected onto the selected 0.4.0 Base source, whose separate seal-time drift finding remains above. Source SHA-256: adapter `d10e36e25ff9ea5072cced8e00ed1a074167a36bb919fb071a900c77b23e76f6`, validator `f7953b6a5714e93c85b1875ca68bcff2eae9da9ee2647f37218c94b0afcab322`, genesis `f3a5564a08da5e7fef68430c1c52f66857b3e90b2ad6685d463fea454b20dc10`. `PrfGenesis.t.sol` (SHA-256 `c2fa1c8b485dec040292820513f9b9848f47f4dd6da2a370b4acde4d5b84f409`) previously passed 10 tests but has no zero-root sealing regression; the selected local environment supplies zero as the chain-instance root and therefore cannot seal. `PrfAuthorityStateTransition.t.sol` (SHA-256 `c3fff3b03c023cae87884b6c4d3cb1f3d4621140b6d0427a2462f35d3351d9f5`) passed 9/9, and `PrfEcdsaAuthorityTransitionValidator.t.sol` (SHA-256 `072c784a017c64af461120730f0134d380893a41566b788969b8b12ec258aa88`) passed 4/4 in the exact-pin offline run. These suites cover attestation validity, binding, replay/predecessor and revision checks, mutation ordering/atomicity, and legacy mutation disablement; they do not qualify independent policy semantics or signer custody. Local EOA governance, exact signing-key custody, semantic qualification and canonical root derivation remain blockers, so these rows stay `IN_REVIEW`.

**Low — PRF 0.4.0 genesis does not recheck authority-state root before sealing.** The selected Base genesis constructor reads `authorityAdapter.authorityStateRoot()` and requires it to equal immutable `initialAuthorityStateRoot` (`src/core/PrfChainInstanceGenesis.sol:79–91`). However, the selected 0.4.0 `PrfLocalAuthorityAdapter` lets its governor change that root (`src/core/PrfLocalAuthorityAdapter.sol:175–180`), and `sealGenesis` checks only caller, one-time state, nonzero supplied instance root and runtime code hashes (`PrfChainInstanceGenesis.sol:110–143`). A governor can therefore change the authority root after genesis construction but before sealing; the sealer can then commit the canonical root using the constructor's original value while the live authority adapter reports another value. The 0.4.0 genesis test does not cover this ordering. The 0.4.2 source adds a seal-time root equality check and its `PrfGenesis.t.sol` adds a regression, but Base selects 0.4.0. This requires a privileged governance mutation and is not an unprivileged bypass or evidence of a deployed mismatch. Block sealing until the Base profile either selects a source with the seal-time check or the authority root is verified unchanged immediately before a reviewed rebuild; add the drift regression at the selected pin. Source SHA-256: genesis `f3659316392344fa7c1c2b5ab0850d484d3014a5e31e6ef792ab399ae77feb3e`, authority adapter `06108a1988363bcd56cd13dce5506e9b33b0e0f18c8e962083577ffa2775909a`, test `6080274a472c183a672aa4271c125a7c74d4822a6abee93f37d0b06e69292558`.

The 0.4.0 `PrfLocalAuthorityAdapter` is materially different from 0.4.2. The latter adds an opt-in authority-transition interface, genesis/policy/validator bindings, revisioned state transitions and disables legacy mutation paths after transition mode is enabled. The 0.4.0 adapter has only governor-gated legacy decision authorization, proof-mode authorization, revocation, and authority-root updates. That is consistent with its local compatibility role, but does not itself provide production governance; the production authority must be supplied and reviewed as an external composition. The exact Governor/Timelock call path, bootstrap authority and deployment bindings remain open.

#### SEW 0.1.2 remaining local core libraries and governance/token fixtures

At pinned source revision `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, I also inspected `SettingsValidationLibrary`, `EscrowDisputeLogic`, `DisputeInitializationLibrary`, `DisputeRaiseLibrary`, `StateManagementLibrary`, the local `ERC20Mock`, and the selected OpenZeppelin `TimelockController` source. The library paths enforce the configured basic bounds, derive dispute/appeal outcomes without mutating escrow storage, require config-bound dispute initialization to succeed, make incentive hooks non-fatal, and block repeated terminal-state transitions. For the state helper, authorization and state legality beyond terminal/PENDING checks must be enforced by the calling escrow contract; that remains part of full lifecycle review. The token fixture has unrestricted mint and burn and is test-only.

The source release has no `foundry.lock`; its `pnpm-lock.yaml` pins `@openzeppelin/contracts` 5.4.0, but this does not establish every Foundry library/submodule identity. The local core profile binds TimelockController with zero delay and one EOA as proposer/executor (admin is zero), so it is explicitly a local test topology and does not qualify production governance. The cited library coverage and dispute-differential tests were inspected but not rerun in this continuation. These seven contract rows are now `IN_REVIEW`, not passed; dependency provenance and composed authorization/lifecycle testing remain open.

#### SEW 0.2.0 full-appeal remaining source closure

I compared the 12 previously unreviewed full-appeal contract sources against the clean SEW 0.1.2 snapshot by SHA-256. Eleven selected paths are byte-identical to files already manually inspected for 0.1.2: the local token mock, SettingsValidationLibrary, escrow creation/dispute/settlement libraries, dispute initialization/raise/state libraries, escrow-vault accounting library, PaymentCalculationLibrary, and EscrowVault. The local token remains test-only. The remaining `ResolverIncentiveModuleV2BondLedger` differs in 0.2.0 and was reviewed directly: it scopes bond context and terms to chain, facade, escrow, workflow, round, depositor, escalator, asset and principal; forwards deposits to the exact-receipt BondLedger; checks position asset before pull claims; sorts resolver allocations; and relies on `ResolverIncentiveModule`'s deduplicated, capped (50) resolver records. Existing differential, unit, and fuzz test sources cover these paths, but were not run in this review increment.

The crosswalk records exact source-byte equality for the shared closure and separate source review for the changed bond facade. This does not transfer the full-appeal DRM/appeal semantics from 0.1.2. The clean 0.2.0 workspace has no `foundry.lock`, `lib/`, or `node_modules/` dependency tree. For a targeted test run I added ignored symlinks to the shared `forge-std` checkout and the installed OpenZeppelin 5.4.0 package matching the checked-in pnpm lock; `jj status` remained clean. `forge test --offline --skip HalmosEscrowProperties --match-path test/foundry/decentralized-resolution-module/AdminFacetZeroAddress.t.sol` compiled 186 files with Foundry 1.7.1 / solc 0.8.37 and passed 2/2 zero-address tests. The absent Halmos cheatcode source prevents running that file, and the package lock does not cover Forge Standard Library, but the selected source’s `scripts/fetch-foundry-deps.sh` pins forge-std at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`; the supplied checkout was not verified against that pin. Thus this is useful targeted behavior evidence, not proof that the complete source dependency closure was materialized at its pinned revisions. The selected `shared/timelock` source version and package integrity are pinned by `pnpm-lock.yaml`; profile-specific constructor/role state and target runtime remain open. These rows are `IN_REVIEW`, not passed.



#### SEW settlement-deadline module boundary

At the exact selected SEW 0.2.0 source commit `633baec2c951476483b5469e4d6f6e72f16a0463`, `EscrowSettlementLogic.computeResolutionExecution` first handles a zero or no-code module using the snapshotted global appeal window. For a coded module, it static-calls `getAppealDeadlineAndRound(workflowId, escrow)`; a reverted call or empty return uses that same fallback, a reported final round executes immediately, and a non-final zero deadline falls back to the global appeal window. `BaseEscrow._resolveDispute` uses the escrow's snapshotted resolution module and then stores a pending settlement with the resulting deadline; timed execution later requires the pending deadline and DISPUTED state, finalizes the module, then releases or refunds. The selected `DecentralizedResolutionModule.getAppealDeadlineAndRound` returns the expected `(uint256,uint8,bool)` tuple, so this trace found no defect in the selected composition. One integration edge remains: any successful nonempty but malformed module response is passed directly to `abi.decode` and reverts resolution rather than taking the documented fallback. Require ABI-compatible approved modules and add a malformed-return regression if nonstandard fallback modules are supported. This is a configuration liveness boundary, not an unprivileged bypass. `EscrowSettlementLogic.sol` SHA-256 `5d71820a146db541846f0ac3d3cd01cd4c31530ecddc748c3ad4bc7cebd63a6a`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; `SettlementLogicEquivalence.t.sol` `9deae42c358fd64d1f8c65f767adacf76db152a0fce7a620752007cd064e7ea4`. Test source was inspected, not run; it covers empty/reverted/non-module and canonical tuple paths, not malformed nonempty response data. The same settlement-library bytes are selected in SEW 0.1.2 local and Base profiles; this narrow library behavior transfers by source hash, while their separate deployed module/configuration scopes remain open.

#### SEW 0.2.0 appeal and bond unit tests

Using the exact 0.2.0 source parent and temporary ignored dependency symlinks, `forge test --offline --skip HalmosEscrowProperties --match-path 'test/foundry/decentralized-resolution-module/*.unit.t.sol' --summary` compiled the four selected unit files with Foundry 1.7.1 / solc 0.8.37 and passed **37/37 tests**: appeal bond distribution (8), recording (10), rounding (5, including 256 fuzz runs), and escalation-depth histogram (14). Foundry emitted compiler warnings from the shared `forge-std` checkout; no test failed. This is a focused unit result and does not cover the 43 invariant-bearing files or the full appeal lifecycle. The SEW package lock does not cover `forge-std`, but the selected source’s fetch script pins it at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`; the shared copy used in this run was not verified against that commit.

The selected `config/sew-core-full-appeal/local.plan.v1.json` explicitly excludes `kleros-round-2`, yield, staking/slashing, and PRF assurance. The plan and rehearsal instead exercise the local-token BondLedger appeal path between the configured Sew resolver rounds. In `EscrowAppealEnabled._appealDispute`, the caller must be both operator and funder and the refund recipient must equal that operator; ERC-20 bonds are pulled with a received-balance delta check, then the net bond is sent through `BondCollector` to the configured incentive module. The transition is quote-root checked before the resolver round advances. The Kleros quote/cost/prepared-handoff/create-dispute/commit sequence is conditional on `newLevel == 2`; it is outside this selected local composition and is not qualified by its successful rehearsal or 37 unit tests. The configured zero protocol-fee rate also means the local rehearsal does not demonstrate fee-recipient claim behavior. These are explicit scope limits, not findings against the excluded integration.

#### SEW 0.2.0 DRM/admin-facet storage layout comparison

At source revision `633baec2c951476483b5469e4d6f6e72f16a0463`, `forge inspect ... storageLayout` compiled both `DecentralizedResolutionModule` and `DRMAdminFacet` with Foundry 1.7.1 / Solidity 0.8.37 and returned an identical 46-slot common prefix (including packed slot/offset layout). The only module-only item is `_adminFacetSet` at slot 58. The exact SEW 0.2.0 and 0.1.2 pnpm lockfiles are byte-identical (`682550e1120324537bb5a73342999b65f7d45d3efe1a9c7aa7c8c57471a7ce6f`), and both pin OpenZeppelin Contracts 5.4.0 with the same package integrity. The v0.2.0 workspace has no installed node_modules, so the layout inspection explicitly remapped imports to that lock-matching installed 5.4.0 package in the v0.1.2 workspace. Output was written under `/tmp`; no pinned source workspace files were changed. This proves the current layout under the declared dependency version, but does not replace a checked-in layout regression test. The no-code facet-rotation finding remains open.

**Low — SEW DRM accepts a no-code admin facet on rotation.** At the selected SEW 0.2.0 source, `DecentralizedResolutionModule.setAdminFacet` requires a nonzero address and, after initial bootstrap, `ROLE_TIMELOCK`; it does not require `newFacet.code.length > 0`. Its admin entry points delegatecall the configured facet and return the delegatecall's result. The timelock can therefore rotate the facet to an EOA. A later call to an admin stub then delegatecalls an address with no code, which succeeds with empty return data and silently performs no administration. Exact-source testing confirmed a nonzero EOA rotation succeeds; the existing `AdminFacetZeroAddress.t.sol` covers zero-address bootstrap/rotation only. This is a governance liveness and configuration-integrity defect requiring an authorized bad rotation, not an unprivileged takeover or evidence of deployed impact. Reject no-code facet addresses (and consider an interface/compatibility check) and add a regression asserting both rotation rejection and admin-call behavior. The same class is present in selected SEW 0.1.0 source; only SEW 0.2.0 full-appeal selects `DRMAdminFacet` as part of its intended graph. Exact selected source: `DecentralizedResolutionModule.sol` at `633baec2c951476483b5469e4d6f6e72f16a0463`; the crosswalk records the confirmed probe and exact-source test evidence.

The selected SEW 0.2.0 local bootstrap sets the intended facet: the hash-verified deployment record `deployments/sew-full-appeal-local-20261031-r9.deployment.json` maps DRM `0x9a9f2ccfde556a7e9ff0848998aa4a0cfd8863ae` and the pinned `DRMAdminFacet` artifact `0x959922be3caee4b8cd9a407cc3ac1c251c2007b1` (runtime-bytecode SHA-256 `8a61e568e3bba76890af084b240667a7ff689d552891a21c5b4acb931d5235ab`). The `drm-set-admin-facet` bootstrap action is receipt-verified; its signed calldata decodes to `setAdminFacet(address)` with that facet address. This establishes intended local configuration only; it does not remove the authorized no-code rotation risk or qualify another profile.

#### SEW 0.2.0 BondLedger terminal transition source continuation

At exact source `633baec2c951476483b5469e4d6f6e72f16a0463`, I traced bond opening, settlement, forfeiture and claim code in `BondLedger`. Opening requires the authorized caller, nonzero terms hash and exact ERC-20 receipt (or exact ETH payment); it records that opening operator and tracks its pending-position count. Only that same operator may settle a pending position. A settlement requires a nonzero cause root and 1–50 nonzero, strictly recipient-sorted allocations summing exactly to principal; state, allocation storage, distribution root and cause data update in the same transaction. Refund and resolver claims clear recipient-specific balances before SafeERC20/native payout under `nonReentrant`; permissionless `claim` can trigger only the named recipient payout. `FORFEIT` intentionally records value in `forfeitedBondReserve` and creates no claim; its owner disposition remains required as described above. The exact `BondLedger.t.sol` and selected-facade `BondLedgerDifferential.t.sol` suites passed 25/25 and 11/11, respectively, on 2026-11-21. The passing suites cover opening, settlement, claims, normal forfeiture and conservation; neither asserts `BondStatus.FORFEITED` nor provides a per-position settlement-kind query. This targeted path review found no new custody/lifecycle bypass; the API/monitoring ambiguity, full cross-module and asset-policy review remain open. Source SHA-256: ledger `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`; unit test `6f7cc7a2aaea0dd966c6edf5cae4fb4db0e0ba73a034c68ffd07c4bc078a3189`; differential test `957c1468077c95f43dbc878ba431a363eccb609369a5ca6e9d0a98dfc3c964fb`.

#### SEW 0.2.0 bond-token payout compatibility boundary

At the same pinned source commit, `BondLedger.postBond` verifies the ledger's balance increase equals the requested ERC-20 principal (`contracts/shared/BondLedger.sol:81–83`). In contrast, `_claim` uses `SafeERC20.safeTransfer` and clears the full nominal claim without checking the recipient's balance delta (`contracts/shared/BondLedger.sol:191–200`). `BondTokenRegistry.queueAddAcceptedBondToken` permits any address and only delays activation by seven days (`contracts/modules/decentralized-resolution-module/bond/BondTokenRegistry.sol:72–84`); it does not inspect token code, transfer semantics, or upgrade/admin controls. Therefore a fee-on-transfer or behavior-changing token can satisfy deposit receipt yet deliver less than the nominal claim, while the claim is fully consumed. The checked-in `BondLedger.t.sol` covers ordinary token payouts and fee deducted before posting, but no outbound-fee-token claim case was identified in that unit file. This is a low-severity production asset-eligibility/control requirement, not an active local-profile loss: `sew/test-token` is an ERC20Mock in the local configuration. Before production, document and enforce a reviewed compatible-token policy, including treatment of upgradeable or administratively mutable assets; alternatively add recipient-delta enforcement if nominal recipient receipt is a protocol invariant. Exact source SHA-256: BondLedger `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`, BondTokenRegistry `f18771da7e82a7ee4a937c1d742df0a8964dbfb3c37b1c45221784f5a81420a2`, and BondLedger unit test `6f7cc7a2aaea0dd966c6edf5cae4fb4db0e0ba73a034c68ffd07c4bc078a3189`.

Composition trace confirms this registry is the production asset-policy boundary: `DecentralizedResolutionModule._bondAsset` selects the configured fixed bond asset or decodes the escrow asset, substitutes `BondTokenRegistry.defaultBondToken()` for an unaccepted escrow asset, and passes the result to the BondLedger-backed incentive facade. The facade applies its per-workflow payout-token check before ERC-20 custody; BondLedger records the actual asset and pays claims in that asset. The registry does not validate code or token behavior at queue or activation, and its delayed governance process does not supply that validation. The local environment selects ERC20Mock as the default, and its bootstrap wires the registry into the DRM; these local bindings do not qualify a production token allowlist or the safety of an externally administered token.

### Low — SEW 0.2.0 unused BondCollector ETH entrypoint can subsidize an underfunded call

At selected SEW 0.2.0 source `633baec2c951476483b5469e4d6f6e72f16a0463`, `BondCollector._collectETHBond` initializes `ethToSend` to `bondAmount` and only changes it when `msg.value > bondAmount`; it does not reject `msg.value < bondAmount`. An authorized `ROLE_ESCROW_CONTRACT` caller can therefore request a larger bond than it supplied, and if the collector holds ETH from an earlier overpayment, the incentive module receives that pooled ETH. This is an authorized integration/accounting risk, not an unprivileged call: `collectBond` is role-gated. The selected `EscrowVault` path in this release does not call `BondCollector.collectBond` for ETH bonds; `EscrowAppealEnabled` uses `BondHandlingLibrary.handleETHBond` to call the incentive module directly, so no configured user-operation route to this condition was identified. Add an explicit `msg.value >= bondAmount` check (and define whether excess is refunded or recoverable) and a regression for underpayment against a pre-funded collector. The inspected `BondCollector.t.sol` covers exact and excess value but no underpayment case; neither source tests nor this path were run. Exact-pin call-site scan of the entire `contracts/` source tree found no production invocation of `BondCollector.collectBond`: the selected `EscrowAppealEnabled` native-ETH branch calls `BondHandlingLibrary.handleETHBond` directly, and its ERC-20 branch uses only `approveBondSpender`/`resetBondSpender`. The only `collectBond` call sites in the checkout are the function definition and isolated tests. This limits the finding to a dormant, role-gated API hazard under the selected composition; remove/disable the unused ETH branch or guard it before any future caller is introduced. Exact hashes: `BondCollector.sol` `c955c7a1a56e734bd2f07840c548a968d2c7c9acb9e413382f6d31eac8652737`; `BondHandlingLibrary.sol` `05c964660355cbb91235cf6ad872ce9c3294a32462cf7f4c85a1087c625cda4f`; `EscrowAppealEnabled.sol` `b1b0773d550ce04df6e1e91ad37973d888dc11194af95abd47de2f2bd656753f`; test `BondCollector.t.sol` `8f385447a838f63b3827c2b3c809d294ee49482466d8f20c3b02d3d35c0f6498`.

### Low — SEW 0.2.0 timelock can bypass the bond-token allowlist by clearing its registry

At exact selected source `633baec2c951476483b5469e4d6f6e72f16a0463`, `DRMAdminFacet.setBondTokenRegistry` is timelock-gated but accepts `address(0)` and replaces the global registry pointer without a nonzero/code check or a separate slow-lane delay (`DRMAdminFacet.sol`, SHA-256 `fc05dddf6b740a44883562a9e9727af1846d787f79b61041a6fdcf59299fd7d8`). In the selected module's fallback bond-asset path, `_bondAsset` checks `isAccepted` and selects the registry default only when the pointer is nonzero; when it is zero, it returns the escrow token directly (`DecentralizedResolutionModule.sol`, SHA-256 `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`). The selected constructor's initial resolution config has `bondAssetFixed == false` by default and enables escalation costs, so unless a later config changes that flag, clearing the registry lets subsequent appeal quotes use any escrow token without passing the accepted-token check. The quote root commits the selected bond asset, so the caller must obtain a fresh quote after the change; it does not enforce registry presence or preserve the allowlist. This requires a timelock action and is a privileged asset-policy bypass, not an unprivileged exploit. The checked-in local full-appeal plan deploys a BondTokenRegistry, binds it through `drm-set-bond-token-registry`, and verifies the binding; that proves the intended initial local configuration, not protection against a later timelock change. Separately, the allowlist applies only when `ResolutionConfig.bondAssetFixed` is false: `_bondAsset` returns the configured fixed bond token without consulting the registry, and Timelock-only `publishResolutionConfig` stores that flag/token without checking acceptance. The selected constructor config leaves the flag false and the local plan does not evidence fixed mode, so this is a conditional governance policy exception, not current use. `BondTokenWhitelist.t.sol` does not cover fixed mode or reject an unaccepted fixed token (SHA-256 `7304e1776e8ac555958700f6341b64f809071354524adfd1d19b2fc46d3f12ee`). Decide whether fixed mode is an approved exception or must also enforce registry acceptance; bind the fixed token identity in the governance review. Require a nonzero code-bearing registry whenever `bondAssetFixed` is false, or make an explicit versioned policy change that safely disables fallback, and add a regression for clearing the registry. No tests were run for this source trace.

#### SEW 0.2.0 optional staking pointer and selected profile scope

At the same exact source pin, `DRMAdminFacet.setStakingModule` is timelock-gated and stores the address without checking code. `DecentralizedResolutionModule` skips stake enforcement when the pointer is zero; with a nonzero pointer, initial resolver assignment makes an uncaught `IStakingModule.getMaxEscrowPerCase` call, so a no-code binding reverts assignment. The selected full-appeal plan does not deploy or configure a staking module, and the constructor leaves this pointer zero. This is therefore an explicit un-staked composition boundary, not an active no-code dependency defect. If a future plan enables staking or treats bonded resolver stake as a safety property, require and verify the module identity/code before setting the pointer, and include this boundary in the plan's authority/configuration review. No tests were run for this source trace.

### Low — BondTokenRegistry can remove a newly selected default token

At the exact SEW 0.2.0 source `633baec2c951476483b5469e4d6f6e72f16a0463`, whitelist removal and default-token selection use independent pending records. `queueRemoveAcceptedBondToken` checks that a token is not the current default only when removal is queued (`BondTokenRegistry.sol:86-99`). Separately, `queueSetDefaultBondToken` permits any currently accepted token (`:132-142`). Neither activation rechecks the other record's state: `activateDefaultBondToken` sets the pointer without verifying current acceptance (`:144-157`), and `activateBondTokenWhitelistChange` removes the token without ensuring it is still not the default (`:101-129`). Therefore, with accepted tokens A and B and current default A, governance can queue removal of B and selection of B as default in parallel, wait both seven-day delays, then activate both changes. The resulting state has `defaultBondToken == B` and `isAccepted(B) == false`.

When a selected per-escrow resolution configuration uses registry fallback (`bondAssetFixed == false`), `_bondAsset` uses the default whenever the escrow's token is unaccepted (`DecentralizedResolutionModule.sol:975-982`). The constructor's active resolution config enables escalation bonds and leaves `bondAssetFixed` false; config version zero resolves to the active config (`DRMStorageBase.sol:125-132`). Escrow creation rejects a zero token but does not enforce the bond-token registry (`EscrowCreationLogic.sol:72-76`). Thus, after the contradictory queue sequence, an escrow using an unaccepted ERC-20 can receive a quote whose fallback bond asset is the now-unaccepted default. This leaves the registry default outside its accepted set, and the quote can conflict with the incentive facade's per-dispute single-payout-token policy. The governance sequence requires two delayed, authorized timelock actions; this is a Low governance-state integrity and appeal-liveness finding, not an unprivileged bypass. Revalidate acceptance at default activation and reject removal if the token is the current default at removal activation; consider preventing contradictory pending actions. `BondTokenWhitelist.t.sol:test_CannotRemoveDefaultToken` checks only direct removal of the current default and does not cover the cross-queue sequence. A temporary exact-pin regression (test SHA-256 `eb6cdaa62024c28d7765fcf36d0c36303644a7b4e643fc524cd92d4d3e76c00a`) passed 1/1 (Foundry 1.7.1 / solc 0.8.37), confirming an unaccepted token can remain the default and be quoted for an unaccepted escrow token. That test did not execute the appeal. Source SHA-256 `f18771da7e82a7ee4a937c1d742df0a8964dbfb3c37b1c45221784f5a81420a2`; checked-in test SHA-256 `7304e1776e8ac555958700f6341b64f809071354524adfd1d19b2fc46d3f12ee`.

A second temporary exact-pin regression exercised the complete selected BondLedger-backed facade path. It bound the invalid default through the quote, then confirmed appeal submission reverted with `InvalidPayoutToken(escrowToken, fallbackBondToken)` when the facade enforced the escrow token already recorded at dispute opening. The revert rolled back token transfers and bond posting; no out-of-registry appeal bond was retained. The test passed 1/1 with Foundry 1.7.1 / solc 0.8.37 at pin `633baec2c951476483b5469e4d6f6e72f16a0463` (temporary test SHA-256 `c6545b66eed0ca24d77a5ac93961a0c35b6e8d5f92d3e031e24ae7bd7738ee43`). OpenZeppelin 5.4.0 matched the package lock; Forge Standard Library came from the review symlink and was not independently requalified. The test was removed and the source workspace is clean. This confirms the practical impact is appeal liveness for an unsupported escrow asset under fallback, rather than successful collection of a token outside the accepted set. Exact-dependency confirmation (2026-11-23): the checked-in `BondTokenWhitelist.t.sol` suite passed 13/13 and a temporary selected-facade composition regression passed 1/1 under Foundry 1.7.1 / solc 0.8.37, exact Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` (`Test.sol` SHA-256 `6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`), and lock-matching OpenZeppelin 5.4.0. The composition test SHA-256 is `22955e43eb5ab541c911d5ce5934fd01104411bbd453cefe7676791d8150e118`; it queued removal of B and selection of B as default, activated both, verified B was no longer accepted yet remained the default, and confirmed the selected facade rejected the appeal with rollback: no fallback-token transfer and no BondLedger position remained. This strengthens the earlier unpinned-Forge-Std evidence; it does not establish an unauthorized transfer or active deployment exposure. The checked-in suite hash is `7304e1776e8ac555958700f6341b64f809071354524adfd1d19b2fc46d3f12ee`; it covers ordinary whitelist/default behavior but not this cross-queue chronology. Separate `bondAssetFixed` mode bypasses registry acceptance entirely and remains a distinct governance policy exception recorded below.

#### SEW 0.2.0 BondLedger custody and payout-token compatibility trace

At the same exact pin, `BondLedger.postBond` requires a nonzero terms hash and, for ERC-20 assets, checks that its own balance increases by exactly the principal. It records the authorized caller as the position operator and increments that operator's pending-position count. `settleBond` is restricted to that operator, requires 1–50 strictly recipient-sorted nonzero allocations whose sum equals the posted principal, records pull claims, and decrements the pending-position count. `claim` is permissionless but pays only the named recipient; it clears that recipient's claim before calling SafeERC20, with `nonReentrant` protection. A failed token transfer reverts the whole transaction and restores the claim, but a token that reports success while delivering less than the requested amount is not caught by a recipient-balance check. If a token changes transfer behavior or rebases after posting, a claim can therefore deliver less than its recorded liability while consuming the claim. The registry's delayed allowlist accepts arbitrary addresses and does not inspect token behavior, so production plans must restrict it to reviewed, compatible assets and monitor upgradeable token controls. The selected local plan uses its ERC20Mock; this trace does not establish an active local loss or an issue with the intended standard USDC asset. `BondLedger.t.sol` checks exact receipt/operator binding and a standard-token claim, but the inspected claim case does not cover fee-on-transfer or post-deposit token behavior (source SHA-256 `6f7cc7a2aaea0dd966c6edf5cae4fb4db0e0ba73a034c68ffd07c4bc078a3189`). Ledger source SHA-256 `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`; source/tests were inspected, not run.

#### SEW 0.2.0 Kleros handoff is outside the selected deployment scope; evidence events need review before selection

The SEW 0.2.0 local profile does not select or deploy `KlerosArbitrableProxy`; the configured core README explicitly excludes Kleros, and the selected crosswalk has no Kleros artifact row. I inspected the exact pinned package source as a conditional integration check. `KlerosArbitrableProxy` (`contracts/arbitration/KlerosArbitrableProxy.sol`, SHA-256 `44449b4d64e1aee39b8a38e59f1327b9ba3e8ac44c8cd8b40f518480f86609b9`) exposes `submitEvidence`, but lines 73-78 and 187-193 emit only the custom `EvidenceSubmitted(workflowId, klerosDisputeId, submitter, evidence)` event. The contract does not emit ERC-1497 `Evidence` or `Dispute` events (nor `MetaEvidence`); ERC-1497 defines these events as the standard link from evidence to the arbitrator/dispute and evidence group ([ERC-1497 specification](https://github.com/kleros/erc-792/blob/master/docs/erc-1497.rst)). Unless the chosen Kleros UI/indexer explicitly consumes this custom event, submitted evidence will not be discoverable through the standard event path. Treat this as a conditional integration blocker if Kleros is added to a deployment, not a finding against the currently selected local composition. No Kleros-specific integration test or UI/indexer compatibility evidence is present in this review increment; tests were not run.

#### SEW 0.2.0 appeal fee-recipient reachability check

At the exact source revision `633baec2c951476483b5469e4d6f6e72f16a0463`, I traced fee-recipient initialization and mutation through `EscrowVault`, `EscrowConfiguration`, `EscrowCreation`, `EscrowCreationLogic`, `EscrowAppealEnabled`, and `EscrowAccounting`. The constructor rejects a zero `feeAddress`; `setFeeRecipient` also rejects zero; `setAppealBondProtocolFeeBps` rejects a positive rate if the global recipient is zero; and escrow creation snapshots the current global recipient into `appealBondFeeRecipients[workflowId]`. No setter for the per-workflow appeal recipient exists. Therefore the suspected route that credits appeal fees to the zero address is not reachable through these selected contracts. Fee claims require `recipient == msg.sender`, which also makes a zero-address ledger entry unclaimable, but the validated initialization and mutation paths prevent such an entry. This is a targeted reachability conclusion, not a full appeal lifecycle proof; exact-pinned source tests and dependency reproduction remain open.

#### SEW 0.2.0 appeal payment and rollback path continuation

At exact source `633baec2c951476483b5469e4d6f6e72f16a0463`, I traced `EscrowAppealEnabled._appealDispute` and `BondHandlingLibrary`. Both public appeal entry points are non-reentrant. The internal route binds operator, funder and refund recipient to the caller, recomputes the appeal quote and (for Kleros) current arbitration cost, checks the aggregate ETH minimum, and balance-delta checks ERC-20 bond pulls. It records fees and excess ETH as pull liabilities; only the net `bondToRecord` is forwarded to the incentive module on the native-ETH path. Resolver/Kleros preparation, dispute creation, commit and escrow resolver update execute in one transaction; a failed external handoff reverts prior state and transfers. This targeted path trace did not establish a new payment or partial-transition defect. It does not replace end-to-end invariant review for token behavior, fee liabilities, incentive-module accounting or Kleros integrations, which remain open.

The eligibility path is also bounded at the exact selected source: `EscrowDisputeLogic.computeEscalation` requires `DISPUTED`, a participant caller, an appealable module quote and a nonzero successor resolver. For a prior `RELEASE`, only the sender may appeal; for `CANCEL`, only the recipient may appeal. `EscrowAppealEnabled._validateAndPrepareEscalation` clears a pending settlement before this computation, but any subsequent failure reverts the entire transaction and restores that pending state; a successful transition advances the resolver round. This rules out a persistent pending-settlement deletion by an invalid appeal call in the inspected path. It is a targeted reachability conclusion, not a replacement for the still-open full lifecycle and invariant review.

#### SEW 0.2.0 ETH bond overpayment reachability check

At the same exact source pin, the low-level `BondCollector.collectBond` API accepts excess ETH and retains the excess in collector custody; `BondCollector.t.sol` explicitly tests that behavior and timelock-only recovery. The selected user-facing path through `EscrowAppealEnabled` does not expose that condition: it requires `msg.value >= bondValue + klerosCost`, passes the bond amount to the ETH bond handler, and books any value above that sum as a pull refund to the original caller. For native ETH, the handler calls `incentiveMod.recordAppealBond` with only `bondToRecord`; the `BondCollector` is only used on the ERC-20 path. Therefore the collector’s excess-ETH behavior is not reachable through this selected escalation path. This is a targeted reachability result, not a standalone API audit; full composed bond lifecycle and deployment-role review remain open.

#### SEW Base Sepolia 0.1.2 source reuse and testnet-specific open scope

The Base Sepolia standalone-core candidate pins the same clean SEW source commit `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` as the reviewed local-core package. Its previously `NOT_STARTED` shared Timelock and seven library rows now carry the exact-source review evidence above; the source paths are the same release, so the source-level observations transfer. The Base profile remains a separate blocked scope: its deployment constructor/role/asset bindings, live code/runtime observations, governance ownership/vote state, testnet operation plan, and current external contract implementation/admin state must be checked independently. Local fixture or zero-delay configuration evidence is not applied to Base.

#### SEW Monad 0.1.1 exact-source continuation

The selected source commit is available as the parent revision `6138a9fddf953cd5f651f6367c35cc9410592fd7` in the isolated JJ source workspace `agent-c-3/sew-pro-87-source`. Its current working copy has generated `node_modules`/`out-halmos` changes but no tracked contract-source delta relative to that parent; I left it untouched and read the pinned parent source. Five selected contract paths (`EscrowVaultAccountingLibrary`, `ModuleSnapshotRegistry`, `EscrowCreationPolicy`, `DefaultResolutionModule`, `DefaultReleaseStrategy`) are byte-identical to the reviewed SEW 0.1.2 source. `EscrowVault` differs materially: 0.1.1 inherits `BaseEscrow`; 0.1.2 inherits `EscrowAppealEnabled`. This profile therefore does not provide the expanded appeal feature set, and the 0.1.2 review cannot qualify its inherited core state machine.

A targeted `forge test --match-path test/foundry/core/BaseEscrowComprehensive.t.sol -vv` attempt failed at compilation because `lib/forge-std/src/Test.sol`, `Script.sol`, `StdJson.sol`, and other Forge Standard Library sources are absent. The package has no `foundry.lock` or vendored `lib/` checkout, so exact source-test dependency reproduction remains blocked. Separately, source/artifact content correspondence is established: the source workspace has no JJ tree diff from the selected commit; all seven selected artifact files and embedded primary-source hashes match the exact pinned Solidity/dependency bytes; and the recorded two independent build roots match. The profile/manifest still records `commitOverride: true` / `commitSource: env`, so the commit field is not self-derived from the checkout; this remains a provenance limitation, not evidence of source-byte mismatch. No Monad testnet or mainnet qualification is inferred from source inspection or historical rehearsal files.

A further exact-pin check traced the default-resolution (no custom resolver) path through `EscrowDisputeLogic.computeDisputeOpening`, `DefaultResolutionModule.getDisputeResolver`, and `BaseEscrow._isAuthorizedDisputeResolver`. At dispute opening, the module's current resolver is written to the escrow's `disputeResolver`; while that dispute is active, authorization compares the caller only to the escrow-local resolver. A later `DefaultResolutionModule.setResolver` therefore does not replace the active dispute's resolver; the explicit escalation path updates the escrow-local resolver when a new round succeeds. The custom-resolver branch instead checks the escrow's configured `customResolver` directly, and this release rejects appeals for custom-resolver escrows. The inspected routes therefore do not show module-level resolver rotation taking over an open dispute. This does not qualify the module's EOA/code identity, role handoff, or live testnet resolver. Exact source SHA-256: `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`, `EscrowDisputeLogic.sol` `0a6e893baf3f4157953c0ea8ead6c0334d1f1d50269aa31d1c631e95f199b99b`, and `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`.

The current external-source check on 2026-11-18 found that Circle's [official Monad announcement](https://www.circle.com/blog/now-available-usdc-cctp-wallets-and-contracts-on-monad) lists the profile's USDC testnet address (`0x534b2f3A21130d7a60830c2Df862319e593943A3`), and [Monad's official testnet page](https://docs.monad.xyz/developer-essentials/testnet) records a reset from genesis on 2025-12-16. These sources corroborate the candidate token/network identity, but do not verify its present on-chain code, proxy/admin state, balances, or the profile's signer. The profile observations remain dated 2026-10-27. A read-only RPC request from this review environment could not resolve `testnet-rpc.monad.xyz`; current chain-state qualification therefore remains open, and the candidate stays unapproved and non-executable.

Current-state recheck (2026-11-20): a direct read-only JSON-RPC `eth_chainId` request to `https://testnet-rpc.monad.xyz` again failed before HTTP connection because this environment could not resolve the hostname (`curl: (6) Could not resolve host`). This confirms only an environment/network limitation; it is not evidence about endpoint health or chain state. No on-chain observation is refreshed, and the 2026-10-27 block-pinned observations remain historical. Obtain current code, proxy/admin, token-role, balance, allowance, and signer reads from an independently reachable Monad testnet RPC or explorer before candidate use.

Crosswalk completeness correction: `standalone-profile.v1.json` lists the Circle USDC address under `externalDependencies`, but the Monad profile's crosswalk previously had no external-dependency entry. I added it as `BLOCKED` with the observation block/hash and runtime hash above, while leaving source repository/release/commit unresolved. This is an inventory correction; it does not upgrade the historical observation to a source review or current chain qualification.

The selected source closure was inspected at the exact revision. `EscrowVault` inherits `BaseEscrow` and exposes `partialRelease`; the inherited release path books a pull claim, while `withdrawEscrow` performs the token transfer. `partialRelease` checks the escrow remains pending, rejects yield-backed escrows and zero/over-remaining amounts, consults the snapshotted release strategy, increments `amountReleased`, and books the released amount as a recipient pull claim. It transitions to `RELEASED` only when cumulative releases equal the post-fee amount; otherwise the workflow remains pending and may be partially released again. The configured operation list includes `release` but omits both `partialRelease` and `withdrawEscrow`. This leaves partial-release behavior and the actual user payout path outside the stated operation/rehearsal matrix. Treat this as a low-severity assurance gap: add those paths to the qualification matrix (or explicitly document why they are unavailable) and rehearse their complete lifecycle before enabling the profile. It is not a demonstrated contract exploit. Evidence: exact `EscrowVault.sol` at SEW source `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `BaseEscrow.sol` and `EscrowAccounting.sol` inherited from the same source revision, and `config/sew-core-monad/standalone-profile.v1.json`.

The exact 0.1.1 pull-claim implementation was traced beyond the entry-point listing: `EscrowAccounting.withdrawEscrow` checks the caller-specific claim, allows `PENDING` to support partial-release claims, clears the claim and aggregate liability before transferring, and routes through `EscrowVault._transferTokens` using SafeERC20 under `nonReentrant`. `partialRelease` immediately credits the recipient claim while leaving the workflow PENDING unless cumulative releases reach the post-fee amount; therefore the recipient can withdraw before terminal settlement. At exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, the checked-in `PartialRelease.t.sol` passed 16/16 and `WithdrawEscrow.t.sol` passed 6/6 using Foundry 1.7.1 / solc 0.8.37. They cover chunked releases, partial release followed by cancellation, withdrawal while pending, post-release payout and no-claim rejection. The checked-in suites do not cover partial release followed by dispute and terminal resolution/refund plus claim withdrawal. Temporary exact-pin regressions added on 2026-11-22 now exercise both release and refund branches, as detailed in the two following regression notes. This closes that bounded test gap but not the profile operation/rehearsal matrix omission; it does not establish a contract exploit or qualify runtime behavior. OpenZeppelin 5.4.0 matches the selected lockfile; the shared Forge Standard Library revision is not independently pinned. Source SHA-256: `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`, `EscrowAccounting.sol` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`, `EscrowVault.sol` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`, `PartialRelease.t.sol` `7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`, and `WithdrawEscrow.t.sol` `7a9cd5fd49384df2ba30be253c82508f6c751c36a6ff349f54c09ffa264b3011`. The 2026-11-22 temporary regressions now cover both terminal branches for this selected default-module/standard-token case. The profile operation/rehearsal scope remains unresolved.

Additional source-level readiness details: the selected `DefaultResolutionModule` constructor/setter reject a zero resolver but do not require code; the profile's recorded resolver observation has zero code bytes and no approved resolver identity. `EscrowCreationPolicy` defaults `resolverMustBeContract` to true for custom resolvers, but that does not qualify the module's default resolver. The profile must resolve whether the default resolver is intended to be an EOA or contract and ensure that the policy and deployed address match. This is a choice requiring explicit approval, not a blanket code requirement: the exact `BaseEscrowComprehensive.t.sol` setup uses `address(0x1234)` as the default resolver, and its dispute resolver release/cancel cases call the vault successfully from that address. `DisputeInitializationLibrary.callResolverCallback` skips code-less resolvers. Thus a contract-specific approval should require code/interface checks, while an approved EOA needs named signer/custody and callback expectations. Test source SHA-256 `8cf3ba8ad5dce44e1030f337854413dff74040f0e6cb368cd106299b6f8b8581`; it was inspected, not run in this continuation. `ModuleSnapshotRegistry` enforces a seven-day queue/activation delay for module changes and checks code on queued modules, while `registerEscrowContract` checks nonzero address and authority but not code. That permits an authorized administrator to register an EOA or wrong contract, which can leave the intended escrow without registered module configuration; however, registration is not one-shot, and the inherited `AccessControl` admin can revoke the erroneous role and register the correct address. I therefore treat this as a deployment binding/preflight control, not a separate irreversible source defect. The source supports yield-module extension even though this candidate does not deploy one; the profile's yield exclusion is therefore a current composition boundary, not a permanent on-chain prohibition.

The selected Timelock source is OpenZeppelin Contracts 5.4.0, pinned by the SEW `pnpm-lock.yaml` integrity `sha512-eCYgWnLg6WO+X52I16TZt8uEjbtdkgLC0SUX/xnAksjjrQI4Xfn4iBRoI5j55dmlOhDv1Y7BoR3cU7e3WWhC6A==` and corroborated against the same integrity-installed package in the 0.1.2 workspace. I rechecked the exact [OpenZeppelin 5.4.0 source](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.4.0/contracts/governance/TimelockController.sol): it grants `DEFAULT_ADMIN_ROLE` to itself and to a configured nonzero admin, gives each proposer `CANCELLER_ROLE`, treats `EXECUTOR_ROLE` on address zero as open execution, enforces `delay >= getMinDelay()` when scheduling, and allows delay changes only through a self-targeted timelock call. The selected full-appeal local plan uses zero delay, one EOA as proposer and executor, and zero admin. This is a local-only topology with no enforced waiting interval; it does not establish production governance. The 0.1.2/Base and Monad candidate identities remain unresolved and broadcast disabled. For Monad, the selected source pin is the full JJ commit `6138a9fddf953cd5f651f6367c35cc9410592fd7`; `jj --ignore-working-copy diff --summary --from <pin> --to @` in its source workspace is empty. The artifact provenance/manifest does set `commitOverride: true` and `commitSource: env`, so the source identity string itself is not derived from the checkout. However, the crosswalk hashes for all seven selected artifact files match, and each artifact's embedded primary-source Keccak hash matches the source at that pin (with OpenZeppelin 5.4.0 bytes from the lock-integrity-matched package). The recorded artifact replay reports two independent builds with identical bundle root `1fc49898…`. This establishes source/artifact content correspondence and reproducible bundle output, while the environment-derived commit field remains a provenance weakness rather than evidence of a source mismatch. The package pnpm lock pins OpenZeppelin 5.4.0; it has no `foundry.lock`, and the selected `scripts/fetch-foundry-deps.sh` pins forge-std at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, although the test checkout was not verified against that pin. The candidate USDC observation, governance actors, signer context, full bootstrap MON budget, independent sign-off and live Monad preflight remain blockers. A local rehearsal using chain ID 10143 is not public testnet evidence.

#### PRF 0.4.2 source-bound entitlement commitment cross-check

I compared the candidate coprocessor implementation at source change `18b477b6408f701cafb127072d327c3fc1c52819` (`core/src/source_bound_entitlement.rs`) with the EVM package at source commit `0dad4c2790a60ecca9a41c5d518f99522eab94ce`. The Rust `prepared_operation_root` hashes the `prf.prepared-operation.v2` domain followed by 19 32-byte words, in the same order as `SourceBoundEntitlementV1Commitments.preparedOperationRoot`: operation ID, initiator, chain ID, reserve, token, allocator, configuration root and epoch, verifier IDs, program VKey/ELF digest, schemas, policy root, beneficiary profile, and residual recipient. Rust left-pads address-like values and serializes integers into words; Solidity `abi.encode` pads addresses and widens integer fields into the same 32-byte ABI words. The beneficiary profile domain words are also the same (`smart-account-v1` and `immutable-address-v1`).

The Rust reserve-state commitment validates the balance relation and hashes domain, prepared-operation root, reserve, token, gross balance, reserved-before, protected capital, available amount and availability revision. Its V2 field order matches the EVM `ShortfallV2Commitments.reserveStateCommitment`; its V3 form adds `policyRoot` after availability revision, matching `OnchainShortfallReserveV3._commitment`. V3 Solidity uses the reserve contract's own address and configured token; Rust takes the corresponding reserve/token from the prepared operation, so correctness depends on the prepared-operation bindings matching the deployed reserve and token. This was a source-level order/encoding comparison, not an independently executed cross-language known-vector test.

I also compared the thin selected guest `source-bound-entitlement-sp1-program/src/main.rs` and its core encoder at coprocessor parent `18b477b6408f701cafb127072d327c3fc1c52819` with the exact 0.4.2 adapter source at `0dad4c2790a60ecca9a41c5d518f99522eab94ce` (adapter SHA-256 `5e1a1a6c8f4d0cc9db4b5460b5430838df3a1af148e13a2bb26c2c18559308a9`). Both define `prf/source-bound-entitlement-public-values.v1`, encode/decode exactly nine 32-byte words (288 bytes), and place schema, prepared-operation root, reserve commitment, allocation-binding root, descriptor root, table root, count, total, and claim root in the same order. The adapter additionally enforces the fixed descriptor root before proof verification. This source-level ABI comparison found no mismatch; it is not an executed shared-vector comparison. `PROVENANCE.md` for the candidate coprocessor states its source snapshot provenance does not qualify proof generation or production use. The configured ELF/VKey provenance and exact build reproduction remain unresolved, and the source-bound entitlement rows remain `IN_REVIEW`.

Pinned-source identity follow-up (2026-11-23): the clean local PRF 0.4.2 workspace at parent `0dad4c2790a60ecca9a41c5d518f99522eab94ce` has 13/13 non-SP1 protocol FQN paths byte-matching their crosswalk commits, and `SP1VerifierGroth16.sol` matches locked SP1 revision `d3629729c3216eb51bd4859d027a8eb729399fa4` (SHA-256 `48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`). The clean coprocessor workspace at parent `18b477b6408f701cafb127072d327c3fc1c52819` also matches both selected proof source files: `core/src/source_bound_entitlement.rs` SHA-256 `ad6768b72b84ccf6bd292a1fd24a08cf235fa2eaee4d1140e78258c49d9c0e36` and `source-bound-entitlement-sp1-program/src/main.rs` SHA-256 `8ebc30001748f9a71082ed7392b1f84d2934da258df421e53b5c23d6c2212649`. This verifies source identity across the selected Solidity and guest trees, but not the configured ELF/VKey build identity; that mismatch remains a production blocker.

One additional trust boundary remains explicit in the guest: `derive` accepts a separate `reserve-binding-root` witness field, validates its root syntax, and incorporates it with the realized-statement root and operation ID into the allocation-binding root. The guest does not derive that field from `economic-reserve-state`. The EVM assurance path separately checks the proof's prepared-operation root and reserve-state commitment against the prepared operation/current reserve before funding, so this bounded source trace did not establish a reserve-funding bypass. However, the provenance and intended authority for `reserve-binding-root` must be established by the operation-qualification/approval path; syntax validation and proof inclusion alone do not authenticate who selected the value. No tests were run for this trace.

Scope remains limited: this does not establish that the candidate coprocessor source builds to the ELF pinned by configuration. The candidate build hash recorded above differs from the configured fixture ELF SHA-256 (`0900f138…` versus `636330de…`), and the intended source/VKey/ELF provenance is unresolved. No test was run for this comparison. Keep the affected PRF entitlement source and artifact rows `IN_REVIEW`; require a reproducible, pinned ELF/VKey build and a shared nonempty cross-language commitment vector before treating the proof boundary as qualified.

#### PRF 0.4.0 Base guest-to-allocator commitment codec check

I compared the candidate guest at coprocessor commit `18b477b6408f701cafb127072d327c3fc1c52819` with the exact Base-pinned PRF 0.4.0 `ProductionProRataAllocatorV2` and `CommittedImmutableEntitlementRepresentationV1` sources. The guest and Solidity allocator use the same canonical claim-string bytes (`0x20 || minimal varuint(length) || UTF-8 bytes`), domain-separated claim-leaf and entitlement-commitment words, big-endian 32-byte integer/address words, and ordered duplicate-last Merkle path rules. Rust `table_root` and Solidity `_summaryRoot` both hash the ordered table commitments with the same table node/empty domains, then commit count and total under the table-root domain. The Solidity representation activation checks that recomputed logical root, count and total match the admitted tuple before enabling claims. This confirms source-level codec alignment for these paths, not a shared known-vector execution or configured proof identity: the candidate ELF still differs from the profile pin and its VKey was not reproduced. Do not use this comparison to qualify the proof boundary or the Base composition. A 2026-11-22 exact-source focused test rerun passed `ProductionProRataAllocatorV2.t.sol` 3/3, `ProductionProRataAllocatorV2Withdrawal.t.sol` 6/6, and `CommittedImmutableEntitlementRepresentationV1.t.sol` 4/4 with Foundry 1.7.1 / solc 0.8.33. The allocator/withdrawal tests cover authority and one-time binding, exact funding, proof-mode escalation, table opening substitution, duplicate replay, claim identity/amount/index/salt substitution, and fee-on-transfer rollback; the representation tests cover empty/zero/oversized inputs, index bounds and sharding-invariant logical roots. Tests were run from a disposable copy of the exact selected `src` and test files with OpenZeppelin 5.7.0 at lock commit `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`. `forge-std` was supplied from the shared protocol-deployments checkout and is not independently pinned in the selected source; this is exact source and lock-matching OpenZeppelin evidence, not full dependency closure. Selected checked-in test hashes: allocator `da9d555cc57080332c5f9ea5778ae0cff54ed42b0f44121dbca7f9845097d54f`; withdrawal `de6300bf7ed4bd072622566ffe5b6aa52e1dddbf0320ad6e19749a5d0a8e3cc5`; representation `07d375c4634de5157dcd13a57011a17b19dee94d116fc24758d837e8bb821eba`. No selected files were modified.

### Low — PRF entitlement allocator accepts a no-code proof-mode source

At the exact PRF 0.4.0 source `353062b667e900b6735fea6fd7ef7a61fd5282e3`, `ProductionProRataAllocatorV2` rejects a zero `proofModeSource_` but does not require code or verify the interface identity in its constructor (allocator SHA-256 `6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`). Every entitlement `withdraw` calls the immutable `currentEntitlementProofMode()` getter; binding a nonzero EOA/no-code address therefore passes construction but causes ABI decoding to revert on every withdrawal. After activation, the allocator has no way to replace this dependency or cancel the operation, leaving the entitlement claims unavailable. The selected `SewConfigurationExecutor` implements the proof-mode interface and applies changes only through its governed configuration path; the Base profile lists it as a dependency/reference binding, but the deployment address remains unresolved. The same constructor gap exists in exact PRF 0.4.2 allocator source (SHA-256 `9e4aae83a7b28546580cb62333f4bb5cb125d396b5f251d18774fff99cf9c380`); its local composition explicitly binds the allocator to `prf/configuration-executor`, so these tests are not evidence of active impact there. Separate temporary regressions at both exact source revisions each passed 1/1: 0.4.0 test SHA-256 `63c4e85bba939fb5125747a30645353f70da14141a15b23e9e40874549cf1f64`, 0.4.2 test SHA-256 `62c5ecc4a8219218813c5cf0da69f7d75e22af69b11edbff39d27812b7da82fa`. Each constructor accepted `address(0xBEEF)`, then funding and activation succeeded but `withdraw` reverted at `currentEntitlementProofMode()` with `call to non-contract address`; the beneficiary remained unpaid, liability outstanding, claimed amount zero, and operation Activated. Both runs used Foundry/solc 0.8.33 and their exact-source workspace dependency contents; OpenZeppelin 5.7.0 matches `foundry.lock` revision `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`, but the submodule checkout identity and forge-std revision were not independently verified. The checked-in withdrawal fixtures remain unchanged (0.4.0 SHA-256 `de6300bf7ed4bd072622566ffe5b6aa52e1dddbf0320ad6e19749a5d0a8e3cc5`; 0.4.2 SHA-256 `bef04f49c75103361b39219143fd0cf13099f66abe8ab3d3e9e9d0c37fc1ded4`). Temporary copies were removed. The probes cover no-code only; a wrong code-bearing source remains untested. Require deployed code and verify the intended proof-mode source identity at construction. Uncommitted 2026-11-26 patch candidates now add the runtime-code check and read/validate the initial mode on both 0.4.0 and 0.4.2 source branches; each constructor suite passes 5/5 and withdrawal suite 6/6. Neither patch changes its pinned artifact, and artifact provenance/runtime qualification remain open.

#### PRF entitlement residual-recipient semantics boundary (0.4.0 and 0.4.2)

The selected V2 allocator stores `residualRecipient` in both legacy and entitlement operation records, and the prepared-operation commitment includes it. The entitlement payout code never reads the field after creation: each withdrawal pays the beneficiary in a valid entitlement opening, and operation closure depends on the committed row count and total. The exact selected guest derives entitlement rows from positive realized claims, requires their aggregate to equal the entire reserve `available-amount`, and does not compare a row beneficiary with the prepared residual recipient. Both selected 0.4.0 and 0.4.2 withdrawal fixtures set `residualRecipient` to `0xD00D`, while two different beneficiaries receive the full 4+6 amount from a 10-token operation; there is no distinct residual payout. Exact source hashes: 0.4.0 allocator `6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`; 0.4.2 allocator `9e4aae83a7b28546580cb62333f4bb5cb125d396b5f251d18774fff99cf9c380`; shared prepared commitment `517af38f95e87b91bdda1b4d03fa40b32c3e434dfa0898f77cf56fb979733647`; exact test hashes 0.4.0 `de6300bf7ed4bd072622566ffe5b6aa52e1dddbf0320ad6e19749a5d0a8e3cc5` and 0.4.2 `bef04f49c75103361b39219143fd0cf13099f66abe8ab3d3e9e9d0c37fc1ded4`. Source/test evidence was inspected, not run. Because current guest rows must sum exactly to available capital, no residual shortfall is established for these compositions; however, the intended semantics of the committed `residualRecipient` are not enforced. Specify whether it is identity metadata only or must receive a residual row, then align guest derivation and add a regression that checks the chosen behavior. Keep both profile rows `IN_REVIEW` until resolved.

#### PRF 0.4.0 entitlement representation and claim lifecycle continuation

The exact 0.4.0 `CommittedImmutableEntitlementRepresentationV1` stores ordered commitments in STOP-prefixed immutable bytecode shards, limits each shard to 767 words under EIP-170, and recomputes a domain-separated duplicate-last table root that includes count and total (source SHA-256 `c05440e28bc6e5fb0998fe6456355c0d84aff85fa3224679ae3dac6bdc15cc80`). `ProductionProRataAllocatorV2.activateEntitlement` requires code and matching representation root/count/total before setting liability and activating. `withdraw` verifies the table opening and ordered path against the admitted root; it enforces the live governed proof mode and caller's minimum mode for the allocation claim, rejects reused indices and claim identities, caps amount/count/liability, updates state before transfer, and checks exact allocator and beneficiary balance deltas. The focused test source covers sharding invariance, table-index bounds, claim substitution/replay, live proof-mode changes, and fee-on-transfer rollback; it was inspected but not run (`CommittedImmutableEntitlementRepresentationV1.t.sol` SHA-256 `07d375c4634de5157dcd13a57011a17b19dee94d116fc24758d837e8bb821eba`).

The allocator does not sum amounts from the opaque commitment leaves. `createEntitlement` and activation require the admitted total to equal the funded amount, and withdrawals prevent aggregate overpayment, but a tree whose authenticated leaves do not sum to that total cannot reach the `Closed` state; after activation there is no entitlement cancellation path. Therefore complete sum/count consistency is a proof-producer invariant, not something this Solidity table contract independently establishes. The profile's configured ELF SHA-256 `636330de…` still differs from the candidate source build `0900f138…`, and the intended VKey/source/toolchain remain unresolved. No new table-path bypass was established in this bounded trace, but the proof producer and cross-language vector remain acceptance blockers.

#### PRF 0.4.2 entitlement ratification lifecycle continuation

At the same exact EVM source commit, I traced `SourceBoundProRataEntitlementRatificationControllerV1` with `SourceBoundProRataControllerV2` and `SourceBoundProRataEntitlementAssuranceV1`. The entitlement controller only registers an operation whose prepared-controller state is `Prepared` and whose successor-entitlement flag is true. Ratification is restricted to the one-time code-bearing execution caller, requires the current chain and bound reserve/token/allocator/controller identities, and checks the prepared residual recipient. It consumes the scoped assurance, verifies operation/root/reserve commitment, finalizes the prepared record, and requests reserve funding in one EVM transaction. Solidity revert semantics roll back the earlier assurance and controller writes if reserve funding or its postconditions fail. The next transitions require `Funded` for activation or pre-activation refund; protected-capital finalization requires `Activated` and the reserve's scoped operation ID. Stale assurance replacement is also restricted to the execution caller and requires a live reserve commitment change through the assurance contract.

No direct authorization bypass was identified in the ratification, activation and refund transitions traced here. Separate findings below cover the V3-only finalization call against this profile's selected V2 reserve and the reserve's no-code one-time ratification-authority binding. This remains a bounded source trace, not a proof of all downstream reserve/representation semantics. The controller constructors only reject zero addresses, and one-time governance bindings must be checked against the resolved deployment spec and actual code identities. Existing test sources exercise controller binding, wrong execution callers, mismatched context, replacement and V3 finalization, but were not run in this continuation. Crosswalk rows remain `IN_REVIEW`; ELF/VKey provenance and a full composition-level proof/funding/activation/refund/finalization rehearsal remain open.

#### PRF 0.4.2 entitlement reserve lifecycle continuation

I traced the selected `OnchainShortfallReserveV2` implementation at `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, including both the legacy ratification ABI and its additive entitlement route. Both funding routes require the one-time bound ratification authority, recompute the live reserve commitment before changing accounting, reject zero availability, set the reentrancy guard, snapshot the commitment, create the allocator record, verify every committed identity/root/count/amount field, require zero pre-existing allowance, and check exact reserve/allocator balance deltas plus zero residual allowance after funding. Entitlement funding additionally requires the admitted entitlement total to equal the full current available amount. Pre-activation entitlement cancellation checks the allocator's `Funded` state and recorded funding source, enforces exact return deltas, and requires the allocator's terminal `Cancelled` state; activation is separately authority-gated. Ordinary reservation create/release/expire paths are one-shot and revise the availability commitment.

No additional issue was identified in the ratification/funding/refund accounting after the separate authority-binding finding above. The selected profile uses V2; the adjacent V3 reserve source is not treated as selected or qualified, and the V3-only controller finalization endpoint is separately documented above. Production readiness remains open for integration-level state proofs, exact target token behavior and authority bindings, and the unresolved entitlement ELF/VKey source identity. This review did not rerun tests.

#### SEW 0.2.0 appeal resolver-hook failure and settlement reachability correction

At exact source `633baec2c951476483b5469e4d6f6e72f16a0463`, `DecentralizedResolutionModule` catches and logs failures from `incentiveModule.onResolverAssigned`, while `ResolverIncentiveModuleV2BondLedger` permits that hook and `distributeAppealBond` only from a registered escrow or its configured `resolutionModule`. `setResolutionModule` is timelock-gated and rejects zero, but does not require code or prove identity. Higher-round `recordResolution` calls `distributeAppealBond` without a catch, so an incorrect resolution-module binding causes that resolution to revert atomically; it does not demonstrate a completed resolution with silently misallocated bond. The facade's no-eligible-resolver branch does forfeit a bond, but I did not establish that this branch is reachable from a normal selected resolver assignment while distribution authorization remains valid. Treat matching the configured address to the deployed DRM and testing hook/distribution behavior as a deployment invariant, not as a confirmed payout defect. No tests were run for this source continuation.

**Low — Replacing the configured incentive facade during an open appeal can strand its bond.** In the exact SEW 0.2.0 source, timelock-only `DRMAdminFacet.setIncentiveModule` replaces the DRM's global incentive-module pointer without checking for pending appeal positions and accepts zero or a no-code EOA (`DRMAdminFacet.sol`, SHA-256 `fc05dddf6b740a44883562a9e9727af1846d787f79b61041a6fdcf59299fd7d8`). When a higher-round ruling distributes an appeal bond, the DRM calls the current nonzero incentive pointer directly without `try/catch`; an EOA/no-code replacement therefore reverts that resolution atomically until governance repairs the pointer. Clearing to zero skips distribution and can let the dispute finalize while leaving the old bond pending. When a bond is posted, `BondLedger` records the posting facade as that position's operator and increments its pending-position count; only that operator can later settle the position (`BondLedger.sol`, SHA-256 `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`). If governance changes the DRM pointer to another facade before the appeal is resolved, a later higher-round `recordResolution` calls `distributeAppealBond` on the new facade without a catch. A facade sharing the old ledger is rejected by the ledger's opening-operator check; a facade using another ledger cannot find the position. The resolution therefore reverts atomically. If governance instead clears the pointer to zero, the higher-round distribution branch is skipped and resolution continues, leaving the old ledger position pending. Since the dispute then advances to its final state, restoring the pointer alone does not provide a protocol transition that can settle that bond. Terminal stranding is also reachable: selected `EscrowVault` inherits `EscrowAppealEnabled` and `EscrowOptionalSplits`; `acceptSplit` accepts `DISPUTED` escrows without a pending resolver settlement, and calls `_closeDisputeByMutualAgreement` before completing the split (`EscrowOptionalSplits.sol`, SHA-256 `2b99b8d4bda90553e4b1992e4009b7903d68c2d7bb0054f539d8887431b868fc`; `EscrowVault.sol`, SHA-256 `f3132c477e4b63714313908615b55bf33f8af84c6ab7408c3164121494931e21`). The DRM marks that dispute final before calling the selected facade's cleanup hook. If the new facade shares the ledger, the opening-operator check reverts and the DRM catches the failure; if it uses another ledger, it sees no position and returns while the old ledger remains pending. In either case the mutual split completes and the DRM has no retry route through its already-finalized flow. The selected local plan configures one facade and does not rotate it, so this is not evidence of an active loss. Require a migration/drain procedure that proves the old facade has no pending positions before replacement, or add a retryable settlement path; include pending-bond rotation and terminal-cleanup regressions. Exact facade source SHA-256 `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`; exact DRM source SHA-256 `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`. The checked-in `IncentiveModuleIntegration.test.t.sol` switches modules after opening an unappealed round-zero dispute; `MutualSplit.t.sol` covers disputed split acceptance, but not with an appeal bond still pending (test hashes `bda2317932d60da97fc820b1e673cf704e0bc5fa64ae961ba4b692e707c7fc13` and `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`). Both test sources were inspected, not run. Exact-pin composition regression added temporarily and run on 2026-11-23: `test/foundry/core/IncentiveRotationBondTerminal.t.sol` (SHA-256 `281eb5c97fac8f0a5c9a3efc5a84ce32506e022e2f7d41cd81a5e378257a6416`) passed 1/1 with Foundry 1.7.1 / solc 0.8.37. It opened a round-zero RELEASE, posted a round-one appeal bond through the selected BondLedger facade, cleared the DRM incentive pointer through the Timelock, reversed the ruling, and executed the appeal-window escrow refund. The escrow refund succeeded while the ledger position remained `PENDING`, buyer bond claimable stayed zero, and the facade pending-position count remained one. The temporary fixture patch to `AppealWindowEnforcement.t.sol` has SHA-256 `74bfc568afa4307bd18f90317c301142c74164af433db017244ac6b3b13014be`; neither temporary test edit is checked in. This confirms the privileged zero-pointer terminal-stranding branch for the selected source composition. It does not establish that the configured local plan performs rotation or that any deployed instance is exposed. The finding and migration/drain requirement remain open.

### Low — SEW escrow accepts a no-code BondCollector binding

The selected SEW 0.2.0 `EscrowConfiguration.setBondCollector` accepts any nonzero address without checking code or interface identity (`EscrowConfiguration.sol`, SHA-256 `93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`). `EscrowAppealEnabled` uses this dependency for ERC20 appeal-bond custody and checks only that it is nonzero before `BondHandlingLibrary` invokes its approval/reset methods. Binding an EOA or wrong no-code target therefore makes ERC20 appeals revert when the facade attempts to pull the bond from the collector; ETH appeal bonds use a separate path. This is a timelock-authorized, mutable misbinding/liveness risk; the selected local deployment record binds the deployed collector, so no active failure is inferred. `BondCollector.t.sol` tests collection, authorization, fee and failure cases using a real deployed collector but no nonzero no-code setter binding; `EscrowLifecycle.t.sol` also uses the deployed instance. Add a code/identity guard or enforce the binding in deployment assertions, and add a nonzero EOA regression. No tests were run in this continuation.

### Low — SEW incentive facade accepts a no-code BondLedger dependency

At the exact selected SEW 0.2.0 source commit `633baec2c951476483b5469e4d6f6e72f16a0463`, `ResolverIncentiveModuleV2BondLedger` rejects only a zero `bondLedgerAddr` in its constructor and stores the address as an `IBondLedger` (`contracts/modules/decentralized-resolution-module/incentive/ResolverIncentiveModuleV2BondLedger.sol:32-39`; source SHA-256 `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`). A nonzero EOA/no-code address therefore passes construction. Bond posting immediately calls `hasBond` and then `postBond` (`:57-79`); subsequent settlement and claims also call the immutable ledger. Those paths revert on a no-code target, permanently disabling the facade's bond lifecycle. Require deployed code and, where practical, an interface/behavior check at construction, with a no-code constructor regression. This is an authorized deployment-misbinding/liveness risk. The hash-verified local deployment record `deployments/sew-full-appeal-local-20261031-r9.deployment.json` records the BondLedger and facade deployments and marks both `facade-bond-ledger-immutable` and `bond-ledger-facade-authorized` assertions passed. This establishes the local binding only; the finding is not evidence of active impact on another instance or chain. Tests were not run in this continuation.

#### PRF prepared-controller binding finding scope reconciliation

The no-code/wrong-controller binding issue documented above for PRF 0.2.0 also applies to the selected PRF 0.4.0 and 0.4.2 `SourceBoundProRataControllerV2` sources and the separate 0.4.3 PRO-95 candidate: all four crosswalk rows identify the same source SHA-256, `4b316acfd9e7369b08504a99adcff0f7d40b85bc27a0dc45f8fc3438ac089d08`. The exact code still allows a one-time nonzero EOA/controller binding, and that address can call `finalizePreparedOperation` for a prepared root, making the intended proof-backed path unavailable for that operation. Scope the finding as a privileged liveness/configuration risk, not as evidence of an active deployment. The 0.4.2 local bootstrap binds the selected entitlement ratification controller and checks the resulting address; this is evidence of intended configuration, not a source-level code/identity guard. The 0.4.0 Base profile remains deployment-disabled with unresolved authority inputs. The 0.4.3 row is candidate-only; its artifact source provenance remains environment-derived and it has no selected plan. Add a code/identity check and a negative binding regression in any selected fix; preserve the profile-specific deployment evidence separately.

### Low — candidate PRF 0.4.3 assurance controller binding can consume the operation irreversibly

At exact candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, `SourceBoundProRataAssuranceV2.bindRatificationController` is governance-only and one-shot, but accepts any nonzero address without requiring code or checking that it is the intended ratification controller (source SHA-256 `a39f3783aa10d2cb10f71c5ecf4aa6166d2d9aa8b74e3a2428eaf747bd284766`). If governance binds an EOA or wrong contract, that address becomes the only caller allowed to consume a prepared assurance. A call to `consumeForRatification` marks the assurance `Consumed` before returning the payload; a later correct ratification controller cannot consume it, and stale replacement requires state `Prepared`. This can permanently block ratification for that operation after a privileged binding mistake. The constructor also checks only nonzero values for immutable admission, source-adapter, and prepared-controller dependencies; no-code or wrong-contract bindings make preparation/replacement revert. Require code and intended identity checks at one-time binding and validate immutable dependency identities, with a negative nonzero-EOA binding regression. `SourceBoundProRataAssuranceV2.t.sol`'s `test_BindingIsPermanentAndPreparationRejectsInvalidDigest` calls `address(0xBEEF)` only after the expected controller was already bound, so it verifies rebinding rejection but not unsafe initial binding (checked-in test SHA-256 `a4e5be499608e52e3236de074b30155ff4771853b6fd2fe4a05dde8755f82505`). The exact candidate-pin suite passed 10/10; a temporary exact-source regression passed 1/1 after binding `0xBEEF`, preparing an assurance, consuming it as that EOA, and confirming the intended controller could no longer consume it. Temporary test SHA-256 `4d7f72cf131ced67d53a462380ea64e0f60cff0d73472a02e0a8c63d59f8577f`. This verifies the privileged irreversible-consumption risk. Candidate-only: the profile has no selected plan, all its rows remain candidate-only, and the package artifact source commit is environment-derived. Forge Standard Library is shared and not independently pinned.

#### PRO-95 candidate PRF 0.4.3 V2 ratification controller boundary

At exact candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, `SourceBoundProRataRatificationControllerV2.ratifyAndFund` is the intended proof/admission boundary: it requires the bound execution caller, prepared operation/context, current chain and exact reserve/token/allocator/controller bindings, then consumes the source-bound assurance before calling the reserve. This confirms why the reserve's arbitrary one-time controller binding matters. Constructor dependencies are only checked for nonzero addresses, so the reviewed deployment must bind the exact audited instances. `registerPrepared` is permissionless and one-shot from `None` to `Prepared`; this does not authorize execution, but the deployment/dispatcher must handle another caller registering first and continue from the prepared state. The checked-in test exercises normal registration and context mismatches, not an unrelated registration race. Its exact candidate-pin suite passed 13/13; a temporary registration-race harness passed 1/1 and confirmed the intended caller can ratify after unrelated permissionless registration. Source SHA-256 `eb48eb2bc8561f9b9b633c11196128076202935292b0cc068d859e93c852d37c`; checked-in test SHA-256 `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`; temporary harness SHA-256 `e0ca69c465c1d53feb2de7ec8c0fd87634d798ddda1c630c3e1d45e920878bff`. Forge Standard Library is shared and not independently pinned. Candidate-only; no deployment plan or runtime exposure is established.

#### PRO-95 candidate PRF 0.4.3 V2 reserve authority binding

At exact candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, `OnchainShortfallReserveV2.bindRatificationAuthority` is callable only by the application authority and only once, but accepts any nonzero address without checking code or expected controller identity (source SHA-256 `67c6c9bdb05103800952b0a28dbb5279f6c5f4f1bb0164ed06ad2da5ee1962dd`). The bound address can invoke both reserve funding routes. The reserve validates reserve-state commitments, token movement and allocator postconditions, but relies on its selected source-bound controller to enforce proof/admission policy. Binding an EOA or wrong controller can therefore bypass that proof gate for the funded operation and permit caller-selected entitlement roots/beneficiaries. This is a privileged misconfiguration/fund-integrity risk, not an unprivileged entry point; severity depends on the approved governance trust model. Require code plus expected-controller identity validation, and regression-test an initial EOA/wrong-controller bind followed by attempted ratification and claims. The pinned test `test_RatificationAuthorityCanBeBoundOnlyOnce` instead binds `0xBEEF` and checks only that a second bind reverts (test SHA-256 `1d21a0ecbf284b40e2222201fe670bd719c32f2a6e8d9101c2827d871fd6f7a6`). Allocator source SHA-256 is `9e4aae83a7b28546580cb62333f4bb5cb125d396b5f251d18774fff99cf9c380`. Source/test inspected, not run. This is candidate-only evidence: PRO-95 has no selected deployment plan and deployment/operation/broadcast are disabled.

#### PRO-95 PRF 0.4.3 V3 reserve source trace

I traced the exact candidate source at clean JJ parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, not the similarly named local qualification workspace revision. `OnchainShortfallReserveV3` is immutable to one operation ID and restricts deposits to its recorded sponsor; legacy V2 ratification/refund entry points revert, while the entitlement route requires the bound authority, exact scoped operation ID, reserve commitment, and full available-amount equality. Final release requires the entitlement operation to be `Closed`, zero outstanding liability, zero reserve holds, and reserve balance exactly equal to protected capital; it then pays the immutable refund beneficiary and checks exact token deltas. These checks support the intended scoped partial-fill flow. The one-time `bindRatificationAuthority` validates that the allocator is bound to this reserve but accepts any nonzero controller address without requiring code or checking controller identity; a mistaken EOA/wrong contract binding can permanently disable funding/activation/refund/finalization. This is a privileged liveness/configuration risk, not an unprivileged bypass. The exact `test/OnchainShortfallReserveV3.t.sol` source includes cases for closed-operation/zero-liability finalization, exact refund/replay blocking, controller-only finalization, unrelated operation rejection, active holds, sponsor-only funding, and policy-root composition (SHA-256 `9b8261155816c48f787a5a3d45e63b50016c8451dae882bd32d337c95494eda5`). It passed 8/8 in the later focused reserve run. The different `test/PartialFillV3Controlled.t.sol` source has SHA-256 `e722d7e00cf60c413e2662788232fa3a76ec382d465cde4391678b952643ae7c`; it is the composed partial-fill/finalization test, not the V3 reserve unit suite. Reserve source SHA-256 is `91bee42d54fc4d843cbb90cd3dd0e4b71c9d8dcaaa65a9eb541d07e42c2c8921`. These are candidate-only findings: the profile still has no selected plan, its artifact source commit is environment-overridden, and deployment/operation/broadcast remain disabled. The profile JSON separately records `sourceEvidence.prfEvmRevision=fa91f060f8b286cedabaa0c758c90fbddb2fe6cd`; the 0.4.3 artifact manifest records `f23fcfc2d0f58e2be5732c0c37ddb179c323d513` with an environment override. JJ comparison showed only `config/deployable-allowlist.json` differs between these revisions, so the contract source in this trace is unchanged, while the artifact inventory provenance remains unresolved.

The PRO-95 profile also references Circle Base Sepolia USDC at `0x036CbD53842c5426634e7929541eC2318f3dCF7e`. Its declared source-parity record points to Circle `stablecoin-evm` release commit `fc85788bc7c23cefe3df1a757133048bfddadeaa`, already reviewed in the PRF Base entitlement section. PRO-95-specific proxy/implementation observations are only historical reads at blocks 50091313 and 50204763; as of 2026-11-23, both retained reads from 2026-10-25 are 28 days old and no newer PRO-95-specific observation is checked in. They do not establish current implementation, roles, pause state, finality or future funding. `validatePro95DemoProfile` validates the static profile declaration without loading these observation files, so its `VALID / BLOCKED` result does not establish current token state. I added this dependency and those scoped observation records to the PRO-95 external-dependency crosswalk. The shared Circle source/runtime limitations remain in force, and no deployment or production token qualification follows. The candidate profile has no selected deployment plan and keeps deployment, operation and broadcast disabled.

#### Low — PRO-95 V3 protected-capital release can be permanently griefed by a token donation

At exact candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, `OnchainShortfallReserveV3.finalizeProtectedCapital` requires `token.balanceOf(address(this)) == protectedCapital` before it can transfer the immutable refund amount. After entitlement claims close, an ordinary nonblacklisted token holder can call the selected USDC `transfer(reserve, amount)` while the token is not paused; the pinned Circle `FiatTokenV1.transfer` only requires the caller and recipient not be blacklisted and delegates to `_transfer`, which accepts any nonzero recipient. This bypasses the sponsor-only reserve `deposit` function, and the reserve has no function to sweep or otherwise remove the unsolicited balance. Current Base Sepolia pause/blacklist state is not established. A successful donation of even one smallest token unit therefore makes the equality fail permanently, leaving the policy-bound protected capital inaccessible to `refundBeneficiary`. Active reservation holds are tracked separately and releasable/expirable, so they do not provide a recovery route for this unsolicited balance. This is an unprivileged griefing/liveness issue, not a theft path. The candidate `OnchainShortfallReserveV3.t.sol` covers active holds and exact finalization but has no direct-token-transfer case (source SHA-256 `9b8261155816c48f787a5a3d45e63b50016c8451dae882bd32d337c95494eda5`; reserve source SHA-256 `91bee42d54fc4d843cbb90cd3dd0e4b71c9d8dcaaa65a9eb541d07e42c2c8921`). The focused reserve suite passed 8/8 but does not cover this chronology. Permit protected-capital release when the balance is at least the protected amount and define a deterministic disposition for surplus, with a regression that donates after operation closure and still releases the protected amount. PRO-95 remains candidate-only, unselected, and deployment-disabled; no deployed exposure is inferred.

#### PRF source-bound entitlement adapter verifier binding

### Low — PRF 0.2.0 V2 statement adapter does not authenticate its immutable SP1 verifier

At exact selected PRF 0.2.0 source `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `PrfSourceBoundStatementVerifierAdapterV2` rejects zero verifier/VKey/ELF values but neither checks verifier code nor authenticates its implementation (`PrfSourceBoundStatementVerifierAdapterV2.sol`, SHA-256 `5dee1455744847291aaa4cba8dc4382530f496c7dd616080486fee7334d2927b`). `verifyStatementProof` invokes `ISP1Verifier.verifyProof` and then accepts the decoded allocation root when it matches the caller's expected root. A nonzero contract with a permissive fallback/no-op `verifyProof` can return successfully without checking a proof, so registering an adapter bound to such a target makes the statement root appear proof-verified. The checked-in test mock has an empty `verifyProof` implementation; the suite does not call the adapter verification method with arbitrary proof bytes, so it does not surface this behavior. This is a privileged immutable dependency-misbinding risk; the selected local constructor binding names the SP1 Groth16 artifact, but its manifest has unresolved dirty-source provenance and the guest ELF/VKey closure is independently open. Require and verify the intended verifier identity (for example, pinned code hash and expected `VERIFIER_HASH`) at construction/preflight; add a negative test using a permissive fallback verifier. `PrfSourceBoundStatementVerifierAdapterV2.t.sol` uses an intentionally empty mock verifier but tests decoding/golden values, not proof acceptance with a no-op verifier; test hash `a73aa9a9069c0cbd06fece4f7eb46d1fb8df32bef30060e4d8b314f0b443c41d`.

### Low — PRF 0.4.0/0.4.2 entitlement adapter does not authenticate its immutable SP1 verifier

At exact Base-selected PRF 0.4.0 source commit `353062b667e900b6735fea6fd7ef7a61fd5282e3`, `PrfSourceBoundEntitlementVerifierAdapterV1.sol` has SHA-256 `5e1a1a6c8f4d0cc9db4b5460b5430838df3a1af148e13a2bb26c2c18559308a9`; the same bytes are selected by local PRF 0.4.2 at `0dad4c2790a60ecca9a41c5d518f99522eab94ce`. The constructor rejects zero verifier/VKey/ELF values but neither checks code nor authenticates verifier identity. A nonzero EOA/no-code binding causes the later typed `verifyProof` call to revert, a **Low privileged liveness risk**. More seriously, a code-bearing permissive verifier can return successfully without validating proof bytes, allowing arbitrary public values with a matching statement root to pass this adapter. This is a **Low privileged immutable dependency-misbinding / proof-bypass risk**: it requires a privileged deployment or registry binding mistake, and no such live binding is evidenced. Pin and enforce the expected verifier code hash and verifier identity (including `VERIFIER_HASH` where available), and add a negative regression that rejects a no-op verifier. The adapter test source (`test/PrfSourceBoundEntitlementVerifierAdapterV1.t.sol`, SHA-256 `53fd691699c6352bf45e195f9bc27e13c3eb487cc1e8cf9c73bc444a130edb9c`) explicitly uses an empty `EntitlementMockSP1Verifier.verifyProof` and expects `verifyStatementProof` success; that proves the mock is permissive, not that production verification is bypassed. A separate real Groth16 fixture passes, and wrong VKey/proof cases revert. The exact-pin `PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` suite passed 7/7 offline: the real Groth16 fixture verifies and wrong VKey/proof cases revert, while the empty mock also demonstrates that this adapter accepts a no-op verifier. A separate temporary exact-source regression explicitly passed 1/1 with code-bearing `EntitlementMockSP1Verifier` and arbitrary proof bytes `0xdeadbeef` while returning the matching allocation root (test SHA-256 `607e498e3e428312527a4de6b19d8c4eac94268ae1e2af4456c3abcfaee1c93d`; Foundry 1.7.1 / solc 0.8.33). A no-code EOA binding was separately tried and reverted with `call to non-contract address`, so the proof-bypass risk requires a code-bearing permissive verifier; no-code misbinding is liveness-only. Temporary source copy was removed; checked-in source/test hashes remain unchanged. The suite does not test verifier identity rejection. For Base 0.4.0 the actual verifier binding remains unresolved in the crosswalk; local 0.4.2 declares the selected `prf/sp1-verifier-groth16` dependency. Its configured VKey/ELF still lack matching guest provenance, so no deployment acceptance follows from this source review.

#### SEW full-appeal partial-release/dispute composition coverage

At exact SEW 0.2.0 source `633baec2c951476483b5469e4d6f6e72f16a0463`, `EscrowVault.partialRelease` only accepts PENDING escrows, credits the recipient's claim, increments `amountReleased`, and keeps the escrow pending until the whole post-fee amount has been released. `BaseEscrow`'s terminal release/refund paths compute the remaining amount as `amountAfterFee - amountReleased`, so the inspected arithmetic accounts for the prior partial payout. The pinned `PartialRelease.t.sol` covers partial-then-mutual-cancel, multiple chunks, full release, delegated release, and withdrawal while pending, but does not combine partial release with opening a dispute and then resolving/refunding it, including a partial claim withdrawn before the dispute. No source overpayment path was established: `partialRelease` requires PENDING, `raiseDispute` changes the escrow to DISPUTED, and terminal release/refund credits only the undistributed remainder; earlier recipient pull claims remain separate. The checked-in `PartialRelease.t.sol` (SHA-256 `7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`) does not combine partial release, dispute resolution, and refund/release or claim withdrawal. This remains a cross-feature lifecycle coverage gap. Add partial-release -> dispute -> release and refund cases before closing the full-appeal lifecycle. Exact hashes: `EscrowVault.sol` `f3132c477e4b63714313908615b55bf33f8af84c6ab7408c3164121494931e21`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `EscrowAccounting.sol` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; `PartialRelease.t.sol` `7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`. Test source inspected, not run.

### Low — full-appeal dispute opening emits an incentive-hook failure at zero fee

The selected full-appeal profile sets `EscrowVault.escrowFeeBps` to 0 and its local bootstrap binds the DR module to `ResolverIncentiveModuleV2BondLedger`. At exact SEW 0.2.0 source `633baec2c951476483b5469e4d6f6e72f16a0463`, `EscrowDisputeLogic.computeDisputeOpening` requests the incentive hook whenever the snapshotted incentive module is nonzero. `DisputeRaiseLibrary.callIncentiveModuleHook` therefore calls the facade with `escrowFeeAmount == 0`; the facade inherits `ResolverIncentiveModule.onDisputeOpened`, which calls `_recordEscrowFee` and reverts `ZeroAmount`. The low-level hook catches the revert and `BaseEscrow.raiseDispute` emits `OperationFailure` after the escrow has entered DISPUTED. Dispute creation continues, and resolver assignment and BondLedger appeal processing use separate hooks. This is a Low observability/configuration mismatch, not a funds-moving bypass. Make the zero-fee hook a no-op (or skip this fee-only hook when the fee is zero) and assert intended event behavior in the selected integration test. Exact hashes: `DisputeRaiseLibrary.sol` `d8c0395357ad2f34da3397add9aeb6e0cabafe07a5f07a621d3a7dccfa1daafe`; `ResolverIncentiveModule.sol` `a9e6ec32e00f734eea20b800596776b2d578421f3620eeae2664fc6fb66e366b`; `ResolverIncentiveModuleV2BondLedger.sol` `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`. The test source `IncentiveModuleIntegration.test.t.sol` (`bda2317932d60da97fc820b1e673cf704e0bc5fa64ae961ba4b692e707c7fc13`) comments that hook side effects are not directly verified and does not assert the zero-fee failure; tests were inspected, not run.

#### SEW 0.1.2 default release authorization call-site

At exact selected source `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `BaseEscrow.release` requires the escrow to remain `PENDING`, encodes token/sender/recipient/amount-after-fee/release-address from stored state, rejects an unset strategy, and settles only after `canRelease` approves. The public view uses the same state gate and canonical payload encoder. The selected `DefaultReleaseStrategy` allows only the original sender or the nonzero delegated release address; malformed ABI payload reverts. This bounded path review found no additional authorization defect. Hashes: `DefaultReleaseStrategy.sol` `46504030c66586825de738a08555ef339e61f4686fc345590679ec386fead01d`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`. The core suite was subsequently run with 48 failures; see the pinned core-suite verification below. This does not close the separate creation-before-resolution-activation issue, token/runtime qualification, dependency closure, or broader escrow lifecycle review.

#### SEW full-appeal selected source identity recheck (2026-11-23)

The isolated SEW 0.2.0 source workspace at parent `633baec2c951476483b5469e4d6f6e72f16a0463` has a clean JJ working copy. I compared each non-OpenZeppelin deployed artifact source path in the full-appeal crosswalk against its own `sourceCommit` using `jj file show`; all 20 of 20 match byte-for-byte, including the `ERC20Mock` row pinned separately to `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`. The remaining deployed row is OpenZeppelin `TimelockController`, resolved from the full-appeal package's lockfile-pinned `@openzeppelin/contracts` 5.4.0 package. This verifies selected deployed-source identity at the crosswalk paths; it does not close transitive dependency/source closure, test coverage, or the full-appeal liveness findings below.

#### SEW 0.1.2 pinned core-suite verification

Ran the exact selected SEW 0.1.2 core suites at source parent `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` with Foundry output/cache directed to `/tmp`: `forge test --offline --out /tmp/sew012-review-out --cache-path /tmp/sew012-review-cache --match-path 'test/foundry/core/*.t.sol' --no-match-path '*disabled*' --json`. The unmodified result was 578 passed, 48 failed, 3 skipped. Subsequent exact-source traces corrected the initial failure attribution: the 42 `ERC20InsufficientAllowance` failures followed a public `SettingsValidationLibrary.getDefaultSettings()` delegatecall in `createEscrow` arguments after one-shot `vm.prank`, so the prank was consumed before reaching the vault. All five `next call did not revert as expected` failures had the same ordering defect with `vm.expectRevert`; this includes `EscrowEdgeCases.test_createEscrow_MaxAmount_Overflow`. After precomputing settings, that overflow regression reaches the vault and passes on the checked-arithmetic panic: selected `EscrowCreationLogic` uses `(amount * escrowFee) / ESCROW_FEE_DENOMINATOR`, not `ProtocolMathLibrary.Math.mulDiv`. In a disposable exact-pin JJ workspace, fixture-only changes then produced focused passes for `EscrowViewContract` (40), `BaseEscrowComprehensive` (29), `GuardianPause` (18), `UXIntegrationTests` (5), and `PerEscrowSettings` (9); the expected-revert cases in `EscrowEdgeCases`, `EscrowLifecycle`, and `EscrowVaultAccounting` also passed after moving settings evaluation before the cheatcode. The repaired broad core run returned 625 passed, 1 failed, 3 skipped. The skipped cases are the disabled `PauseLocking` and `EscrowLifecycle` pause tests plus `EscrowVaultAccounting.test_recovery_accounting`, which documents that `recoverERC20` is absent; the command also excludes the unavailable Halmos submodule. The sole remaining failure is `WalletEscrowCapabilitiesTest.test_escrowableERC20_supportsWalletCapabilityInterfaces`, which expects `IEscrowAppeal` from `EscrowableERC20`; it inherits `BaseEscrow` directly without the optional appeal extension. `EscrowableERC20` is not selected in any of the 12 crosswalk profiles, so this stale assertion is outside the configured deployment graphs, although it keeps the package core suite exit nonzero. The exact source and checked-in tests remain unchanged. Forge Standard Library was shared and unpinned, so this is source-level verification evidence, not a dependency-qualified release-suite pass. Checked-in fixture repairs, this stale assertion, and full lifecycle/profile closure remain open.


### Low — Unbounded resolver weights can disable fee distribution

In the selected SEW 0.2.0 full-appeal source, `ResolverIncentiveModuleV1.queueWeights` rejects zero weights but has no upper bound (`contracts/modules/decentralized-resolution-module/ResolverIncentiveModuleV1.sol`). `PaymentCalculationLibrary.calculatePayments` sums those weights, multiplies the sum by 10,000 for its denominator, and multiplies `totalFees * resolverSharePercentage * weight` for each resolver payment. A timelock-approved extreme weight can therefore overflow checked arithmetic and revert fee distribution. The selected bond-ledger incentive facade inherits this resolver-fee path. This is a privileged configuration/liveness finding: it requires a bad governance parameter, and no selected local bootstrap sets extreme weights. Bound each weight and the aggregate, or use overflow-safe mulDiv arithmetic with explicit input limits; add a regression that rejects/reliably handles boundary values. Source tests were inspected only; no tests were run in this continuation.


### Medium — SEW full-appeal terminal paths can leave pending appeal bonds unclaimable

A prior version of this finding attributed post-appeal BondLedger stranding to the no-replacement branch of `forceProgress`. Exact source-state tracing disproves that reachability claim: `_executeEscalation` advances `currentRound` and assigns the next resolver/deadline but leaves `DisputeMetadata.status` as `Decided`; `forceProgress` requires status `Open` before it considers either replacement or no-replacement. Therefore, after a successful appeal with no successor-round decision, the selected source does not enter that terminal no-replacement branch. That branch can be reached for an open round-0 dispute, which has no appeal bond to clean up. Withdraw the forceProgress-specific pending-bond cleanup claim. The independently reachable max-dispute-duration refund route below still strands an undecided post-appeal BondLedger position.


The independently reachable post-appeal max-dispute-duration route strands a pending BondLedger position. The full-appeal local environment sets `maxDisputeDuration` to `7776000` seconds (90 days; environment SHA-256 `761ea60371212f63c13e7a12e31b2aff96d0505ed2b542581fa8730df64cdb24`). `EscrowCreationLogic.snapshotModulesForEscrow` sets `disputedTimeoutEnabled` whenever this value is nonzero. After a successful appeal, `EscrowAppealEnabled` clears the prior pending settlement, the escrow remains `DISPUTED`, and the new round may have no ruling yet while its BondLedger appeal position is `PENDING`. Once the max duration elapses, either `resolveDisputeByTimeout` or `automateTimedActions` can take the timeout/refund branch because no pending settlement exists. `BaseEscrow._finalizeDisputeInModule` calls DRM `finalizeDispute` best-effort and continues the sender refund when it fails. In this state DRM `finalizeDispute` rejects `NoDecision` before invoking `onDisputeFinalized`; the bond facade's cleanup/forfeiture loop only runs from that finalization hook. The escrow becomes terminal and its later appeal/finalization entry points require `DISPUTED`, so the bond remains `PENDING`, has no claimable allocation, and has no normal escrow route to settle it. `BondLedger.claim` therefore reverts `NothingClaimable`. This is reachable in the selected local composition if a post-appeal round remains undecided through the configured 90-day cutoff; no public deployment or occurrence is inferred. The timeout test source only covers a non-appealable custom-resolver escrow with no BondLedger position and does not test this combination. Add a timeout-specific DRM close/cleanup transition that settles pending round bonds before refunding the escrow, or block escrow finalization until the module cleanup succeeds; add a regression for appeal, undecided successor round, elapsed max duration, refund, and terminal bond status. Exact source hashes: `EscrowAppealEnabled.sol` `b1b0773d550ce04df6e1e91ad37973d888dc11194af95abd47de2f2bd656753f`; `EscrowCreationLogic.sol` `2f329d6667ed74dbc1867152537c84e368f2a90b099b8d7b9ae883289059c0e1`; `EscrowSettlementLogic.sol` `5d71820a146db541846f0ac3d3cd01cd4c31530ecddc748c3ad4bc7cebd63a6a`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; BondLedger facade `ResolverIncentiveModuleV2BondLedger.sol` `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`; `BondLedger.sol` `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`; timeout test `DisputeTimeoutRefund.t.sol` `1732b7c6fb4c65c33ee134deacc32f09f78c5ddc662aa26ede6a1fd1889013af`. A focused run later passed both tests in this file with `forge test --offline --skip HalmosEscrowProperties --match-path 'test/foundry/core/DisputeTimeoutRefund.t.sol' --summary`; the initial compile needed the unrelated missing Halmos test file excluded. The suite has no appeal or BondLedger position, so it does not exercise or clear this finding.


The mutual-split terminal route has the same fail-open cleanup property. `EscrowOptionalSplits.acceptSplit` permits a participant-approved split from `DISPUTED`, calls `_closeDisputeByMutualAgreement`, then transitions the escrow to `RESOLVED` and credits pull claims. DRM `closeByMutualAgreement` marks its dispute `Final` before calling `ResolverIncentiveModuleV2BondLedger.onDisputeFinalized`; it catches and emits on hook failure. The escrow then separately attempts `finalizeDispute`, but that call cannot retry cleanup because the DRM is already final, and its failure is also swallowed. If a pending appeal bond exists and BondLedger cleanup fails (for example, the facade no longer has BondLedger operator authority), the split becomes terminal while the bond remains pending and has no ordinary finalization route. This is conditional on cleanup failure; no such runtime state is inferred for the local rehearsal. `MutualSplit.t.sol` tests the disputed split using `DefaultResolutionModule` with no BondLedger and asserts only `RESOLVED`/claims, so it does not cover pending-bond cleanup failure. Add an injected-failure regression and make cleanup retryable or a precondition to terminal split settlement. Exact hashes: `EscrowOptionalSplits.sol` `2b99b8d4bda90553e4b1992e4009b7903d68c2d7bb0054f539d8887431b868fc`; DRM `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; facade `ResolverIncentiveModuleV2BondLedger.sol` `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`; test `MutualSplit.t.sol` `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`. The exact-pin `BondLedgerDifferential.t.sol` suite passed 11/11 on 2026-11-21. It exercises explicit forfeiture and normal finalization cleanup but not a cleanup-hook failure during a disputed split. Test SHA-256 `957c1468077c95f43dbc878ba431a363eccb609369a5ca6e9d0a98dfc3c964fb`.

### Low — SEW full-appeal resolver timeout cannot be force-progressed after appeal

At exact SEW 0.2.0 pin `633baec2c951476483b5469e4d6f6e72f16a0463`, `DecentralizedResolutionModule._executeEscalation` advances `currentRound`, writes the successor resolver and its `resolveBy`, but does not change `DisputeMetadata.status` from `Decided`. The selected enum includes `Open`, `Decided`, `Escalated`, and `Final`; `forceProgress` rejects every status except `Open` before reaching its explicit round-1 replacement branch. A temporary regression added to a copy of `AppealAuthoritativePath.t.sol` prepared and executed a valid appeal, confirmed round 1 remained `Decided`, warped beyond its resolve deadline, and observed `forceProgress` revert `DisputeNotOpen`. The regression passed 1/1. This makes resolver replacement unavailable after an appealed resolver times out, leaving the escrow disputed until its independent max-duration path (90 days in the selected local configuration). That timeout path is the one already shown to refund the escrow while failing to settle a pending appeal bond. Align the escalation status transition with `forceProgress`'s accepted states and add a checked-in appeal-then-timeout replacement test. This is a liveness finding, not an unprivileged state mutation. No selected source or checked-in test was changed.

Exact-source integration verification (2026-11-22): at selected SEW 0.2.0 commit `633baec2c951476483b5469e4d6f6e72f16a0463`, the checked-in `AppealAuthoritativePath.t.sol`, `BondLedger.t.sol`, and BondLedger-backed `BondLedgerDifferential.t.sol` suites passed 30/30, 25/25, and 11/11, respectively (Foundry 1.7.1 / solc 0.8.37). Two temporary regressions in a disposable full source workspace also passed 2/2: after appeal, timed-out round-1 `forceProgress` reverted `DisputeNotOpen` and left its BondLedger position pending; separately, the 7-day test timeout refunded the escrow while the round-1 position stayed `PENDING` and its operator pending count remained one. The selected deployment uses 90 days. Temporary combined test SHA-256 `ce5c15ebefbe0c6c5866c1f2e251b05d1a3d6b59300745cf503e721007dffa3e`; temporary test was removed, and checked-in differential test restored to SHA-256 `957c1468077c95f43dbc878ba431a363eccb609369a5ca6e9d0a98dfc3c964fb`. OpenZeppelin 5.4.0 matched the selected pnpm lock; shared `forge-std` revision was not independently pinned, and `test/foundry/halmos/**` was skipped because its Halmos submodule is absent. Treat as exact source-level regression evidence, not full dependency-qualified release testing. Selected source hashes: `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; `ResolverIncentiveModule.sol` `a9e6ec32e00f734eea20b800596776b2d578421f3620eeae2664fc6fb66e366b`; `ResolverIncentiveModuleV2BondLedger.sol` `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`; `BondLedger.sol` `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`. Exact-dependency rerun (2026-11-23) of the same checked-in source suites: `AppealAuthoritativePath.t.sol` passed 30/30, `BondLedger.t.sol` 25/25, and `BondLedgerDifferential.t.sol` 11/11, using Foundry 1.7.1 / solc 0.8.37, exact Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` (`Test.sol` SHA-256 `6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`), and OpenZeppelin 5.4.0 from the selected lock. Test hashes: appeal `64af63df059fdbd992ef272ce621f9053a7b14bcfd0c47a81add76dfa4a70a3e`, ledger `6f7cc7a2aaea0dd966c6edf5cae4fb4db0e0ba73a034c68ffd07c4bc078a3189`, differential `957c1468077c95f43dbc878ba431a363eccb609369a5ca6e9d0a98dfc3c964fb`. Halmos-dependent tests were excluded because the pinned Halmos submodule is absent. The checked-in suites still contain no unauthorized-DRM-mutator regression, no pending-BondLedger cleanup assertion on the 90-day timeout, and no selected-facade mutual-split failure injection; the temporary targeted regressions above remain necessary evidence for those paths. The full source suite is not qualified by these focused passes.

Exact source hashes: `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; `DecentralizedResolverStructs.sol` `72d59511986b19095810d1d590f724500e866e644aab8fa0c5d81329d1f8cd95`; `AppealAuthoritativePath.t.sol` `64af63df059fdbd992ef272ce621f9053a7b14bcfd0c47a81add76dfa4a70a3e` at the selected pin. The passing regression existed only in a temporary test copy.

### Low — PRF 0.2.0 V1 allocator accepts no-code immutable dependencies

At exact selected source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `ProductionProRataAllocatorV1`'s constructor rejects zero `admission_` and `authority_` addresses but does not require either to contain code. A nonzero EOA/no-code admission address can therefore be bound permanently; `activate` later calls `admission.admissionReceipt(receiptId)` and ABI decoding reverts, so that allocator can never activate a funded operation. A wrong no-code `operationAuthority` similarly prevents the configured reserve from controlling allocator transitions, while the bound address itself becomes the only authority. These are privileged constructor-misbinding/liveness risks, not unprivileged access paths. Require code for both dependencies and add negative constructor tests; also assert the cross-contract identities during deployment preflight. The selected local profile expects deployed admission/reserve contracts, but its dirty artifact manifest prevents exact artifact attribution and its existing Medium funding/recovery defect remains independently blocking. `ProductionProRataAllocatorV1.t.sol` passed 11/11 under the locally present OpenZeppelin 5.7.0 files whose provenance limit is noted above; its constructor cases use deployed dependencies and do not include a no-code binding regression. The source-level misbinding finding remains untested. Source SHA-256 `3fb1f9a5ca5846129a02c2239428bd0c62b5e56cb68d3081f7527a9ab7d49ad0`; test SHA-256 `3e3ffb63d3049bd090a7d772cccbe22034ec58b50797a566188fc8bd8a2c7727`.

Exact-source allocator test rerun (2026-11-23): `forge test --offline --match-path test/ProductionProRataAllocatorV1.t.sol --summary` passed 11/11 at parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb` (Foundry 1.7.1 / solc 0.8.33). This rerun confirms checked-in claim-tree, receipt-snapshot, exact-token-delta, cancellation, authorization, and reentrancy coverage; it does not cover no-code immutable constructor bindings or the reserve-level funded-state dead end. The installed OpenZeppelin source still was not independently matched to the exact dependency gitlink, so classify this as source-content verification, not dependency-qualified release evidence. No source or test files changed.

### Low — PRF 0.2.0 V1 reserve accepts a no-code token binding

At exact PRF 0.2.0 source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `OnchainShortfallReserveV1`'s constructor checks `token_ != address(0)` but does not check `token_.code.length`. Binding a nonzero EOA or no-code address therefore lets construction succeed but makes later typed ERC-20 calls such as `balanceOf` fail; the immutable reserve cannot accept deposits or create a usable availability snapshot. The selected local crosswalk binds `token_` to the deployed `prf/local-token`, so this is a privileged constructor-misbinding/liveness risk, not evidence that the selected address is wrong or a live exposure. Require a code-bearing token at construction and assert its approved identity/runtime during deployment preflight; add a no-code constructor regression. The exact `OnchainShortfallReserveV1.t.sol` suite passed 17/17 at the selected source content, but it does not test a no-code token binding. Reserve source SHA-256 `59b4d2754ef3dc25c17bc7d3738730c50c22e4d12e5219eb314291ce51367d7c`; test SHA-256 `9451769a162ad9a8cd1009ed0ef6e64a62297bef3779aa4dad2ba673a493f7df`. The existing V1 funding/activation dead end and dirty artifact provenance remain independently blocking.

Queue item 2 V1 dependency-tree forced recompile (2026-11-23): at exact PRF 0.2.0 source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `OnchainShortfallReserveV1.t.sol` passed 17/17 after a forced 116-file compile, and `ProductionProRataAllocatorV1.t.sol` passed 11/11 after a forced 117-file compile, both with Foundry 1.7.1 / solc 0.8.33. Foundry used the local `lib/openzeppelin-contracts` source tree reporting package version 5.7.0. A clean JJ checkout of canonical tag `v5.7.0` resolved to the lock commit `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`; its 897 files byte-match the canonical PRF submodule and test-workspace trees. Shared Forge Std remains an unpinned symlink. The V1 funded-state dead end, test-harness dependency pinning, and dirty release artifact provenance remain open.

Queue item 6 PRO-95 forced clean compile with exact test dependencies (2026-11-23): at candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, `PARTIAL_FILL_STAGE=2 forge test --offline --force --no-match-contract 'GateE.*RealProof' --no-match-test 'test_ExportBootstrap|test_ExportGenesis' --summary` compiled 170 files with solc 0.8.33 and passed 349/349 tests across 36 suites. OpenZeppelin v5.7.0 and SP1 `d3629729c3216eb51bd4859d027a8eb729399fa4` match the pinned source trees; Forge Std `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` was checked out with JJ for this run, replacing the newer shared symlink temporarily. The original symlink was restored and JJ reports the candidate workspace clean. The five manifest/input-dependent Gate E real-proof tests and four stage-0/1 bootstrap/genesis exporter tests remain unrun by this filtered command. This supersedes the earlier clean-rebuild attempt that ended during compilation. PRO-95 remains candidate-only and disabled; these tests do not prove deployed source/runtime identity, guest ELF/VKey equivalence, or production readiness.


### Low — BondLedger inherited role revocation bypasses pending-position guard

At selected SEW 0.2.0 source `633baec2c951476483b5469e4d6f6e72f16a0463`, `BondLedger.removeAuthorizedCaller` checks `pendingBondsByOperator[caller]` and refuses removal while liabilities are pending. However, `BondLedger` inherits OpenZeppelin `AccessControl` and does not change the admin role for `AUTHORIZED_CALLER`; the constructor grants `DEFAULT_ADMIN_ROLE` to the configured admin. The selected local bootstrap grants BondLedger `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to `shared/timelock` and asserts both are removed from the deployer. After bootstrap, the configured Timelock can therefore call inherited `revokeRole(AUTHORIZED_CALLER, operator)` directly, bypassing the custom pending-count guard. `settleBond` requires both `AUTHORIZED_CALLER` and the position's recorded operator, so revocation makes outstanding positions un-settleable by the facade. If dispute-finalization cleanup then calls the facade, BondLedger reverts; the DRM catches the hook failure after setting the dispute `Final`, and the escrow terminal route cannot retry the hook. Pending principal can remain unclaimable. This requires an authorized Timelock action; it is a liveness/custody-control risk, not an unprivileged path or evidence that the checked-in bootstrap has already misconfigured the role. I also checked inherited `renounceRole`: the pinned [OpenZeppelin AccessControl 5.4.0 source](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v5.4.0/contracts/access/AccessControl.sol) allows only the role holder itself to renounce (the caller must equal `callerConfirmation`), while the selected `AUTHORIZED_CALLER` is the `ResolverIncentiveModuleV2BondLedger` contract. That facade exposes settlement/posting operations but no generic call or role-renunciation forwarder, so self-renunciation is not reachable through the selected composition. Its source SHA-256 is `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`; the parent `ResolverIncentiveModule` source is `a9e6ec32e00f734eea20b800596776b2d578421f3620eeae2664fc6fb66e366b`. This does not reduce the inherited admin `revokeRole` finding. Restrict generic revocation for `AUTHORIZED_CALLER` while pending positions exist, or make the pending count invariant apply to all revocation paths; add a regression using inherited `revokeRole` with a pending position and a composed terminal cleanup test. The existing `BondLedger.t.sol::test_authorizedCallerCannotBeRemovedWhilePositionsArePending` exercises only `removeAuthorizedCaller`, not inherited revocation (test SHA-256 `6f7cc7a2aaea0dd966c6edf5cae4fb4db0e0ba73a034c68ffd07c4bc078a3189`). BondLedger source SHA-256 `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`; the related terminal hook/fail-open paths and source hashes are recorded above. Source/tests inspected at the exact pin; tests not run for this continuation.

### Low — PRF V1 accepts an invalid initial verifier-registry snapshot

At PRF source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `SewConfigurationExecutor` requires only a nonzero `initialVerifierRegistryRoot_` in its constructor; it does not require that root to be sealed or equal to `verifierRegistry.canonicalRoot(root)` (`src/integrations/sew/SewConfigurationExecutor.sol`, SHA-256 `184ad5b3b6871194deadcb4cf620bb7157996a9e974b865644ed83c4b119bef6`). The paired `PrfStatementAdmission` checks that the active root is sealed and canonical before admitting any statement, so an invalid initial root makes the selected admission path fail closed. A later configuration transition to a valid root changes configuration root/epoch, while admission's expected root/epoch are immutable. `ProductionProRataAllocatorV1` also holds its admission address immutable, and the reserve binds the allocator once. Therefore the bad initial root cannot be corrected within the already-deployed stack; replacement/redeployment is required. Require the initial registry snapshot to be sealed and canonical at executor construction, and cover invalid initial-root cases. This is a Low privileged deployment-misbinding/liveness finding, not a proof-verification bypass. At the exact pin, `test/PrfConfigurationAuthorizationConformance.t.sol` covers an unsealed *new* registry root during a transition, but neither that suite nor `test/PrfStatementAdmission.t.sol` covers an unsealed initial root in the executor constructor. The exact test sources were inspected, not run.


The PRF 0.2.0 V1 local authority binding is explicitly development-only: `config/pro-rata/environments/local.edn` resolves `PrfLocalAuthorityAdapter.governor_` to the deployer EOA. At source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, that address alone can authorize/revoke configuration decisions and update the authority state root; the adapter itself supplies no vote, quorum or delay. This matches its source documentation and the profile is local-only, so I classify this as a production-readiness exclusion rather than an additional source defect. Any public deployment must replace this binding with the separately reviewed governance execution contract and verify the complete Governor/Timelock call path.


**Medium — Root Governor cannot cancel queued Timelock operations.** The root environment constructs `TimelockController` with an empty proposer array, then its only Timelock bootstrap action grants `PROPOSER_ROLE` to `shared/governor`; no action grants `CANCELLER_ROLE`. In the selected OpenZeppelin Contracts 5.4.0 source, `GovernorTimelockControl._cancel` calls `TimelockController.cancel` for a queued proposal, and `cancel` is guarded by `onlyRole(CANCELLER_ROLE)`. OpenZeppelin's Timelock constructor grants both proposer and canceller roles only to addresses in the constructor's proposer array, which is empty here. Consequently, a Governor cancellation attempt after queueing reverts at the Timelock call and leaves the operation scheduled. The deployer retains `DEFAULT_ADMIN_ROLE` and could grant a canceller out-of-band, but this is not the configured Governor recovery path and preserves an unreviewed privileged escape hatch. Grant `CANCELLER_ROLE` to the Governor in the reviewed bootstrap, assert both roles, and renounce the temporary deployer admin so Timelock administration follows the intended self-administered governance model. This is a configuration-level governance safety finding; no live deployment impact is inferred. The exact 5.4.0 source was checked against the version pinned by the SEW lockfile; no tests were run.

Configuration continuation (2026-11-26): local, Base fork, and Base candidate
overlays now grant `CANCELLER_ROLE` to `shared/governor` after the proposer grant
and assert the resulting role. Local and fork resolution pass with spec hashes
`0xb0790dffa77b340722e3aceb4064c1be3969363a5faf227e4440bbb5183ea300` and
`0x9918c1063c4948f0ad80ae3bf12e46cc90da97b7906c210f5cfaeac2119dc162`;
their resolved specs contain both actions and the canceller assertion. The Base
candidate remains unresolved because `shared/timelock.admin` is still a
deployer placeholder rejected by the public-network guard. This config change
closes the missing Governor canceller wiring in local/fork candidates and
proposes it for Base; it does not provide runtime role-state evidence or remove
the separate temporary deployer-admin authority. No tests were run.


#### SEW 0.1.2 core default-resolver rotation boundary

At the exact SEW 0.1.2 source revision `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `DefaultResolutionModule.setResolver` changes the module's default resolver, while `BaseEscrow._isAuthorizedDisputeResolver` uses the escrow-local `disputeResolver` once assigned. The dispute-opening path obtains and stores the then-current module resolver on that escrow; the authorization path does not consult later module state for an active, assigned dispute. Escalation explicitly changes the escrow-local resolver when supported, while this selected default module does not support escalation. The bounded trace found no mid-dispute takeover through a global resolver update. This does not qualify the configured resolver's code identity, module role state, or the complete dispute lifecycle. Exact source hashes: `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `EscrowDisputeLogic.sol` `53a149d859657b6bc209b7d73e72b5454d20760ea7a935b91e69ad9417da03a6`. The exact-pin `test/foundry/core/EscrowDispute.t.sol` suite passed 5/5 on 2026-11-20 (test SHA-256 `5ea57e8406aabfb72208702d7990f3e6a200977f3c48656f74a2e3cd07865872`). Its resolver-rotation tests exercise the shared `BaseEscrow` behavior through full `EscrowVault`; they do not instantiate the selected minimal `SewCoreVault`, so they support the inherited path only and do not close composition review.

The selected minimal composition's own `test/foundry/core/SewCoreVaultProfile.t.sol` passed 10/10 at the same source pin on 2026-11-20 (test SHA-256 `0b6571fd362c66dc1d628cd48cf686261a1de849411ea89810ef7a082cccc0a1`; `SewCoreVault.sol` SHA-256 `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`). It covers disabled appeals/partial-release/yield behavior, single-resolver settlement, timeout refund, pull settlement and failed-transfer recovery, plus a harnessed Timelock/guardian/admin handoff and governance slow lane. This closes that profile-test execution gap for the selected local code path; it does not establish that the Base candidate's live contracts, roles, token, or plan match the harness, nor does it close other source families or the skipped pause test.

Exact-pin rerun (2026-11-22): created a temporary JJ workspace parented at `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`. The initial Foundry attempt could not compile the unrelated `test/foundry/halmos/HalmosEscrowProperties.t.sol` because `lib/halmos-cheatcodes` is absent. Re-running the focused vault profile with `--skip Halmos` passed 10/10 under solc 0.8.37. The temporary workspace used the available `@openzeppelin/contracts` package reporting version 5.4.0 and a `forge-std` symlink to `/home/user/Code/forge-std`; neither dependency tree's content was independently verified against the selected release lock/gitlink. Foundry cache/output stayed in `/tmp`; no source changes were made. This corroborates the selected vault profile tests only, not the complete SEW core release or Base candidate.

SEW 0.1.2 settlement derivation follow-up (2026-11-22): the exact selected pin's `SettlementLogicEquivalence.t.sol` passed 6/6 fuzz tests (256 runs each) under solc 0.8.37. It compares the library with the legacy reference for pending-settlement expiry, timed actions, no module, non-module contract, and a well-formed module response. It does not test successful short/malformed return data. At this pin, selected `DefaultResolutionModule.getAppealDeadlineAndRound` returns canonical `(0, 0, false)`, which triggers the snapshotted global appeal-window fallback; no appeal-window or settlement-order bypass was found in that selected route. The generic decoder's successful nonempty malformed-response behavior remains a governance-selected module compatibility/liveness constraint described above, not an observed selected-module defect. Exact source/test hashes: `EscrowSettlementLogic.sol` `5d71820a146db541846f0ac3d3cd01cd4c31530ecddc748c3ad4bc7cebd63a6a`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`; test `SettlementLogicEquivalence.t.sol` `9deae42c358fd64d1f8c65f767adacf76db152a0fce7a620752007cd064e7ea4`. The temporary workspace used OpenZeppelin 5.4.0 and shared `forge-std`; dependency source identity remains unverified.

**Low — SEW core lifecycle fee-on-transfer regression does not reach the vault.** At exact 0.1.2 source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `EscrowLifecycle.t.sol::test_createEscrow_FeeOnTransfer_Deficit` calls `vm.expectRevert()` and only then evaluates `SettingsValidationLibrary.getDefaultSettings()` as an argument to `vault.createEscrow`. That library call is the next external/delegate call and does not revert, so Foundry fails with `next call did not revert as expected` before executing the vault call. The focused lifecycle suite confirms this: two tests passed, one pause test was skipped, and this test failed at the stale expectation; its trace ends at `getDefaultSettings` and contains no `createEscrow` call. The actual shared `EscrowCreation` path checks `balanceAfter - balanceBefore` against the requested amount and reverts with `AccountingDeficit` when less is received; the selected `SewCoreVault._pullTokens` alone does not enforce the delta, so this base-level check is material. Move settings construction before `expectRevert`, then assert the exact error and rerun on `SewCoreVault` as well as the legacy full vault. This is an actionable test gap, not evidence that the receive-delta guard is absent. Test SHA-256 `ea2f3dd898738a878e899c961ccecc2b9892fa055e76cf2bfcb97d1056487387`; `EscrowCreation.sol` SHA-256 `b240fb4a8fea2ba06a7f9636ce4fa389c35a3739250bb6e91e6ac62d83484bfc`.

Selected-vault regression follow-up (2026-11-22): in a disposable JJ workspace at the same source pin, I added a temporary test to `SewCoreVaultProfile.t.sol` that constructs settings before arming the revert expectation and checks exact `EscrowCreation.AccountingDeficit(token, 1)` on a fee-on-transfer token. The selected `SewCoreVault` path passed 1/1 under solc 0.8.37. Temporary test SHA-256 `b73ea7d10189598d9178ef01b00270c68dd9b94e3fb4c6317d94f6e008323adc`; selected vault source SHA-256 `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`. This verifies the production guard in the selected minimal composition, but the checked-in legacy test remains stale and the regression is not checked in. The checkout is temporary; no selected source/test modification remains.


#### SEW Monad 0.1.1 intake-pause operation includes dispute blocking

Pinned timeout-path continuation: `BaseEscrow._authorizeTimedActionAndSource` permits either escrow party, an account with `ROLE_KEEPER`, or `ROLE_TIMELOCK` to invoke timed actions. `resolveDisputeByTimeout` additionally requires the per-escrow `disputedTimeoutEnabled` snapshot, `DISPUTED` state, no pending resolver settlement, and elapsed `maxDisputeDuration` measured from the dispute timestamp; then it finalizes the module and books the sender refund. Neither this timeout path nor resolver settlement is guarded by `_requireNotPaused`, so the intake pause blocks opening a dispute but does not itself freeze settlement or timeout recovery for an already-open dispute. This is a bounded source trace only: the Monad profile leaves timeout policy/authority assignments unresolved and no chain deployment is qualified. Exact `BaseEscrow.sol` hash: `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`.

The Monad profile lists both `dispute` and `intake-pause`. At exact selected SEW 0.1.1 source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `EscrowConfiguration.pause` says new creation stops while existing disputes remain available, but `BaseEscrow.raiseDispute` also calls `_requireNotPaused`. A sender or recipient therefore cannot open a dispute on an existing PENDING escrow while the guardian/timelock pause is active. `PauseLocking.t.sol::test_AllCriticalFunctionsRespectPauseDuration` expects this revert, but the suite is disabled by `TestConfig.RUN_PAUSE_TESTS = false` and its setup omits required escrow registration. A temporary exact-source run with both defects repaired passed 1/1; see the bounded regression evidence below. The checked-in test expectation alone is not runtime evidence. Resolve whether `intake-pause` intentionally suspends new dispute intake, then align the policy description, operation matrix and incident procedure. This is a policy/readiness contradiction, not a new unprivileged code defect; the Monad candidate is disabled and no live impact is inferred. Exact pinned source hashes: `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`; `EscrowConfiguration.sol` `93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`; `EscrowVault.sol` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; `PauseLocking.t.sol` `fca5429fbd006ace85911782a692f5b8fc5b24a48944f8a0ce8d3ee5929c9334`; `TestConfig.sol` `0b8780edc794588867e646362f2ea7b89cb04cd897b9024ff3d52dad1c58681d`.

Recovery-action continuation: the same selected `EscrowConfiguration` exposes
`unpause()`, restricted to `ROLE_TIMELOCK`, while the profile lists only
`intake-pause`; the stored local rehearsal records `pause` and later Timelock `schedule`/`execute` calls before new escrows are created, but omits their target calldata, so it does not prove whether `unpause` ran. The profile has no explicit recovery operation or unpause postcondition, and the Timelock identity is unresolved. Include the authorized unpause procedure and demonstrate its
postcondition, or state explicitly how pause recovery is handled before
candidate use. The earlier dispute-intake policy contradiction remains
separate. This is a Low operational-readiness gap, not an implementation flaw
in `unpause`; exact `EscrowConfiguration.sol` SHA-256 is
`93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`.

### SEW Base external-dependency inventory and governance liveness

The SEW standalone Base Sepolia crosswalk now includes the selected Circle test-USDC, SEW governance token, and Governor as profile-scoped external dependencies; its existing Timelock remains represented in the contract rows. This corrects a crosswalk inventory omission and does not change the profile disposition. The Circle row points to the previously reviewed Circle source/release and retains the historical two-provider observation and unresolved implementation metadata/source equivalence. The token and Governor rows pin SEW 0.1.2 source files and hashes, but their retained chain observation does not include runtime code hashes or exact deployed-source verification.

The observation `config/sew-core/observations/base-sepolia-governance-wiring-20261031.json` records zero delegated votes at block 52786925 while the selected Governor reports a 4,000,000 SEW absolute quorum and a 5,000 SEW proposal threshold. It also records nearly the entire fixed token supply at one owner address. This is historical evidence only and has been superseded by the 2026-11-21 observation below, which records an actual owner delegation to a single address. The profile stays BLOCKED on explicit approval and custody review of that delegation, not on the historical zero-vote state.

### Root DRM authority wiring at the pinned SEW 0.1.0 source

The selected `DecentralizedResolutionModule` constructor grants `DEFAULT_ADMIN_ROLE` to `initialOwner` and does not grant `ROLE_TIMELOCK` (source SHA-256 `add5013f3752fb9995ec985b8376d4469df52674550fecfa405a46182fe02c29`, exact revision `ukqvkxyqpvpxzlolusynwzronwkqooqq`). Root architecture binds `initialOwner` to the deployer. Each checked-in root environment grants the Governor `PROPOSER_ROLE` on the shared Timelock, but has no bootstrap action to install `DRMAdminFacet`, grant the DRM `ROLE_TIMELOCK`, or register the vault. The module's admin stubs delegate to the facet and revert `AdminFacetNotSet` while none is installed; the vault also cannot initialize disputes until its address is registered. The deployer can still perform the one-time initial facet installation and, as `DEFAULT_ADMIN_ROLE`, grant `ROLE_TIMELOCK`; therefore this is a missing governance/setup handoff with retained deployer authority, not an irreversible source lockout. Add reviewed facet deployment/identity, role grants and assertions, and vault registration to the selected plan before disputes are represented as available. No tests were run for this trace.

### Root PRF public-values schema mismatch — corrected in current local/fork configuration

The earlier root architecture bound PrfRealizedAllocationVerifierAdapter.publicValuesSchema_ to v1. At exact PRF deployables 0.2.0 source revision 88393ad637d5c927b95b7c8a96799cdedba8f5cb, the adapter accepts only keccak256(evm-bytes32-v1) and exactly 32 public-value bytes, so the earlier configured value reverted PublicValuesSchemaMismatch. This was a configuration blocker, not a proof-validation bypass. The 2026-11-26 architecture now selects evm-bytes32-v1 for local and fork root specs. The 2026-11-23 dependency-free regression passed 1/1: the old schema rejected while the supported schema passed against an accept-all verifier stub. It verifies schema gating only, not SP1 proof validity, guest identity, or deployment binding. Adapter source SHA-256 4f759ec37939db41cffddab975cdddaa97cbdd5ead42e46fca63405a9abe980b; temporary test SHA-256 0aa076c80804662459a8fe02e293b3613e3211b29aa8350f14ff8439f737622c. The current local/fork schema mismatch is closed; guest ELF/VKey provenance and usable registry bootstrap remain open.

The available `prf-coprocessor` source at JJ parent `c027a600322527a7eb0cd2e217c116435498653b` supports that intended schema: `realized-statement-sp1-program/src/main.rs` commits the decoded statement root as exactly 32 raw bytes (SHA-256 `a9cdd755e098eeae716ec67693780277e073edaf7e8f93a736753613c3837a50`), and `sp1-script/src/bin/realized_statement_evm.rs` labels the program `realized-statement-sp1-program.v1` with `public_values_schema: "evm-bytes32-v1"` (SHA-256 `39c800f6a7aab8f950f01d5f3c118ba183c09d8301f1f486d7c830dda27fd5b3`). This is source-level shape/schema agreement only: that revision is not tied to the configured ELF SHA-256 or VKey by a reproducible build record, and root bootstrap does not register an entry committing the adapter's schema and identity. The selected guest/registry proof path therefore remains unqualified.

#### PRF V2 permissionless prepared-operation registration

At exact PRF 0.2.0 source revision `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `SourceBoundProRataRatificationControllerV2.registerPrepared` is callable by anyone once the prepared controller reports the operation as `Prepared`; it only sets the ratification controller's local state to `Prepared`. The funding and refund entry points separately require `executionCallerBound` and the exact bound caller. Thus registration is not a way to bypass the ratification authority. It does create a dispatcher integration requirement: if an untrusted party has already registered an operation, a dispatcher that unconditionally repeats `registerPrepared` will revert, although the authorized caller can proceed directly to `ratifyAndFund` because the local state is already `Prepared`. The profile selects no dispatcher, so whether a future caller handles this state idempotently remains unverified. The exact checked-in `SourceBoundProRataRatificationControllerV2.t.sol` source has no explicit unrelated-pre-registration-then-authorized-ratification case; it covers ordinary registration and later gated flow. This is an integration test gap and bounded liveness observation, not a standalone security finding. Exact controller source SHA-256: `6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8`. Tests were not run.

### PRF 0.4.2 local bootstrap supplies a forbidden zero genesis root

All three local files, `local.edn`, `local-clean.edn`, and `local-revised.edn` (each SHA-256 `588d976e770b013d351e3bc9a436ae49aab44f013ad2959a19baff3efc7bccb4`), invoke `PrfChainInstanceGenesis.sealGenesis` with `0x000…000` as the canonical chain-instance root. At the exact selected PRF 0.4.2 source revision `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, `sealGenesis` reverts `ZeroRoot` when this argument is zero before checking runtime hashes or setting the sealed state (`src/core/PrfChainInstanceGenesis.sol`, SHA-256 `f3a5564a08da5e7fef68430c1c52f66857b3e90b2ad6685d463fea454b20dc10`). Therefore none of these local bootstrap variants can seal genesis as written, so subsequent admission and entitlement operations cannot proceed through them. Replace the placeholder with a nonzero root derived from the final deployed addresses and runtime hashes, and retain the derivation and approval evidence. This is a retryable local configuration blocker; no live deployment impact is inferred. A later targeted `forge test --offline --match-path 'test/PrfGenesis.t.sol' --summary` run passed 10/10 tests, but the suite contains no zero-root regression and does not validate the selected environment argument.

#### PRF 0.4.0 immutable entitlement table and claim path

At the Base-selected PRF 0.4.0 source revision `353062b667e900b6735fea6fd7ef7a61fd5282e3`, `CommittedImmutableEntitlementRepresentationV1` stores ordered commitments in immutable bytecode shards and computes a domain-separated ordered tree plus count/total summary. `ProductionProRataAllocatorV2.activateEntitlement` requires deployed representation code and exact agreement on logical root, count, total, and funded amount. Each withdrawal reconstructs the entitlement commitment from operation/allocation binding, index, canonical claim-identity hash, beneficiary, amount, beneficiary profile, and salt, then verifies the table path and its root/count/total. For odd-width levels, the allocator requires the duplicated final sibling to equal the current node, matching the representation's duplicate-last construction. Withdrawals also enforce the live proof mode, unique index and claim identity, aggregate amount/count and outstanding-liability bounds, and exact token balance deltas after updating accounting state. This bounded trace found no additional claim bypass. It does not resolve the separate guest ELF/VKey provenance, approval-root, proof-mode governance, or current runtime/readiness blockers. Source SHA-256: table `c05440e28bc6e5fb0998fe6456355c0d84aff85fa3224679ae3dac6bdc15cc80`; allocator `6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`. Tests were not run.

#### SEW Core 0.1.2 pull-claim reentrancy boundary

At exact selected SEW 0.1.2 source revision `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `EscrowAccounting.withdrawEscrow` is `nonReentrant`, permits claims only when the state is `PENDING`, `RESOLVED`, `RELEASED`, or `REFUNDED`, reads the caller-specific claim, clears it and decrements `totalClaimableAssets` before the external transfer, and emits the withdrawal only after transfer succeeds. `SewCoreVault._transferTokens` uses `SafeERC20.safeTransfer`; a failed transfer reverts the accounting effects atomically. The bounded trace found no callback route to claim the same balance twice. It does not verify exact recipient deltas: transfer-tax or rebasing assets can make actual proceeds/backing diverge from the recorded claim. `EscrowCreation._createEscrow` rejects under-receipt at deposit, but the withdrawal path does not enforce exact recipient balance changes. Treat exact transfer behavior and proxy authority as token qualification gates for Base USDC. Source SHA-256: EscrowAccounting `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; SewCoreVault `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`; EscrowCreation `b240fb4a8fea2ba06a7f9636ce4fa389c35a3739250bb6e91e6ac62d83484bfc`. No tests were run.

#### SEW Monad 0.1.1 partial-release and pull-payout operation matrix

At the exact selected SEW 0.1.1 revision `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `EscrowVault.partialRelease` accepts only `PENDING` escrows, rejects escrows with a configured v2.5 yield module, requires a nonzero amount no greater than the unreleased remainder, checks the selected release strategy, and creates a claim through `_finalizeClaimableSettlement`. It leaves the escrow `PENDING` until cumulative release equals the amount after fees. The inherited `EscrowAccounting.withdrawEscrow` explicitly permits `PENDING` and is a separate recipient-authenticated call that clears claim accounting before the vault transfer. The Monad profile lists `release` but omits both `partialRelease` and `withdrawEscrow`. The pinned `DefaultReleaseStrategy` allows only the original sender or the nonzero delegated release address; the `partialRelease` caller applies the same canonical escrow payload and strategy check as terminal `release`. The recipient’s separate `withdrawEscrow` call is authenticated by its own claim balance and always transfers to `msg.sender`. No unauthorized release or claim-withdraw path was established in this trace. The stored 2026-10-27 local rehearsal records five `withdrawEscrow` calls, but no `partialRelease`; this is historical local evidence, not a fresh Monad run. The gap is in the profile's operation matrix and in the lack of an explicit rehearsal boundary for partial release, not a claim that the stored rehearsal omitted withdrawal execution. Add both actions to the operation matrix and rehearse partial release plus recipient withdrawal, or explicitly exclude partial release; for every claim-producing transition include the beneficiary's later `withdrawEscrow`. This is a Low assurance/runbook gap, not an unauthorized payout path. Exact hashes: DefaultReleaseStrategy `46504030c66586825de738a08555ef339e61f4686fc345590679ec386fead01d`; EscrowVault `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; EscrowAccounting `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; EscrowSettlement `e6cb542fe876ab3ab58a90db1ec51fdb477c9b48e05ba8c6cfb147eb3e512b24`. Source code was inspected; this continuation did not run partial-release-specific tests.

A further exact-pin operation-matrix check found that `EscrowSettlement.sol` exposes `proposeSplit`, `acceptSplit`, and `cancelSplit`. Either escrow participant may propose a split while the escrow is `PENDING` or `DISPUTED`; the counterparty may accept it unless a resolver settlement is pending or any amount was partially released. Acceptance transitions to `RESOLVED`, closes a disputed case best-effort, and creates pull claims for both parties. The Monad profile does not list mutual split and does not explicitly exclude it; its stored rehearsal contains no split calls. Record a Low operation-matrix/rehearsal gap: explicitly include and rehearse proposal, acceptance, cancellation/expiry, and both beneficiaries’ withdrawals, or explicitly exclude this lifecycle in the approved scope. This is an assurance/scope gap, not evidence of an unauthorized settlement. Exact source commit `6138a9fddf953cd5f651f6367c35cc9410592fd7`; `EscrowSettlement.sol` SHA-256 `e6cb542fe876ab3ab58a90db1ec51fdb477c9b48e05ba8c6cfb147eb3e512b24`. The exact-pin `test/foundry/core/MutualSplit.t.sol` source (SHA-256 `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`) includes pending/disputed acceptance, expiry/cancellation, and both-beneficiary withdrawal cases; it was inspected, not run in this continuation. Thus the remaining gap is profile operation selection and candidate-specific rehearsal evidence, not absence of unit regression coverage. No tests were run for this continuation.


SEW full-appeal 0.2.0 test verification attempted at exact source parent `633baec2c951476483b5469e4d6f6e72f16a0463`. Both `forge test --offline` and `forge build --offline` fail before compiling because the checkout lacks `lib/halmos-cheatcodes/src/SymTest.sol`, imported by `test/foundry/halmos/HalmosEscrowProperties.t.sol`. The dependency is absent at this pinned checkout, and no substitute from another release was used. This is an environment/dependency verification blocker; the existing SEW 0.2.0 source findings remain untested at this pin. Restore the exact locked dependency/submodule and rerun the planned suites.


#### SEW 0.1.0 pinned core-suite verification

At the exact selected SEW 0.1.0 source change `ukqvkxyqpvpxzlolusynwzronwkqooqq` (working-copy parent `cb2af2f9`), the exact pinned core paths completed with 595 passed, 0 failed, 4 skipped under Foundry 1.7.1 / solc 0.8.37. Command: `forge test --offline --skip 'test/foundry/halmos/**' --match-path 'test/foundry/core/**' --no-match-path '*disabled*' --summary`. The Halmos property path was excluded because `lib/halmos-cheatcodes/src/SymTest.sol` is absent at the checkout. The four reported skips are the opt-in EscrowLifecycle pause test, the explicitly unimplemented EscrowVaultAccounting recovery test, and suites whose setup unconditionally skips GuardianPause and PauseLocking. OpenZeppelin 5.4.0 came from the installed package for SEW 0.1.2 after confirming the 0.1.0 and 0.1.2 `pnpm-lock.yaml` SHA-256 values are identical (`682550e1120324537bb5a73342999b65f7d45d3efe1a9c7aa7c8c57471a7ce6f`). `forge-std` came from `/home/user/Code/forge-std`; the selected source only remaps it and does not pin a revision, so this remains source-level suite evidence rather than a dependency-qualified release-suite result. The suite also includes tests deploying broader `EscrowVault` components, not just the configured root `SewCoreVault`; no profile-composition inference is drawn. The test workspace and dependency symlink were removed and the exact source checkout remained clean. This closes the previously uncounted test-execution evidence only; source findings, mixed PRF/SEW composition, artifact/runtime closure, deployment binding and chain-state review remain open.


#### PRF 0.2.0 pinned source-suite verification

At the crosswalk-selected PRF EVM source pin `88393ad637d5c927b95b7c8a96799cdedba8f5cb` in `/home/user/Code/.workspaces/source-review-prf-v020`, `forge test --offline --out /tmp/prfv020-review-out --cache-path /tmp/prfv020-review-cache --json` returned exit 1: 244 tests succeeded and five opt-in deployment-derived Gate E tests failed before their assertions because required environment inputs were absent (`GATE_E_MANIFEST`, `GATE_E_ENTITLEMENT_INPUT`, and `GATE_E_ENTITLEMENT_MANIFEST`). Excluding only `GateEDeploymentDerivedRealProof` and `GateEEntitlementDeploymentDerivedRealProof` with `forge test --offline --skip GateEDeploymentDerivedRealProof GateEEntitlementDeploymentDerivedRealProof --out /tmp/prfv020-review-out --cache-path /tmp/prfv020-review-cache --json` passed all 244 remaining tests across 27 suites. These failures are missing E2E deployment/proof fixtures, not observed contract assertion failures. The real proof and deployment-derived integration path remains unverified; the 244 passing tests do not close source review, profile-specific composition checks, dirty-source provenance, or live-chain qualification.

#### PRF 0.4.2 staged source-test verification

At selected PRF 0.4.2 source pin `0dad4c2790a60ecca9a41c5d518f99522eab94ce` (`/home/user/Code/.workspaces/protocol-source-review-prf-0.4.2`; the checked-out `src/core/PrfStatementAdmission.sol` SHA-256 matches the recorded exact-source hash `2e66f0872561566ce71c27d183a30a71fec9fbfb57f46816f975552d2e0109f9`), the ordinary suite excluding Gate E live-deployment tests and the two stage-controlled test files passed 297/297. The staged tests were then run according to their intended phases: stage-0 `test_ExportBootstrap` passed 1/1; stage-1 `test_ExportGenesis` passed 1/1; stage-2 controlled settlement suite passed 14/14; stage-2 AccountingReviewBoundary suite, including inherited settlement cases and six boundary cases, passed 20/20. All 333 executions in these phase-appropriate runs passed. An earlier aggregate attempt with a single `PARTIAL_FILL_STAGE=2` across all phases failed only the four stage-0/1 exporter assertions; a default-stage aggregate had failures in tests that explicitly require stage 2. These are staged harness configuration requirements, not contract failures. The deployment-derived Gate E tests remain excluded because their live manifest/proof inputs are unavailable and must be run against a qualified deployment fixture. Exact JJ status/log could not be read in this environment because the repository secure-config directory is read-only; no source files were edited, and build outputs/caches were kept under `/tmp`. This evidence does not resolve the existing source findings, guest ELF/VKey mismatch, complete source closure, or profile/runtime qualification.

#### PRF 0.4.0 Base source-suite verification

At the crosswalk-selected PRF source pin `353062b667e900b6735fea6fd7ef7a61fd5282e3` in `/home/user/Code/.workspaces/source-review-prf-v040`, `src/core/PrfStatementAdmission.sol` SHA-256 matches the recorded source hash `60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`. The offline Foundry run excluding only `GateEDeploymentDerivedRealProof` and `GateEEntitlementDeploymentDerivedRealProof` passed 266/266 tests across 30 suites (`forge test --offline --skip GateEDeploymentDerivedRealProof GateEEntitlementDeploymentDerivedRealProof --out /tmp/prfv040-review-out --cache-path /tmp/prfv040-review-cache --json`). Those two live deployment/proof suites require external manifests and proof inputs and remain unverified. The existing Medium same-chain cross-instance executor binding finding and Low unchecked constructor dependency finding remain; passing unit suites do not qualify Base runtime, verifier identity, or current chain state. JJ status/log could not be read because the repository secure-config directory is read-only; no source files were edited.

#### PRO-95 candidate V3 reserve tests

At the candidate checkout for PRF 0.4.3, the focused V3 reserve suite `forge test --offline --match-path test/OnchainShortfallReserveV3.t.sol --out /tmp/pro95-v3-out --cache-path /tmp/pro95-v3-cache --json` passed 8/8 tests across two suites. The exact test source at candidate parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513` has SHA-256 `9b8261155816c48f787a5a3d45e63b50016c8451dae882bd32d337c95494eda5`. It covers terminal release/refund, immutable refund beneficiary, operation/controller authorization, unrelated-operation rejection, active reserve holds, sponsor-only funding, commitment binding and allocator withdrawal/refund. This is source-test evidence only for the candidate V3 path; it contains no unsolicited-transfer surplus case. The crosswalk still marks all 32 candidate artifacts not selected; package provenance, external dependency state and deployment qualification remain open. The earlier JJ status command failed on the default read-only secure-config path; the exact-source rerun below resolves source-parent and cleanliness attribution using a temporary XDG config directory.

Exact-source rerun (2026-11-22): setting `XDG_CONFIG_HOME=/tmp/protocol-review-xdg` allowed read-only JJ inspection without modifying the source workspace. JJ confirms the candidate checkout is clean at empty working copy `90386c4a`, parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`. Re-running the focused suite with `--out /tmp/protocol-review-pro95-v3-out --cache-path /tmp/protocol-review-pro95-v3-cache` passed both suites 8/8 under Foundry 1.7.1 / solc 0.8.33. The workspace's OpenZeppelin and SP1 directories are symlinks to a shared PRF source checkout; their content was not independently verified against the `foundry.lock` revisions and `forge-std` remains unqualified. This strengthens exact protocol-source test attribution, but not dependency-qualified release evidence or the missing donation/wrong-controller regressions.

Fresh PRO-95 compile recheck (2026-11-26):
`forge test --offline --remappings
'@sp1-contracts/=/home/user/Code/.workspaces/prf-evm-safe-context-v4-candidate/lib/sp1-contracts/contracts/src/'
--match-path test/OnchainShortfallReserveV3.t.sol
--out /tmp/pro95-v3-review-20261126-out
--cache-path /tmp/pro95-v3-review-20261126-cache --summary` compiled 118
files with solc 0.8.33 and passed 8/8 tests. The reserve, allocator,
representation, interfaces, mock and test files imported by this focused path
all byte-match the cited `f23fcfc2d0f58e2be5732c0c37ddb179c323d513` tree;
the 131-file remapped SP1 source tree and 897-file OpenZeppelin tree were
previously checked against their lock revisions. Forge Std remains unpinned
and was not independently verified for this run. The suite still contains no
wrong-controller arbitrary-root or unsolicited-surplus regression; the two
existing candidate findings remain. No source was changed.

#### SEW 0.2.0 core-suite verification with Halmos source excluded

At selected SEW 0.2.0 source parent `633baec2c951476483b5469e4d6f6e72f16a0463`, `forge test --offline --skip HalmosEscrowProperties --out /tmp/sew020-review-out --cache-path /tmp/sew020-review-cache --match-path 'test/foundry/core/*.t.sol' --no-match-path '*disabled*' --json` completed successfully: 626 passed, 3 skipped, 0 failed across 62 suites. The only excluded source is `HalmosEscrowProperties.t.sol`, whose `halmos-cheatcodes/src/SymTest.sol` helper is absent from this checkout. The selected Solidity core suites therefore do run at this pin when that property file is skipped; the separate Halmos property and missing dependency remain unverified. The passing suite does not test the identified full-appeal pending-bond timeout terminal routes; add focused regressions for both cleanup paths before closing that finding. Source files were not modified; output/cache were under `/tmp`.

#### SEW Monad 0.1.1 partial-release test coverage boundary

The exact pinned `test/foundry/core/PartialRelease.t.sol` includes `test_partialRelease_withdrawWhilePending`, multi-chunk release, full-release, partial-release-then-cancel/refund, accounting and authorization cases. It does not combine `partialRelease` with a subsequent dispute and resolver settlement/refund. This leaves a cross-feature lifecycle test gap alongside the Monad profile's omitted `partialRelease` and `withdrawEscrow` operations. The source trace still shows `partialRelease` checks PENDING state and release strategy, and claim withdrawal is recipient-authenticated; this is a review/rehearsal coverage gap, not evidence of unauthorized payout. The focused exact-pin suite was later run and passed **16/16**; the test/source hash is `7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`. It used the lock-matching OpenZeppelin 5.4.0 source and locally available Forge Standard Library; the selected source fetch script pins forge-std at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, but the supplied copy was not verified against that pin. The missing partial-release -> dispute -> settlement/refund regression remains.

Pinned-test execution follow-up (2026-11-20): An earlier export at exact source `6138a9fddf953cd5f651f6367c35cc9410592fd7` failed to return an exit status for a full Foundry invocation and focused `PartialRelease.t.sol` invocation; that attempt supplied no result. A later JJ workspace rerun passed `PartialRelease.t.sol` 16/16 and `PauseLocking.t.sol` 0 passed, 0 failed, 1 skipped. Both reruns used the lock-matching OpenZeppelin Contracts 5.4.0 source; Forge Standard Library was supplied from the local `/home/user/Code/forge-std` checkout; the selected source pins forge-std at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, but that supplied checkout was not verified against the pin. The wider full core suite and dependency closure remain unverified.

Pause-suite execution follow-up (2026-11-21): At the same exact SEW Monad 0.1.1 source pin, the checked-in `PauseLocking.t.sol` harness cannot exercise its cases as committed: `TestConfig.RUN_PAUSE_TESTS` is false, and `setUp` contains a comment promising escrow registration but omits `snapshotRegistry.registerEscrowContract(address(escrow))`. In an isolated temporary JJ workspace only, I enabled the pause suite and added that missing registration; no repository source or test file was changed. With lock-matching OpenZeppelin Contracts 5.4.0 and locally supplied Forge Standard Library (the selected source pins forge-std at `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`, but the supplied copy was not verified against it), the focused suite compiled 184 files and ran 16 tests: **13 passed, 3 failed, 0 skipped**. `test_MaxPauseCyclesEnforced`, `test_PauseCycleCounterResetsAfterWindow`, and `test_WindowBoundaryCondition` fail because the exact `EscrowConfiguration.pause()` implementation increments `pauseCycles` monotonically and has no maximum-cycle or reset-window enforcement; `pauseState()` reports `lastResetAt = 0`. Those assertions are stale relative to source behavior, while the skipped-by-default suite and missing registration remain test-harness defects. Temporary harness changes were confined to `/tmp/source-review-sew011-pause2`; original and patched test SHA-256 values are respectively `fca5429fbd006ace85911782a692f5b8fc5b24a48944f8a0ce8d3ee5929c9334` and `e4f00954e70e9c68c45979c3806684ec59acf5921c5086f0e666e3b95a80b6bf`; the temporary `TestConfig.sol` original and modified hashes are `0b8780edc794588867e646362f2ea7b89cb04cd897b9024ff3d52dad1c58681d` and `0f4031c98fe35c0507f7801f148fa3121fa54e4486c74cb94c4c91b8a2db9f29`. Separately, pause NatSpec says existing disputes remain available while exact `BaseEscrow.raiseDispute()` and `_appealDispute()` call `_requireNotPaused`; this leaves intended incident policy unclear. Resolve whether pauses suspend new dispute intake and appeal escalation on existing escrows, align the policy and runbook, and either implement or remove the documented pause-cycle limit/reset behavior. No production source change or live-chain impact is inferred; queue item 9 remains open.


#### Root Base Sepolia resolver/deployer source selection

The public Base Sepolia deploy CLI derives bundle policy from the configured
chain kind: non-local means `preferFixtures=false` and
`requirePinnedProvenance=true`. Plain `resolve.ts --env base-sepolia` defaults
to fixture selection unless `--pinned-artifacts` is supplied; the dedicated
`resolve:base-sepolia-pinned` script sets those production flags. I ran the
pinned resolver with output directed to `/tmp`; it fails first with
`PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`, so no selected
production bundle or spec hash was produced. This confirms the authority blocker
applies to the actual pinned-resolution route. It does not establish artifact
identity or chain state; after fixing the input, independently compare the
pinned bundle root and bindings to the deployment's resolved spec. Source paths
inspected: `src/cli/resolve.ts`, `src/cli/deploy.ts`, and
`src/artifacts/bundle.ts`.


### Resolved invocation finding — PRF entitlement planless legacy-flat path (2026-11-26)

The five entitlement `local`, `local-clean`, and `local-revised` environment
files across the profile directory and root-level clean/revised copies are
byte-identical (SHA-256
`588d976e770b013d351e3bc9a436ae49aab44f013ad2959a19baff3efc7bccb4`). A
root-level clean/revised invocation loads the root architecture and fails
closed with `UNKNOWN_REGISTRY_ROOT` for
`shortfall/source-bound-entitlement-assurance-v1`. The entitlement profile
invoked under its primary `local` name or either clean/revised alias with the
exact 0.4.2 fixture root resolves without a plan to spec
`0xa3d327c69f36fef2c3bb1dbacf23f4473d22452b587a8ea18cd9a3f988390b8d`
(14 contracts, six bootstrap actions) for both `local` and `local-clean`; the
same EDN content applies to `local-revised`. That spec contains `sealGenesis` with
a zero root. Its pinned source rejects the zero root, but `deploy.ts` chooses
the authenticated initial-input preflight only when the successor plan ID is
attached. A direct `--legacy-flat` deployment can therefore bypass that
preflight and begin deployment before the on-chain zero-root rejection. The checked-in `deploy:pro-rata-v2-entitlement-local` command attaches the
plan and requires authenticated inputs; direct `deploy.ts local --profile
config/pro-rata-v2-entitlement --fixtures fixtures/releases/0.4.2/packages
--legacy-flat` is also accepted by the CLI without the plan-specific approval
preflight. The alternate path has no approval or rehearsal evidence. This is a Low local deployment-workflow integrity/liveness finding,
not evidence of a live-chain bypass. Remove/disable the planless path for this
profile or make approval mandatory based on the selected bootstrap action,
independent of plan ID. I did not broadcast a transaction.

#### PRF zero-root legacy-flat gate follow-up (2026-11-26)

`deploy.ts` now checks the selected environment before bundle loading or runtime binding. A non-dry-run `sealGenesis` action with a literal zero root is rejected unless the invocation attaches a plan that requires authenticated PRF initial-input approval. This closes the planless `--legacy-flat` path that could begin deploying the 14-contract entitlement composition before the on-chain zero-root rejection. Focused tests passed 4/4 and the error-code coverage test passed; `npm run typecheck` passed. Direct CLI invocation of `local --profile config/pro-rata-v2-entitlement --legacy-flat` exits before RPC setup with the new fail-closed message. Dry runs and nonzero local genesis roots remain permitted. This closes the invocation bypass only; it does not fix the zero-root profile input itself, the missing guest ELF/VKey identity, or any production approvals/readiness blockers. No transaction was sent.


#### PRF 0.2.0 V2 ratification rerun and legacy-payout boundary (2026-11-21)

At source file contents matching selected commit
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`,
`SourceBoundProRataRatificationControllerV2.t.sol` passed 13/13 and
`OnchainShortfallReserveV2.t.sol` passed 13/13 with solc 0.8.33. Both runs
used the locally present OpenZeppelin 5.7.0 directory. The source `foundry.lock`
pins v5.7.0 revision `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`, but the review checkout was not verified against that gitlink at the time of the 2026-11-21 run. The 2026-11-23 JJ follow-up verified the exact tag commit and all 897 tree files byte-for-byte. Forge Std was not part of `foundry.lock`; its source-parent gitlink was later identified. The exact-Forge-Std 71-test PRF 0.2.0 rerun includes both of these V2 suites (13/13 each), so their test dependency source is now qualified. The separate `ProductionProRataAllocatorV2.t.sol` and `ProductionProRataAllocatorV2Withdrawal.t.sol` runs are not part of that 71-test rerun and still lack exact Forge Std qualification. SHA-256 checksums
for `AccessControl.sol`, `SafeERC20.sol`, and `IERC20.sol` match byte-for-byte
between the isolated review checkout and `/home/user/Code/prf-evm` (AccessControl
`a6893a46…`, SafeERC20 `93685e4e…`, IERC20 `01b6f5c4…`), but neither
checkout was tied to the locked commit through JJ metadata. Treat these as
source-content passes, not reproducible dependency-qualified release evidence. In the controller suite,
`test_LegacyFundCancelRefundRestoresReserveAccountingEndToEnd` deploys the
selected V2 allocator and verifies the legacy fund/cancel/refund round trip.
It does not produce a beneficiary claim. The reserve-only suite uses a mock
allocator. Exact test hashes: controller
`fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`; reserve
`0c43632dd7f4949d1497b2bc52bf61af11d5f2a3783cce71164702f9a179d823`.

The selected `SourceBoundProRataRatificationControllerV2` exposes only
`bindExecutionCaller`, `registerPrepared`, `cancelAndRefund`, and
`ratifyAndFund`; it never calls `ratifyAndFundEntitlement` or
`createEntitlement`. The selected `ProductionProRataAllocatorV2` stores legacy
`create`/`fund` positions separately from `EntitlementOperation`; only the
entitlement path has `activateEntitlement` and beneficiary `withdraw`. Thus the
selected legacy ratification route can be refunded before activation but has no
selected beneficiary-payout path after funding. The direct suite coverage and
call graph support this composition finding, while the profile additionally
remains fail-closed because bootstrap omits the reverse controller binding and
execution-caller dispatcher binding. Resolve the contract-path mismatch and
bindings before any qualification; do not infer a successful capital flow from
the test's refund round trip. Source SHA-256: ratification controller
`6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8`;
allocator `6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`;
reserve `e470d1c252cba5f0bfe978f1863fc8a897366fa51e5fa2e5c25472b6d4949e77`.


The PRF 0.2.0 V2 ratification local spec was freshly resolved on 2026-11-21
with `npx ts-node src/cli/resolve.ts --env local --profile
config/pro-rata-v2-ratification --out /tmp/prf-v2-ratification-local-review.json`.
It produced 13 contracts and spec hash
`0xc8b76bc31f7efd7cc6ef88b16dcf4c1663ae4cffa6631225f16845aefb093145`,
matching the crosswalk. The four bootstrap actions do not bind the prepared
controller back to the ratification controller or bind an execution caller;
this confirms the current selected configuration remains blocked. No deploy
was attempted.


#### PRF entitlement core/vector tests in an isolated exact-source copy

At the coprocessor source content identified by parent
`18b477b6408f701cafb127072d327c3fc1c52819`, I copied `core/`, the referenced
`sp1-script/src/source_bound_entitlement_vectors.rs`, and the tracked
`vectors/source-bound-entitlement-v1.json` into `/tmp` without changing the
source checkout. In that temporary layout I staged the vector at the stale
`include_str!` path expected by the core tests, then ran
`CARGO_HOME=/tmp/prf-cargo-isolated-review cargo test --offline
--manifest-path /tmp/prf-entitlement-isolated/core/Cargo.toml`. The isolated
core package passed 83/83 tests across its unit and integration targets; the
entitlement suite passed 8/8, including byte-exact public-values and rejection
mutations. The vector SHA-256 is
`a8a9310fbc439a7d9d21d60078cfce78f714cdaafeebd8d27c2b0a80e2310848`;
`core/src/source_bound_entitlement.rs` is
`ad6768b72b84ccf6bd292a1fd24a08cf235fa2eaee4d1140e78258c49d9c0e36`, and
`core/tests/source_bound_entitlement_test.rs` is
`610a2fa99ecf9bc6ecf9c1f90282c3996427ad46b0da7aa23d21e7d4abd3d88c`.

This run did not use `--locked`: copying the source checkout's root `Cargo.lock`
into either the standalone package or a one-member workspace caused Cargo to
reject the altered lock graph. The successful isolated run used only locally
cached crates and the direct git dependencies declared at pinned revisions, but
its complete transitive dependency selection is not proven to match the source
lock. The source checkout remains unchanged. This verifies only the portable Rust
core/vector slice; the full workspace still cannot resolve `sp1-zkvm`, and the
actual SP1 guest ELF, generated VKey, proof and configured identity remain
unqualified.

The PRF integration repository also contains a reviewed 2026-10-10 local Gate E
qualification note and forensic records that use the configured identity
`source-bound-entitlement-sp1-program.v1`, VKey
`0x00d90efa52d17e54670a4248f001e4da443a938f12c55d0d414c125ba68087b9`, and
ELF SHA-256
`0x636330de8e7af3485aba50bd3ca4b5e024cc4f977a2bf0f2c005f711e5ffacf8`.
The note reports local settlement and refund branches; its funding record
links the input bundle digest to the same checked-in entitlement vector. It
explicitly limits these results to local execution: RPC observations are
unsigned, some accounting is only block-bracketed, and host-side proof
verification is reported by the producer. These files establish historical
use and local scenario evidence for the configured pair. The selected
coprocessor repository's `PROVENANCE.md` (SHA-256
`b9d0a33455daaa207f678a6064a0c25b1d4d3e31e7867b160f287fb291de7cb5`) ties its
initial snapshot to PRF commit `0c0134c4b34f121c8b2201657270198425f89f28`,
records its `coprocessor/` tree as
`663b249f8f74f81e4a418ef4c1d8f1296009fbd7`, and records the exact
conformance-vector digest. JJ comparison from that extraction
to selected source commit `18b477b6408f701cafb127072d327c3fc1c52819` reports zero changes
for `core/`, the selected entitlement guest, the vector helper, tracked vector
and `Cargo.lock`. This establishes source-content continuity. The local
forensic records themselves carry no source-tree or build digest, and the
candidate build from selected source yields a different ELF (`0900f138…`) while
its VKey remains unreproduced. Thus the source is traceable to the historical
snapshot, but the configured ELF/VKey pair is not reproducibly bound to it;
public use remains unqualified. Source evidence hashes:
`docs/protected-capital-local-qualification.md`
`725600c9301190a9c1ff569c8f4bbfbecdee0cf364a64050553ea2348395cb9b`,
`evidence/gate-e-20261010-current-00d90/funding-forensic.json`
`0ea4677375311dcfe5cc97267425e1c5ecf0884750a37d577c6fc548ce3799d8`,
activation forensic `587684b9217ef26cd1800e40bf858b169f057efeff8da647501379562b2f74a5`,
and withdrawal forensic
`fd68b5467aa08f334e86faee7bcbdf2a3697570e315bd7f7a7a43b7afd9481e9`.

#### Root-local mixed deployment order and source-call confirmation

Fresh resolver output at `/tmp/root-legacy-review-local.json` for the current
root local profile selects spec hash
`0xf3f6918f3a93d970551c4483043baa0150a35f70b2b7bae8dcf3ff1ddc31d3d9` and
eight contracts. The selected order puts `sew/decentralized-resolution-module`
after `prf/allocation-verifier` because the architecture declares that
dependency; the only bootstrap action grants the Governor Timelock
`PROPOSER_ROLE`. There are no selected bootstrap actions to install
`DRMAdminFacet`, grant the DRM `ROLE_TIMELOCK`, or register the escrow vault.
At the exact selected SEW 0.1.0 source change
`ukqvkxyqpvpxzlolusynwzronwkqooqq` (Git commit
`cb2af2f916d80c3d6c4c4a11b3ba9bc73d4cd308`), the selected DRM exposes admin
stubs that revert `AdminFacetNotSet` until a facet is installed, and its
dispute entry points require the caller to be a registered escrow contract.
`DecentralizedResolutionModule.sol` SHA-256 is
`add5013f3752fb9995ec985b8376d4469df52674550fecfa405a46182fe02c29`;
`EscrowVault.sol` SHA-256 is
`0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`.
This current resolver/source cross-check confirms the root setup gap and the
architecture's unimplemented PRF-to-SEW relationship; deployment ordering
alone does not create a call path. The check was read-only and sent no
transactions. Root queue item 1 remains blocked on corrected proof-admission
bindings, an actual integration decision/bridge, reviewed DRM facet/roles and
registration, and public profile/provenance closure.

#### Pro-rata V1 current selected graph and funding authority

Fresh `resolve.ts --env local --profile config/pro-rata` output at
`/tmp/pro-rata-v1-local-review.json` matches the crosswalk spec hash
`0x1e18a2b7b10bcaae6ab08165e6e74cebb03192d524d15653ad438e725898c210` and
selects eight contracts. It includes `OnchainShortfallReserveV1` and
`ProductionProRataAllocatorV1`, but not `SourceBoundProRataControllerV1`.
The reserve's `applicationAuthority_` is the deployer; its sole reserve
bootstrap action is `bindAllocator`. The selected deployment order therefore
does not install the separately reviewed controller. This confirms the
current graph retains the V1 direct funding/activation lifecycle risk recorded
above, while the controller tests/source are not evidence of the selected
composition's protection. No transactions were sent. Queue item 2 remains
blocked on the funding/activation recovery gap, clean release provenance and
full selected call-path/source-test closure.

#### PRF V2 ratification current topology recheck

Fresh local resolution at `/tmp/pro-rata-v2-ratification-local-review.json`
matches selected spec hash
`0xc8b76bc31f7efd7cc6ef88b16dcf4c1663ae4cffa6631225f16845aefb093145` and
selects 13 contracts. The deployment contains the prepared-operation
controller, assurance, reserve, allocator and ratification controller. Its
four bootstrap actions seal genesis, bind allocator funding authority, bind
the assurance ratification controller, and bind reserve ratification
authority. There is no selected dispatcher, prepared-controller reverse
binding, or gated execution-caller binding in those actions. This fresh
resolution confirms the previously reported topology blockers, but does not
by itself establish behavior of an unselected dispatcher. No transaction was
sent; queue item 3 remains blocked on an authenticated selected claim lifecycle,
complete caller/controller binding, and release/dependency provenance.

Selected-source identity follow-up (2026-11-23): all 12 protocol-source paths in the V2 ratification crosswalk byte-match their individual PRF JJ source revisions in the clean-source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`. The selected `SP1VerifierGroth16.sol` also byte-matches the independently JJ-checked lock revision `d3629729c3216eb51bd4859d027a8eb729399fa4` (SHA-256 `48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`). This verifies deployed FQN source identity for all 13 selected rows. It does not cure the absent prepared-controller reverse binding/execution-caller bootstrap or the legacy allocator record's missing beneficiary claim lifecycle.

Documentation disposition: `config/pro-rata-v2-ratification/README.md` had
described the profile as complete at the contract-conformance and deployable
local-topology levels. That overstated the evidence: the selected bootstrap
omits the prepared-controller reverse binding and gated execution-caller
binding, and the selected legacy funding route has no beneficiary claim path.
The README now labels this a local candidate and states these limits. This
corrects the status description only; it does not remediate the contracts or
configuration blockers.

#### Base Sepolia entitlement readiness/source-selection recheck

On 2026-11-21, `npm run validate:base-sepolia-entitlement-profile` reported
profile integrity `VALID` and deployment `BLOCKED` with 12 named readiness
reasons, including missing governance authority, deployment-ledger/genesis and
verifier-registry selections, Circle USDC approval/funding, a fresh proof and
operation authorization, and an approved execution caller. The production
source-selection invocation
`npm run resolve:base-sepolia-pinned -- --out
/tmp/base-sepolia-pinned-review.json` failed closed before artifact resolution
with `PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`. This confirms
that structural integrity is not deployability, and that the selected pinned
artifact graph remains unevaluated by this resolver attempt. A direct
read-only `eth_chainId` request to `https://sepolia.base.org` also failed
because DNS resolution was unavailable, so no live Base observations were
refreshed. No transactions were made. Queue item 5 remains blocked on authority, source
selection, dependency/runtime and readiness closure.

#### SEW and demonstration profile gate recheck

On 2026-11-21 the checked-in `validate:sew-core-profile`,
`validate:monad-sew-core-profile`, and `validate:pro-95-base-sepolia-demo`
commands each exited successfully and reported `VALID / BLOCKED`. The
validators' success means profile structure and their configured evidence
checks passed; it does not mean any deployment is ready. The SEW Base evidence
set includes historical observations from October 2026, and the Monad status
still requires a fresh network preflight; these command runs performed no
chain reads. PRO-95 remains demonstration-only, with deployment, operation and
broadcast disabled and its selected source inventory still candidate-only.

Current Monad read-only state follow-up (2026-11-21): after the earlier DNS
failure, both the official Monad RPC and Ankr answered at the same block
81,595,170 (`0x4dd0b22`, hash
`0xcf8f53990442930564fd6d41af7078d4eddea9c44351b2af646d21dac26af61a`). The
selected Circle testnet USDC address has 1,798 bytes of proxy code, runtime
Keccak `0x96215e6049ed615cdc22fea7701e85458a8e51a2df3e7d45e8f9fa1d521b5a78`,
and reports implementation `0x21240161521d6854be79f7d3a0a65c6beddb42fb`
(runtime Keccak
`0x634d53fa0836dac59ab39f677cedcf9f7b0953960ddb24830b46b6db80aa8e54`) and
proxy admin `0x667b894bcc6899f5df1eba73c006b94c661a2d95`. Both providers agree
on `USDC`, six decimals, unpaused state, total supply 7,034,901,370.900425
USDC, and issuer roles: owner/pauser
`0x7a154ea9156d354504ad9a401380aa548039be8b`, master minter
`0x87f2e95621d8f12b83bb4a3e9975c0ead524d437`, and blacklister
`0xa5a9723c4d658a6f92701ce3a5246fa7d4723c26`. The proxy admin, owner/pauser,
and blacklister addresses have no code at that block; the master-minter
address has 5,346 bytes of code. The candidate deployer is a code-less account
with nonce 0, 30 MON, and zero USDC. Full results and limitations are in
[`monad-live-review-20261121.json`](../config/sew-core-monad/observations/monad-live-review-20261121.json).

This refresh replaces the earlier statement that no current Monad state could
be read from this environment. It is still a latest-state observation, not a
finality proof or independent-source verification. Circle's [official Monad
announcement](https://www.circle.com/blog/now-available-usdc-cctp-wallets-and-contracts-on-monad)
continues to identify the configured testnet address, and Circle's [token
design documentation](https://github.com/circlefin/stablecoin-evm/blob/master/doc/tokendesign.md)
describes the proxy, upgrade-admin, owner, minter, pauser and blacklister
control model. The Monad BlockVision Sourcify API returned `match: null`,
`creationMatch: null`, and `runtimeMatch: null` for both proxy and current
implementation at 14:20:02 UTC. This is a failure to find a source match in
that service, not proof that source is unpublished elsewhere or bytecode is
different. The on-chain implementation runtime is not yet matched to an
immutable Circle source release/build; role addresses do not establish key
custody or approved governance; and no selected actor identity, token balance
or allowance is qualified. The candidate remains BLOCKED.

#### Circle Monad dependency release tests reviewed

At Circle `stablecoin-evm` commit `fc85788bc7c23cefe3df1a757133048bfddadeaa`, I inspected `test/v1/proxyNegative.test.js` (GitHub blob `f6ade4e386ad01abf1b420ff6c9ac43a4474fc46`; zero-address upgrade cases at lines 67 and 76, repeat initialization at 88, admin fallback at 106), `test/v1/proxyPositive.test.js` (`0a2f1d24199cc9cc468b1ed43d1d82f0c975a03c`; upgrade/storage at 61, pause-state upgrade at 358, admin transfer at 308, constructor admin at 414), `test/v1/Pausable.test.js` (`a6c0d0ab90338a7ee06253c2fa9555041d1ee391`; pause and pauser changes at lines 46 and 60), `test/v1/positive.test.js` (`61a326c2b62cdf768a855059a581155d868d6e76`; transfer/transferFrom and blacklist at lines 229-231 and 80), and `test/v2/FiatTokenV2_2.test.ts` (`3ae67d4fa5e631abff5337da2c12c1640244a5e4`; V2.2 initialization/blacklist at lines 87 and 97). These cover proxy-admin-only upgrades and admin changes, rejection of a zero-address upgrade target, repeat-initialization and admin-fallback rejection, storage-preserving upgrades and upgrade-and-call, pause/unpause, transfer/transferFrom, blacklist and minter/owner controls, and V2.2 initialization/blacklist behavior. The upstream tests were inspected, not run. The inspected negative test rejects a zero-address implementation, but does not directly test a nonzero EOA/no-code implementation even though the source setter checks code presence. They support the pinned release behavior but cannot qualify Monad's live proxy or authority addresses; current proxy source/runtime parity and authority custody remain unresolved.

#### Low — Monad profile validator ignores the current external-state observation

The current profile's external USDC dependency still points to `observations/monad-usdc-read-20261027.json`, and `deployerObservationFile` points to `observations/deployer-read-20261027.json`. `src/cli/validate-monad-sew-core-profile.ts` hard-codes both October files (lines 7 and 11) instead of resolving observation paths from the profile; it does not inspect the newer two-provider `monad-live-review-20261121.json` or enforce an evidence freshness window. Its USDC check validates only address, symbol, decimals, code length/hash, and provider block agreement. Thus `VALID / BLOCKED` can be emitted based on stale observations even when a newer current-state record exists. The newer record at `config/sew-core-monad/observations/monad-live-review-20261121.json` (SHA-256 `a698a4bb53c8742cdb393a407e78b5ef6b0f5e846ecdd4f1ddfeb4ecf51c6157`) is a two-provider read at block `81595170`. It records the current implementation address/hash, proxy admin, token owner/master-minter/pauser/blacklister and code status, pause/supply state, and source comparison; the validator checks none of those fields. In particular, the record leaves proxy-admin custody unqualified and proxy runtime parity unresolved, which are material production gates. `VALID / BLOCKED` therefore establishes only that the validator’s hard-coded snapshot matches its assertions and that profile status gates stay closed; it is not current external-state validation. This is an evidence-integrity/maintenance gap, not deployment authorization or a contract vulnerability. Resolve observation paths from the profile, validate freshness and the current record schema, and compare the profile-required fields (including implementation, proxy admin/roles, current token state and parity status); preserve historical October records for provenance. Exact validator SHA-256 `c6c1d73e758c30e657542c1b14bc25484237eb2a0a2b25c0bed5ffdba5267afa`; current profile SHA-256 `b1e856a670c563a0d4d8772c7bfcebb381e5ebfe05351e7ee84d60bc5ad81573`. Repository search found no focused test referencing this validator; stale-profile-path and expired-observation behavior therefore have no checked-in validator regression. No tests run for this review.

Remediation update (2026-11-21): the profile now names the current-state record, and the validator reads that profile-selected file, rejects observations older than 14 days or future-dated, checks two-provider block/state agreement, and validates correspondence for the candidate token, implementation/proxy identifiers, authority addresses and code-status shape, and deployer balance/nonce/token balance. `npm run validate:monad-sew-core-profile`, `npm run typecheck`, and `git diff --check` pass. No focused validator regression tests were added or run. This closes the stale-hard-coded-input defect for the checked-in observation; it does not verify source parity, finality, key custody, actor allowances, or deployment readiness. The profile remains BLOCKED. Updated validator SHA-256 `37290019b4e39ff6504bee25fc5a56f27a59e8ed7f3f03fed37689705733eb74`.

The root Base fork was independently re-resolved on 2026-11-21 to spec hash
`0x8c486066d2a93cd18fc5e72f48498a74f23d6b0cf59e49c1268899ca23856faa` with
eight contracts. Its resolver chain descriptor is chain ID 84532 with
`kind: local` and `source: base-sepolia-fork`; it selects the same root
PRF/SEW composition and only the Governor proposer bootstrap. This confirms
that the fork is a local-kind rehearsal, not the public Base Sepolia profile.
It shares the root integration/setup gaps, and no public Base state is inferred.

#### SEW core local current plan and bootstrap ordering

Fresh no-plan resolution with the exact fixture root
`fixtures/releases/sew-core-0.1.2/packages` matches the crosswalk's local
spec hash `0x1c802bbced81ce88a4fca25b2125ee7fec947b12cc3f674ca6f632790fd92a37`
and selects 14 contracts. Its local bootstrap enables the creation policy
before it queues and activates the resolution module; activation is delayed
604800 seconds. Thus escrow creation can be available during the seven-day
window, reproducing the recorded zero-module dispute snapshot liveness issue.
This is local-profile behavior and does not establish a public-chain instance.
The plan-attached resolver invocation failed before resolution with
`PRF_INITIAL_APPROVAL_REQUIRED`, so the checked-in local plan's current
authenticated-input readiness still needs closure. The no-plan resolution
sent no transactions and does not itself rehearse bootstrap execution.

#### SEW full-appeal current incentive/fee composition

Fresh local resolution using
`fixtures/releases/sew-full-appeal-0.2.0/packages` matches the crosswalk spec
hash `0xa5f07315c798f9a92b15353df68aa8c7620a4aa6febf90ec569e2b5b24f8535e`
and selects 21 contracts, including `ResolverIncentiveModuleV2BondLedger` and
`BondLedger`. The current constructor binds the incentive facade to the
selected ledger, and bootstrap binds the facade to the selected DRM; it also
explicitly configures escrow fee to zero. The previously recorded exact-source
hook rejects dispute-open notification when the fee is zero, while the
vault catches and logs that callback failure, so dispute handling continues
without the expected incentive-open bookkeeping. This current selected
composition confirms the previously reported Low integration mismatch; it
does not establish live exposure. No transactions were sent; queue item 8
remains open for lifecycle/terminal cleanup coverage and explicit owner policy
for the zero-fee incentive behavior.

#### SEW 0.1.2 core Base candidate operation scope

The structured Base profile now records `pull-withdrawal` separately from `release`, with `SewCoreVault.withdrawEscrow` as its entrypoint and a requirement that the caller own a credited claim. The selected Base artifact is `SewCoreVault`; it does not expose `partialRelease`, which is available on the unselected appeal-enabled `EscrowVault`. `withdrawFees(token)` is exposed by `SewCoreVault` and remains outside the operation list while the fee-recipient identity and zero-fee policy are unresolved. The README operation matrix records the separate pull after release, refund, dispute settlement, and timeout. Existing local and Base-fork rehearsals each contain five successful `withdrawEscrow` calls and reconcile 13,900 claimable units to zero. These rehearsals use local actors and mock-token semantics, so they do not qualify Base USDC, approved beneficiaries, or target-chain authorization. The profile test helper previously loaded stale 2026-10-31 observations and mutated the former governance evidence shape; it now loads the profile-selected 2026-11-21 USDC and governance observations. `test/sew-core-profile.test.ts` passes 6/6, and the Base/Monad profile validators both report `VALID / BLOCKED`.

Base operation-scope continuation (2026-11-23): the selected SEW 0.1.2 `SewCoreVault` exposes `withdrawFees(token)` under `ROLE_FEE_RECIPIENT` and pays the constructor/configured `escrowFeeAddress`; the README now lists it as callable. A separate local 100 bps fee rehearsal exists, but the Base candidate still lacks an approved fee actor, recipient/destination disposition, token scope and nonzero-fee policy. Exact selected `SewCoreVault` does not expose `partialRelease` or mutual-split entrypoints; those are not operations for this artifact. Its inherited `claimBondProtocolFees` and `claimExcessEthRefund` selectors have no liability-producing integration in the selected current configuration, which deploys no BondCollector or appeal-bond stack. Because the Timelock can later bind a BondCollector through `setBondCollector`, the README treats their exclusion as conditional on that configuration and does not characterize the selectors as rehearsed or Base-qualified. It now also enumerates `ROLE_ADMIN_CONTRACT` policy setters, Timelock creation-policy/bond-collector setters, guardian/Timelock pause controls, and registry registration/upgrade selectors with their source roles. Base role holders and concrete Timelock action postconditions remain unresolved. No tests were run for this documentation/source-surface reconciliation.

#### SEW Monad operation matrix and exact-source entrypoints

At selected SEW 0.1.1 source commit
`6138a9fddf953cd5f651f6367c35cc9410592fd7`, reading files directly from that
JJ revision confirms `EscrowVault.partialRelease` exists
(`EscrowVault.sol` SHA-256
`0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`) and
the selected source tree includes `EscrowAccounting.withdrawEscrow`
(`EscrowAccounting.sol` SHA-256
`93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`). The
current Monad candidate's `operations` list still omits both names
(profile SHA-256
`b1e856a670c563a0d4d8772c7bfcebb381e5ebfe05351e7ee84d60bc5ad81573`), while
its local rehearsal receipt records `withdrawEscrow` calls. This confirms the
operation matrix is incomplete relative to available lifecycle entrypoints;
rehearsal evidence does not authorize or demonstrate the omitted public
testnet operations. A direct read-only `eth_chainId` request to
`https://testnet-rpc.monad.xyz` failed at DNS resolution, so historical
Monad observations could not be refreshed during this pass. Queue item 9
remains blocked on explicit operation-scope approval, current Monad
asset/governance/key preflight and dependency closure.

The same selected `EscrowVault` also exposes `withdrawFees(token)`, gated by
`ROLE_FEE_RECIPIENT`. It transfers the accumulated `totalFeesPerToken[token]`
to the configured `escrowFeeAddress`; `FeeWithdrawalLibrary` checks the vault
balance, clears the fee liability before SafeERC20 transfer, and reverts for a
zero fee. The Monad profile neither lists nor explicitly excludes this
role-based treasury operation, and its `fee-recipient` authority entry is
unresolved. The stored local rehearsal does execute `withdrawFees` and records
the fee recipient's resulting 100-unit balance, so the omission is in the
approved operation inventory and live authority/preflight, not the local
journey. Record it as a Low operation-matrix/governance-readiness gap: either
include and authorize fee withdrawal with an identified recipient and
recipient-balance assertion, or explicitly exclude it and define how
accumulated fees remain managed. No live fee withdrawal is evidenced. Exact
source hashes: `EscrowVault.sol`
`0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`;
`FeeWithdrawalLibrary.sol`
`07a637875701e4b6f25d011b0ab2a7f9fcd0d1eca50b61d31069eaeb5bd8bab2`.
The pinned `EscrowVaultAccounting.t.sol::test_partial_fee_withdrawal` source
also grants the fee-recipient role, invokes the function, and asserts both
recipient receipt and zeroed fee liability (SHA-256
`5222a7663a5d642d02c489a25904c4d780739ffe074762bb19e87a963cd95ebb`); it was
inspected, not run in this trace. The local rehearsal receipt is historical
local-only evidence.

Monad 0.1.1 pause-policy trace (corrected 2026-11-21): at exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `BaseEscrow.raiseDispute` and appeal execution call `_requireNotPaused`, while `EscrowConfiguration.pause` NatSpec says existing disputes remain available. This matches `docs/policies/EMERGENCY_POLICY.md` and the skipped `PauseLocking.t.sol` assertion that disputes are blocked, but conflicts with the contract NatSpec. The checked-in suite remains disabled by `TestConfig.RUN_PAUSE_TESTS = false`; the separate corrected temporary harness evidence and its limitations are recorded in the pause-suite execution follow-up below. The profile operation label `intake-pause` may imply narrower scope; obtain owner disposition and align the code comment, operation matrix and incident runbook. The local rehearsal records pause but no `unpause`; the candidate has no explicit recovery action or unpause postcondition. This is a Low operation-policy/recovery readiness gap, not evidence of a deployed freeze. Exact pinned hashes: `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`; `EscrowConfiguration.sol` `93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`; `EscrowVault.sol` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; `PauseLocking.t.sol` `fca5429fbd006ace85911782a692f5b8fc5b24a48944f8a0ce8d3ee5929c9334`; `TestConfig.sol` `0b8780edc794588867e646362f2ea7b89cb04cd897b9024ff3d52dad1c58681d`. Source/test were inspected at exact pin; no tests run.

#### PRF entitlement SP1 toolchain pin check

The selected coprocessor `Cargo.lock` pins the Rust crate graph, including SP1
crates at 6.3.1, but the source snapshot has no `rust-toolchain.toml`, the
checked-in `Dockerfile` is empty, and no `cargo-prove` version is declared in
the workspace build instructions. `cargo prove build --locked` therefore does
not pin the SP1 build toolchain or Rust compiler used to emit the guest ELF.
The current review environment reports `cargo-prove sp1 (8252c29...)` and
`rustc +succinct 1.94.0-dev`; these are observations of this machine, not a
release build manifest. This is a concrete reproducibility gap that could
contribute to ELF drift, but it does not establish the cause of the observed
mismatch. Pin the build container/toolchain and record its digest, then
reproduce ELF and VKey from the selected source before resolving identity.

A 2026-11-21 retry of `cargo prove build --locked -p
source-bound-entitlement-sp1-program` failed during `cargo metadata`, before
compilation, because the default Cargo home is read-only and Cargo could not
create its pinned `prf-canonical` Git dependency cache under
`/home/user/.cargo/git/db/`. A second retry with `CARGO_HOME=/tmp/prf-cargo-build-review` and Cargo offline
mode also stopped during metadata resolution because the pinned `prf-canonical`
Git dependency was absent from the cache. The isolated source checkout has no
Cargo registry/Git cache or target ELF output. Neither environment failure
explains the ELF mismatch or reproduces a VKey; the identity gate remains open.

A 2026-11-22 exact-workspace retry confirmed the same limitation: the default
Cargo home again failed read-only before fetching, and
`CARGO_HOME=/tmp/protocol-review-cargo-home cargo prove build --locked -p
source-bound-entitlement-sp1-program` failed during metadata resolution when DNS
could not reach GitHub for pinned `prf-canonical` revision
`5e2b520feca812b049ba397b7b3681963c66a48c`. The environment reports
`cargo-prove sp1 (8252c29, 2026-06-25)` and `rustc +succinct 1.94.0-dev`; neither
is declared by the source release. The retry did not reach compilation or
produce a new ELF/VKey result.

#### Root public Base profile resolver recheck

On 2026-11-21, ordinary `npm run resolve:base-sepolia` failed closed with
`PUBLIC_DEPLOYER_ROLE_BINDING` at `shared/timelock.admin`, before artifact
selection. The root architecture binds Timelock admin to the deployer; the Base
overlay adds a Governor proposer grant/assertion but no explicit public admin
holder, so it does not satisfy the resolver's public authority policy. The
crosswalk correctly records the profile as `FAILED_CLOSED` with no spec hash.
The same error occurred with `--pinned-artifacts`; neither attempt inspected
the selected public artifact graph. No chain read or transaction was made.
This is a pre-resolution authority blocker, separate from the later root
constructor/source-graph blockers already recorded for this profile.

The Base entitlement authority-policy validator was also rerun on 2026-11-21
and reported `VALID / BLOCKED`. Its implementation validates schema shape,
requires production authority to remain disabled, rejects approved principals
with incomplete identity/custody fields, and requires unresolved identities
to remain null. The checked-in policy leaves all seven named roles unresolved;
therefore the passing validator is an internally consistent blocked policy,
not authority approval, a signer separation observation, or deployed-role
evidence. The validator reads only this JSON policy and performs no RPC call.

#### SEW full-appeal mutual-split cleanup retryability trace

At exact SEW 0.2.0 source pin `633baec2c951476483b5469e4d6f6e72f16a0463`,
`EscrowOptionalSplits.acceptSplit` closes a disputed DRM case before it
completes the escrow-local split. The selected DRM
`closeByMutualAgreement` sets `DisputeStatus.Final`, then calls the incentive
facade's `onDisputeFinalized` inside `try/catch`; a BondLedger cleanup failure
is emitted and swallowed after the final state write. `BaseEscrow` then calls
`finalizeDispute` as a separate best-effort step, but that call reverts
`AlreadyFinalized`; `forceProgress` cannot retry because it requires status
`Open`. This confirms the mutual-split terminal path can strand a pending
BondLedger position if the cleanup hook fails, with no normal retry route.
The selected `MutualSplit.t.sol` disputed-state test uses `DefaultResolutionModule`
and has no BondLedger; it proves the escrow split path only. Source hashes:
`EscrowOptionalSplits.sol`
`2b99b8d4bda90553e4b1992e4009b7903d68c2d7bb0054f539d8887431b868fc`, DRM
`7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`, facade
`41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`, BaseEscrow
`ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; test
`MutualSplit.t.sol` `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`.
No tests were run. Require atomic/retryable cleanup (or a separately authorized
recovery route) and a regression with a pending BondLedger position before
closing queue item 8.

#### Circle Monad USDC implementation executable-runtime comparison

On 2026-11-21, the Monad USDC implementation runtime was compared with a
focused build from Circle's official `stablecoin-evm` tag
`release-2026-08-12T202509` (commit
`fc85788bc7c23cefe3df1a757133048bfddadeaa`). The build used solc 0.6.12 and
the lock-matching OpenZeppelin 3.4.2 dependency. Its 23,464-byte
`FiatTokenV2_2` runtime contains two `SignatureChecker` link references. After
substituting the address observed at both live link offsets
(0x3f6a0d6a83e50219626aa6a84fd237cb1877884d), all 23,411 bytes before the
CBOR metadata trailer match the on-chain implementation exactly. The 53-byte
metadata trailer differs in 31 bytes, including its embedded IPFS digest
(`QmawiFqqtwFYH4Efym53imy35n3VDJqqwva5oDX9FS4PoZ`); an attempt to retrieve that
metadata could not resolve the gateway host. The focused compile succeeded;
the full repository build was unavailable because the exact `forge-std`
submodule is absent. No tests were run.

This is strong implementation executable-source parity evidence for the named Circle release,
not full metadata/source-map verification. The same focused build produced a
1,798-byte `FiatTokenProxy` runtime with Keccak-256
`0xc0108673b34cb3c7574438023d8f2b8a85045b1820cfc3f63c5e1e54438f3993`, which
differs from the live proxy hash
`0x96215e6049ed615cdc22fea7701e85458a8e51a2df3e7d45e8f9fa1d521b5a78`. The
full live proxy bytes were unavailable, so this difference cannot be localized
and proxy source/build parity remains unresolved. It does not independently
qualify the linked library, proxy/admin or issuer-role custody, token actor balances
and allowances, operation scope, or testnet use. The crosswalk now records the
source repository/release/commit and `implementation_executable_runtime_match_metadata_and_proxy_unresolved`
status while keeping the dependency blocked. Queue item 9 remains open for
those separate gates and the operation matrix/recovery issues already listed.


The same pinned Circle source control trace confirms that `FiatTokenProxy`
constructs `AdminUpgradeabilityProxy`, which sets `msg.sender` as admin. The
admin can replace the implementation with any address that has code, invoke
`upgradeToAndCall`, and transfer proxy administration; the proxy rejects
admin-originated fallback calls into token logic. The selected live admin is a
code-less address at the observed block, but this does not establish key
custody or governance. Exact source hashes: `AdminUpgradeabilityProxy.sol`
`d6dc1555e31406e06a5953ea7eab6e688d2ead1ebb5b9a344d55354123c36bc4`,
`UpgradeabilityProxy.sol`
`51f3c781cbe1c6556a0c4b795046f5cd12e69b465631f6e85f239f0bf7443036`, and
`FiatTokenProxy.sol`
`73d8c4146e057604868713c8acd4e19bec97d0b7cc1cedba423b075c66809be5`. This
source control model makes live proxy-admin identity and custody qualification
a hard dependency for the Monad USDC candidate; source parity for the proxy
remains unresolved as noted above.

#### SEW 0.2.0 BondTokenRegistry cross-queue state trace

A follow-up of the selected exact-source 0.2.0 bond-token path confirms the
cross-queue condition through quote and attempted appeal submission. Starting with accepted token
`T` as current default and another accepted token `U`: the timelock can queue
removal of `T` while it is not yet default, then queue `T` as the new default.
After both seven-day ETAs, activating removal first deletes `T` from the
accepted set; `activateDefaultBondToken` subsequently writes `T` without
rechecking `acceptedBondTokens[T]`. In the opposite execution order, selecting
`T` as default first does not stop the already queued removal from deleting it,
because removal eligibility is not checked again at activation. The selected
DRM `_bondAsset` returns the configured default when an escrow token is not
accepted; the selected appeal path quotes the returned token without a
second registry-membership check. The selected BondLedger-backed facade then
rejects the attempted appeal because it recorded the escrow token as the
per-dispute payout token at dispute opening. A temporary exact-pin regression
confirmed `InvalidPayoutToken(escrowToken, fallbackBondToken)` and atomic
rollback with no bond position recorded (test SHA-256
`c6545b66eed0ca24d77a5ac93961a0c35b6e8d5f92d3e031e24ae7bd7738ee43`; see the
2026-11-22 continuation above). Thus the contradictory state makes some
fallback appeals unexecutable; it does not successfully collect the unaccepted
token through the selected facade. This remains a privileged governance
sequencing and appeal-liveness issue, not an unprivileged token-selection
bypass. Existing `BondTokenWhitelist.t.sol` exercises single-queue add/remove
and default selection but no concurrent default/removal schedule or end-to-end
fallback appeal rejection. At the exact source pin, `BondTokenWhitelist.t.sol`
was run with Foundry 1.7.1, solc 0.8.37 and OpenZeppelin Contracts 5.4.0 from
the pnpm lock-integrity-matching package: 13 passed, 0 failed. The run exercises
the existing sequential registry paths and does not cover the contradictory
queue order or end-to-end fallback appeal rejection. Forge Standard Library came from
the disposable review dependency symlink and was not independently requalified
for this run, so this is focused source-content evidence, not a fully
dependency-pinned release-suite result. Registry SHA-256
`f18771da7e82a7ee4a937c1d742df0a8964dbfb3c37b1c45221784f5a81420a2`; test
SHA-256 `7304e1776e8ac555958700f6341b64f809071354524adfd1d19b2fc46d3f12ee`.

BondTokenRegistry exact-source regression (2026-11-22): a disposable test at
the same pin added USDC, queued it as the new default and queued its removal
while the existing ETH default was still active. After both delays, activating
the default change and then the removal left `defaultBondToken == USDC` while
`isAccepted(USDC) == false`. It passed 1/1 under solc 0.8.37. This confirms
the registry invariant break; it does not separately replay the appeal facade
rejection, which is already demonstrated by the temporary end-to-end
`InvalidPayoutToken` regression above. Temporary test SHA-256
`6c2bb45c81f7f168d7d24c28c203ab24094986b060ed9a4441e7c75750097024`;
registry and selected DRM hashes remain as above. The checked-in whitelist
suite was not changed.
Command, from disposable JJ workspace `/tmp/sew020-review-src` at parent
`633baec2c951476483b5469e4d6f6e72f16a0463`:
`forge test --match-path test/foundry/decentralized-resolution-module/BondTokenWhitelist.t.sol --remappings '@openzeppelin/=/home/user/Code/hardhat-deploy-hybrid/node_modules/.pnpm/@openzeppelin+contracts@5.4.0/node_modules/@openzeppelin/'`.


#### SEW Monad EscrowVault exact mutable-entrypoint inventory

At the exact SEW 0.1.1 pin (`6138a9fddf953cd5f651f6367c35cc9410592fd7`), I
compared the selected `EscrowVault` artifact's state-changing ABI to its
inherited source entrypoints. The profile labels should map to exact calls:
`create-fund` to creation/funding; `release` to participant release and
beneficiary pull withdrawal; `cancel-refund` to sender/recipient cancellation;
`dispute` to `raiseDispute`; `resolve-settle` to resolver release/cancel and
settlement execution; `dispute-timeout` to `automateTimedActions`,
`autoCancelDisputedEscrow` and `resolveDisputeByTimeout`; and `intake-pause`
to `pause`. Existing observations already identify the missing explicit
dispositions for `partialRelease`, `withdrawEscrow`, `withdrawFees`, `unpause`,
and mutual split (`proposeSplit`, `acceptSplit`, `cancelSplit`).

The complete mutable surface also includes `claimBondProtocolFees`,
`setBondCollector`, `setAppealBondProtocolFeeBps`, and
`setEscalationCooldown`, plus role/configuration controls including
`setCreationPolicy`, `setResolutionModule`, fee and dispute-threshold setters,
timeout configuration, `grantRole`/`revokeRole`, and pause recovery.
`appealDispute` and `escalateDispute` fit the existing
`appeal-escalation` exclusion, but this inventory does not establish that the
bond-fee methods or every configuration setter are explicitly excluded or
rehearsed. Their availability in the artifact ABI does not mean they are
reachable under the selected runtime bindings. Require explicit profile
disposition, authority and postconditions for each method group. Exact source
hashes: `BaseEscrow.sol`
`c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`;
`EscrowVault.sol`
`0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`. The
ABI inventory is read-only; no tests were run.

#### SEW Monad selected seven-contract mutable-surface crosswalk

For the Monad candidate, I also inventoried state-changing ABI methods across
all seven selected artifacts in the exact 0.1.1 release package, then grouped
them against source-level responsibilities. This is method-surface evidence,
not a runtime reachability claim. The candidate's operation labels do not yet
provide the following complete mapping:

| Selected source/artifact | Mutable method groups | Scope mapping still required |
|---|---|---|
| `EscrowVault` / `BaseEscrow` | escrow creation; participant release/cancel; dispute, resolver settlement and timeout; split; appeal/escalation; partial release; pull withdrawal; fee and excess-ETH claims; pause; role and configuration setters | Labels cover the main lifecycle, dispute, timeout and pause. Appeal/escalation is excluded. Mutual split, partial release, `withdrawEscrow`, `withdrawFees`, `claimExcessEthRefund`, `claimBondProtocolFees`, and resolver/admin configuration need explicit included/excluded disposition and postconditions. |
| `ModuleSnapshotRegistry` | queue/activate modules; register escrow; role management | Identify bootstrap caller, timelock ownership/role handoff, exact module set and activation delay; provide post-deployment assertions. |
| `EscrowCreationPolicy` | set resolver policy; pause/resume yield deposits; role management | Yield controls are out of scope; define resolver-policy owner and initial state, and affirm yield functions remain unused. |
| `DefaultResolutionModule` | initialize/finalize disputes; record resolutions/reversals; set resolver; role management | Map selected dispute/resolve labels to exact calls and assert selected resolver/module roles and per-escrow state transitions. |
| `DefaultReleaseStrategy` | no state-changing ABI methods | No user operation; retain source/config dependency review. |
| `TimelockController` | schedule/execute/cancel single and batch operations; update delay; role management | Proposer, executor, canceller, admin, delay, and bootstrap/renunciation policy are unresolved in the candidate authority matrix. |

The scope exclusions `appeal-escalation` and `yield` cover only some feature
families; they do not resolve separate split, pull-claim, treasury-fee,
excess-refund, registry-bootstrap, dispute-module administration, or Timelock
authority calls. The candidate remains disabled, and no network execution is
inferred.

A 2026-11-21 exact artifact-ABI reconciliation expands this inventory to concrete entrypoints. `TimelockController` exposes `schedule`, `scheduleBatch`, `execute`, `executeBatch`, `cancel`, `updateDelay`, and role grant/revoke/renounce; `ModuleSnapshotRegistry` exposes `queueModule`, `activateModule`, `registerEscrowContract`, and role controls; `EscrowCreationPolicy` exposes `setResolverPolicy`, yield-deposit pause/resume, and role controls; `DefaultResolutionModule` exposes dispute initialization/resolution/reversal/finalization, `setResolver`, and role controls. The accounting library and release strategy expose no state-changing ABI methods. On `EscrowVault`, the seven labels cover both creation selectors, participant release/cancel, dispute opening, resolver release/cancel and pending-settlement execution, timeout dispatchers, and `pause`; `appealDispute`/`escalateDispute` are under the appeal-escalation exclusion. The crosswalk now records the exact remaining unscoped claim, split, partial-release, fee, recovery, configuration, and role methods by artifact row. The ERC721/ERC1155 receiver callbacks on Timelock are not governance operations. This is still ABI-level inventory: exact authority and runtime reachability must be established in the approved operation matrix and rehearsal. The exact OpenZeppelin v5.4.0 upstream Timelock suite is also recorded on every selected SEW `TimelockController` row (0.1.0, 0.1.1, 0.1.2 and 0.2.0), because their lockfiles pin that same package integrity. The tests were inspected, not run; profile-specific Timelock constructor roles and handoff remain open. The exact source uses `onlyRoleOrOpenRole(EXECUTOR_ROLE)` for both execution methods (`TimelockController.sol:146, 363, 390`), so assigning `EXECUTOR_ROLE` to address(0) permits anyone to execute an operation once it is ready. The upstream suite has non-executor rejection cases but no explicit open-executor test. This feature still enforces schedule readiness and delay; the candidate has not decided whether it should be enabled. The artifact ABI inventory came from the selected 0.1.1 fixture
package whose source revision and artifact/source pairs are crosswalked; exact
`BaseEscrow.sol` and `EscrowVault.sol` source hashes are recorded in the
preceding section. No tests were run.

PRF 0.2.0 V2 ratification lifecycle exact-source continuation (2026-11-21): the selected reserve constructor initializes `ratificationAuthority` to `applicationAuthority_` and leaves `ratificationAuthorityBound` false. `onlyRatificationAuthority` checks only address equality; neither `ratifyAndFund` nor `ratifyAndFundEntitlement` checks the bound flag. The local architecture binds the application authority to the deployer and the bootstrap later binds the reserve to the ratification controller. The exact `OnchainShortfallReserveV2.t.sol::test_RatifyAndFundComparesCommitmentAndClearsEphemeralReservation` calls legacy `ratifyAndFund` as the initial authority before binding and asserts success. It demonstrates that the test suite exercises the vulnerable setup state, not a negative regression; exact test SHA-256 `0c43632dd7f4949d1497b2bc52bf61af11d5f2a3783cce71164702f9a179d823`; reserve source SHA-256 `e470d1c252cba5f0bfe978f1863fc8a897366fa51e5fa2e5c25472b6d4949e77`. This is privileged pre-binding authorization and depends on whether the deployment exposes funding/capital before the bootstrap binding; it is not an unprivileged entry point. Require `ratificationAuthorityBound` on both funding routes and test both functions reject before binding, then pass only after binding the intended code-bearing controller.

The same controller calls the legacy `reserve.ratifyAndFund` path. That path creates and funds the allocator's legacy `Operation`; it does not call `createEntitlement`. `IShortfallAllocatorV2` exposes no legacy activation or claim function, and `ProductionProRataAllocatorV2` implements payout only through the separate `EntitlementOperation` route (`createEntitlement` → `fundEntitlement` → `activateEntitlement` → `withdraw`). Legacy `cancelAndRefund` can only return funded capital to the reserve. Thus the selected V2 ratification profile can create a funded legacy record or refund it, but has no source path from that record to beneficiary claims. Exact source hashes: controller `6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8`; reserve `e470d1c252cba5f0bfe978f1863fc8a897366fa51e5fa2e5c25472b6d4949e77`; allocator `6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`; legacy interface `aee54ed7933c58acf8e90f554c4f3579916e8be474bd94446e00a4ea9b7f8b25`. Existing controller/reserve suites passed 13/13 each in the recorded exact-source-content run, but do not bridge the legacy operation to entitlement claims. Queue item 3 remains blocked on a selected, tested beneficiary-payout path, binding completeness, and dependency provenance.

PRF 0.4.2 guest semantic-source continuation (2026-11-21): at selected coprocessor source parent `18b477b6408f701cafb127072d327c3fc1c52819`, the thin `source-bound-entitlement-sp1-program` reads JSON, delegates all derivation to `core::source_bound_entitlement::derive`, asserts the projection length, and commits the exact bytes. The core rejects unknown top-level fields, re-runs the realized statement, derives prepared-operation and reserve-state commitments, requires beneficiary mappings to match allocation-context economic owners and exactly cover positive realized rows, sorts claim identities canonically, and requires entitlement sum to equal reserve available amount. It separately derives the allocation claim root and salted EVM commitment-table root. This bounded manual source trace found no additional entitlement/beneficiary substitution path. Exact SHA-256 values: guest main `8ebc30001748f9a71082ed7392b1f84d2934da258df421e53b5c23d6c2212649`; derivation core `ad6768b72b84ccf6bd292a1fd24a08cf235fa2eaee4d1140e78258c49d9c0e36`; Rust conformance test `610a2fa99ecf9bc6ecf9c1f90282c3996427ad46b0da7aa23d21e7d4abd3d88c`; fixture vector `a8a9310fbc439a7d9d21d60078cfce78f714cdaafeebd8d27c2b0a80e2310848`. The six vectors include four passing variants and beneficiary substitution plus duplicate-identity rejection; the Rust test adds order-invariance, salt-dependence, profile-root binding, v2/v3 reserve commitment and unknown-root-field checks. They were inspected, not executed: the test's `include_str!("../../../etc/conformance/...")` resolves outside the checkout, and the prior exact-pin offline Cargo attempt stopped before test compilation because the cache lacked `sp1-zkvm`. Source provenance ties these files to the selected snapshot, but does not bind the configured ELF/VKey to a reproducible toolchain build; no guest proof identity or cryptographic qualification is inferred. Queue item 4 remains open.

PRF 0.4.0 Base admission cross-instance test coverage (2026-11-21): exact selected `PrfStatementAdmission` captures `genesis_.chainInstanceGenesisRoot()` but does not compare it with `configurationExecutor_.chainInstanceGenesisRoot()` or `configurationExecutor_.genesis()`. The executor exposes both values; it validates its own genesis, protocol root, and authority binding but can represent a distinct same-chain instance. The admission constructor therefore permits a proof/configuration executor from another instance to be paired with its independently supplied genesis; admission receipts then commit the admission's genesis root alongside configuration/registry state read from the executor. This is a cross-instance integrity boundary, distinct from the no-code executor constructor liveness gap. The exact test setup uses one shared genesis for both deployments, and no mismatched-instance regression was found (`test/PrfStatementAdmission.t.sol` SHA-256 `b8cdce72843ffa502ccee49365c777f5d9dac51dbff13fc890e2e09a6ab3a863`). Require same-instance binding in construction and add a test using two valid genesis/executor pairs on the same chain. Exact admission source SHA-256 `60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`; executor source SHA-256 `184ad5b3b6871194deadcb4cf620bb7157996a9e974b865644ed83c4b119bef6`. The corresponding 0.4.2 local source added the same-instance check, but this Base profile selects 0.4.0; do not transfer the fix across revisions. Tests were inspected, not run for this continuation.

SEW core/full-appeal `YIELD_DIST` selector coverage follow-up (2026-11-21): the exact SEW 0.1.2 `ModuleSnapshotRegistry` stores and emits only RELEASE, YIELD_GEN, RESOLUTION and CANCELLATION cases. `BaseEscrow.ModuleType.YIELD_DIST` still passes queue role/address/code checks and `_queueAddress`, but `queueModule` emits no event for it; `activateModule` clears the pending item via `_activateAddress` and stores/emits no default; `getModule` falls through to zero. Thus the listed selector is an authorized delayed no-op. The selected SEW core and full-appeal environment plans contain no `YIELD_DIST` operation, and the architecture describes distribution as handled in escrow core, so no currently configured user path is shown to depend on this registry selector. Keep the finding bounded to misleading admin API/event semantics and future configuration liveness; reject the selector or implement the full state path before use. `ModuleSnapshotInvariants.t.sol` queues and activates `YIELD_DIST` but its invariants assert release, cancellation, resolution and YIELD_GEN snapshots only; it does not assert the distribution registry result or activation event (exact test SHA-256 `78cd8dd7e2dc9fc43d4760d9766035a006a50017e62ada9e8b9779d2b139bf1d`; registry SHA-256 `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`). A disposable focused regression against exact SEW 0.2.0 source passed 1/1 under solc 0.8.37: authorized activation consumed the YIELD_DIST pending item while the current module getter returned zero. The checked-in test file was restored byte-for-byte (SHA-256 `78cd8dd7e2dc9fc43d4760d9766035a006a50017e62ada9e8b9779d2b139bf1d`), and the source JJ checkout is clean. The 0.1.2 test file is byte-identical; Monad 0.1.1 source is registry-identical, but its different test file was not run.

#### SEW 0.1.2 dispute timeout trace — queue item 7

At the selected SEW deployables commit `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, I traced `BaseEscrow.automateTimedActions`, `resolveDisputeByTimeout`, `EscrowSettlementLogic.computeTimedActions`, the timeout-policy snapshot, and focused tests. Both public timeout execution routes authorize either escrow participant, a `ROLE_KEEPER`, or `ROLE_TIMELOCK`; unrelated callers fail closed. Both reject a pending resolver settlement before refunding, preserving the resolver ruling through its appeal deadline. `ACTION_DISPUTE_TIMEOUT` requires `maxDisputeDuration > 0` and an elapsed dispute timestamp; creation derives `disputedTimeoutEnabled` from that same duration, matching the explicit timeout function's policy guard. The separate per-escrow `autoCancelTime` action can refund a disputed escrow at that deadline and is independent of `disputedTimeoutEnabled`; it is not the max-dispute-duration policy path. The selected `EscrowStateMachine.t.sol::test_auto_cancel_time_protects_against_frivolous_dispute` covers the dispute-before-deadline transition and refund claim. `DisputeTimeoutRefund.t.sol` covers pre-deadline rejection, timeout refund, pending-settlement rejection, and pull withdrawal. No new runtime bypass was identified in this bounded path. Exact source hashes: `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `EscrowSettlementLogic.sol` `5d71820a146db541846f0ac3d3cd01cd4c31530ecddc748c3ad4bc7cebd63a6a`; `EscrowCreationLogic.sol` `2f329d6667ed74dbc1867152537c84e368f2a90b099b8d7b9ae883289059c0e1`; test hashes `EscrowStateMachine.t.sol` `6db81510b77c88d3ff3a2d89894f498d51b382737d76cf76ce6609f4014d9051` and `DisputeTimeoutRefund.t.sol` `1732b7c6fb4c65c33ee134deacc32f09f78c5ddc662aa26ede6a1fd1889013af`. On 2026-11-22, the focused `DisputeTimeoutRefund.t.sol` suite passed 2/2 at the exact pin with Foundry 1.7.1 / solc 0.8.37. This closes only the timeout subtrace; queue item 7 remains open for remaining escrow/governance/library paths, exact dependency/test evidence, and Base candidate readiness.

#### SEW 0.1.2 pause surface — queue item 7

I enumerated the selected release's public creation and lifecycle entrypoints against `emergencyPaused`. Creation entrypoints route through `EscrowCreation._createEscrow`, which calls `_requireNotPaused`; `BaseEscrow.raiseDispute` also rejects while paused, and the 0.2.0 appeal-enabled variant's `_appealDispute` has the same guard. Release, participant cancellation, resolver settlement, timed settlement/refund, `EscrowAccounting.withdrawEscrow`, and timelock `unpause` have no global pause check and retain their own caller/state guards. This matches documented settlement and claim availability while selectively suspending dispute opening and appeal escalation. The selected `SewCoreVaultProfile.t.sol` checks paused creation rejection and release plus withdrawal of an existing escrow; the broader `GuardianPause.t.sol` checks dispute rejection but deploys `EscrowVault`, not the selected minimal vault. The selected-profile regression therefore does not directly cover dispute pause behavior. The source-policy discrepancy described above remains for owner disposition; no additional bypass was identified. The broad exact-pin core run was repeated on 2026-11-22; its GuardianPause pause-rejection assertion is among the five stale expected-revert failures classified in the plan, so it is not positive runtime evidence. The selected-profile regression still does not directly cover dispute pause behavior.

#### SEW 0.2.0 DRM registered-caller target scope

A separate exact-source trace of the selected DRM found that `onlyEscrowContract` authorizes the caller address but several methods also accept an independent `escrowContract` target. In particular, `setEscrowCategory`, `initializeDispute`, `initializeDisputeWithCategory[AndConfig]`, `recordResolution`, `recordReversal`, and `finalizeDispute` do not require that target to equal `_msgSender()`; `forceProgress` authorizes any registered escrow or guardian and also accepts a target. `setEscrowCategory` writes the target's category mapping, which `_initializeDisputeWithCategory` later reads when selecting the resolver. Thus, if multiple independently callable escrow contracts are registered to one DRM, a registered caller can preseed another escrow's category or mutate its dispute state, including recording a decision/outcome and finalizing it. The checked selected profile has one `EscrowVault` artifact and its normal source calls use its own address; no second registered selected escrow is evidenced, so this is a conditional shared-module configuration risk, not a demonstrated current-profile exploit. Keep the single-trusted-caller invariant explicit in registration assertions, or bind each target to the caller in the affected APIs; add a two-registered-escrow isolation regression before sharing this DRM. The public `executeEscalation*` authorization gap is independently recorded above and does not depend on this multi-registration condition. Exact DRM source SHA-256: `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`. Source/tests inspected only; no tests run.

#### SEW 0.2.0 timeout after appeal leaves a pending BondLedger position — queue item 8

At exact selected full-appeal source `633baec2c951476483b5469e4d6f6e72f16a0463`, `BaseEscrow.raiseDispute` writes `disputeRaisedTimestamp[workflowId]` once. `EscrowAppealEnabled._appealDispute` clears any pending ruling before escalation and changes `et.disputeResolver` after a successful successor transition, but does not restart the dispute timeout clock. `BaseEscrow.resolveDisputeByTimeout` uses that original timestamp and, after the configured `maxDisputeDuration` (90 days in the selected vault), calls `_finalizeDisputeInModule` and then refunds the escrow. The module's `finalizeDispute` rejects with `NoDecision` when the current successor round has not ruled. `_finalizeDisputeInModule` catches that failure and continues terminalization; it separately attempts resolver-counter decrement. The DRM therefore does not reach `incentiveModule.onDisputeFinalized`, the only selected automatic path that asks `ResolverIncentiveModuleV2BondLedger` to settle all pending positions through the final round. The appeal principal remains `BondStatus.PENDING` in `BondLedger` after the escrow has refunded. The exact BondLedger API inventory contains no administrative or user-facing pending-position settlement route: `settleBond` requires an authorized caller and the position’s original operator, while `claim` requires an already-created claimable balance. Although the facade has `forfeitAppealBondLedger`, it is `onlyEscrowContract`; the selected EscrowVault exposes no generic call to invoke it after DRM finality. Thus restoring a revoked role or repairing the facade pointer does not create an ordinary retry path once the DRM has become Final. This is a cross-contract terminal-cleanup/liveness defect in the selected full-appeal composition, not a public theft path. Product policy must decide whether the global timeout may supersede an active successor appeal; then make escrow and module/bond cleanup atomic or expose an authorized retry path that works after terminalization. A temporary full-composition regression in a disposable copy of the exact pinned source workspace (test SHA-256 `cd447b5d8213bdebe19ef596439ebb83491f011693e4157c046be7832b9fa932`) passed 1/1 on Foundry 1.7.1 / solc 0.8.37. It replaced the fixture incentive module with `ResolverIncentiveModuleV2BondLedger` before escrow creation, opened a round-one bond, elapsed the 90-day timeout, then confirmed the escrow was REFUNDED while the BondLedger position remained PENDING, had zero claimable balance, and kept one pending bond under the facade operator. The temporary test was removed; checked-in `AppealAuthoritativePath.t.sol` remains unchanged at SHA-256 `64af63df059fdbd992ef272ce621f9053a7b14bcfd0c47a81add76dfa4a70a3e`. `AppealWindowEnforcement.t.sol` (`e431f3f4a8a7330ddf6e2d4adeb48d1e52e0ed1ec037b35d3807604ddf8bc5a4`) covers appeal windows; `BondLedgerDifferential.t.sol` (`957c1468077c95f43dbc878ba431a363eccb609369a5ca6e9d0a98dfc3c964fb`) covers explicit finalized cleanup. The regression directly verifies this timeout lifecycle but is not checked in and does not close the release-suite coverage gap. Exact-dependency confirmation (2026-11-23): a second temporary regression passed 1/1 using Foundry 1.7.1 / solc 0.8.37, Forge Std commit `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` (`Test.sol` SHA-256 `6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`), and OpenZeppelin 5.4.0 from the selected lock. The test used the checked-in BondLedger differential fixture and reproduced the configured 90-day chronology: release in round zero, round-one appeal bond, no successor ruling, timeout refund, PENDING bond, zero claimable and one pending operator position. Temporary test SHA-256 `c455b0869cf8731add4ecf590f72f010f840b8a2e12b374e9291a85586b72ae9`. Command: `forge test --offline --match-path test/foundry/modules/BondLedgerTimeoutStranding.t.sol --match-test test_timeoutAfterRoundOneAppealRefundsEscrowButLeavesBondPending --skip HalmosEscrowProperties --summary`. This resolves the prior Forge Std revision uncertainty for this focused regression only; no checked-in suite change or deployed exposure is established. Exact source SHA-256: `EscrowAppealEnabled.sol` `b1b0773d550ce04df6e1e91ad37973d888dc11194af95abd47de2f2bd656753f`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; `ResolverIncentiveModuleV2BondLedger.sol` `41f4c374d3c202c67d9ec1f1028eaad6bb2db800b89b42ac8f94cad1966f6169`; and `BondLedger.sol` `0f9a46fc1d7dd582ba4ad201540c5250e75377ffbff4aafda4005c0f5f232e09`.

A previous note described `DecentralizedResolutionModule.forceProgress` as a possible recovery route for a pending post-appeal bond. The exact-state regression supersedes that note: after appeal the DRM remains `Decided`, so `forceProgress` reverts `DisputeNotOpen` before invoking timeout hooks or reaching its terminal branch. It cannot recover the pending position or replace the timed-out round-1 resolver in current source. The independently reachable max-dispute-duration refund and mutual-split cleanup paths remain the pending-bond terminal routes. Exact DRM source hash is above; the temporary regression and test-source hash are recorded in the Low post-appeal timeout liveness finding.

Exact SEW 0.2.0 mutual-split cleanup follow-up (queue item 8): `EscrowOptionalSplits.acceptSplit` closes the DRM case before transitioning the escrow and creating claims. `BaseEscrow._closeDisputeByMutualAgreement` ignores failure from `closeByMutualAgreement`, then separately attempts `finalizeDispute`; the DRM mutual-close method marks its dispute `Final` before calling `incentiveModule.onDisputeFinalized`, and catches any hook failure. In the selected BondLedger facade, that hook is the path that forfeits every still-pending round position. Therefore an incentive-hook failure during mutual close is swallowed after DRM finality is recorded, and the later finalization attempt cannot retry cleanup because the DRM is already `Final`; escrow mutual settlement can still complete with a pending bond position. The checked-in `MutualSplit.t.sol` deploys `DefaultResolutionModule`, not the selected BondLedger facade, and does not assert appeal-bond cleanup; the facade differential suite exercises direct cleanup but not this composed fail-open case. This confirms the already-listed conditional terminal-cleanup gap; it is not a separate ordinary-path finding. A concrete selected trigger is Timelock `revokeRole(AUTHORIZED_CALLER, facade)` while a bond is pending: BondLedger inherits this DEFAULT_ADMIN_ROLE path, whereas its `removeAuthorizedCaller` helper checks `pendingBondsByOperator` and reverts. The selected BondLedger constructor gives its admin both DEFAULT_ADMIN_ROLE and ROLE_TIMELOCK, and the full-appeal deployment uses the Timelock as that authority. The facade cleanup then fails `onlyAuthorized`; DRM catches the failure after setting status Final. Restoring AUTHORIZED_CALLER later does not help because subsequent finalization sees Final and returns/reverts without calling the cleanup hook again; no selected vault entrypoint forwards the facade-only forfeiture call. This is an administrator-triggered liveness condition, not an unprivileged exploit, and is the same role-revocation plus terminal-cleanup finding. Exact hashes: `EscrowOptionalSplits.sol` `2b99b8d4bda90553e4b1992e4009b7903d68c2d7bb0054f539d8887431b868fc`; DRM `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; `MutualSplit.t.sol` `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`. Sources/tests inspected, not run.

#### SEW Base Sepolia governance source and historical state — queue item 7

The exact SEW 0.1.2 `GovGovernor.sol` source implements `quorum(blockNumber)` as the stored absolute quorum, independent of the block argument, and `setAbsoluteQuorum` is restricted to the Governor's Timelock address. Its exact-pin `GovGovernor.t.sol` passed 25/25 in the recorded source-test run (source SHA-256 `525078cc4efaeccbfd493f980a07373a05361bc29566328c8d71dc9bfcb00917`; test SHA-256 `08f57782c9bcb60892dbb0582fd72494014f13344b76f265f26bb529d382ec68`). The 2026-10-31 observation recorded 4,000,000 SEW quorum, 5,000 SEW proposal threshold, zero delegated votes, near-total token ownership by one address and a Timelock runtime mismatch. That state is historical and is superseded for current voting liveness by the two-provider 2026-11-21 observation below. Owner authorization, delegate custody and external runtime/source parity remain unqualified; no source defect is established by the governance source trace.
#### SEW Base Sepolia current governance and asset observation (2026-11-21)

The new read-only observers `scripts/observe-sew-core-governance.cjs` and `scripts/observe-sew-core-usdc.cjs` queried `https://sepolia.base.org` and `https://base-sepolia-rpc.publicnode.com` at common pinned blocks; no transactions were sent. Governance providers agree at block `61842329` (hash `0x5e91ee4ba0974309710261c73ec99d08a60956f2a00dbdd52502aaa626489fda`). Governor getters still point to token `0x62BD47154D0b5Fe435F220E1294405040102b2ba` and Timelock `0xD62A6C62233357B6681F9410218FE53BA931fDD1`; voting delay is 1, period 45,818, proposal threshold 5,000 SEW, and absolute quorum 4,000,000 SEW. Both providers report Governor proposer/canceller roles, Timelock self-admin, open executor, and 172,800-second minimum delay. The three runtime hashes agree across providers; the Timelock remains 5,377 bytes with hash `0x84e66431de7ae75cc22934e986105312a1640ebb89dd4ac566c4302e8e552078`, differing from the selected package artifact.

The token owner still holds `999992120000000000000000000` of `1000000000000000000000000000` SEW, but now delegates to `0xE6cCa71447dE25560a3Deea43b06Ab323d557423`. At the prior-block checkpoint the delegate has the full `999992120000000000000000000` votes (99.999212% of supply), enough for both proposal threshold and quorum. This supersedes the October zero-delegation readiness fact. It does not establish owner authorization, the delegate's real-world identity/key custody, or approved governance intent; control is highly concentrated and must be explicitly approved or mitigated before relying on this Governor. The refreshed USDC observer at block `61842120` also confirms the same proxy/implementation hashes, USDC symbol, six decimals, and unpaused state as the October read; account balances/allowances and proxy-admin custody remain open. Evidence is retained at `config/sew-core/observations/base-sepolia-governance-wiring-20261121.json` and `config/sew-core/observations/base-sepolia-usdc-read-20261121.json`.


#### Medium — public DRM escalation mutators can preempt an appeal without payment

At selected SEW 0.2.0 source commit `633baec2c951476483b5469e4d6f6e72f16a0463`, `DecentralizedResolutionModule.executeEscalation` and `executeEscalationWithQuote` are `external nonReentrant` but have no `onlyEscrowContract` authorization and do not require `escrowContract == _msgSender()`. Both call `_executeEscalation`, which validates that the target dispute currently has an appealable quote but then mutates `disputeMetadata[escrowContract][workflowId]` by advancing `currentRound`, assigning the successor resolver, and changing `resolveBy`. The public caller does not pass through `EscrowAppealEnabled._appealDispute`, so no participant authorization, appeal-bond collection/ledger posting, or escrow-side `et.disputeResolver` update occurs. The two selected escrow/module state machines are then inconsistent. Because the newly selected DRM round has no decision, `_quoteAppealTransition` reports it non-appealable; a rightful participant's subsequent appeal through the vault reverts. The original `PendingSettlement` remains in the vault and can execute at its existing appeal deadline, so this preempts the participant's appeal and locks in the prior ruling without the required appeal payment. This is a permissionless procedural-integrity finding in the selected full-appeal composition; no direct theft of escrow principal is claimed. Add `onlyEscrowContract` and exact caller/target binding to both mutation methods (or remove the unused direct method), and add EOA plus registered-cross-escrow negative regressions that assert round, resolver, deadline, bond ledger and vault state remain unchanged. The selected `EscrowAppealEnabled._appealDispute` invokes `executeEscalationWithQuote` only after resolving and collecting the quote-required bond; its Kleros round also uses the separately bound prepare/commit handoff. Existing `AppealAuthoritativePath.t.sol` includes stale-quote coverage but calls the mutator as `address(escrow)` and has no unauthorized-caller test (SHA-256 `64af63df059fdbd992ef272ce621f9053a7b14bcfd0c47a81add76dfa4a70a3e`). Exact-source regression evidence (2026-11-22): a temporary `UnauthorizedEscalationRegression.t.sol` (test SHA-256 `95ee5a443aa615852cc81982d91ccae272b9c1f278ef1c7b06b6d50aada39c0e`) at source pin `633baec2c951476483b5469e4d6f6e72f16a0463` passed. An unregistered EOA called `executeEscalationWithQuote`; the test confirmed DRM round 1, no appeal bond recorded, a non-appealable successor quote, and the participant's normal `escrow.escalateDispute` reverting. The run used Foundry 1.7.1 / solc 0.8.37 and passed 31/31 (the new case plus 30 inherited tests). Command: `forge test --offline --no-cache --match-path test/foundry/core/UnauthorizedEscalationRegression.t.sol --remappings '@openzeppelin/=/home/user/Code/hardhat-deploy-hybrid/node_modules/.pnpm/@openzeppelin+contracts@5.4.0/node_modules/@openzeppelin/' --summary`. OpenZeppelin 5.4.0 came from the lock-integrity-matching pnpm package; Forge Standard Library came from a disposable review symlink and was not independently requalified. The regression did not assert the escrow resolver/pending-settlement postconditions or the cross-escrow variant. The temporary file was removed and the source JJ workspace is clean; checked-in tests still lack an unauthorized-caller regression. Exact-dependency state regression confirmation (2026-11-23): `UnauthorizedEscalationStateRegression.t.sol` SHA-256 `cbebb469e488f9fdd0376fb71d0b90b942fe52e34b1fe6fc39a1e09a126d4cda` passed 2/2 on Foundry 1.7.1 / solc 0.8.37 with Forge Std commit `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` (`Test.sol` SHA-256 `6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`) and lock-matching OpenZeppelin 5.4.0. The unregistered-EOA case asserted round advancement, zero appeal bond, non-appealable successor quote, unchanged escrow resolver snapshot and still-pending prior settlement, followed by rejection of the participant appeal. A second case used the registered test caller to mutate the selected vault target, demonstrating the caller/target mismatch. Command: `forge test --offline --match-path test/foundry/core/UnauthorizedEscalationStateRegression.t.sol --match-test 'test_(unregisteredCallerAdvancesDisputeWithoutBondAndPreemptsAppeal|registeredNonEscrowCallerCanMutateAnotherTargetDispute)' --skip HalmosEscrowProperties --summary`. Tests were removed; these remain source-level regression evidence, not remediation or deployed exposure. Exact source SHA-256: `DecentralizedResolutionModule.sol` `7b9116ce12377f4d08cc0997f68091d93ac913cef2c2edbabe824a66eb20abcd`; `EscrowAppealEnabled.sol` `b1b0773d550ce04df6e1e91ad37973d888dc11194af95abd47de2f2bd656753f`; `IResolutionModule.sol` `600ab58104ed8ab73983484133b95e19d056a6921cb7e8b42aee45cc6323d4b2`.

#### SEW Core 0.1.2 helper and module authority trace — queue item 7

At exact source revision `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, I traced the selected release strategy, default resolver module, creation policy, settings validation and state-transition helpers against the core deployment composition. `DefaultReleaseStrategy.canRelease` decodes the documented canonical tuple and authorizes only its stored sender or nonzero delegated release address; selected vault paths build the tuple from stored escrow fields before the strategy call. `DefaultResolutionModule.setResolver` is restricted to `ROLE_TIMELOCK`; its constructor grants only `DEFAULT_ADMIN_ROLE` to the initial owner, so the configured deployment must execute and verify the explicit timelock role handoff before resolver changes are expected to work. New custom resolvers are contract-gated by the default-true `resolverMustBeContract` policy; guardian authority can pause yield deposits but cannot resume them or alter resolver policy. `SettingsValidationLibrary` enforces mutually exclusive auto times, a one-year absolute-time horizon, configured fee/duration/recipient bounds, and rejects a code-less custom resolver while policy is true. `StateManagementLibrary` prevents rewriting RELEASED/REFUNDED terminal states and only permits transition to DISPUTED from PENDING; broader transition reachability remains enforced by the caller state machine.

This bounded helper trace found no new unauthorized transition. It does not close the already recorded pre-activation zero-resolution-module liveness issue, the default resolver's deployment-time identity/readiness gate, the local plan's authority assertions, or the Base candidate's current governance/token state. Exact SHA-256: `DefaultReleaseStrategy.sol` `46504030c66586825de738a08555ef339e61f4686fc345590679ec386fead01d`; `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`; `EscrowCreationPolicy.sol` `0cfe7b789f317516ebae404924db2c53dce992393d0fc1b33681221ef9f7eb66`; `SettingsValidationLibrary.sol` `7fb6c367d661812462f5d909f032fff387ad0ab8f330a53cb2be2f05986e38ef`; `StateManagementLibrary.sol` `eb27f064e94571006b1b39ee3cd3ad30b86ab638c3da8b509c6de2aa5c96b0e5`. Source was inspected; tests were not run for this continuation.

#### SEW 0.1.2 pre-activation resolution snapshot — queue item 7

The local plan enables escrow creation after registering the vault and configuring the creation policy, while resolution-module activation remains queued for a seven-day delay. At exact selected source `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, an escrow created during this window stores `moduleSnapshots[workflowId].resolutionModule == address(0)`, and later registry activation does not repair that snapshot. The consequence depends on when a dispute is raised. Before resolution activation, the current module lookup returns zero, so `raiseDispute` stores no resolver. A later activation does not repair that field, and `_isAuthorizedDisputeResolver` consults only the zero snapshot when no resolver was stored; ordinary resolution remains unavailable and the configured disputed-timeout refund is the terminal route after `maxDisputeDuration`. After activation, a dispute on a preactivation escrow can obtain and store the live module resolver; the selected `DefaultResolutionModule` uses no-op initialization and finalization hooks, so that later-raised dispute can be resolved normally. In both cases the escrow has no pinned resolution module, so later interactions can follow the registry's current-module fallback. Thus the early-creation window can create disputes that are locked until timeout when a participant raises them before activation, and leaves all such escrows without a per-escrow resolution-module binding. Keep creation disabled until resolution activation, or change the deployment/source design to ensure resolution is snapshotted before any escrow exists.

The checked-in `ModuleSnapshotRaceCondition.t.sol` (`c0c72c83b93aea4e824242dccb79c2ca2ae42281d22a53282c8d1e97ae252119`) covers preservation of a populated release-module snapshot, not a zero resolution-module snapshot. A temporary regression in a disposable Jujutsu workspace at exact source pin `17bf2f0693367bfa3909a5aa186f4e806a76a5ea` (test SHA-256 `20f9d8042f05511a6fd3687b7cad0aba25d5c693f6a77305f50e590ee716fc56`) passed 1/1 with Foundry 1.7.1 / solc 0.8.37. It created an escrow before activation, confirmed the resolution snapshot was zero and the normal release call reverted while no release strategy was active, then disputed the escrow and confirmed the assigned resolver was zero. After both modules activated, the resolver still could not settle; the snapshotted 90-day timeout refunded the escrow. On 2026-11-22, the checked-in `ModuleSnapshotRaceCondition.t.sol` passed 1/1 and `DisputeTimeoutRefund.t.sol` passed 2/2 at the same source pin; both used Foundry 1.7.1 / solc 0.8.37. The unmodified full `test/foundry/core/**` run was repeated: 578 passed, 48 failed, 3 skipped. A later disposable fixture-repair run traced the 42 allowance and five expected-revert failures to cheatcode ordering around the external default-settings library call; see the verification section at line 886. The checked-in test files remain unchanged. The temporary test and symlinks were removed and the Jujutsu workspace was forgotten. OpenZeppelin 5.4.0 matched the selected `pnpm-lock.yaml`; `forge-std` came from a shared workspace and was not independently pinned, so this is source-level regression evidence, not fully dependency-qualified release-suite evidence. Exact source SHA-256: `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `SewCoreVault.sol` `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`; `EscrowDisputeLogic.sol` `53a149d859657b6bc209b7d73e72b5454d20760ea7a935b91e69ad9417da03a6`; `DisputeInitializationLibrary.sol` `803eed728473fb2a4ffac8380007e09c6ef58bfbb309e8d115def1ea48691693`; `ModuleGetterLibrary.sol` `79a75045a5fd6f61805d5ff6441a91a35f9bb10143f8106d45abef1fc43827dc`. Queue item 7 remains open.

#### SEW 0.2.0 appeal funding and Kleros handoff trace — queue item 8

At the selected 0.2.0 pin, I traced `EscrowAppealEnabled._appealDispute`, `EscrowDisputeLogic.computeEscalation`, `DisputeEscalationLibrary.validateBondMsgValue`, `BondHandlingLibrary`, `BondCollector`, and the DRM Kleros prepare/commit path. The vault requires the operator, funder and refund recipient to be the same caller; the caller must be a participant and the side opposing the recorded ruling. An appeal quote is derived from the DRM, checked again at execution, and its resolution root binds the appealed decision and bond asset/amount. ETH bond principal and Kleros arbitration cost are separately validated; ERC20 paths reject unexpected ETH, check actual receipt before accounting, and post only the net bond to the collector/ledger. Fee and excess ETH amounts are credited as pull claims. For the Kleros successor, the DRM prepares a caller-bound handoff before creating the dispute, then checks the same quote/config root and commits the handoff; any later revert rolls the transaction back. Escrow resolver state is changed only after successful module return and matching resolver/round.

This bounded trace found no new defect in the intended vault call path. It does not mitigate the independent public DRM `executeEscalation*` bypass recorded above: an attacker can skip this participant/bond/Kleros route and call the DRM mutators directly. Existing `AppealAuthoritativePath.t.sol` inspects quote binding, fee arithmetic, rollback, custom-resolver rejection, and appeal retry behavior; `AppealWindowEnforcement.t.sol` covers appeal-deadline and live Kleros-price enforcement; `KlerosIntegration.t.sol` covers the proxy handoff boundary. Tests were inspected, not run in this continuation. Exact source SHA-256: `EscrowAppealEnabled.sol` `b1b0773d550ce04df6e1e91ad37973d888dc11194af95abd47de2f2bd656753f`; `DisputeEscalationLibrary.sol` `11c1995399b5e457a8a197dc4e85ecd6ce1eecc25185b94dfe59c729ee0c544b`; `BondHandlingLibrary.sol` `05c964660355cbb91235cf6ad872ce9c3294a32462cf7f4c85a1087c625cda4f`; `BondCollector.sol` `c955c7a1a56e734bd2f07840c548a968d2c7c9acb9e413382f6d31eac8652737`; `AppealAuthoritativePath.t.sol` `64af63df059fdbd992ef272ce621f9053a7b14bcfd0c47a81add76dfa4a70a3e`; `AppealWindowEnforcement.t.sol` `e431f3f4a8a7330ddf6e2d4adeb48d1e52e0ed1ec037b35d3807604ddf8bc5a4`; `KlerosIntegration.t.sol` `7733a8e158cc4a95f861e38136e39286eb64c2228f60239dacd3af4e2f285026`.

#### Low — SEW 0.2.0 dormant BondCollector ETH API can retain value on a false return

At exact SEW 0.2.0 source pin `633baec2c951476483b5469e4d6f6e72f16a0463`, payable `BondCollector.collectBond` returns `false` immediately if `incentiveMod` is zero. Its ETH fee path also returns `false` when the fee-recipient call fails, and `_recordETHBond` converts a failed incentive-module call into `false`. None of those paths reverts or credits/refunds `msg.value`; ETH sent with the call remains in BondCollector without a bond record. The underfunded ETH branch separately attempts to send `bondAmount` from the collector's balance even when `msg.value < bondAmount`, so any preexisting ETH can mask the shortfall. These are privileged integration hazards because `collectBond` requires `ROLE_ESCROW_CONTRACT`; they are not permissionless user entrypoints. The selected `EscrowAppealEnabled` flow does not call `BondCollector.collectBond`: it records ETH directly through `BondHandlingLibrary.handleETHBond` and uses the collector only for ERC20 custody/approval. Thus no current selected user path is claimed. Make ETH failures revert or return funds atomically, require exact `msg.value`, and add negative tests for unset incentive module, rejecting fee recipient, failed incentive hook, and underfunding. BondCollector source SHA-256 `c955c7a1a56e734bd2f07840c548a968d2c7c9acb9e413382f6d31eac8652737`. Source/tests inspected, not run for this review increment.

#### PRO-95 V3 reserve controller-binding impact refinement — candidate only

A follow-up to the exact V3 trace corrects the impact statement for its one-time ratification-authority binding. The bound address does not merely control availability: `ratifyAndFundEntitlement` accepts caller-supplied allocation/descriptor/table/claim roots after checking only nonzero fields, immutable operation ID, available amount and reserve commitment. It relies on the bound controller to supply proof-admitted roots. If governance mistakenly binds an EOA or wrong controller, that address can bypass the intended source-bound admission path, create and fund an entitlement operation under chosen roots, then activate it against a matching representation. The allocator's table and (depending on proof mode) allocation proofs establish consistency with those chosen roots; they do not establish that the reserve's controller admitted them. This can direct the distributable, unprotected reserve amount to caller-chosen beneficiaries. The scenario requires the privileged one-time misbinding; the PRO-95 profile is candidate-only, deployment-disabled, has no selected plan, and has environment-overridden/unpublished artifact provenance. No live exposure is claimed. Require the reserve to authenticate expected controller code/identity, and have the controller be the only route to ratification; add a negative test binding an EOA/wrong controller and attempting arbitrary-root funding/claims. Existing `OnchainShortfallReserveV3.t.sol` binds a constant `CONTROLLER` and tests terminal/refund and operation scope, but does not attempt ratification after a wrong binding. The prior note that wrong binding can disable the reserve remains true but understated the integrity impact. Exact reserve SHA-256 `91bee42d54fc4d843cbb90cd3dd0e4b71c9d8dcaaa65a9eb541d07e42c2c8921`; allocator SHA-256 `9e4aae83a7b28546580cb62333f4bb5cb125d396b5f251d18774fff99cf9c380`. Tests inspected, not run for this refinement.

#### PRF 0.4.0/0.4.2 entitlement reserve controller boundary impact refinement

The PRO-95 V3 refinement applies to the entitlement funding interface selected in PRF 0.4.0 and 0.4.2 as well. At 0.4.0, `OnchainShortfallReserveV2` initializes `ratificationAuthority` to `applicationAuthority` and neither legacy nor entitlement `ratifyAndFund*` requires `ratificationAuthorityBound`; the exact checked-in test calls the legacy route before binding. At 0.4.2, both routes enforce the bound flag, but `bindRatificationAuthority` still accepts any nonzero address without expected-controller code/identity validation. For either source path, a privileged caller holding the effective ratification authority can call `ratifyAndFundEntitlement` directly with caller-chosen nonzero allocation/table/claim roots, bypassing the intended source-bound controller and admission receipt. The reserve enforces the reserve commitment, operation/economic amount and allocator postconditions; the allocator enforces internal consistency between roots, representation and proofs, but those do not establish that the intended controller admitted the chosen allocation. A caller can construct a matching representation and proof tree for chosen beneficiaries. Thus the pre-binding 0.4.0 route and a wrong 0.4.2 one-time binding are fund-integrity/proof-admission boundary risks, not only liveness risks. They require privileged authority misuse or misconfiguration; the selected 0.4.2 local bootstrap binds the intended controller, while Base 0.4.0 is deployment-disabled and blocked, so no live exposure is claimed. Bind to the expected code-bearing controller with cross-contract identity checks; require the bound flag on every 0.4.0 route; test that pre-binding and wrong-controller arbitrary-root attempts cannot fund or activate claims. Exact 0.4.0 reserve source SHA-256 `91a22512f51ec8e3bc47aefd0d73c861535d733a58191c35f0b9a1710e63ef71`; exact 0.4.2 source metadata SHA-256 `9da72a67416577824db91e929d2456a800de2c687f50786ea9fcc4c2a37f1252`; selected 0.4.2 allocator source SHA-256 `6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`. This is an impact/scope refinement of the existing reserve-boundary findings, not a newly demonstrated live incident.

#### SEW 0.2.0 appeal-fee pull custody trace — queue item 8

At the selected source pin, `EscrowAppealEnabled` credits the snapshotted fee recipient by `(bondToken, recipient)` and retains the fee asset in vault custody. `EscrowAccounting.claimBondProtocolFees` requires `recipient == msg.sender`, zeroes the claim before external transfer under `nonReentrant`, and restores the native-ETH claim before reverting if the recipient rejects payment. ERC20 payout uses the vault's SafeERC20 wrapper and a failed transfer reverts the accounting change atomically. The focused checked-in integration case confirms no push during appeal, correct fee credit, recipient pull, and credit clearing; the surrounding suite also checks recipient rotation preserves prior credits. Source inspection found no caller redirection or double-claim path. It does not prove exact recipient balance delta for nonstandard ERC20s; token behavior remains an asset allowlist/runtime gate, as already noted for other pull claims. Exact `EscrowAccounting.sol` SHA-256 `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; focused integration test SHA-256 `bda2317932d60da97fc820b1e673cf704e0bc5fa64ae961ba4b692e707c7fc13`. Tests were inspected, not run.

#### SEW Monad 0.1.1 fee-withdrawal authority reconciliation — queue item 9

At exact selected source revision `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `EscrowVault.withdrawFees(token)` is gated by `ROLE_FEE_RECIPIENT`; the constructor grants `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to the deployer but does not grant the fee role. A timelock/admin grant is therefore required before fee withdrawal. The call does not accept a destination: `FeeWithdrawalLibrary.withdrawFees` pays the constructor-bound `escrowFeeAddress`, zeros the token fee total before the SafeERC20 transfer, and a failed transfer reverts atomically. The role holder can trigger transfer but cannot redirect the recipient. This bounded source trace found no fee-redirection path.

The 2026-10-27 local rehearsal records a successful `withdrawFees` call at block 72 from `0x0927B555B674FB8ccDb62d361f5872f6CD12B746`, followed by the fee recipient balance moving from 0 to 100. Its operation list does not map this call to a named actor/role grant or assert `ROLE_FEE_RECIPIENT` against the intended governed address. The current Monad profile still leaves `fee-recipient` identity unresolved and its scoped operation list omits `withdrawFees`, despite the rehearsal exercising it. Reconcile the caller and constructor-bound payee separately, add explicit grant/revoke and `hasRole`/balance postconditions, or exclude the withdrawal from the candidate operation matrix. The local observation is not a Monad testnet authority qualification. Exact source SHA-256: `EscrowVault.sol` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; `FeeWithdrawalLibrary.sol` `07a637875701e4b6f25d011b0ab2a7f9fcd0d1eca50b61d31069eaeb5bd8bab2`. Source and observation inspected; no tests run.

Exact-pinned test-scope follow-up: `FeeScenarioFlows.t.sol` at SEW 0.1.1 pin `6138a9fddf953cd5f651f6367c35cc9410592fd7` has SHA-256 `28635f3fd108263bcccc026997ff89d3e92649d3e14a30649a0fcd5c61dea23b`. Its fixture directly grants `ROLE_FEE_RECIPIENT` to a test DAO, then asserts fee accounting and transfer to the constructor-configured treasury for purchase and refund flows. This covers the intended fee path in a controlled fixture but does not validate the Monad candidate's deployment-time role assignment, final role revocation, or approved caller/payee identities. The test source was inspected, not run in this continuation.

#### SEW Monad 0.1.1 appeal-claim reachability — queue item 9

At the exact selected source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, the only writes to `claimableBondProtocolFees` and `claimableExcessEthRefunds` occur in `_appealDispute`, after the appeal transition has succeeded and bond accounting begins. The selected `DefaultResolutionModule.quoteAppealTransition` returns its default all-zero quote; `EscrowDisputeLogic.computeEscalation` rejects the missing appealed decision, leaving `success=false`, and `_appealDispute` reverts `EscalationNotAllowed`. Both external routes, `escalateDispute` and `appealDispute`, use that same check. The selected `EscrowDispute.t.sol` source suite was previously recorded passing 5/5 at this pin, including fail-closed escalation checks; this continuation inspected source and did not rerun it.

Therefore the two inherited pull-claim selectors are not reachable in the current Monad composition, whose selected module is `DefaultResolutionModule`. The operation matrix now records them as excluded while appeal remains disabled, with a reopen trigger if the selected resolution module or appeal path changes. This does not close the independent appeal-upgrade authority review or the candidate's other open operation-scope decisions. Source hashes: `EscrowAccounting.sol` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`; `EscrowDisputeLogic.sol` `0a6e893baf3f4157953c0ea8ead6c0334d1f1d50269aa31d1c631e95f199b99b`.

#### SEW Monad 0.1.1 explicit timer terms expand the creation and timeout scope — queue item 9

At exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `SettingsValidationLibrary` validates that only one of `autoReleaseTime` and `autoCancelTime` is set and that the time is valid, but does not prohibit either explicit term. `EscrowCreation._applyEscrowSettings` preserves explicit terms; the zero global defaults are applied only when both explicit times are zero. `EscrowSettlementLogic.computeTimedActions` later makes these terms executable: in `PENDING`, `autoReleaseTime` can release and `autoCancelTime` can refund; in `DISPUTED`, a reached per-escrow `autoCancelTime` refunds without a pending resolver settlement, independently of the longer `maxDisputeDuration` path. `automateTimedActions` is callable by either participant, `ROLE_KEEPER`, or `ROLE_TIMELOCK`. `autoCancelDisputedEscrow` aliases `resolveDisputeByTimeout`, whose separate path requires the snapshotted disputed-timeout flag, elapsed `maxDisputeDuration`, and no pending resolver settlement.

The candidate scopes `create-fund` and `dispute-timeout` but does not include or explicitly exclude automatic timed actions or the explicit timer arguments. The local rehearsal contains no timer calls. This is a Low operation-approval gap, not an unprivileged bypass: the timers are explicit escrow settings supplied by the creator, but their later release/refund consequences and eligible automation callers are not in the candidate matrix. The matrix now records the exact behavior; include the terms and resulting actions in scope, or enforce their exclusion at creation before enabling the candidate. No tests were run in this continuation. Exact SHA-256: `SettingsValidationLibrary.sol` `faf1b37e18259257fbe4bf464d6b394a77e3b063ca49228317aba1af4c4ae64b`; `EscrowCreation.sol` `82b0a787901a0a4aa33353d451ea87332a24ee48c8082628c781201ed3a3556f`; `EscrowSettlementLogic.sol` `2bfcb9c513812eef0269b998f070e79eda56e1568541db8a9602e9433e832107`; `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`.

#### SEW Monad 0.1.1 creation must wait for resolution-module activation — queue item 9

At exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `EscrowCreation` permits standard escrow creation when both the registry default and vault fallback `disputeResolutionModule` are zero; `EscrowCreationLogic` records a zero default resolver, and `_snapshotModulesForEscrow` stores the effective zero module address. `raiseDispute` also treats a zero effective module as a successful opening: `computeDisputeOpening` leaves the resolver zero, and `DisputeInitializationLibrary.initializeInModule` returns without initializing anything. If the dispute is opened before either module source is configured, later registry activation or fallback assignment does not repair the stored zero resolution-module snapshot or assign a resolver to that already-disputed escrow. `_isAuthorizedDisputeResolver` checks the escrow resolver first, then only the snapshotted module (it does not use `ModuleGetterLibrary`'s registry fallback), so ordinary resolver settlement remains unauthorized. With no explicit earlier per-escrow auto-cancel time, the escrow can only exit through the snapshotted maximum-dispute timeout refund. This is a conditional deployment-order liveness risk; it is not a current live loss because the candidate remains disabled.

The selected source matrix now requires an approved effective `RESOLUTION` module, whether supplied by the registry or the vault fallback, before escrow intake. Registry activation can change ordinary lookups for existing zero-snapshot escrows, but it does not repair a dispute already opened with an empty snapshot because resolver authorization bypasses the fallback. This is a deployment sequencing/readiness blocker only when both module sources are unset at dispute opening. No exact 0.1.1 regression was run in this continuation; the previously recorded temporary 1/1 pre-activation regression is for selected SEW 0.1.2 and is not transferred as 0.1.1 test evidence. Exact SHA-256: `EscrowCreationLogic.sol` `83ed1464f68993f4a58a368ec6b7e59659fbe7db0479ecacaa7b1438cb2046f2`; `ModuleGetterLibrary.sol` `79a75045a5fd6f61805d5ff6441a91a35f9bb10143f8106d45abef1fc43827dc`; `DisputeInitializationLibrary.sol` `3e6e5e7ab4501faa5c1d1327ae362df11466150218fe6a4bfbd39b7df1e8ac64`; and `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`.

Zero-snapshot qualification: `ModuleGetterLibrary.getModuleAddress` does fall back to the current registry default when the stored slot is zero. Thus activation can change effective module lookup for existing zero-snapshot escrows; only nonzero snapshots are forward-only. The dispute authorization path is different: `BaseEscrow._isAuthorizedDisputeResolver` reads the snapshot directly and does not use the registry fallback. This distinction explains why a pre-activation dispute remains unauthorized even though other module lookups can see the newly active default. The exact-pinned `ModuleSnapshotRaceCondition.t.sol` and `ForwardOnlyModuleSnapshot.t.sol` coverage inspected here exercises nonzero snapshot preservation; no zero-resolution snapshot regression exists in those files. This is a compatibility/test-scope limitation, not a new independent module-upgrade finding. Exact source SHA-256: `ModuleGetterLibrary.sol` `79a75045a5fd6f61805d5ff6441a91a35f9bb10143f8106d45abef1fc43827dc`; `ModuleSnapshotRegistry.sol` `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`; `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`.

Module-upgrade input-validation follow-up: the exact 0.1.1 `ModuleSnapshotRegistry.queueModule` checks escrow registration, `ROLE_TIMELOCK`, nonzero address and `code.length`; it does not probe ERC-165 or the selected interface before queuing. `SlowLaneQueueActivate` fixes activation at seven days after the latest queue call, and `ModuleSnapshotRegistry` has no initial module constructor arguments. Its focused `ModuleManagementContract.t.sol` source covers access control, queue/activate, delay and replacement behavior but does not test a code-bearing module that lacks the expected interface; source was inspected, not run. This remains a privileged upgrade-input qualification requirement, not an unprivileged bypass: the Timelock must approve and verify exact module identity/interface before queueing. Exact SHA-256: `ModuleSnapshotRegistry.sol` `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`; `SlowLaneQueueActivate.sol` `0fa44c32448dfb8ad9eb63135cc3a4a7ad92fd69677823b33e51ebc401b38297`; `ModuleManagementContract.t.sol` `2567482a7fd5bd7e7d5d22d129841e9ef26091f02c69ddf6e2996339cd2092ae`.

Monad YIELD_DIST selector recheck: the exact selected 0.1.1 `BaseEscrow.ModuleType` still includes `YIELD_DIST`, and `ModuleSnapshotRegistry.queueModule` accepts it because it writes every type to the generic pending mapping. After the seven-day delay, `activateModule` clears that pending entry but has no `YIELD_DIST` assignment/event branch; `getModule(..., YIELD_DIST)` falls through and returns zero. The selected `ModuleSnapshotInvariants.t.sol` source queues/activates this type but does not assert a stored value or event. This exact-pinned profile excludes yield, so no selected user path currently depends on it; retain the dormant Low API/observability finding and reject the selector or restore a wired module path before any yield scope is approved. The source/test were inspected, not executed in this continuation. Exact cross-release behavior and regression evidence are recorded in the earlier YIELD_DIST report section.

#### SEW Monad 0.1.1 mutual-split operation-scope reconciliation — queue item 9

At the exact selected SEW 0.1.1 source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, `EscrowSettlement.proposeSplit` is callable by either escrow participant while state is `PENDING` or `DISPUTED`, requires the proposed buyer/seller amounts to sum to the escrow's post-fee principal, and permits a new proposal to replace the current one. `acceptSplit` is restricted to the counterparty before expiry; it rejects an outstanding pending resolver settlement, a prior partial release, and non-settleable states. For an accepted disputed escrow it attempts the module mutual-close hook, transitions the vault to `RESOLVED`, unwinds yield and credits both parties with pull claims. `cancelSplit` is available to the proposer or `ROLE_GUARDIAN`. The selected `DefaultResolutionModule` keeps no per-dispute state and its initialize/finalize hooks are no-ops; this source review found no separate selected-module state that mutual split could leave live.

The exact-pin `MutualSplit.t.sol` test source covers PENDING and DISPUTED acceptance, proposal replacement and expiry, caller restrictions, pending-settlement and partial-release blocks, full-refund/full-release allocations, and pull withdrawals. It deploys the selected `DefaultResolutionModule`; the source test was inspected but not run in this continuation. The retained Monad rehearsal has no split calls, and neither selected operations nor an explicit exclusion resolves this callable route. This is an operation-policy/rehearsal gap, not a new contract bypass. Exact SHA-256: `EscrowSettlement.sol` `e6cb542fe876ab3ab58a90db1ec51fdb477c9b48e05ba8c6cfb147eb3e512b24`, `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`, and `MutualSplit.t.sol` `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`. The Monad operation matrix now maps this flow; inclusion/exclusion, guardian use, and recipient-balance rehearsal assertions remain open.

Pinned pause-source/artifact reconciliation: I read `contracts/core/EscrowConfiguration.sol` directly from JJ revision `6138a9fddf953cd5f651f6367c35cc9410592fd7`. Its SHA-256 is `93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`, and its Solidity metadata keccak is `0x05fb42325e597271262839cdc050eb278c238e281f67b9dc8ebb47d29fc3a53f`, matching the selected `EscrowVault` artifact's embedded compiler metadata source entry. The exact source implements guardian/timelock `pause`, timelock-only `unpause`, and paused state; these selectors in the artifact ABI are source-backed at the pinned revision. This confirms the pause-policy and missing-recovery-action findings above against the exact source revision, independent of the current working-copy contents.


#### Monad scope boundary for full-appeal BondLedger findings

The selected Monad 0.1.1 composition binds `DefaultResolutionModule` at exact
source commit `6138a9fddf953cd5f651f6367c35cc9410592fd7` (SHA-256
`9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`). This
module reports escalation unavailable, returns zero required appeal bond, and
has no incentive module. The 0.2.0 full-appeal findings about pending
BondLedger cleanup therefore do not transfer to this selected Monad
composition. This does not close Monad review: the profile still does not
explicitly scope mutual split (`proposeSplit`, `acceptSplit`, `cancelSplit`),
whose source path is implemented by `EscrowSettlement` and creates pull claims
for both participants. That remains a separate Low operation-matrix and
rehearsal gap. Source inspected at the exact pin; tests not run.

#### Monad exact-source operation and authority crosswalk

I mapped the profile's seven operation labels against the selected SEW 0.1.1
source at `6138a9fddf953cd5f651f6367c35cc9410592fd7`. This is an entrypoint
inventory, not an approved operation policy; target-chain role identities
remain unresolved.

| Profile label | Exact entrypoints and source gate | Observable completion / current gap |
|---|---|---|
| `create-fund` | `EscrowCreation.createEscrow` and `EscrowVault.createEscrowWithResolutionConfig`; caller funds the selected token and creates the escrow under the creation policy. Creation checks pause, but can snapshot an unavailable module if bootstrap order is wrong. | Escrow state and per-token held balance are observable. The profile has no explicit token/actor balance and allowance matrix; Circle asset approval and actor funding remain open. |
| `release` | `BaseEscrow.release`; the selected `DefaultReleaseStrategy` permits the escrow sender or nonzero delegated `releaseAddress`. | Transitions PENDING to RELEASED and books a pull claim for the recipient; actual payout is a separate `EscrowAccounting.withdrawEscrow` call by that claim beneficiary. `withdrawEscrow` is exercised five times in the local rehearsal but omitted from policy. |
| `cancel-refund` | `BaseEscrow.senderCancel` and `recipientCancel`; each is restricted to its named participant. Unless the snapshotted cancellation strategy permits unilateral cancellation, both participants must record agreement. | Refund becomes a claim for sender; `withdrawEscrow` is a separate, caller-bound token transfer. Rehearsal records sender and recipient cancellation calls but no target-chain recipient-balance postcondition. |
| `dispute` | `BaseEscrow.raiseDispute`; requires the dispute to be openable by the caller under the selected module, applies minimum-value/rate-limit checks, and is blocked while paused. The selected module's resolver is stored against the escrow. | DISPUTED state and assigned resolver can be checked. Pause currently blocks dispute opening despite `EscrowConfiguration.pause` NatSpec saying existing disputes remain available; this policy inconsistency is unresolved. |
| `resolve-settle` | `BaseEscrow.releaseAsDisputeResolver` / `cancelAsDisputeResolver` accept a ruling only from the escrow's assigned resolver. `EscrowSettlement.executePendingSettlement` executes a matured pending ruling and authorizes participants, `ROLE_KEEPER`, or `ROLE_TIMELOCK`. | A ruling either terminalizes immediately or records an appeal-window deadline; execution books the recipient/sender pull claim. Resolver identity and keeper/timelock roles are unresolved, and rehearsal Timelock target calldata does not prove the configured path. |
| `dispute-timeout` | `BaseEscrow.automateTimedActions`, `autoCancelDisputedEscrow`, and `resolveDisputeByTimeout`; timed execution is permitted to either participant, `ROLE_KEEPER`, or `ROLE_TIMELOCK`, and disputed timeout requires the snapshotted max duration and no pending resolver settlement. | Refunds escrow and books the sender claim. There are no direct timeout calls in the retained Monad rehearsal; identify the authorized actor and assert timeout state plus withdrawal. |
| `intake-pause` | `EscrowConfiguration.pause` is available to `ROLE_GUARDIAN` or `ROLE_TIMELOCK`; `unpause` is `ROLE_TIMELOCK` only. | Pause state/timestamps are queryable. The profile omits `unpause` and an explicit recovery operation; rehearsal Timelock rows lack target calldata and cannot prove recovery. The role identities and recovery postcondition are unresolved. |

Additional reachable actions have no profile disposition: `EscrowVault.partialRelease`
uses the configured release strategy, requires PENDING state, no yield module,
and a positive amount within the remainder, then books a recipient pull claim;
`EscrowSettlement.proposeSplit`/`acceptSplit`/`cancelSplit` allow participant
negotiated settlement, with guardian cancellation, while `acceptSplit` closes a
dispute and creates pull claims; and `EscrowVault.withdrawFees` requires
`ROLE_FEE_RECIPIENT` and pays the constructor-configured fee address. The local
rehearsal includes one fee withdrawal, but not partial release or mutual split.
Explicitly include or exclude each action and supply its actor, token/recipient,
and state/balance postconditions.

The selected deployments also expose governance/configuration surfaces outside
the seven labels: `EscrowConfiguration` fee, timeout, resolver, dispute-limit,
creation-policy, BondCollector, and pause controls; `EscrowCreationPolicy`
yield-pause/resume and resolver policy; `ModuleSnapshotRegistry` escrow
registration plus Timelock-only module queue/activation; and
`DefaultResolutionModule.setResolver` under `ROLE_TIMELOCK`. In particular,
`EscrowConfiguration.setResolutionModule` is a separate immediate
`ROLE_ADMIN_CONTRACT` route for the legacy resolution-module fallback. The
profile does not assign or identify that role, and the recorded rehearsal does
not retain target calldata for its Timelock actions. Give each configuration
route an explicit authority and delay disposition, or prove the role is absent
after bootstrap. The selected `TimelockController` also inherits scheduling,
execution, cancellation and role-management entrypoints; the profile must settle
proposer/canceller/executor/admin roles, delay and open-executor policy.

Source paths above were re-read at the exact selected revision during this
continuation. This crosswalk adds no new exploit finding, but makes the operation
and authority gaps independently actionable. No source tests were run here.


#### Monad TimelockController role semantics at the pinned dependency

The SEW 0.1.1 TimelockController artifact selects OpenZeppelin Contracts 5.4.0
(commit `c64a1ed`, source SHA-256
`4a5946a9ea4abbaef29225dc42da6c50c66bb13cae1b592607222599b0526f64`). Its
constructor grants `DEFAULT_ADMIN_ROLE` to the timelock itself, optionally
grants it to the supplied nonzero admin, grants `PROPOSER_ROLE` and
`CANCELLER_ROLE` together to every proposer, and grants `EXECUTOR_ROLE` to the
configured executor list. `address(0)` in that executor list intentionally
opens execution to any caller; it does not bypass the scheduled operation's
minimum delay, readiness, or predecessor checks. This is standard upstream
behavior, not a code defect. The Monad profile leaves proposer, executor,
admin, and delay unresolved, so approval must explicitly decide whether open
execution and bootstrap admin are allowed, then confirm the deployed role
state and delay. Source was inspected; no tests run.


#### PRF 0.4.0 Base selected-source identity recheck (2026-11-23)

The isolated `source-review-prf-v040` workspace has parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`; its only reported working-copy difference is the deleted OpenZeppelin dependency subtree. I compared every protocol source path in the Base crosswalk against `jj file show` at that row's own source commit: all 12 of 12 non-SP1 paths match byte-for-byte. The selected `SP1VerifierGroth16.sol` also byte-matches the separately JJ-checked SP1 lock revision `d3629729c3216eb51bd4859d027a8eb729399fa4` (SHA-256 `48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`). This confirms source identity for all 13 selected deployed artifact paths, not complete runtime, guest ELF/VKey, or operational qualification. Test qualification remains distinct: the existing 0.4.0 reserve rerun used the mismatched shared Forge Std tree (68 files, 35 differing and 4 absent relative to exact `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`); no exact-Forge-Std 0.4.0 rerun is recorded. The selected profile remains blocked.

#### PRF selected v6.1.0 verifier test attribution

The selected PRF 0.4.0 and 0.4.2 source pins both contain `test/PrfStatementAdmissionRealProof.t.sol` (SHA-256 `969d70b81abae4d93efe271b4099a6a1849200434793d96d55ef45c7bbb8f07f`) and `test/PrfSourceBoundEntitlementAdmissionRealProof.t.sol` (SHA-256 `0ca01b6acb366292e3e12f250ad693b55b43c1348736332e5a49d3b62dc3c66c`). Both import `@sp1-contracts/v6.1.0/SP1VerifierGroth16.sol`; one exercises statement admission and proof/public-value/configuration mutations, and the other admits a real B3 Groth16 proof and checks receipt scope. Crosswalk attribution is now recorded on both selected verifier rows. Source was inspected, not run. This corrects the earlier wording that implied the 0.4.2 scope lacked selected v6.1.0 test sources. The fixtures do not use the selected entitlement profile identity: the realized-allocation test uses VKey `0x00b9325e81961e4b6dfbe6fa7806796a15c018116225c85f5ef0811afc331d3f` / ELF SHA-256 `0xdeed502019f2cc920aa92e36e15d429c8ace7406cce925195709dc353b3e2495`, and the entitlement test uses VKey `0x003cb0ac41d9c5cd78fe461b5ba27dfb08cd74490c9526fa762e7e392ee7bac5` / ELF SHA-256 `0x7e9cf1b3479a4b6fb8836b50b30b55d00736ac860eaba4230f057d4687bc0e39`; the selected profile pins VKey `0x00d90efa52d17e54670a4248f001e4da443a938f12c55d0d414c125ba68087b9` / ELF SHA-256 `0x636330de8e7af3485aba50bd3ca4b5e024cc4f977a2bf0f2c005f711e5ffacf8`. Thus the tests cover the v6.1.0 verifier version and admission mechanics, not the selected profile guest identity or its proof. Test sources were inspected, not run. The test coverage does not establish test execution, cryptographic audit, exact Base runtime/precompile compatibility or live deployment identity.

#### PRF 0.4.0 entitlement-adapter test evidence attribution

At the selected PRF 0.4.0 Base pin `353062b667e900b6735fea6fd7ef7a61fd5282e3`,
`PrfSourceBoundEntitlementVerifierAdapterV1.sol` is byte-identical to the
selected 0.4.2 local source (SHA-256
`5e1a1a6c8f4d0cc9db4b5460b5430838df3a1af148e13a2bb26c2c18559308a9`). Its
checked-in focused test is also byte-identical across those pins (SHA-256
`53fd691699c6352bf45e195f9bc27e13c3eb487cc1e8cf9c73bc444a130edb9c`). The
recorded 7/7 focused run is attributed to the 0.4.2 source checkout; no
separate 0.4.0-pinned test execution is recorded. Therefore the source finding
about an unchecked immutable verifier binding transfers by identical source
bytes, while the 0.4.2 test result is not Base-specific execution evidence.
The Base profile remains blocked on verifier identity and broader proof/source
qualification.

The adapter suite was also run from the exact 0.4.0 Base source workspace with
offline dependencies and temporary Foundry output/cache paths:
`forge test --offline --match-path
test/PrfSourceBoundEntitlementVerifierAdapterV1.t.sol --out
/tmp/protocol-review-prf040-adapter-out --cache-path
/tmp/protocol-review-prf040-adapter-cache --summary` passed 7/7 under solc
0.8.33, including the real B3 fixture and malformed public-value/schema
rejections. The source test uses a permissive no-op verifier mock and expects
acceptance, so it does not assert deployed verifier identity or reject a
wrong code-bearing verifier. The real fixture pins ELF `7e9cf1b3…` / VKey
`0x003cb0ac…`, while the Base profile's selected identity remains unresolved;
passing this adapter suite does not bind the profile to that fixture.


#### PRF 0.4.0 Base entitlement payout source trace

At selected Base source commit `353062b667e900b6735fea6fd7ef7a61fd5282e3`,
`ProductionProRataAllocatorV2.sol` (SHA-256
`6a378e739bedd80acc4f78a4d6735e3ab230c09af84f1929dff75a56f8025da2`) and
`CommittedImmutableEntitlementRepresentationV1.sol` (SHA-256
`c05440e28bc6e5fb0998fe6456355c0d84aff85fa3224679ae3dac6bdc15cc80`) match
the reviewed 0.4.2 local source bytes. The allocator checks the representation
code, logical root, count and total against the admitted/funded tuple before
activation. Each withdrawal always proves the operation-bound entitlement
leaf against that table root, rejects reused index/claim identity, caps total
amount/count and outstanding liability, updates claims before transfer, and
checks exact allocator and beneficiary balance deltas. The separate allocation
proof is enforced when required by live governance mode or the claimant's
minimum mode; an omitted or invalid optional proof does not bypass mandatory
table membership. No additional payout bypass was established in this bounded
source trace. Existing focused tests and executions are attributed to the
0.4.2 pin; 0.4.0-specific suite execution and Base runtime/configuration remain
unverified.


#### SEW 0.2.0 partial-release-then-dispute settlement semantics

At exact selected SEW 0.2.0 pin `633baec2c951476483b5469e4d6f6e72f16a0463`, a partial release credits a pull claim and leaves the escrow `PENDING` until the cumulative released amount reaches `amountAfterFee`. A participant may then raise a dispute while the escrow remains pending. The disputed resolver payload and `raiseDispute`'s minimum-value check use the original `amountAfterFee`, while resolver release or cancellation computes the terminal amount as `amountAfterFee - amountReleased`. Cancellation therefore credits the sender only the remaining balance; the earlier partial-release claim to the recipient remains valid. This conserves the original escrow principal and the source trace found no duplicate payout. It also means “cancel/refund” after partial release does not claw back earlier recipient claims. Decide and document whether this is the intended product rule. If the configured minimum dispute value is intended to constrain currently disputed exposure, its current comparison against the original amount allows a residual below the threshold to enter dispute; the selected profile's effective threshold and exact partial-release operation scope must be checked before calling that a code defect. The checked-in `PartialRelease.t.sol` covers partial-release-then-refund but does not combine partial release, dispute, and resolver settlement/timeout. Exact hashes: `EscrowVault.sol` `f3132c477e4b63714313908615b55bf33f8af84c6ab7408c3164121494931e21`; `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `EscrowSettlement.sol` `7dccef8f58acf474fbbca2196865f9c99f760fad50632001d848b1b96ff8573d`; `EscrowAccounting.sol` `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`; `PartialRelease.t.sol` `7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`. The source files and test source were inspected; no tests were run.


#### SEW Base Sepolia Circle USDC current-state refresh — queue item 7

On 2026-11-21, Circle's current official USDC address page was opened and lists `0x036CbD53842c5426634e7929541eC2318f3dCF7e` for Base Sepolia, explicitly stating that testnet tokens have no financial value. This corroborates the configured address's issuer association only. The linked Base Sepolia Blockscout address page returned no readable content, the BaseScan token page returned HTTP 403, its proxy API endpoint was inaccessible through the available reader, and the previously attempted public Base Sepolia RPC call failed DNS resolution. No current implementation/admin slot, role, pause, blacklist, or balance state was obtained. Retain the 2026-10-31 on-chain observation as historical and keep deployed-source equivalence and current authority/state blocked. No transaction was sent.


Exact SEW 0.2.0 timeout-hook dispatch confirmation (queue item 8): `DecentralizedResolutionModule.forceProgress` calls `onResolverTimeout` before attempting resolver replacement. The selected `ResolverIncentiveModuleV2BondLedger` has no override for that method; it inherits the empty implementation in `ResolverIncentiveModule.sol` (SHA-256 `a9e6ec32e00f734eea20b800596776b2d578421f3620eeae2664fc6fb66e366b`). Its separate `onDisputeFinalized` override is the hook that iterates and forfeits pending BondLedger positions. This confirms that the timeout callback does not provide cleanup in the selected facade. Exact source checkout status was clean at parent `633baec2c951476483b5469e4d6f6e72f16a0463`; source trace initially inspected without tests. The 2026-11-22 exact-source checked-in suite and temporary regression results are recorded in the queue item 8 verification note above.


#### PRF 0.4.0 initial registry recovery requires a replacement admission stack

Correction/refinement to the Base configuration/admission trace: `SewConfigurationExecutor` can accept a valid registry root only through `applyConfiguration`, which requires `nextEpoch == currentEpoch + 1` and commits a new configuration root and epoch. The selected `PrfStatementAdmission` checks those live values against constructor-supplied immutables (`expectedConfigurationRoot`, `expectedConfigurationEpoch`) on every admission. Once the transition succeeds, the existing admission therefore fails closed on configuration or epoch mismatch. Its paired allocator stores its admission address immutably. An unsealed/noncanonical initial registry root cannot be repaired in place through the described executor transition; before deployment, supply a valid sealed/canonical initial registry root, or replace/rebind the downstream admission and allocator stack through a reviewed deployment plan. This is an operational liveness/redeployment constraint of the scoped admission design, not a proof-validation bypass. Source hashes: `PrfStatementAdmission.sol` `60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`; `SewConfigurationExecutor.sol` `184ad5b3b6871194deadcb4cf620bb7157996a9e974b865644ed83c4b119bef6`; source pin `353062b667e900b6735fea6fd7ef7a61fd5282e3`. Source inspected; no tests run.


SEW 0.2.0 DRM caller/target scope follow-up (2026-11-21): complete selected hook enumeration also includes `setEscrowCategory(workflowId, escrowContract, categoryKey)`. It checks that `msg.sender` is registered but does not bind `escrowContract` to the caller; `_initializeDisputeWithCategory` subsequently reads that target-keyed category before resolver selection. A registered caller in a multi-escrow shared-DRM setup can therefore preseed another escrow's category as well as reach the already-recorded cross-target dispute hooks. This is part of the same conditional multi-registration finding, not a separate issue. The selected profile registers one vault artifact and no second registered escrow is evidenced. Source inspected at pin `633baec2c951476483b5469e4d6f6e72f16a0463`; no tests run.

PRF Base admission expected-root/epoch constructor binding check (2026-11-21): the selected 0.4.0 `PrfStatementAdmission` constructor validates that the expected configuration root is nonzero and stores the supplied root/epoch immutably, but it does not compare them to `SewConfigurationExecutor.currentConfigurationRoot()` / `currentEpoch()` at construction. Each admission call checks those live values against the immutable expectations and fails closed on mismatch. The Base profile explicitly requires admission construction only after the intended configuration snapshot is active and says the root/epoch must be derived/read from that activated snapshot; its staged-genesis orchestration requires a verified expected root and epoch before deploying admission. Thus a wrong nonzero constructor value is a deployment liveness failure, not a demonstrated acceptance bypass. No separate source finding is added. This check does not close the existing 0.4.0 same-chain cross-instance gap: admission still does not compare executor and genesis instance identities, and the profile remains disabled with unresolved staged orchestration and approval inputs. Exact source was read at `353062b667e900b6735fea6fd7ef7a61fd5282e3`; no tests were run.

#### PRF 0.4.0 entitlement ratification and assurance source trace

At exact Base source commit `353062b667e900b6735fea6fd7ef7a61fd5282e3`, I traced the selected entitlement assurance and ratification-controller call sequence. `prepareSourceAssurance` requires a prepared successor-profile operation, an existing admission receipt from the selected source adapter, exact verifier/key/ELF/schema/public-values digest agreement, matching operation configuration and verifier context, and matching prepared-operation and statement roots. It freezes the decoded entitlement tuple and receipt identity; receipt reuse is rejected. Stale replacement is restricted to an unconsumed assurance whose reserve commitment differs from the live commitment, and checks the expected generation and old/new commitments. The ratification controller makes assurance consumption, prepared-operation finalization, and reserve funding atomic; any downstream revert rolls them all back. Funding, activation, and pre-activation refund require their expected state and the one-time code-bearing execution caller. No direct value bypass was established in this bounded trace.

The source retains the previously recorded privileged liveness risks: assurance can be irreversibly bound to any nonzero address, reserve pre-binding ratification can bypass the intended controller, and the selected Base profile has no configured execution caller. Its public `registerPrepared` can be called by anyone, setting only the controller-local Prepared marker; a future execution caller must tolerate a prior registration rather than assume exclusive registration. These constraints do not create an independent funding path because funding remains execution-caller gated. Source SHA-256: ratification controller `611ce14fc5a0f3388b63da0d7582ee6e78d6acd35614bd8dab4f9c0abed71c99`; assurance `576519584a207e931e65a2e45c88d5b40238fff3eab7a94cbd339b5790b34660`. Test sources inspected, not run. Queue item 5 remains open for full closure, proof identity, target-chain external state, staged deployment orchestration, and readiness/approval gates.

#### SEW Monad 0.1.1 selected entrypoint-to-operation crosswalk

At the exact SEW source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, the selected vault inherits these user/resolver paths from `BaseEscrow`, `EscrowCreation`, `EscrowSettlement`, and `EscrowAccounting`: `createEscrow` maps to `create-fund`; the additional public `createEscrowWithResolutionConfig` uses explicit-selection mode and reverts with the selected `DefaultResolutionModule`, which lacks `isResolutionConfigSelectable` (its source SHA-256 is `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`). This is an unavailable API path, not a caller-controlled config bypass. The matrix now documents the distinction; `release` maps to `release`; `senderCancel`/`recipientCancel` to `cancel-refund`; `raiseDispute` to `dispute`; `releaseAsDisputeResolver`/`cancelAsDisputeResolver` to `resolve-settle`; and `automateTimedActions`, `autoCancelDisputedEscrow`, and `resolveDisputeByTimeout` to `dispute-timeout`. `withdrawEscrow` is now explicitly selected as `pull-withdrawal` in the standalone profile and mapped after release, refund, and settlement in `config/sew-core-monad/operation-matrix.md`. `partialRelease`, `withdrawFees`, and mutual split (`proposeSplit`, `acceptSplit`, `cancelSplit`) remain callable or reachable but outside the selected operation list and require explicit disposition. `withdrawFees(token)` is `ROLE_FEE_RECIPIENT`-gated and transfers the full accumulated fee ledger to the configured fee address after clearing the ledger; its role identity is unresolved in the testnet profile. The local rehearsal records a successful fee withdrawal, but that actor is not target-chain authority evidence. At the exact selected 0.1.1 source pin, `FeeScenarioFlows.t.sol` passed 3/3 on 2026-11-22 under Foundry 1.7.1 / solc 0.8.37 (SHA-256 `28635f3fd108263bcccc026997ff89d3e92649d3e14a30649a0fcd5c61dea23b2`). The purchase/refund tests explicitly grant `ROLE_FEE_RECIPIENT` to the test DAO actor, withdraw accumulated fees, and assert the vault ledger clears and treasury receives the exact fee; the third test covers the BondCollector appeal-bond event, which remains excluded by the Monad candidate profile. OpenZeppelin 5.4.0 came from the lock-matching installed package; the shared Forge Standard Library revision was not independently pinned. This validates the test composition only. The operation matrix now records the pull step, but still needs an approved testnet fee actor, token scope, destination, and reconciliation postcondition for `withdrawFees`. Mutual split is a real settlement path: either participant can propose or replace a PENDING/DISPUTED split whose amounts sum to the post-fee principal; only the counterparty can accept before expiry, and acceptance resolves the escrow, closes an active dispute by mutual agreement, and credits both sides pull claims. Acceptance is blocked after partial release or while a resolver settlement is pending. The proposer or guardian can cancel. The pinned `MutualSplit.t.sol` covers pending/disputed acceptance, actor restrictions, expiry and conservation (source SHA-256 `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`); source inspected, not run. This path has no explicit operation/rehearsal disposition and should be either included in the approved scope or affirmatively excluded. `EscrowSettlement.sol` SHA-256: `e6cb542fe876ab3ab58a90db1ec51fdb477c9b48e05ba8c6cfb147eb3e512b24`. `escalateDispute`/`appealDispute` remain methods on the vault API; the selected default resolver module lacks the full appeal/incentive package, so document the concrete revert/unsupported behavior and retain the exclusion explicitly rather than treating their names as proof they cannot be called.

Resolver mutation has an additional conditional route: the registry’s `queueModule`/`activateModule` path is Timelock-only and waits seven days (on top of Timelock delay), but `EscrowConfiguration.setResolutionModule` writes the legacy fallback immediately under `ROLE_ADMIN_CONTRACT` after checking code. `EscrowVault._getResolutionModule` uses a nonzero workflow snapshot/current registry value first and falls back to this slot only if both are zero. Thus the setter does not replace an active registry default, but it can populate the resolver during an uninitialized-registry window and affect new or zero-snapshot workflows. The Monad profile does not enumerate this role or identify its holder, and the rehearsal’s Timelock transactions lack target calldata. Require explicit role assignment and policy for this fallback before concluding that registry slow-lane delay covers every resolver-selection path. This is conditional on role/bootstrap state; no target-chain bypass is established. Exact source identities and hashes appear on the ModuleSnapshotRegistry and EscrowVault crosswalk rows. Administrative paths include vault fee, timeout, resolver, dispute-threshold, creation-policy, pause and role controls; policy `pauseYieldDeposits`/`resumeYieldDeposits`/`setResolverPolicy`; registry escrow registration and module queue/activation; default resolver mutation; and inherited Timelock scheduling, execution, cancellation and role-management methods. These surfaces are not represented by the seven coarse operation labels and require named actor/role, delay, target, and postcondition dispositions. At this exact 0.1.1 pin, pause blocks new creation and dispute opening: `EscrowCreation`, `BaseEscrow.raiseDispute`, and `_appealDispute` call `_requireNotPaused`. The latter two guards conflict with the `EscrowConfiguration.pause` NatSpec saying existing disputes remain available. The checked-in `PauseLocking.t.sol` is hard-disabled by `TestConfig.RUN_PAUSE_TESTS = false`, and its fixture also omits the required escrow registration, so checked-in runtime coverage is defective. Release, cancellation and timeout paths are also not generally pause-gated. `unpause` is Timelock-only. The rehearsal records the guardian pause and later Timelock schedule/execute calls, but not their target calldata; it cannot prove unpause or recovery. The profile lacks an explicit recovery operation/postcondition. The inherited `claimBondProtocolFees(token, recipient)` and `claimExcessEthRefund()` methods are also callable, but their ledger writes exist only in the successful `_appealDispute` path; the selected default module’s all-zero quote makes that path revert before any bond or excess-ETH claim is credited. The claim methods themselves are caller-bound, nonReentrant pull withdrawals. Treat them as dependent on the explicitly excluded appeal capability and reassess if the resolver composition changes. Exact `EscrowAccounting.sol` SHA-256 `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`, `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`, and `EscrowDisputeLogic.sol` `0a6e893baf3f4157953c0ea8ead6c0334d1f1d50269aa31d1c631e95f199b99b`. The `appeal-escalation` exclusion is concretely fail-closed in the selected composition: exact `DefaultResolutionModule.quoteAppealTransition` returns the all-zero quote, `EscrowDisputeLogic.computeEscalation` sees no appealed decision and leaves `success=false`, and `BaseEscrow._appealDispute` reverts `EscalationNotAllowed`. Both external methods, `escalateDispute` and `appealDispute`, route through that same path (custom-resolver escrows revert earlier with `AppealsUnsupportedForCustomResolver`). `DefaultResolutionModule` also returns false/zero for its legacy escalation methods. At the exact pin, `EscrowDispute.t.sol` passed 5/5 under Foundry 1.7.1 / solc 0.8.37. Its two `escalateDispute` rejection cases cover the selected fail-closed path, but it has no direct `appealDispute` regression (test SHA-256 `5ea57e8406aabfb72208702d7990f3e6a200977f3c48656f74a2e3cd07865872`); this source/test evidence supports exclusion, not an appeal capability. The shared Forge Standard Library revision remains unpinned. No production defect is inferred.

This is an operation-policy and evidence gap, not a newly demonstrated unauthorized contract path. The profile remains disabled; actor identities, pause policy, callable partial-release/fee-withdrawal and split scope, and recovery proof must be decided before candidate use. Exact source hashes: `EscrowConfiguration.sol` `93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`; `BaseEscrow.sol` `c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`. No tests run for this mapping.

Rehearsal-to-operation evidence reconciliation (2026-11-21): the checked-in local-only receipt `local-rehearsal-20261027.json` contains 66 transactions: `createEscrow` 5, `release` 2, `senderCancel` 1, `recipientCancel` 1, `raiseDispute` 2, `releaseAsDisputeResolver` 1, `withdrawEscrow` 5, `withdrawFees` 1, `pause` 1, `grantRole` 3, `revokeRole` 2, Timelock `schedule` 20, `execute` 19, `cancel` 1, and token `approve` 2. The updated standalone profile and `config/sew-core-monad/operation-matrix.md` now explicitly include `pull-withdrawal` and map it after release, refund, and settlement. The observation supplies local execution evidence only: its transaction records have no escrow IDs or arguments and do not qualify Monad actors/assets. It has no direct transaction rows for `cancelAsDisputeResolver`, `automateTimedActions`, `autoCancelDisputedEscrow`, `resolveDisputeByTimeout`, `unpause`, `partialRelease`, or mutual split. Timelock entries retain only the Timelock method selectors; target calldata is absent, so they cannot establish which target actions were scheduled or executed, including recovery or timeout actions. Transaction arguments are also absent from the role grant/revoke rows, so final role identities and postconditions remain unproven. This receipt is a local rehearsal with no upstream transactions, not Monad testnet execution evidence. The operation matrix now records those limits; remaining reconciliation requires named target authorities, Timelock target calldata/recovery assertions, a decision on callable `partialRelease` and `withdrawFees`, and an approved Monad rehearsal.

#### SEW Monad 0.1.1 constructor-role handoff is not specified

The exact Monad candidate profile says the newly deployed Timelock is the sole ongoing SEW core authority, but the selected deployment record contains only a contract order: the seven contract rows have null constructor bindings, and the profile does not enumerate the grant/revoke role postconditions. This matters because exact 0.1.1 constructors do not establish one uniform Timelock authority. `EscrowVault` unconditionally grants both `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to its deployer (`contracts/core/EscrowVault.sol:34-41`); the deployer can therefore invoke Timelock-gated policy/recovery methods and can grant itself `ROLE_ADMIN_CONTRACT`, which controls fee, resolver-module, timeout, and dispute-policy setters (`contracts/core/EscrowConfiguration.sol:77-131`). The Timelock is not a vault constructor argument. By contrast, `ModuleSnapshotRegistry(initialAdmin)` and `EscrowCreationPolicy(initialOwner)` grant both default admin and Timelock roles to their supplied initial address (`contracts/core/ModuleSnapshotRegistry.sol:84-88`; `contracts/core/EscrowCreationPolicy.sol:73-77`), while `DefaultResolutionModule(initialOwner, initialResolver)` grants only default admin to its initial owner (`contracts/modules/DefaultResolutionModule.sol:21-27`); its `setResolver` requires a separately granted `ROLE_TIMELOCK` (`contracts/modules/DefaultResolutionModule.sol:29`).

The profile does not specify those constructor values or an exact role handoff sequence/assertion. The pinned OpenZeppelin 5.4.0 upstream `TimelockController.test.js` was inspected at `test/governance/TimelockController.test.js` (GitHub blob `08410d46081652357732d0e0e97e4d7d5069c399`; initial roles at lines 72-99, proposer scheduling/authorization at 162-221, cancellation at 937, and scheduled delay update at 952). It covers initial role setup, proposer/canceller/executor authorization, minimum delays, simple and batch scheduling/execution, cancellation, self-scheduled delay updates, operation dependencies, reentrancy and failed target calls. This confirms library-level behavior but cannot qualify the candidate constructor arguments or post-deployment role handoff; tests were not run. The local rehearsal records `grantRole` and `revokeRole` selector calls, but its transaction log omits arguments and it is local-chain evidence, so it cannot establish which role/actor was changed or the candidate's final role state. Before deployment, record constructor bindings, grant the intended Timelock roles, transfer default administration, explicitly grant the resolution module's Timelock role if required, and assert that the deployer has no residual privileged roles while the Timelock has only the intended powers. This is a conditional Medium authority-model gap in the candidate configuration, not evidence of a deployed exposure. Exact source hashes at `6138a9fddf953cd5f651f6367c35cc9410592fd7`: `EscrowVault.sol` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; `ModuleSnapshotRegistry.sol` `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`; `EscrowCreationPolicy.sol` `0cfe7b789f317516ebae404924db2c53dce992393d0fc1b33681221ef9f7eb66`; `DefaultResolutionModule.sol` `9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`. Sources inspected; no tests run.

#### SEW Monad callable operation and administration surface reconciliation (2026-11-23)

At exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, the selected `EscrowVault` also inherits `EscrowConfiguration`, `EscrowSettlement`, and `EscrowAccounting` entrypoints not fully represented by the high-level candidate operations. `EscrowAccounting` exposes caller-bound `claimBondProtocolFees(token, recipient)` and `claimExcessEthRefund()`; the follow-up source trace shows both ledgers can only be credited after appeal execution, which the selected `DefaultResolutionModule` rejects, so the matrix excludes these claims while that module remains selected and records the module-change reopen trigger. `EscrowConfiguration` exposes pause/recovery and `ROLE_ADMIN_CONTRACT` setters for fee recipient/rates, resolver module, timeout settings, dispute thresholds and escalation cooldown; `ROLE_TIMELOCK` controls creation-policy and bond-collector setters. `ModuleSnapshotRegistry` exposes registration (default admin or Timelock) and delayed module queue/activation (Timelock). The Monad operation matrix maps these administration/setup surfaces; exact constructor role grants show why the candidate still needs explicit transfer/revocation and target `hasRole` assertions. `EscrowSettlement` exposes mutual split proposal/accept/cancel with participant, expiry, pending-settlement, partial-release and guardian rules; the matrix maps the route, while inclusion/exclusion and target rehearsal remain unresolved. `BaseEscrow` exposes `automateTimedActions` and `autoCancelDisputedEscrow` in addition to the separately listed timeout resolver; the follow-up also records explicit create-time timers and their release/refund behavior. These traces clarify the review inventory and do not assert the paths were executed on Monad. No tests were run in these continuations.

### Low — SEW approved-asset policy is off-chain and withdrawal does not verify recipient delivery

Across the selected SEW vault releases, `createEscrow(token, ...)` is permissionless and does not consult an approved-token registry. The SEW 0.1.2 Base profile specifies an “approved ERC-20” and selects Circle USDC, but that restriction is not enforced by the selected vault; a direct caller can pass any token. `EscrowCreation` measures the vault balance increase and rejects deposits where it receives less than the requested amount. The beneficiary withdrawal path then clears `claimableBalances` and decrements `totalClaimableAssets` before calling the vault's `SafeERC20.safeTransfer`. A transfer revert rolls back those writes, but the vault does not check the recipient's balance delta. A token that returns success while delivering less to the recipient can therefore consume the full claim for a smaller payout; an upgradeable selected token could also change behavior after deposit. This is an asset-compatibility and off-chain policy boundary, not evidence of loss on the selected Circle USDC or a cross-token accounting drain.

The checked-in `WithdrawEscrow.t.sol` uses the standard test token, checks the returned amount, and does not assert the recipient's post-transfer balance delta or test successful under-delivery. Because `createEscrow` remains directly callable, a CLI/profile policy that says “approved ERC-20” cannot constrain the on-chain surface. Decide whether the product intentionally supports arbitrary ERC-20s and warn users of token semantics, or enforce an approved-token set in the on-chain path (and pin the selected asset's upgrade/pause authorities). Add a regression for an ERC-20 that returns success but delivers less, and assert the chosen policy. This applies to the selected SEW 0.1.0, 0.1.1, 0.1.2 and 0.2.0 vault families: `EscrowAccounting.sol` is byte-identical across those pins (SHA-256 `93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`), and the exact creation entrypoints were checked at each selected pin. The 0.1.2 source/test hashes are `EscrowCreation.sol` `b240fb4a8fea2ba06a7f9636ce4fa389c35a3739250bb6e91e6ac62d83484bfc`, `SewCoreVault.sol` `f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`, and `WithdrawEscrow.t.sol` `7a9cd5fd49384df2ba30be253c82508f6c751c36a6ff349f54c09ffa264b3011`. No tests were run for this continuation.

#### SEW pinned-source checkout identity recheck (2026-11-21)

The plain `/home/user/Code/sew-protocol` worktree is not itself at the selected
source revisions: its current files differ from or are absent relative to the
crosswalk pins, and it has no `.jj` directory. However, its `.git` worktree
pointer leads to the Jujutsu repository at `/home/user/Code/hardhat-deploy-hybrid`,
which contains both selected revisions. Direct `jj file show` reads at
`633baec2c951476483b5469e4d6f6e72f16a0463` reproduce the recorded SHA-256
values for `BondLedger.sol` (`0f9a46fc…`),
`DecentralizedResolutionModule.sol` (`7b9116ce…`), `EscrowVault.sol`
(`f3132c47…`), and `BondTokenRegistry.sol` (`f18771da…`). The same command at
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea` reproduces the selected
`SewCoreVault.sol` hash (`f26a867f…`). Thus exact pinned source bytes are
available through JJ and match the recorded source identities; the current
plain worktree must not be substituted for those pins. This check does not
establish full dependency closure or a test run at those commits. Exact-pin
test-source reads likewise reproduce `MutualSplit.t.sol`
(`bd6f1ed0…`) and `BondLedger.t.sol` (`6f7cc7a2…`) at the 0.2.0 revision;
this verifies the reviewed test-file identities, not their execution.

The exact selected source revisions `ukqvkxyqpvpxzlolusynwzronwkqooqq`,
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea`,
`6138a9fddf953cd5f651f6367c35cc9410592fd7`, and
`633baec2c951476483b5469e4d6f6e72f16a0463` contain the same
`scripts/fetch-foundry-deps.sh` (SHA-256
`1cf640e342afa88445412383971a454baa64d645897537cc3a1cc11f918e385f`). It
pins `forge-std` to `f3dae6e6ee381f25eb6a246f7da9b85c91a68219` (v1.17.0) and
`halmos-cheatcodes` to `6da4e692c357ba6d641a2e677a28298cac9f76ab`; the latter
comment says “main HEAD,” but the checked-in value is an exact commit SHA. This
corrects earlier report/crosswalk wording that called Forge Standard Library
unpinned. Earlier recorded test runs supplied a local/shared Forge Standard
Library copy without verifying it against the selected commit. The later exact-
dependency core rerun below closes that identity gap for those core paths. The
Halmos property remains unexecuted: the exact core command does not select its
separate `test/foundry/halmos/` path, and this environment’s configured
`/usr/bin/python3 -m halmos` and `halmos` wrapper both fail with
`ModuleNotFoundError: No module named 'halmos'`. The exact SEW 0.2.0 tree has
no Python requirements/lock file for the Halmos CLI; only its Solidity cheatcode
commit is pinned. The selected `package.json` hard-codes `/usr/bin/python3 -m
halmos`, so symbolic-test tooling cannot be reproduced from the source lockfiles
alone.

#### SEW 0.2.0 selected core tests with exact pinned dependencies (2026-11-21)

At the exact JJ parent `633baec2c951476483b5469e4d6f6e72f16a0463`, I created a temporary JJ workspace and supplied the selected `forge-std` and `halmos-cheatcodes` source directories at the commits declared by `scripts/fetch-foundry-deps.sh`. All 32 forge-std `src/` files and both Halmos `src/` files were checked against their GitHub commit-tree blob IDs before staging. The OpenZeppelin Contracts 5.4.0 dependency was supplied from the installed package whose source matches the selected `pnpm-lock.yaml` integrity. No SEW source or test files were changed.

Command: `forge test --offline --out /tmp/sew020-pinned-out --cache-path /tmp/sew020-pinned-cache --match-path 'test/foundry/core/*.t.sol' --no-match-path '*disabled*' --summary` (Foundry 1.7.1, solc 0.8.37). Result: **62 suites, 626 passed, 0 failed, 3 skipped**. This is dependency-qualified evidence for the selected core test paths. It does not include tests under `test/foundry/decentralized-resolution-module/` or `test/foundry/modules/`, and it does not execute the separate Halmos symbolic checks under `test/foundry/halmos/`; those remain open. A broader full-repository Foundry run compiled but did not return a summary after prolonged execution; I stopped that run with SIGINT (exit 130). It is not counted as test evidence.


The same exact JJ workspace then ran the selected 0.2.0 appeal unit and
BondLedger suites with the pinned dependencies:
`forge test --offline --out /tmp/sew020-pinned-all-out
--cache-path /tmp/sew020-pinned-all-cache --match-path
'test/foundry/{decentralized-resolution-module/*.unit.t.sol,modules/BondLedger*.t.sol}'
--summary`. Result: **6 suites, 73 passed, 0 failed, 0 skipped**. This covers
37 appeal/collector/registry unit tests, 25 `BondLedger.t.sol` tests and 11
`BondLedgerDifferential.t.sol` tests. The full appeal cleanup/retry regressions
identified above remain absent from the test sources; passing these suites
does not clear those composition findings.

2026-11-23 reproduction check: the current clean exact-source workspace is at
the same `633baec2c951476483b5469e4d6f6e72f16a0463` parent, but its Foundry
OpenZeppelin submodule checkout is absent. The lock-matched OpenZeppelin 5.4.0
package remains reachable through the source workspace's `node_modules`
symlink; the shared Forge Std link resolves to an unpinned 1.14.0 checkout.
I tried a narrowed `MutualSplit.t.sol` run using that package and a temporary
config, but Foundry stopped after `Compiling 100 files with Solc 0.8.37` and
returned no test summary or artifacts. I restored the original config and
verified the JJ workspace is clean. This is not test evidence and does not
supersede the earlier exact-dependency suite results. Reproduction of the
mutual-split failure path remains open.

#### SEW 0.2.0 broad exact-pinned module test follow-up (2026-11-21)

The first broader selected module command
`forge test --offline --out /tmp/sew020-pinned-all-out
--cache-path /tmp/sew020-pinned-all-cache --match-path
'test/foundry/{decentralized-resolution-module/*.t.sol,modules/*.t.sol}'
--summary` completed 43 suites with 482 passed, 5 failed and 1 skipped. All
five failures were in
`test/foundry/decentralized-resolution-module/DirectResolutionConfigSelection.integration.t.sol`.
The exact test file hash at selected source pin
`633baec2c951476483b5469e4d6f6e72f16a0463` is
`4b1d0f87d339483cde4ec9aaa15fc72adaf942fb7d65828ee550b13b642108dc`.

Source inspection shows `_createVault` invokes the public library function
`SettingsValidationLibrary.getDefaultSettings()` after `vm.prank(BUYER)` and
before the vault call (test lines 129–137). The three insufficient-allowance
failures were consistent with that external library call consuming the
one-shot prank; the invalid-version test likewise placed library calls
between `vm.expectRevert` and the intended vault calls (lines 223–239). On a
temporary copy of the exact-pinned test file, moving the settings lookup ahead
of the prank and revert expectations made those four tests pass. The event
assertion still failed because the helper was called after `vm.expectEmit`;
moving the lookup before that expectation and calling the vault directly
produced **6/6 passing tests**. Re-running the full selected module and
BondLedger command against this temporary adjusted fixture completed all 43
suites with exit code 0; the four previously unaffected test selections were
also included. This confirms the failure was in the test harness ordering,
not a demonstrated runtime source bypass. The checked-in test at the pin
still has the defect, and no selected source/test file was changed; the
repository test should be corrected and committed before relying on ordinary
CI to reproduce this pass.

#### SEW 0.2.0 partial-release dispute boundary recheck (2026-11-21)

At exact pin `633baec2c951476483b5469e4d6f6e72f16a0463`, `EscrowVault.partialRelease`
requires PENDING state and a successful snapshotted release-strategy check,
then reduces escrow custody and credits the recipient's pull claim. The
recipient may withdraw that claim while the escrow remains PENDING. A later
dispute is still permitted from PENDING and computes the dispute amount from
the original `amountAfterFee`. Subsequent refund and release paths settle
only `amountAfterFee - amountReleased`; previously credited partial claims
remain with the recipient and are not clawed back. I found no duplicate
principal path in these transitions. This means the dispute adjudicates only
the remaining escrow balance after an irreversible partial payout; the
operation policy and any minimum-dispute-value rule must reflect whether
that is intended.

`PartialRelease.t.sol` was rerun from the exact pin with lock-matching
dependencies: all 16 tests passed. It covers partial-then-cancel refund of
the remainder, pending-state withdrawal, and final release, but has no
partial-release then dispute plus resolver-terminal-outcome/timeout case.
Exact SHA-256 values: `EscrowVault.sol`
`f3132c477e4b63714313908615b55bf33f8af84c6ab7408c3164121494931e21`,
`BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`,
`EscrowAccounting.sol`
`93fb4a5175ea6e73f39ae44b83cbb8ed479ac6d96d15b8cbf9aebe3236b02262`,
`EscrowSettlement.sol`
`7dccef8f58acf474fbbca2196865f9c99f760fad50632001d848b1b96ff8573d`, and
`PartialRelease.t.sol`
`7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`.
This narrows the existing cross-feature test gap; it does not establish a
contract vulnerability.

#### SEW 0.2.0 pause policy and disabled-test recheck (2026-11-21)

At exact pin `633baec2c951476483b5469e4d6f6e72f16a0463`,
`EscrowConfiguration.pause` is live: the guardian or timelock can set the
global pause and only the timelock can clear it. The selected source applies
`_requireNotPaused` to escrow creation, `BaseEscrow.raiseDispute`, and
`EscrowAppealEnabled._appealDispute`. Existing release, cancellation,
resolution settlement, timed refund, and pull-claim entrypoints remain
available under their individual state/caller checks. The pause NatSpec says
existing “disputes” remain available, which is too broad because a paused
existing dispute cannot take its appeal path. Confirm and document this
operational policy before enabling the local full-appeal composition.

The checked-in `PauseLocking.t.sol` suite is disabled by
`TestConfig.RUN_PAUSE_TESTS = false`; the checked-in fixture also calls
`queueModule` without first registering the vault in `ModuleSnapshotRegistry`.
At the exact pin, the unmodified targeted run therefore reports 0 passed,
0 failed, 1 skipped. In a temporary copy only, I enabled the suite and added
the missing registry registration. It then ran 16 tests: 13 passed and 3
failed. The passing `test_AllCriticalFunctionsRespectPauseDuration` confirms
that `raiseDispute` reverts during pause; source inspection confirms the
appeal guard. The three failures are stale pause-window/max-cycle assertions:
`pause` increments `pauseCycles` without a maximum check, while
`pauseState` reports `lastResetAt == 0` and no reset path exists. These
failures do not demonstrate a bypass of role-gated pausing; the configured
guardian cannot unpause. Restore or replace meaningful selected-release pause
tests and resolve the dispute/appeal availability policy. Temporary changes
were confined to `/tmp`; no selected source or checked-in test was changed.

Exact hashes: `EscrowConfiguration.sol`
`93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`,
`BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`,
`EscrowAppealEnabled.sol`
`b1b0773d550ce04df6e1e91ad37973d888dc11194af95abd47de2f2bd656753f`,
`PauseLocking.t.sol`
`fca5429fbd006ace85911782a692f5b8fc5b24a48944f8a0ce8d3ee5929c9334`, and
`TestConfig.sol`
`0b8780edc794588867e646362f2ea7b89cb04cd897b9024ff3d52dad1c58681d`.
This is a documentation and verification gap requiring owner policy
disposition; it does not establish an unauthorized pause or settlement path.


#### SEW Monad 0.1.1 pause regression verification (2026-11-21)

At exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, a
temporary-only repair enabled `TestConfig.RUN_PAUSE_TESTS` and registered the
escrow in `PauseLocking.t.sol` setup. The targeted
`test_AllCriticalFunctionsRespectPauseDuration` then passed 1/1 and confirmed
`raiseDispute` reverts with `EnforcedPause`. Before the fixture repair, the
checked-in test failed setup with `EscrowNotRegistered`; without enabling the
suite it is skipped. Thus runtime behavior is confirmed in a repaired
disposable fixture, not by the checked-in suite. The exact source hashes are
`BaseEscrow.sol`
`c53ff7bc0675aa735a822ea2884a9161498a1784a6fa8c99375e2f8b936968f2`,
`EscrowConfiguration.sol`
`93be35e8c6dcf74e1a7a64edacee1da354031729d4bc136b590c11546084fc38`, and
checked-in `PauseLocking.t.sol`
`fca5429fbd006ace85911782a692f5b8fc5b24a48944f8a0ce8d3ee5929c9334`. The
repaired temporary test hash is
`13718f36ee0b2fc63df000267819685d5659042af05350f66974d069c057b41d`. Its
Forge Standard Library dependency was shared and not verified against the
selected source dependency pin. All temporary source/config edits were
reverted and the JJ workspace is clean. This closes only the bounded
`raiseDispute` pause-path execution question; appeal-path behavior remains
source-traced, and the NatSpec/policy reconciliation, checked-in fixture repair,
full pause lifecycle tests, operation mapping, and owner disposition remain
open.

#### SEW Monad 0.1.1 direct appeal selector regression (2026-11-22)

At exact selected source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`,
a disposable JJ workspace test directly called `appealDispute` after the buyer
opened a dispute against the selected `DefaultResolutionModule`. The call
reverted with `EscalationNotAllowed` as expected; the temporary test passed
1/1 under Foundry 1.7.1 / solc 0.8.37. This closes the direct-selector
execution gap for the selected default-module composition and supports keeping
appeal disabled. It does not qualify custom resolver behavior, bond claim
credit paths under a different module, or the wider release suite. Temporary
test source SHA-256: `0d8bff2c010b686bd67a2904ee5a6586184ebef2bfdbd825c9533399ae62f730`.
OpenZeppelin 5.4.0 was lock-matched; shared Forge Standard Library was not
independently verified against the selected pin. The temporary source edit was
confined to `/tmp/sew-monad-011-appeal-review` and removed with its JJ
workspace. Queue item 9 remains open for full source/dependency qualification,
operation-matrix dispositions, and readiness blockers.

#### SEW Monad 0.1.1 partial-release dispute settlement regression (2026-11-22)

At exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, a temporary
Foundry regression deployed and registered the selected vault, queued and
activated `DefaultReleaseStrategy`, then exercised this sequence: buyer creates
an escrow; sender partially releases 100 tokens; buyer opens a dispute; the
snapshotted resolver records a release decision; after the snapshotted appeal
window, the buyer calls `automateTimedActions`; seller withdraws the resulting
claim. The test passed 1/1 under Foundry 1.7.1 / solc 0.8.37. Assertions verify
the partial claim persists through dispute opening, the decision waits for the
appeal deadline, terminal release credits the seller the full post-fee amount
without duplicating the partial amount, withdrawal transfers that exact amount,
and both the seller claim and aggregate claimable liability return to zero.

This closes the named partial-release -> dispute -> release-finalization ->
withdraw path for the selected default resolver and standard ERC-20 mock. It
does not cover refund after partial release, malicious/nonstandard tokens,
custom resolver behavior, alternate configured modules, or production chain
state. The temporary test source SHA-256 is
`e893aaa7d86c9a8d6e799d362ad86ca8b5661a7955f05d83ee1652afd5874ee5`.
OpenZeppelin 5.4.0 was lock-matched; shared Forge Standard Library was not
independently verified against the selected pin. Temporary test edits were
confined to a disposable JJ workspace and removed. Queue item 9 remains open
for those cases, full source/dependency qualification, operation-matrix
dispositions, and readiness blockers.

#### SEW Monad 0.1.1 partial-release dispute refund regression (2026-11-22)

At exact source pin `6138a9fddf953cd5f651f6367c35cc9410592fd7`, a separate
temporary Foundry regression registered and activated `DefaultReleaseStrategy`,
created an escrow, partially released 100 tokens, opened a dispute, and had the
snapshotted resolver record a refund decision. After the appeal deadline,
`automateTimedActions` finalized the refund; seller and buyer then withdrew
their respective claims. The test passed 1/1 under Foundry 1.7.1 / solc 0.8.37.
Assertions verify `REFUNDED` state, retention of the seller's 100-token partial
claim, an 890-token buyer refund (990 post-fee principal less the prior 100
token release), exact balance deltas for both beneficiaries, and zero remaining
claims and aggregate claimable liability.

Together with the adjacent partial-release -> dispute -> release test, this
closes both terminal branches for the selected default resolver and standard
ERC-20 mock. These bounded tests do not cover nonstandard tokens, custom
resolvers, alternate modules, or production state. Temporary test source
SHA-256: `ce6704d66295583308aa216a6c50e5f378d31b589ba776bce81117cf8860c87f`.
OpenZeppelin 5.4.0 was lock-matched; shared Forge Standard Library was not
independently pinned. Temporary changes were confined to a disposable JJ
workspace and removed. Queue item 9 remains open for full source/dependency
qualification, operation-matrix dispositions, and readiness blockers.

#### PRF V2 ratification pre-registration regression (2026-11-22)

At exact selected PRF 0.2.0 source pin
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary test prepared a
successor operation, had an unrelated address call the permissionless
`registerPrepared`, then executed `ratifyAndFund` as the controller's bound
execution caller. It passed 1/1 under solc 0.8.33: assurance was consumed, the
prepared operation became Ratified, and the ratification controller reached
Funded. This confirms that prior permissionless registration does not block
the authorized path when the caller skips a duplicate registration call. It
does not establish that a future dispatcher handles the state, and the selected
profile still has no dispatcher or execution-caller binding action. The
existing checked-in test suite remains without this regression. Temporary test
source SHA-256 `3fb51d3a62881393d7cd1d8e99fe755353befd4b3a93418ec2725d5a98d5ee64`.
The exact OpenZeppelin 5.7.0 gitlink was used; Forge Standard Library resolved
through the shared workspace symlink and was not independently pinned. No
production source or checked-in test was changed. Queue item 3 remains blocked
on the legacy-vs-entitlement payout lifecycle, complete bootstrap bindings,
dispatcher selection, and dependency-qualified release evidence.

#### PRF V2 reserve pre-binding entitlement funding regression (2026-11-22)

At exact selected PRF 0.2.0 source pin
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary exact-source test
deployed the selected reserve and `ProductionProRataAllocatorV2`, bound the
allocator's funding authority to the reserve, deposited 100 tokens, and called
`ratifyAndFundEntitlement` directly as the reserve's initial
`applicationAuthority` before `bindRatificationAuthority`. The call passed
1/1 under solc 0.8.33: the reserve remained `ratificationAuthorityBound=false`,
the allocator received 90 available tokens, and its Funded entitlement record
contained the caller-chosen allocation and table roots. No source-bound
assurance receipt or selected ratification-controller call was involved.

This confirms the existing privileged pre-binding boundary: the constructor
sets `ratificationAuthority = applicationAuthority`, while both legacy and
entitlement funding routes authorize that address without requiring the bound
flag. It requires privileged application-authority access before the one-time
controller handoff; no unprivileged access or live deployment is inferred. The
probe stops at funding and does not demonstrate beneficiary withdrawal from
these caller-chosen roots. Treat it as a bootstrap ordering/authorization
finding: require the bound flag on every funding route, bind the expected
code-bearing controller before depositing/ratifying user capital, and test
pre-binding rejection for both APIs. Temporary test source SHA-256
`4b19032301e84820ec5ec4fee83cf4b0ac1713fdee54a8d81c12f27e0ee060ec`.
OpenZeppelin 5.7.0 matched its exact gitlink; Forge Standard Library came from
the source repo's shared workspace symlink and is not pinned by that repo.
Temporary test/workspace removed; no checked-in source or test changed. Queue
item 3 remains blocked on this boundary, complete bindings, selected payout
lifecycle, dispatcher selection, and dependency-qualified evidence.

#### PRF V2 pre-binding entitlement can be stranded after controller handoff (2026-11-22)

The pre-binding funding probe was extended at exact source pin
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`. After the initial application
authority funded the entitlement, the test bound the reserve to the selected
`SourceBoundProRataRatificationControllerV2`. It then verified that the former
authority's `cancelAndRefundEntitlement` call reverts with
`OnlyRatificationAuthority`, while the controller's available
`cancelAndRefund` call reverts because its local state for the operation is
`None`. A low-level call to the controller's absent
`cancelAndRefundEntitlement(bytes32)` forwarding selector also fails. The test
passed 1/1 under solc 0.8.33; the 90 tokens remained in the allocator and the
entitlement remained Funded after handoff.

This establishes a conditional permanent liveness/custody hazard if the
privileged initial authority invokes the entitlement route before binding: the
selected controller has no entitlement activate/refund forwarding path and the
old authority loses reserve authority after handoff. It is a privileged
bootstrap-ordering risk, not an unprivileged exploit or evidence of live loss.
Prevent funding until the intended controller is bound, require the bound flag
for both funding APIs, and provide a reviewed recovery path for pre-binding
records (or prove such records cannot exist). Temporary regression test SHA-256
`e4a3f2b1b2504e0c3f1fd4de06dc6d67fb79a7ec53c11dab355eefaaea76f6e9`. Exact
OpenZeppelin 5.7.0 gitlink was used; shared Forge Standard Library was not
independently pinned. No checked-in source or test changed. Queue item 3 remains
blocked pending remediation, full bootstrap bindings, a selected beneficiary
payout lifecycle, dispatcher selection, and dependency-qualified evidence.

#### PRO-95 candidate 0.4.3 deterministic source-suite continuation (2026-11-23)

At clean candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, Foundry 1.7.1 / solc 0.8.33 ran the cached exact-source suite with `PARTIAL_FILL_STAGE=2`. The unfiltered default-stage run produced 299 passes and 59 failures because the staged controlled fixture defaulted to stage 0 and the real-proof tests lacked `GATE_E_MANIFEST`, `GATE_E_ENTITLEMENT_INPUT`, and `GATE_E_ENTITLEMENT_MANIFEST`. At stage 2, 349 tests passed and nine failed: five external-input real-proof cases and four bootstrap/genesis exporter tests that require stages 0 or 1. Excluding the `GateE.*RealProof` contracts and `test_ExportBootstrap|test_ExportGenesis` yielded 349/349 across 36 suites, including 23/23 `PartialFillV3ControlledTest` cases. This gives broad deterministic test evidence for the candidate’s V2/V3 source and configured local controlled lifecycle; it is not real-proof, deployment, or production evidence. The successful filtered run reused cached compilation (`No files changed, compilation skipped`). A clean rebuild was then attempted after `forge clean`, but Foundry stopped at `Compiling 170 files with Solc 0.8.33`, produced no artifacts or suite summary, and was interrupted. The workspace is clean. Dependency source/submodule closure and a successful clean build remain unresolved; PRO-95 remains disabled, unselected, and demonstration-only.

#### PRO-95 V3 wrong-controller binding regression (2026-11-22)

At the exact candidate source pin
`f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, a temporary test used the
selected `OnchainShortfallReserveV3` and `ProductionProRataAllocatorV2` with
bound ratification authority set to a code-less EOA. The EOA caller invoked
`ratifyAndFundEntitlement` and `activateEntitlement` using a matching
representation constructed for the supplied binding/table/claim roots; three
beneficiaries then withdrew 35, 21 and 14 tokens. The test passed 1/1 with
Foundry 1.7.1 / solc 0.8.33. This demonstrates that allocator proof and table
checks establish consistency with roots, while a wrong bound EOA can select
those roots without the intended source-bound admission controller. Protected
capital of 10 remained in reserve.

This verifies the existing privileged one-time misbinding integrity finding
against the production allocator, beyond the earlier source trace. It depends
on governance binding the wrong controller; it is not an unprivileged path or
live exposure. The PRO-95 profile remains candidate-only, deployment-disabled,
and without a selected plan. Require code and cross-contract expected-controller
identity checks in the reserve binding, and add a checked-in regression that
rejects wrong-controller arbitrary-root funding/activation. Temporary test
source SHA-256 `7e8528995524c6ffb346d4219059ebbc5b6a679a22e57169813db597c5e4e002`.
OpenZeppelin 5.7.0 matched its exact gitlink; Forge Standard Library was
provided by the shared workspace and is not pinned by the PRF repo. Temporary
test/workspace removed; no source changes made.

#### PRO-95 V3 post-closure donation liveness regression (2026-11-22)

At exact candidate source pin
`f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, a temporary test marked the
scoped allocator operation closed with zero liability, then transferred one
extra token directly to the reserve after closure. The selected V3
`finalizeProtectedCapital` requires the reserve balance to equal the fixed
protected amount exactly, so the beneficiary refund reverted
`ProtectedBalanceMismatch`; the reserve stayed unfinalized with 11 tokens and
the beneficiary received zero. The test passed 1/1 under Foundry 1.7.1 / solc
0.8.33. Temporary test SHA-256
`cf19df2836fdba3e4eb2435f59cde715527384173c7a06ccefb02d67bcd2351b`.

This confirms the existing unprivileged liveness-grief path against a standard
ERC-20 mock. The PRO-95 candidate specifies Circle USDC, whose current proxy
pause/blacklist state and transfer behavior at a deployment block are not
qualified here; no candidate deployment or live impact is inferred. Allow the
fixed beneficiary refund when the balance exceeds protected capital and define
how surplus is handled, or otherwise provide a tested recovery path. The
profile remains demonstration-only, disabled and unselected. OpenZeppelin
5.7.0 matched its exact gitlink; Forge Standard Library came from the shared
workspace and was not independently pinned. No checked-in source or test
changed.

Exact-lock guest build retry with locally available Git commits (2026-11-22):
the selected coprocessor workspace at `18b477b6408f701cafb127072d327c3fc1c52819`
was clean. I verified the lockfile-pinned `prf-canonical` commit
`5e2b520feca812b049ba397b7b3681963c66a48c` and both locked
`prf-pro-rata-allocation` commits `cf38de1ea4ef03654ee3de8bead56c32ef078b10`
and `d427a7a54026e48a39a586f4b8ae787e4fc3ac90` exist in the local Jujutsu/Git
repositories, then populated the temporary Cargo Git cache from those immutable
objects using a `/tmp`-only URL rewrite. No source manifest or lockfile was
changed. The exact command `cargo prove build --locked
-p source-bound-entitlement-sp1-program` with a writable temporary Cargo home
then stalled during online metadata/build with no target output; after stopping
that network-blocked attempt, the same command in offline mode failed before
compilation because no crates.io index entry/package for `hex` was cached (a
direct dependency of `allocation-kernel`). No ELF or VKey was produced and no
build target was created. This narrows the blocker from unavailable Git source
to missing crates.io cache plus unpinned build toolchain; the configured
`636330de…` versus reproduced `0900f138…` identity mismatch remains unresolved.
Temporary cache and URL rewrite live under `/tmp`; the selected source workspace
still reports clean. Queue item 4 remains open.

Root PRF verifier binding regression rerun (2026-11-22): At exact source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, a temporary Foundry 1.7.1 / solc 0.8.33 suite passed 2/2. Calling the configured EOA-style verifier fails closed; a code-bearing permissive fallback accepts arbitrary proof bytes `0xdeadbeef` with the matching 32-byte statement root. This confirms the existing Medium finding's distinction: the configured EOA is a liveness failure, while proof acceptance requires a privileged wrong verifier contract. Temporary test SHA-256 `14975b75b364ccea188dedcd70f921a7a59a92adbf697bb824ca9224726556ec`; adapter source SHA-256 `4f759ec37939db41cffddab975cdddaa97cbdd5ead42e46fca63405a9abe980b`. The temporary workspace and test were removed after execution. `forge-std` was shared and not independently pinned. No live deployment exposure is inferred. This supplements the existing finding and is not a separate issue. Dependency-free EOA-call confirmation (2026-11-23): temporary PrfEoaVerifierCallSemantics.t.sol SHA-256 727a6b0151abc421506faafefef886b4673ead2e9986d5adc83be012dc4a31e6 passed 1/1 at the same source revision with Foundry 1.7.1 / solc 0.8.33. The configured-style nonzero EOA verifier binding caused the adapter staticcall to fail even with the correct schema, nonzero VKey/ELF, arbitrary proof bytes, and matching 32-byte root. The test deliberately used no forge-std dependency. This independently confirms liveness failure for the deployer EOA; it does not change the separate privileged code-bearing permissive-verifier proof-bypass risk. Temporary file removed.

#### PRO-95 candidate V2 assurance and ratification controller verification (2026-11-22)

At exact candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, `SourceBoundProRataAssuranceV2.t.sol` passed 10/10 and `SourceBoundProRataRatificationControllerV2.t.sol` passed 13/13 using Foundry 1.7.1 / solc 0.8.33. The assurance suite covers normal binding, consumption, replacement, rollback and the real reserve/allocator composition; it does not test unsafe initial nonzero EOA/wrong-controller binding. The controller suite covers ordinary registration and ratification but does not test an unrelated pre-registration actor. A temporary exact-source harness changed only the setup registration caller to `0x1234`; the existing intended-execution-caller ratification test passed 1/1. That confirms permissionless `registerPrepared` does not prevent later authorized ratification. It does not establish that a selected dispatcher or automation handles a prior registration: the PRO-95 candidate has no selected plan or dispatcher. Checked-in test hashes: assurance `a4e5be499608e52e3236de074b30155ff4771853b6fd2fe4a05dde8755f82505`; ratification controller `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`; temporary harness `e0ca69c465c1d53feb2de7ec8c0fd87634d798ddda1c630c3e1d45e920878bff`. Source hashes: assurance `a39f3783aa10d2cb10f71c5ecf4aa6166d2d9aa8b74e3a2428eaf747bd284766`; controller `eb48eb2bc8561f9b9b633c11196128076202935292b0cc068d859e93c852d37c`. Forge Standard Library is shared and not independently pinned. These results apply only to candidate source; PRO-95 remains disabled and unselected.

The exact PRO-95 candidate `SourceBoundProRataControllerV2.t.sol` suite also passed 4/4 on 2026-11-22 with Foundry 1.7.1 / solc 0.8.33. It covers identity freezing, encoded initiator checks, abandonment and duplicate preparation, but not a nonzero EOA/wrong prepared-controller one-time binding followed by `finalizePreparedOperation`. Test SHA-256 `7b6cfe44576fe269638f12f245defad24d8fc7d196e57893d4bbb05ec1066868`; source SHA-256 `4b316acfd9e7369b08504a99adcff0f7d40b85bc27a0dc45f8fc3438ac089d08`. This does not reduce the existing privileged binding finding and applies only to disabled, unselected candidate code. Forge Standard Library remains shared and unpinned.

The PRO-95 candidate's V2 allocator and entitlement representation suites were also run at the exact candidate source parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513` on 2026-11-22 with Foundry 1.7.1 / solc 0.8.33: `ProductionProRataAllocatorV2.t.sol` 3/3, `ProductionProRataAllocatorV2Withdrawal.t.sol` 6/6, `CommittedImmutableEntitlementRepresentationV1.t.sol` 4/4, and `PublicPackedEntitlementRepresentationV1.t.sol` 3/3 (16 total). Coverage includes reserve-only allocator transitions, proof-mode checks, table-opening and claim replay/substitution rejection, fee-on-transfer rollback, and representation root/sharding validation. Test hashes respectively: `da9d555cc57080332c5f9ea5778ae0cff54ed42b0f44121dbca7f9845097d54f`, `bef04f49c75103361b39219143fd0cf13099f66abe8ab3d3e9e9d0c37fc1ded4`, `07d375c4634de5157dcd13a57011a17b19dee94d116fc24758d837e8bb821eba`, and `a58c6b0133461766ad074f8d3d38ddc144ef84078c3d0ecbd44857cd93779e73`. These are bounded test results for candidate source; candidate bundle provenance, exact runtime dependencies, source allocation proof identity and production deployment remain unqualified. PRO-95 remains disabled and unselected.

#### SEW 0.2.0 partial-release/dispute terminal-claim regression (2026-11-22)

At exact selected source parent `633baec2c951476483b5469e4d6f6e72f16a0463`, a temporary `PartialReleaseDisputeReview.t.sol` passed 2/2 under Foundry 1.7.1 / solc 0.8.37. In both cases, the buyer partially released 200 tokens, the seller withdrew that claim before the dispute, then the resolver issued either a release or refund. After the appeal window, `automateTimedActions` finalized the selected resolver outcome; only the remaining 790 tokens (1% fee applied to 1,000) became claimable, and total claim liability returned to zero after withdrawal. Test SHA-256 `2da74ac4622e875ff60a69121a3b9cf8457812aaf6564dd24f80994fbbcf9f7f`. Selected source hashes: `BaseEscrow.sol` `ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`; `EscrowVault.sol` `f3132c477e4b63714313908615b55bf33f8af84c6ab7408c3164121494931e21`; `EscrowSettlementLogic.sol` `5d71820a146db541846f0ac3d3cd01cd4c31530ecddc748c3ad4bc7cebd63a6a`; `EscrowDisputeLogic.sol` `53a149d859657b6bc209b7d73e72b5454d20760ea7a935b91e69ad9417da03a6`. The fixture uses the legacy `ResolverIncentiveModule`, not the selected `ResolverIncentiveModuleV2BondLedger`, so it does not test appeal-bond cleanup or BondLedger hooks. OpenZeppelin 5.4.0 matches the selected lock; forge-std was shared and not independently pinned. This verifies only the core partial-claim accounting for those two terminal branches; the selected full-appeal lifecycle findings and missing BondLedger-composition regressions remain open.

#### SEW 0.2.0 selected BondLedger partial-claim appeal regression (2026-11-22)

At exact selected source parent `633baec2c951476483b5469e4d6f6e72f16a0463`, a
temporary full-composition test passed 1/1 under Foundry 1.7.1 / solc 0.8.37.
It used the selected `ResolverIncentiveModuleV2BondLedger`, `BondLedger`, DRM,
vault and activated default release strategy. The buyer partially released the
escrow; the seller withdrew that claim before dispute; after a round-zero
release ruling, the buyer posted a round-one appeal bond; the successor
resolver reversed the ruling; after the appeal window, the buyer withdrew the
remaining escrow refund and claimed the bond refund. Assertions confirmed the
seller received only the partial amount, buyer escrow claims equaled the
remaining post-fee principal, BondLedger settled the bond, the facade operator
pending count returned to zero, and the escrow's held balance returned to
zero. This closes this bounded selected-facade cross-feature test gap without
removing the separate timeout, module-rotation, or failed-terminal-cleanup
findings.

The exact Forge Standard Library pin was obtained from the local PRF checkout's
git submodule history: `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`; its selected
`src/Test.sol` SHA-256 is
`6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7`. OpenZeppelin
Contracts 5.4.0 came from the installed package matching the SEW lock. Halmos
was excluded because the selected source workspace lacks its `SymTest.sol`
dependency. Exact command:
`forge test --offline --match-path test/foundry/core/SelectedBondLedgerPartialDispute.t.sol --match-test test_partialClaimThenBondedAppealRefund_conservesEscrowAndBond --skip HalmosEscrowProperties --summary`.
Temporary test SHA-256
`08f178eb85de98a1f6ef446b38f3474b29f88bcc1359c3d63b7b7419e95dc5be`; the
modified temporary `AppealWindowEnforcement.t.sol` fixture SHA-256 is
`2eed1a6f4811cd823930cff3955203e6e82bdf2ac035dc9a4059e96608985352`. The
fixture adds a BondLedger and activated release strategy to the existing
appeal composition. An initial broad run also executed inherited
legacy-facade tests and failed three assertions; after isolating the new test,
the targeted regression passed. These files were temporary and no checked-in
source or test changed. Queue item 8 remains open for other lifecycle/failure
paths, independent finding disposition, and profile/approval closure.

#### SEW 0.2.0 mutual-split appeal-bond cleanup failure regression (2026-11-22)

A temporary exact-source full-composition regression passed 1/1 at SEW 0.2.0 source parent `633baec2c951476483b5469e4d6f6e72f16a0463` with Foundry 1.7.1 / solc 0.8.37. The fixture used the selected `ResolverIncentiveModuleV2BondLedger`, BondLedger and DRM. It opened a dispute, recorded a round-1 appeal bond, then used inherited `BondLedger.revokeRole(AUTHORIZED_CALLER, facade)` to remove the facade's operator authority while the position was pending. The participants' disputed mutual split still transitioned the escrow to `RESOLVED` and credited both claims; DRM status became `Final`, while the BondLedger position remained `PENDING` and the operator pending count stayed at one. After restoring the role, retrying DRM finalization reverted because the dispute was already Final, leaving the bond pending. This verifies the conditional terminal-cleanup gap from an authorized admin/Timelock action; it is not an unprivileged path. Temporary regression SHA-256 `8b0adb280ab1bddace7d403ddee51c149ebf19ff86c7738451c10c114e5ad155`; the temporary modified `AppealWindowEnforcement.t.sol` fixture SHA-256 `ce3548ee40f4f9dc8d83aa403aca37ba31f67e8913f991ba1c9bb6ae29de878c`. The checked-in `MutualSplit.t.sol` remains at SHA-256 `bd6f1ed016398d7305f7342fbb211d22cdfb6ed9933c9327a1454c5a0df00bb5`, uses `DefaultResolutionModule`, and lacks this BondLedger failure case. Source hashes and dependency limits are recorded in the SEW full-appeal crosswalk rows. OpenZeppelin 5.4.0 matches the selected lock; forge-std was shared and unpinned. No repository source or checked-in test was changed.

#### Root SEW 0.1.0 constructor and creation-policy recheck (2026-11-23)

At exact selected SEW source parent `cb2af2f916d80c3d6c4c4a11b3ba9bc73d4cd308`, `EscrowVault` checks `moduleManagementAddress.code.length` and reverts `ZeroAddress(4)` for an EOA. Root `config/architecture.edn` binds that argument to the deployer EOA; the root local and Base-fork overlays contain no `ModuleSnapshotRegistry` deployment or bootstrap. Independently, `EscrowCreation._createEscrow` reverts `ZeroCreationPolicy` when the policy address is zero, and neither environment configures or installs a creation policy. This confirms both the root vault deployment blocker and the subsequent creation blocker. The fork remains local-kind; no public-chain state is inferred. Exact SHA-256: `EscrowVault.sol` `0023e5c9de98b2403531253091fd5464039addb09ad857ada1451ee0bbf1c0e0`; `EscrowCreation.sol` `5c7f97449603934a7ef6f2831e2557dd68c014841b29f4cd378ed9aa50a4ff71`; `ModuleSnapshotRegistry.sol` `4134e5fae8842d0d17293253a8cdf043de1fdd30f8bc64e2aa059c93720d22c6`. Exact SEW 0.1.0 source test `EscrowVaultCoverage.t.sol::test_constructor_revert_no_code_module_management` passed 1/1 at JJ parent `cb2af2f916d80c3d6c4c4a11b3ba9bc73d4cd308`, Foundry 1.7.1 / solc 0.8.37. It compiled with OpenZeppelin 5.4.0 from the 0.1.2 workspace; the 0.1.0 and 0.1.2 lockfiles are byte-identical (SHA-256 `682550e1120324537bb5a73342999b65f7d45d3efe1a9c7aa7c8c57471a7ce6f`). The dependency symlink was removed and the source JJ checkout was clean after the run. Forge Std was a shared external symlink and was not independently pinned. This test confirms the constructor rejects the configured EOA; registry, policy, registration and activation omissions remain separate blockers.

#### Root local Governor/quorum exact-source recheck (2026-11-23)

At selected SEW 0.1.0 source parent `cb2af2f916d80c3d6c4c4a11b3ba9bc73d4cd308`, `GovGovernor.quorum` returns the stored absolute quorum independent of block number; `SewToken` only mints its configured initial supply and has no mint function. The root local architecture configures 1,000,000 SEW supply and 4,000,000 SEW quorum, and its local overlay changes only token name and symbol. A proposal cannot meet quorum even if all token units vote For. This does not apply to the Base fork, whose overlay increases supply, or to the public profile using an existing token. Exact SHA-256: `GovGovernor.sol` `525078cc4efaeccbfd493f980a07373a05361bc29566328c8d71dc9bfcb00917`; `SewToken.sol` `c2b3ecac0853fe70bb80b21c9cc128c1ca02aa6de5a344a9ae7c7191af964aa5`. Source/config inspected; no tests run.

#### Selected-row test-reference completeness audit (2026-11-23)

The current crosswalk audit finds 10 of 130 selected rows with an empty `sourceTestFiles` list; all 130 selected rows have the field, and all 10 affected rows have source, source revision/package, FQN, artifact hash and manual evidence fields. The rows are seven OpenZeppelin `TimelockController` dependency instances and three script-local `LocalSnapshotToken` artifacts. The PRF local snapshot token appears only in `src/LocalShortfallSnapshot.s.sol`, with no test reference in that pinned source tree. The upstream Timelock source is version-pinned through the selected SEW lockfiles, but the crosswalk has no upstream Timelock test references or recorded dependency-suite run. The Monad Timelock row resolves OpenZeppelin `@5.4.0` from its lockfile but has no Git commit identifier because the package is npm-resolved. This is a test-evidence/provenance completeness gap, not evidence of a source vulnerability. Before closing affected rows, either link and run the exact pinned upstream dependency tests where applicable or record why the test-token artifacts and dependency-specific tests are out of scope. All affected rows remain `IN_REVIEW`.

OpenZeppelin Timelock dependency-test follow-up (2026-11-23): the seven crosswalk Timelock rows resolve through SEW `pnpm-lock.yaml` to OpenZeppelin Contracts 5.4.0. The local upstream checkout was 5.7.0 and is not used as evidence. The official v5.4.0 release commit is `c64a1edb67b6e3f4a15cca8909c9482ad33a02b0`; its exact [`TimelockController.test.js`](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/c64a1edb67b6e3f4a15cca8909c9482ad33a02b0/test/governance/TimelockController.test.js) includes both successful cancellation by a canceller and rejection of a non-canceller. This supplies an exact upstream test reference supporting the existing cancellation-role review. The upstream suite was inspected through the GitHub connector, not run; dependency test execution remains open. OpenZeppelin's [official release record](https://github.com/OpenZeppelin/openzeppelin-contracts/commit/c64a1edb67b6e3f4a15cca8909c9482ad33a02b0) identifies the v5.4.0 release commit.

Root Governor/Timelock source check (2026-11-23): the exact upstream [OpenZeppelin TimelockController at v5.4.0 commit `c64a1edb67b6e3f4a15cca8909c9482ad33a02b0`](https://github.com/OpenZeppelin/openzeppelin-contracts/blob/c64a1edb67b6e3f4a15cca8909c9482ad33a02b0/contracts/governance/TimelockController.sol) grants `CANCELLER_ROLE` alongside `PROPOSER_ROLE` only to constructor-supplied proposers. A later `grantRole(PROPOSER_ROLE, Governor)` does not confer `CANCELLER_ROLE`; `cancel` is restricted to the latter. The root Timelock constructor supplies an empty proposer array and local bootstrap only grants Governor `PROPOSER_ROLE`, confirming the recorded queued-proposal cancellation failure at the selected dependency source. The source and pinned upstream cancel tests were inspected; neither suite was run in this check.

Selected-row test-reference audit correction (2026-11-23): after identifying exact upstream Timelock tests and adding source-tree test references for both selected `ERC20Mock` local-token rows, the current crosswalk has 10 selected rows with empty `sourceTestFiles` lists (not 12). Seven are OpenZeppelin Timelock dependencies; their exact release test is linked in manual evidence because it belongs to OpenZeppelin's repository. The other three are PRF `LocalSnapshotToken` artifacts used only by `src/LocalShortfallSnapshot.s.sol`; repository search found no test that imports that script-local token. The new `ERC20Mock` references (`EscrowLifecycle`, `WithdrawEscrow`, `PartialRelease`) exist and import the mock at exact SEW 0.1.2 and 0.2.0 pins. No tests were run in this linkage audit.

Selected-row test-reference field audit (2026-11-26): the crosswalk parses with 12 profiles and 162 rows (130 `IN_REVIEW`, 32 `CANDIDATE_NOT_SELECTED`). All 130 selected rows contain a `sourceTestFiles` array; 10 arrays are empty, comprising seven pinned Timelock dependency rows and three PRF script-local token rows. The three token rows have a documented script-only exclusion. The Timelock rows cite upstream OpenZeppelin v5.4.0 `TimelockController.test.js` in manual evidence, and that suite passed 53/53 in an isolated run. Their arrays remain empty because the test is external to the selected package source tree. No row-status change is inferred; package-specific role handoff and release-build qualification remain open.

Selected-row test-exclusion disposition (2026-11-26): exact pinned-source hash recheck confirms `LocalSnapshotToken` is byte-identical across PRF 0.2.0 and 0.4.2 (SHA-256 `d5d9ccf4c37df609f9f0b0aa6bdc37c27df22d7ce001429290120a75a56d3af2`). A repository search found no test importing the helper; its code definition/use is confined to `src/LocalShortfallSnapshot.s.sol`, the local snapshot rehearsal script. The three corresponding crosswalk rows record this basis for intentionally empty `sourceTestFiles`; this does not imply test coverage or close review. The seven Timelock dependency rows retain empty `sourceTestFiles` because the upstream dependency test is outside the selected SEW package tree. The official OpenZeppelin v5.4.0 test passed 53/53 in an isolated run and is linked in manual evidence. Package-specific role handoff, release-compiler build parity, and full contract review remain open.

#### Low — PRF LocalSnapshotToken omits transfer events

At exact PRF 0.2.0 source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb` and exact 0.4.2 source commit `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, `src/LocalShortfallSnapshot.s.sol` defines the same `LocalSnapshotToken` helper (SHA-256 `d5d9ccf4c37df609f9f0b0aa6bdc37c27df22d7ce001429290120a75a56d3af2`). Its `_move` changes balances but emits no `Transfer`, so both `transfer` and `transferFrom` violate the ERC-20 event requirement. The helper is used only by the script's local snapshot flow: it approves the reserve and deposits 100 tokens; reserve accounting reads `balanceOf`, so this omission does not change that flow's accounting. Repository search found no test importing `LocalSnapshotToken`; it appears only in the script. Treat this as a Low local-fixture fidelity gap, not a production-token vulnerability or live exposure. Replace it with a standard mock or limit any event-indexing/replay claims based on the fixture. No tests run. The [ERC-20 specification](https://eips.ethereum.org/EIPS/eip-20) requires `Transfer` on both transfer methods, including zero-value transfers.

#### PRF 0.2.0 statement admission and registry focused suite rerun (2026-11-23)

At exact PRF source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `forge test --offline --match-path test/PrfStatementAdmission.t.sol --summary` passed 17/17 with Foundry 1.7.1 / solc 0.8.33. The suite exercises successful admission, wrong config/epoch/statement roots, malformed or altered public values, verifier identity/schema binding, and stored registry canonical-root comparison. It does not test a no-code registry adapter registration or an invalid/unsealed initial registry root at executor construction; those privileged liveness findings remain open. The source checkout's OpenZeppelin dependency bytes were not independently matched to the selected gitlink, so this is source-content evidence only. No source or test files changed.

#### PRF 0.2.0 configuration authorization conformance rerun (2026-11-23)

At exact PRF source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `forge test --offline --match-path test/PrfConfigurationAuthorizationConformance.t.sol --summary` passed 30/30 with Foundry 1.7.1 / solc 0.8.33. Coverage includes canonical sealed-root checks, config-root/epoch transition consistency, current-root verifier selection, direct registry-mutation rejection, and successful admission after an authorized transition. It does not cover the executor constructor accepting an unsealed/noncanonical initial registry root, nor no-code immutable executor/registry dependencies; those deployment-liveness findings remain open. OpenZeppelin dependency source was not independently matched to the exact gitlink, so this is source-content evidence only. Test SHA-256 `1abc54da79667481ffdd2d56538e3053f7c0b4f5b3018d346e609a1fcac08d8c`. No source or test files changed.

#### PRF 0.2.0 ratification controller source-suite rerun (2026-11-23)

At exact PRF source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `forge test --offline --match-path test/SourceBoundProRataRatificationControllerV2.t.sol --summary` passed 13/13 with Foundry 1.7.1 / solc 0.8.33. Tests cover assurance consumption, reserve/controller/allocator/token identity mismatches, execution-caller binding, abandon/fund ordering, rollback, and the legacy fund/cancel/refund round trip. This suite confirms cancellation returns capital to the reserve; it does not create an entitlement or establish a beneficiary-claim path for the legacy operation. That selected-composition lifecycle blocker remains. OpenZeppelin dependency bytes were not independently matched to the exact gitlink; classify as source-content evidence only. Test SHA-256 `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`. No source or test files changed.

#### PRF 0.2.0 V2 shortfall reserve focused-suite rerun (2026-11-23)

At exact PRF source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `forge test --offline --match-path test/OnchainShortfallReserveV2.t.sol --summary` passed 13/13 with Foundry 1.7.1 / solc 0.8.33. Coverage includes reservation/expiry state, commitment revision checks, allowance cleanup, token and allocator failure rollback, reentrancy, and one-time ratification-authority binding. The suite does not establish the selected controller's beneficiary-claim path or reject direct `ratifyAndFund` before the intended controller binding; those composition and pre-binding findings remain open. OpenZeppelin dependency source was not independently matched to the exact gitlink, so this is source-content evidence only. Test SHA-256 `0c43632dd7f4949d1497b2bc52bf61af11d5f2a3783cce71164702f9a179d823`. No source or test files changed.

#### PRF 0.2.0 V2 allocator legacy-operation suite rerun (2026-11-23)

At exact PRF source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, `forge test --offline --match-path test/ProductionProRataAllocatorV2.t.sol --summary` passed 3/3 with Foundry 1.7.1 / solc 0.8.33. The suite verifies one-time reserve binding, exact funding, duplicate operation rejection, and wrong-authority rejection. It exercises only the legacy `Operation` interface; no activation, beneficiary claim, or link to `EntitlementOperation` is present in this suite. Thus the previously recorded V2 ratification composition gap remains. Test SHA-256 `da9d555cc57080332c5f9ea5778ae0cff54ed42b0f44121dbca7f9845097d54f`. OpenZeppelin dependency source was not independently matched to the exact gitlink, so this is source-content evidence only. No source or test files changed.

The paired `test/ProductionProRataAllocatorV2Withdrawal.t.sol` suite also passed 6/6 on 2026-11-23 at the same source parent and compiler. It covers the distinct entitlement-table open/withdraw/close path, proof-mode enforcement, replay/substitution rejection, and fee-on-transfer rollback (test SHA-256 `de6300bf7ed4bd072622566ffe5b6aa52e1dddbf0320ad6e19749a5d0a8e3cc5`). Its existence confirms a separate beneficiary-claim implementation is tested; the selected V2 ratification controller still does not transition its legacy funded operation into this entitlement operation. No source or test files changed.

#### SEW 0.1.2 partial-release, withdrawal and fee-flow suites (2026-11-23)

At the exact selected SEW source parent `17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, three focused offline suites passed with Foundry 1.7.1 / solc 0.8.37: `PartialRelease.t.sol` 16/16, `WithdrawEscrow.t.sol` 6/6, and `FeeScenarioFlows.t.sol` 3/3. These exercise partial/full release accounting and authorization, recipient claim creation/withdrawal after settlement, and protocol/DAO fee accounting and withdrawal on purchase/refund flows. Test SHA-256 values: `PartialRelease.t.sol` `7d2e85aa49dfaba72e50f0445f263f8def5df310beaa7d316ab99e6bee41583e`; `WithdrawEscrow.t.sol` `7a9cd5fd49384df2ba30be253c82508f6c751c36a6ff349f54c09ffa264b3011`; `FeeScenarioFlows.t.sol` `28635f3fd108263bcccc026997ff89d3e92649d3e14a30649a0fcd5c61dea23b`. These results establish selected-source behavior for the tested mock-token/local fixtures, not authority approval or live Base token semantics. The structured Base profile now includes selected `pull-withdrawal` as a separate operation, and its README matrix maps the withdrawal after every claim-producing path. The selected Base artifact is `SewCoreVault`, which does not expose `partialRelease`; the earlier `EscrowVault` path was from the appeal-enabled alternative, not this profile. `withdrawFees` remains a selected-vault method and its fee-recipient role/destination need explicit disposition. The local and Base-fork rehearsal records each contain five successful `withdrawEscrow` calls and reconcile 13,900 claimable units to zero; these are mock-token/local execution records, not current Base USDC qualification. The stale profile test helper was refreshed to the profile-selected 2026-11-21 observations and corrected to mutate the current governance evidence shape; the focused test now passes 6/6. Both Base and Monad profile validators report `VALID / BLOCKED`.

Dependency-source follow-up (2026-11-23): the selected SEW workspace's `lib/forge-std` contains 73 files, including its `.foundry-commit` marker; all 72 source files byte-match a clean JJ checkout of the declared revision `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`. Thus Forge Std is now source-qualified for these focused results, despite not being declared in `foundry.lock`. This comparison does not qualify OpenZeppelin/Safe source for these particular runs beyond the separately recorded lock/package evidence, nor does it extend tests to the missing partial-release → dispute → resolution/refund path or provide external chain approvals.

#### Fresh Circle USDC / Base Sepolia source-runtime observation (2026-11-23)

Using the official Base Sepolia RPC `https://sepolia.base.org`, a read-only observation at block `62668400` (`0xf6747e4e33189a5384caea22acd63c51360abd4b46b3b7ceb21275a8d03a610d`, timestamp `2026-11-23T17:39:08Z`) confirms chain ID 84532 and the configured Circle USDC proxy `0x036CbD53842c5426634e7929541eC2318f3dCF7e`, which Circle's [official Base page](https://www.circle.com/multi-chain-usdc/base) lists as the testnet address and links to Base Sepolia Blockscout. The proxy runtime is 1,798 bytes / keccak `0xedc5281a85c0efecd49999a1ef668390c59b88702f2d4a07029d7f5d63059d6c`; Circle's source-defined implementation storage slot points to `0xd74cc5d436923b8ba2c179b4bCA2841D8A52C5B5`, whose 23,464-byte runtime hash is `0x1254951e5483b882fd5def9452f58fe786eb3380c0bf9bb2744fa21a0a97a16c`. The linked `SignatureChecker` at `0xba3b60c21e28c41df4babd90f228e1d368627da6` has 1,741 bytes / runtime hash `0x0855e691adf48a1a47437ec347119ebfea7d3997af9a17f253178569753665c0`, matching the prior pinned observation. Token reads returned name/symbol `USDC`, decimals 6 and `paused=false`; owner/pauser `0xaB7Dbf0Fc9d32349c484419073098DcD52C14798`; master minter `0xD52081E444544C744B3ECbb0dE7fF06e63ef4E1c`; blacklister `0xC8FB65310937cC8790C04Bd85f30Dbacea2E34b1`; proxy administrator `0xD48f3032f64e3127883FDa62BC2C47C698d6Baf7`. Owner, blacklister, and proxy administrator have no code at this block; master minter is a contract with 5,346 runtime bytes / hash `0x2cee5201444a81dfd35f15402f3e9dfe1f0494c950e4d84d7999c06799dfd2d0`. The exact Circle source explains why EIP-1967 slots returned zero: the selected `FiatTokenProxy` inherits `AdminUpgradeabilityProxy`/`UpgradeabilityProxy`, which use `org.zeppelinos.proxy.admin` and `.implementation` slots; reads used those source-defined slots and corroborating public getters ([proxy](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v1/FiatTokenProxy.sol), [admin proxy](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/upgradeability/AdminUpgradeabilityProxy.sol), [implementation proxy](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/upgradeability/UpgradeabilityProxy.sol)). The full raw observation is `observations/circle-base-sepolia-usdc-read-20261123.json`. A second provider (`https://base-sepolia-rpc.publicnode.com`) returned the same block header and corroborated implementation/admin/paused/owner getters at that block; runtime hashes and remaining issuer-role/code-presence reads used the official endpoint only. The block is not finalized. Role key custody, selected-account blacklist status, approved payer balances/allowances, and full implementation source/metadata equivalence remain unresolved. The Base profile remains disabled and blocked; this observation does not qualify or approve USDC for the protected operation.

#### PRF 0.4.0 Base-selected reserve pre-binding test rerun (2026-11-23)

At exact Base-selected PRF source parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`, `forge test --offline --match-path test/OnchainShortfallReserveV2.t.sol --summary` passed 13/13 with Foundry 1.7.1 / solc 0.8.33. `OnchainShortfallReserveV2` initializes `ratificationAuthority` to `applicationAuthority` and both `ratifyAndFund` and `ratifyAndFundEntitlement` authorize only against that address; neither requires `ratificationAuthorityBound`. The checked-in reserve suite starts with the authority unbound and successfully calls the legacy `ratifyAndFund` as the application authority in `test_RatifyAndFundComparesCommitmentAndClearsEphemeralReservation` and other cases. This is evidence of a privileged pre-binding path, not an unprivileged caller bypass. A disposable exact-source regression also constructed a fresh reserve and the real `ProductionProRataAllocatorV2`, then called `ratifyAndFundEntitlement` as the constructor-set application authority before binding. It passed 1/1 under solc 0.8.33: 90 tokens moved into a `Funded` entitlement record carrying caller-chosen allocation/table/claim roots while `ratificationAuthorityBound` remained false. The temporary test was removed and the checked-in test file restored byte-for-byte (SHA-256 `8cbbefcc1afe7cc3aace1231f00e94d8f44bee6cf5c7bee6d209f577f7c7dabc`). This is privileged pre-binding funding evidence only; it does not show activation, beneficiary withdrawal, unprivileged access, or live exposure. Test SHA-256 `0c43632dd7f4949d1497b2bc52bf61af11d5f2a3783cce71164702f9a179d823`; reserve source SHA-256 `91a22512f51ec8e3bc47aefd0d73c861535d733a58191c35f0b9a1710e63ef71`. The first invocation reused cached artifacts (`compilation skipped`); a forced offline rebuild then compiled 118 files and again passed 13/13 at the same source pin. The OpenZeppelin dependency tree is not independently matched to the source gitlink, so classify this as forced source-content test evidence, not dependency-qualified release verification. The Base profile remains disabled and blocked with no approved `applicationAuthority` or controller binding; no deployed exposure is evidenced.

#### Pinned external source resolution follow-up (2026-11-23)

The remaining crosswalk FQN source paths were resolved against the selected
protocol source trees or the exact locked package sources. The SP1
`SP1VerifierGroth16.sol` and `SP1MockVerifier.sol` files each byte-match the
independently checked SP1 lock checkout at `/tmp/sp1-prf-lock-review` in the
selected PRF 0.2.0 ratification, PRF 0.4.0 Base and PRF 0.4.2 entitlement
workspaces. The verifier SHA-256 is
`48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`; the mock
SHA-256 is `832940e6caab1282363d6f14b9605fb9c4990c1ac060776171f9c74b8ff75aed`.
The locked SEW OpenZeppelin 5.4.0 `TimelockController.sol` package source is
present at the selected workspace's pnpm virtual-store path and has SHA-256
`4a5946a9ea4abbaef29225dc42da6c50c66bb13cae1b592607222599b0526f64`. This
resolves source identity for these dependency paths; it does not establish
full upstream dependency test execution or close any selected contract's
behavioral review. Remaining profiles still require lifecycle, authority,
runtime, test-toolchain and artifact provenance evidence called out in their
crosswalk rows.

#### Root PRF 0.2.0 admission and executor identity boundary recheck (2026-11-23)

At exact PRF source commit `88393ad637d5c927b95b7c8a96799cdedba8f5cb`,
`PrfStatementAdmission.sol` (SHA-256
`60fe50bbd866b7c6910c208ea3c8abad3aeb6fef8f8f2af1d2842387c04ddb20`)
checks that the supplied genesis is sealed and on the current EVM chain, then
stores `genesis_.chainInstanceGenesisRoot()`. It does not compare that root to
`configurationExecutor_.chainInstanceGenesisRoot()` or its genesis. Its later
configuration checks read root, epoch and registry root from that executor,
while the receipt commits the admission's independently supplied genesis root.
At the same selected source pin, `SewConfigurationExecutor` commits its own
chain-instance root at construction. Pairing the admission with a distinct
same-chain executor therefore mixes two instance scopes if their other
configuration and registry checks are made to match. This is a source-level
integrity gap; no claim is made that the currently configured topology reaches
it.

The current root `config/architecture.edn` makes that distinction material:
`genesis_` and `configurationExecutor_` both bind to the deployer EOA, and
neither a chain-instance genesis nor a configuration executor is selected in
the architecture or deployment order. Admission construction therefore fails
at `isSealedState()` before any proof can be admitted. A repaired topology must
first supply authenticated, deployed dependencies and an approved instance
root, then enforce equality between the admission and executor instance roots
in construction (and retain the execution-time check if those values can vary).
The root-local and fork profiles remain blocked; this is not evidence of live
exposure. PRF 0.4.2 has a source guard, but it is a different release and does
not repair selected PRF 0.2.0. No tests were run for this read-only source/config
recheck.

#### Pro-rata V1 profile has no selected proof-verifier setup (2026-11-23)

The current `config/pro-rata/verification.edn` has empty `applications`,
`verificationProfiles` and `verifierImplementations` maps. The profile architecture
selects no verifier adapter, and `config/pro-rata/environments/local.edn` has no
bootstrap action to register/activate a verifier, seal the selected registry
snapshot, or apply a configuration decision. Its executor is instead
constructed with the literal initial registry root
`0x4444444444444444444444444444444444444444444444444444444444444444`.
At the exact PRF 0.2.0 source pin, admission rejects any active registry root
that is not sealed and canonical; the executor constructor only checks that
its supplied root is nonzero. With the selected empty registry, the source
computes the empty canonical root as
`0x2099fabf2cca563f8d183749d1a842946286e8704a96c51ec801eff4e834a240`, which
differs from the configured root, and no bootstrap action seals the configured
root. Because admission's expected configuration root
and epoch are immutable, changing the executor configuration later would make
this already-deployed admission reject the new snapshot. The selected local
profile therefore does not specify a usable proof-admission path or a selected
verifier implementation, independently of the V1 funding/activation dead end.

Treat this as a profile-completeness/redeployment blocker, not a proof bypass:
select and source-pin the verifier adapter and program identity, derive the
registry snapshot from its actual entry, seal and validate that snapshot before
deploying admission, and bind the resulting configuration root/epoch into the
same deployment plan. The local-only EOA authority and unresolved source/artifact
provenance still apply. This trace was read-only; no tests were run.

#### PRF V2 ratification profile has no active verifier-registry snapshot (2026-11-23)

The selected V2 ratification architecture deploys
`PrfSourceBoundStatementVerifierAdapterV2` and `SP1VerifierGroth16`, but its
`config/pro-rata-v2-ratification/verification.edn` has empty
`applications`, `verificationProfiles` and `verifierImplementations` maps. Its
local environment bootstraps genesis sealing and the allocator/assurance/
reserve authority bindings; it has no `registerVerifier`, `activateVerifier`,
`sealRegistry` or `applyConfiguration` action. The selected
`SewConfigurationExecutor` nevertheless starts with registry root
`0x4444444444444444444444444444444444444444444444444444444444444444`.

At the exact PRF 0.2.0 source, an empty registry computes canonical root
`0x2099fabf2cca563f8d183749d1a842946286e8704a96c51ec801eff4e834a240`, and
`PrfStatementAdmission` requires its active root to be sealed and canonical.
The selected bootstrap leaves the configured root unsealed and the verification
configuration supplies no entry to register. Thus deploying the selected
adapter/verifier contracts alone does not establish an admission path; the
assurance cannot consume a valid admission receipt for a ratification proof.
This is a profile-completeness/redeployment blocker, not evidence of proof
acceptance or deployed exposure. Before treating item 3 as executable, select
and pin the program identity, derive the registry root from the actual adapter
entry, register/activate/seal it, and bind that root and the intended
configuration snapshot into a rebuilt deployment plan. Existing missing
prepared-controller reverse binding, execution caller/dispatcher, and legacy
allocator payout lifecycle remain independent blockers. This was a read-only
config/source trace; no tests were run.

#### PRF 0.4.2 local zero-root alternate-invocation source recheck (2026-11-23)

At exact selected source parent
`0dad4c2790a60ecca9a41c5d518f99522eab94ce`,
`PrfChainInstanceGenesis.sealGenesis` rejects a zero canonical instance root
with `ZeroRoot()` before setting `isSealedState`; source SHA-256 is
`f3a5564a08da5e7fef68430c1c52f66857b3e90b2ad6685d463fea454b20dc10`. The
current `local.edn`, `local-clean.edn` and `local-revised.edn` all pass the zero
literal to this action and are byte-identical (SHA-256
`588d976e770b013d351e3bc9a436ae49aab44f013ad2959a19baff3efc7bccb4`). The
successor plan instead derives the instance root from approved inputs and has
no zero-root literal. At the time of this source/config recheck the deploy CLI
preflight was plan-conditional, so the report recorded the planless route as
blocked by the on-chain zero-root guard. A later CLI gate now rejects
non-dry-run use of this zero-root action before bundle loading or RPC setup
unless the invocation carries a plan requiring authenticated PRF initial-input
approval. Direct planless resolution remains possible, but it is not an
executable deployment route. The profile's zero-root literal still requires
approved derivation; no sealed genesis or proof admission follows from the
resolved spec.

#### Low — SEW Base candidate omits per-escrow automatic timer paths from operation scope

At the selected SEW 0.1.2 source commit
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, the Base candidate's selected
`SewCoreVault.createEscrow` accepts `EscrowSettings` containing an explicit
`autoReleaseTime` or `autoCancelTime`. `SettingsValidationLibrary` only
requires the two values to be mutually exclusive, non-past and within 365 days;
`EscrowCreationLogic.applyEscrowSettings` preserves an explicit value even
when the global `defaultAutoReleaseDelay` and `defaultAutoCancelDelay` are both
zero. `SewCoreVault._validateProfileSettings` disables yield, but does not
restrict either timer. The profile only says that those global defaults are
zero, and its operation list previously covered manual `release` and bilateral
`senderCancel`/`recipientCancel` without scoping the explicit per-escrow timers.

`BaseEscrow.automateTimedActions` executes an eligible snapshotted auto-release,
auto-cancel, or dispute timeout. Its shared timed-action authorization permits
the escrow sender, recipient, `ROLE_KEEPER`, or `ROLE_TIMELOCK`. Dispute timeout
also has the callable `autoCancelDisputedEscrow` alias for
`resolveDisputeByTimeout`. Thus zero global defaults do not disable the
per-escrow timing path. This is a low operation-scope/approval gap: the source
path is intentional and authorized, but the Base candidate's approval and
rehearsal scope did not state whether users may choose automatic release or
refund terms. The profile and README now include the timer paths and state the
missing approval/rehearsal evidence. If the intended policy excludes timers,
that exclusion must be enforced in source or creation policy rather than
inferred from zero defaults. No unauthorized transition or live exposure is
established; this check ran no tests.

Exact source hashes at the selected SEW pin: `SewCoreVault.sol`
`f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`,
`BaseEscrow.sol`
`ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`,
`EscrowCreation.sol`
`b240fb4a8fea2ba06a7f9636ce4fa389c35a3739250bb6e91e6ac62d83484bfc`,
`EscrowCreationLogic.sol`
`2f329d6667ed74dbc1867152537c84e368f2a90b099b8d7b9ae883289059c0e1`,
`EscrowSettlementLogic.sol`
`5d71820a146db541846f0ac3d3cd01cd4c31530ecddc748c3ad4bc7cebd63a6a`, and
`SettingsValidationLibrary.sol`
`7fb6c367d661812462f5d909f032fff387ad0ab8f330a53cb2be2f05986e38ef`.

#### Low — SEW Base candidate does not scope per-escrow resolver overrides

At the selected SEW 0.1.2 source commit
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `SewCoreVault.createEscrow`
accepts `EscrowSettings.customResolver`. `SettingsValidationLibrary` checks only
that a nonzero custom resolver has code when `resolverMustBeContract` is true;
it does not restrict the address to the Base candidate's approved
`DefaultResolutionModule.resolver`. During creation,
`EscrowCreationLogic.applyEscrowSettings` stores a nonzero custom resolver on
the escrow. `BaseEscrow._isAuthorizedDisputeResolver` then treats that
per-escrow address as the sole settlement authority. The checked-in
`EscrowDispute.t.sol` explicitly exercises a custom resolver as the sole
resolver even after a global default-resolver change. Thus the profile's
"approved resolver identity" requirement must be applied to `customResolver`
at escrow creation, not only to the module's configured default.

This is a low operation-approval/profile-scope gap, not an unprivileged
contract bypass: `customResolver` is an explicit escrow creation argument and
may be an intentional user-selected term. But the Base candidate identifies a
single approved resolver, leaves the resolver address unresolved, and has no
custom-resolver inclusion in the create operation requirements or rehearsal.
The `resolverMustBeContract` flag is not an allowlist; if false it also permits
an EOA. Before enabling creation, either require `customResolver == address(0)`
for the fixed-resolver profile or approve and qualify every permitted override
at operation creation, with the desired code/interface policy. The updated
profile and README now describe the override. No unauthorized settlement or
live deployment impact is claimed; no tests were run in this continuation.

Exact source hashes: `SewCoreVault.sol`
`f26a867f6ea1b025e13dae5d2e1c244a4e5bdcb6ec3f890901c60d98d4060e69`,
`BaseEscrow.sol`
`ce86c4d3ee86784740b6e3c2958888d0f5bbcb8ed058ed0d255c0d386aa1b9e4`,
`EscrowCreationLogic.sol`
`2f329d6667ed74dbc1867152537c84e368f2a90b099b8d7b9ae883289059c0e1`,
`SettingsValidationLibrary.sol`
`7fb6c367d661812462f5d909f032fff387ad0ab8f330a53cb2be2f05986e38ef`, and
`DefaultResolutionModule.sol`
`9a6f9c1862ca2d5d78dd7b5f5e3cb5cc46c90cf838f550a8543a7fc9b0a89336`.
The exact-pin `EscrowDispute.t.sol` SHA-256 is
`5ea57e8406aabfb72208702d7990f3e6a200977f3c48656f74a2e3cd07865872`; its
selected-source execution result and full-vault fixture limit are documented
in the item 7 suite evidence above.

#### SEW 0.1.1 Monad custom resolver operation scope

At exact selected SEW 0.1.1 source parent
`6138a9fddf953cd5f651f6367c35cc9410592fd7`, `EscrowCreation` passes the
creation policy's `resolverMustBeContract` flag to `SettingsValidationLibrary`.
That library checks only `customResolver.code.length` when the flag is true;
`EscrowCreation` then stores any nonzero custom resolver as the escrow's
resolver. `BaseEscrow._isAuthorizedDisputeResolver` treats that per-escrow
resolver as the sole authority for settlement. This matches the separate
0.1.2 Base-candidate finding and also applies to the Monad candidate's selected
0.1.1 source. Updated the Monad operation matrix's create row to require an
owner decision: require zero custom resolver for the fixed-resolver profile,
or approve/qualify every permitted override and interface policy. The local
rehearsal has no creation arguments, so it does not establish which value was
used. This is an operation-scope/approval gap, not an unprivileged contract
bypass; no live Monad impact is established. Exact source lines were
inspected, not tested, in this continuation.

#### PRF 0.4.2 prepared policy-root versus realized statement

At coprocessor source parent
`18b477b6408f701cafb127072d327c3fc1c52819`, the selected production Rust
derivation hashes `prepared-operation.policy-root` into the prepared-operation
root, then independently derives the realized-statement root from
`realized-statement-input`; it does not require those roots to be equal. I
checked this against the selected PRF architecture snapshot's
`allocation-entitlement-policy.v1` definition: that policy commits allocation
policy, asset, protocol instance, custody subject/scope and profile, and
deliberately does not commit native realization or allocation population. The
same snapshot defines a distinct `source-bound-entitlement-controlled` guest
identity which requires equality for controlled/conformance sources, while
explicitly stating it is not production claims authority and that production
source authorization is separate. Therefore the production guest's missing
equality check is not a newly established bypass; the policy root is not a
population authorization. The selected profile's configured ELF/VKey identity
and authenticated source-authorization path remain unresolved, so this
distinction does not close the guest or deployment review. Exact source lines
were manually inspected; no tests were run for this continuation.

#### PRO-95 V3 reserve complete callable-path recheck

At exact candidate parent `f23fcfc2d0f58e2be5732c0c37ddb179c323d513`, a
bounded full external-method trace of `OnchainShortfallReserveV3` found no
additional unprivileged capital-withdrawal route. Sponsor deposits check exact
source and reserve token deltas; the application authority controls
reservations; entitlement ratification, activation, cancellation/refund and
protected-capital finalization require the one-time ratification authority and
the scoped operation. Funding verifies the reserve commitment, exact allocator
state, exact transfer deltas and cleared allowance. Cancellation is restricted
to a funded, not-yet-activated record and checks that the reserve was its
funding source. Finalization requires a closed operation, zero outstanding
liability, no active holds, and reserve balance exactly equal to protected
capital before refunding the immutable beneficiary. The already documented
direct-token-transfer donation can still make that exact-balance condition
unreachable; no selected recovery/sweep path exists. The source's constructor
and one-time authority binding still rely on privileged caller-supplied
identities and remain candidate configuration risks. This trace does not
change the risk classifications, establish a deployed instance, or promote
the PRO-95 profile from candidate-only. Source inspected, not tested, in this
continuation.

#### PRF V2 ratification controller atomicity and caller boundary

At exact source parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`,
`SourceBoundProRataRatificationControllerV2` source SHA-256 is
`6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8`. The
bounded call-flow review confirms `registerPrepared` is permissionless but
requires the upstream prepared controller already to report `Prepared`, and
only changes the ratification controller's local enum from `None` to
`Prepared`. The authorized execution caller must still be one-time bound by
the prepared controller's governance; both `ratifyAndFund` and
`cancelAndRefund` reject unless that caller is set and matches `msg.sender`.
Ratification then sets `Ratifying`, consumes the assurance payload, checks its
operation/prepared-root scope, finalizes the prepared operation, calls the
reserve, and only then stores `Funded` and the funding result. Any downstream
revert reverts the whole EVM transaction, including assurance consumption and
prepared-operation finalization. This bounded review found no permissionless
fund/refund route through this controller. It does not cure the selected
bootstrap's missing execution-caller and prepared-controller reverse bindings
or its unselected dispatcher, and the controller's legacy reserve route still
creates no beneficiary claim path. Source was inspected; no tests were run in
this continuation.

#### Low — SEW Base candidate omits inherited AccessControl role transitions

The selected SEW Core 0.1.2 `SewCoreVault` artifact exposes inherited
`grantRole`, `revokeRole`, and `renounceRole` state-changing selectors. The
Base operation matrix documented configuration setters and module-registry
calls but omitted these role transitions. At exact source commit
`17bf2f0693367bfa3909a5aa186f4e806a76a5ea`, `SewCoreVault` inherits
OpenZeppelin `AccessControl` through `EscrowConfiguration` and defines no
custom role-admin overrides. Consequently `DEFAULT_ADMIN_ROLE` administers
the other roles, while `renounceRole` is self-authorized. The constructor
initially grants both `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to the deployer.

This is an operation-scope and role-handoff evidence gap, not an established
unprivileged exploit or deployed-state finding. The Base candidate needs a
reviewed role-transition sequence and postcondition evidence for approved
Timelock, guardian, keeper and configuration-admin holders, with deployer
authority removed as intended. The local selector-only rehearsal does not
prove Base calldata or final role state. The SEW Core README and review plan
record this requirement. The standalone Base profile now includes a selected
`role-administration` operation naming the inherited selectors and their
authority semantics, with explicit handoff and final-role assertions. This
closes the profile inventory omission only; approved holders, exact Base
calldata and observed postconditions remain outstanding. No tests were run.

#### SEW Monad partial-release authority and accounting source trace

At exact SEW 0.1.1 source pin
`6138a9fddf953cd5f651f6367c35cc9410592fd7`, [`EscrowVault.partialRelease`](https://github.com/Sew-Protocol/sew-protocol/blob/6138a9fddf953cd5f651f6367c35cc9410592fd7/contracts/core/EscrowVault.sol)
accepts calls only while the escrow is `PENDING`, rejects an attached V2.5
yield module, requires a positive amount no greater than remaining post-fee
principal, and asks the active release strategy to authorize the caller. The
selected [`DefaultReleaseStrategy`](https://github.com/Sew-Protocol/sew-protocol/blob/6138a9fddf953cd5f651f6367c35cc9410592fd7/contracts/modules/DefaultReleaseStrategy.sol)
permits the escrow sender or a nonzero per-escrow `releaseAddress`. The payout
recipient remains the escrow's stored `to` address. The method adds the amount
to the recipient's pull claim; releasing the full remainder transitions to
`RELEASED`, otherwise it emits the partial-release event. This exact-source
trace found no recipient-redirection or over-release route. The operation
matrix now documents these conditions and effects. Whether this exposed route
is in scope remains an owner decision; no Monad rehearsal or runtime state is
inferred. No tests were run.


## PRF 0.2.0 V2 scope and pre-binding fixes (2026-11-26)

An uncommitted patch in isolated JJ workspace `/home/user/Code/.workspaces/prf-v2-assurance-scope-fix`, parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, addresses two bounded source findings. Assurance preparation now checks receipt configuration root/epoch and verifier/program schema identity against the prepared controller scope. Reserve ratification, entitlement activation, cancellation and refund routes now reject calls until `ratificationAuthorityBound` is true. The patch adds mismatch regressions for configuration root, epoch and verifier ID, plus a pre-binding rejection test across legacy and entitlement routes.

Verification on Foundry 1.7.1 / solc 0.8.33 passed: reserve 14/14, assurance 9/9, prepared controller 4/4, and ratification controller 13/13 (40/40). The suites emit an existing ignored low-level-call return-value warning in `test/mocks/V2RatificationMocks.sol`. Changed file SHA-256 values: `OnchainShortfallReserveV2.sol` `52106f4d6539285d07267b93703c274cfcbbec3b393dd92f422f5f48107994ed`; `OnchainShortfallReserveV2.t.sol` `52336688179c7bf0f4517597a3db7fedd06e6a354949bbfefc152ce2890fa19c`; `SourceBoundProRataAssuranceV2.sol` `9bfb0ef29844b9922933e6af766aca8ae13edebdbe58d4f0498b7dfea3384dfd`; `SourceBoundProRataControllerV2.sol` `e0bb84207fae44a49736ad201e5732763c248507b88f3c73de051ffabb36bf2e`; `SourceBoundProRataAssuranceV2.t.sol` `220556449d6d8603dcd84a87a9f8f238d668ba25663febd550770d760f47c12e`.

These fixes do not close the local composition review. The selected legacy funding route still has no beneficiary claim/activation path; bootstrap lacks the prepared-controller reverse binding and execution caller, no selected dispatcher handles pre-registration, and source/artifact provenance remains open. The patch has not been independently reviewed, committed, or rebuilt into artifacts.


## Root/legacy PRF verifier wiring follow-up (2026-11-26)

The root architecture now deploys `SP1VerifierGroth16` before `PrfRealizedAllocationVerifierAdapter`, passes the deployed verifier address to `sp1Verifier_`, and uses the adapter-supported `evm-bytes32-v1` public-values schema. The same verifier deployment was added to the local, Base Sepolia fork and Base Sepolia environment orders. The local and fork resolvers both pass and produce nine-contract specifications; the root profile's crosswalk row and spec hashes were refreshed accordingly. The checked-in crosswalk now has 162 rows (130 selected and 32 candidate-only); repeated appearances of the same artifact are profile-specific rows.

The public Base resolver remains blocked by `PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`. This is an existing placeholder that requires an explicit role holder. The VKey/ELF build identity is still unresolved, the root bootstrap still omits the chain-instance genesis/configuration executor and registry entry, and SEW module/role setup remains incomplete. This wiring update does not make root/legacy deployment production-ready.


## Root-local governance quorum correction (2026-11-26)

The root architecture fixes the governance token supply at 1,000,000 tokens while the shared governor default quorum is 4,000,000. The local environment now overrides its quorum to 100,000 tokens (10% of supply) and includes bootstrap assertions for `quorum(0)` and `totalSupply()`. Local spec resolution passes with nine contracts and spec hash `0xf3f6918f3a93d970551c4483043baa0150a35f70b2b7bae8dcf3ff1ddc31d3d9`. The Base fork's separate one-billion-token external test-token setup remains unchanged. This resolves the impossible local quorum configuration, not governance role custody, proposal/vote execution, or public-chain readiness.


## PRF V1 funded-operation lifecycle fix candidate (2026-11-26)

At the pinned PRF 0.2.0 source, reserve funding moves the operation to `Funded` and clears the active ID, while activation required both the active ID and `Active` state. The reserve also rejected cancellation/expiry after funding, although the allocator's funded `cancel` path refunds its funder (the reserve). An isolated JJ worktree patch changes activation to accept the recorded `Funded` state, and lets authorized cancellation or permissionless expiry cancel the Funded allocator operation, verify an exact refund into reserve custody, and terminalize without decrementing the reservation twice.

Verification on Foundry 1.7.1 / solc 0.8.33: `OnchainShortfallReserveV1.t.sol` 18/18, including funding followed by admission-backed activation, claim and close, plus cancellation and expiry refunds; `ProductionProRataAllocatorV1.t.sol` 11/11; V2 reserve, assurance, prepared-controller and ratification-controller suites 40/40. Combined focused run: 69/69. The V1 lifecycle test uses a synthetic admission stub and a nonzero verifier address, so it verifies state transitions and custody recovery, not proof verification. Source SHA-256 `cc4df50ab112151844dea4242a21c9c1858b1bec0f19424d28a50ed5c961f188`; test SHA-256 `f1a34fcebeeecfc9d99c788707b6a7ae71f6ae477a91c4d560df58ef32bc8683`. The source patch is uncommitted and deployable artifacts were not rebuilt. The selected profile remains blocked on proof-admission configuration, controller selection, and source/artifact provenance.


## PRF 0.4.2 proof-mode source constructor guard (2026-11-26)

The exact 0.4.2 `ProductionProRataAllocatorV2` constructor now rejects a nonzero proof-mode source without runtime code and invokes `currentEntitlementProofMode()` once, rejecting values outside Requested/Required before accepting the dependency. Regressions cover an EOA and a code-bearing source returning mode 2. The allocator unit suite passed 5/5 and withdrawal suite passed 6/6 under Foundry 1.7.1 / solc 0.8.33. This guards no-code/malformed-mode liveness failures, but it does not independently prove the source contract is the intended governed executor. The change is uncommitted; the 0.4.2 artifact/package was not rebuilt. The same no-code weakness remains in exact 0.4.0 source and requires its own patch if that release remains in scope.


## PRF 0.4.0 Base proof-mode source constructor guard (2026-11-26)

The exact Base-pinned 0.4.0 allocator received the same constructor guard as 0.4.2: reject a no-code proof-mode source and call/validate the initial Requested/Required mode. The exact-source allocator suite passed 5/5 and withdrawal suite passed 6/6 with Foundry 1.7.1 / solc 0.8.33. Source SHA-256 `96fc7c8d23084c379acb59a2b04506677ed38e1f6f63861d5322b24d510f7004`; test SHA-256 `6fb037b89098fa7c5a58413189ba789070bb3e7edaa7ddf66f7e5f538287876d`. The source workspace reports a pre-existing deleted tracked OpenZeppelin subtree; tests used locally present dependency files, so dependency checkout provenance remains limited. This is an uncommitted patch candidate with no artifact rebuild. Base profile readiness and other 0.4.0 findings remain unresolved.


## PRF 0.2.0 verifier registry no-code adapter guard (2026-11-26)

`PrfVerifierRegistry.registerVerifier` previously accepted any nonzero adapter address, including an EOA. The isolated 0.2.0 worktree patch adds `AdapterHasNoCode` and rejects registrations whose adapter has no runtime code. `PrfGenesis.t.sol` passed 10/10 with the no-code registration regression under Foundry 1.7.1 / solc 0.8.33. Registry source SHA-256 `3d2a95456794b05f562309b0da1d182e30f3f84849468e8c00ce03b205f5e65b`; interface SHA-256 `a5fd8467dd7c81c01722932b290f9da00d33d0f6bf44a8844b0481c74f9e9591`; test SHA-256 `a6b45cd0a1167ab15379a7e4570060c508d5472089a01c39a48b59dde0e8756a`. This guard rejects no-code adapters but does not establish that code-bearing adapters match an approved implementation or the registered VKey/ELF/schema. The patch is uncommitted and artifacts were not rebuilt.


## PRF admission and verifier-registry no-code dependency guards (2026-11-26)

Across exact PRF 0.2.0 and 0.4.0 source candidates, `PrfStatementAdmission` now rejects configuration-executor and verifier-registry constructor addresses without runtime code. `PrfVerifierRegistry.registerVerifier` rejects nonzero adapter addresses without runtime code. Both source versions passed `PrfStatementAdmission.t.sol` 19/19 and `PrfGenesis.t.sol` 10/10 with Foundry 1.7.1 / solc 0.8.33. The 0.4.2 candidate adds the verifier-registry constructor guard (its existing configuration-executor getter call already rejects no-code executors) and the same registry adapter guard; its suites passed 20/20 and 11/11.

The 0.4.0 workspace reports a pre-existing deleted tracked OpenZeppelin subtree; the focused run used the locally present dependency files and does not qualify that JJ dependency checkout. These are uncommitted source candidates, and artifacts were not rebuilt. Code-bearing wrong adapters, approval of VKey/ELF/schema identity, registry initialization/registration, and deployment/runtime evidence remain open.


## PRF 0.2.0 ratification local bootstrap refresh (2026-11-26)

The local environment now includes `shortfall-v2/bind-prepared-ratification-controller`, followed by assertions that the reverse binding is enabled and points to the selected ratification controller. Fresh `npm run resolve:pro-rata-v2-ratification-local` passed with 13 contracts and spec hash `0x2e5bc2e33342b80486c3bc3d0e3c30d0eee9ac38899dbf7042213a527003bee3`; the crosswalk profile hash is refreshed to this resolution. This closes the previously reported missing reverse-binding configuration item. It does not prove bootstrap execution or runtime state. The required ratification execution caller and dispatcher remain unselected, the legacy funding route still lacks a beneficiary activation/claim path, statement-admission registry/genesis setup remains incomplete, and source/artifact provenance is not rebuilt from the uncommitted PRF source candidate. The profile remains blocked.


## PRF 0.4.0 / 0.4.2 entitlement assurance binding guard candidate (2026-11-26)

In both isolated source workspaces, `SourceBoundProRataEntitlementAssuranceV1.bindRatificationController` now rejects no-code addresses and requires the selected controller's `assurance()` and `preparedController()` getters to match this assurance instance and its prepared controller, and requires the prepared controller's permanent ratification-controller binding to name the same consumer. Regressions cover an EOA, a wrong assurance address and a wrong prepared-controller address. This catches common deployment misbinding errors; it does not pin the controller runtime code hash or release identity, so the one-time governance binding still needs independent address/artifact review.

Foundry 1.7.1 / solc 0.8.33 verification: the assurance suite passed 10/10 at the 0.4.0 candidate and 11/11 at 0.4.2; the actual entitlement ratification-controller integration suite passed 13/13 in each workspace. The shared source SHA-256 is `f02428ee3b0f68131806c0e49b250471c4df6cd86528632468bbce0dad6cecb9`; assurance test SHA-256 values are `75bb8dae11786fb64061d31529e3d2e8b07e2d1661a8c21d4b8f99bc23a538e1` (0.4.0) and `ab39d797a97945b30182757fdd5065bed2756b940ac26471e5b6ba55be06741a` (0.4.2). These are uncommitted source candidates; selected artifacts/packages were not rebuilt, and profile/runtime qualification remains open.


## PRF 0.2.0 V2 assurance controller-binding guard candidate (2026-11-26)

The 0.2.0 assurance's irreversible ratification-controller binding now rejects addresses without runtime code and requires the controller's `assurance()` and `preparedController()` getters to match this assurance instance and its selected prepared-operation controller, and requires the prepared controller's permanent ratification-controller binding to name the same consumer. Regression coverage rejects an EOA, a mismatched assurance and a mismatched prepared controller. This reduces accidental deployment misbinding, but does not authenticate the controller runtime code or artifact identity; governance and independent deployment/address review remain trusted.

Foundry 1.7.1 / solc 0.8.33: `SourceBoundProRataAssuranceV2.t.sol` passed 10/10 and the real `SourceBoundProRataRatificationControllerV2.t.sol` passed 13/13. The assurance source SHA-256 is `2893ca4f13cad4aa77eadcddaa0142e40d1c1ebc5d6bce5047acab8464c2c6a0`; test SHA-256 is `57facd2ae4a8836a48b36cc023505857046e4b83839c88264797fa4b43a0ba88`. The candidate remains uncommitted and the deployable artifact/package was not rebuilt. A temporary symlink to the already available SP1 verifier source was used to compile the focused tests and then removed; no dependency files were changed.


## PRF 0.2.0 / 0.4.0 admission executor-instance binding candidate (2026-11-26)

In the 0.2.0 and 0.4.0 source workspaces, `PrfStatementAdmission` now requires `configurationExecutor.chainInstanceGenesisRoot()` to equal the selected sealed genesis contract's instance root. A regression mocks a different executor root and checks the explicit mismatch error. The exact-focused admission suite passes 20/20 in both workspaces under Foundry 1.7.1 / solc 0.8.33. Source SHA-256 `e5efcaacf9e3fce673a5cf8ea678c12c6a8a52e170ce0df1ae85ba2d8c88f6a8`; test SHA-256 `931e66bc7e4b4f39c4d27c8d2b9bdcd33112a98ca35c351938a0845588c10ca8`.

This candidate addresses executor/genesis instance mismatch at source level. It does not update the selected release artifacts, resolve genesis authority-root drift, configure registry bootstrap, authenticate code-bearing dependency identity, or qualify runtime state. The patches are uncommitted and artifacts were not rebuilt. PRF 0.4.2 already has an equivalent same-instance check in its pinned source; this candidate does not change that conclusion.


## PRF 0.2.0 / 0.4.0 genesis authority-state seal check candidate (2026-11-26)

The 0.2.0 and 0.4.0 `PrfChainInstanceGenesis.sealGenesis` candidates now reread the authority adapter's live state root and reject sealing if it differs from the constructor-committed initial root. The regression changes that root after genesis construction and confirms sealing fails. `PrfGenesis.t.sol` passed 11/11 in both workspaces under Foundry 1.7.1 / solc 0.8.33. Source SHA-256 `f3a5564a08da5e7fef68430c1c52f66857b3e90b2ad6685d463fea454b20dc10`; test SHA-256 `a7c06e1cb01cdba6342eafd404504279f0423b88b9c5c5fd529fbc8149b7feaf`. PRF 0.4.2 already contains the same source guard at its selected source revision.

The 0.2.0/0.4.0 changes remain uncommitted source candidates and the selected deployable artifacts/packages have not been rebuilt. This prevents privileged authority-state drift during the pre-seal interval but does not qualify the authority adapter's governance, runtime identity, genesis roots or bootstrap operation.


## PRF 0.4.0 / 0.4.2 reserve ratification-binding guard candidate (2026-11-26)

In both source workspaces, `OnchainShortfallReserveV2.onlyRatificationAuthority` now fails closed until the one-time ratification-authority binding is finalized. This covers legacy and entitlement funding, activation, cancellation and refund entrypoints, including routes that previously checked the bound flag only in the funding functions. The regression invokes each route before binding and expects rejection. The reserve suite passes 14/14 for both candidates under Foundry 1.7.1 / solc 0.8.33.

Source SHA-256: `b95a25d39704278387f631b378a7d1fbf9b4f5a900b405a0ab082f49c641d61a` (0.4.0), `9808df8aac8f448bd743e77421fdef724e8137cbba4d3f16a5bc75d3b56774ca` (0.4.2). Test SHA-256: `e07bb3cc8b90b99fe13effc29077ed6605e59862b1d13f3dd833cb82e6de05b` (0.4.0), `7c75c257d071a4f89dc757704a40f9c3f2b22fcebd2b6140efb04aafdaa87694` (0.4.2). These are uncommitted source candidates; artifacts are unchanged and not rebuilt. The 0.4.0 workspace's deleted tracked OpenZeppelin subtree continues to limit dependency provenance.


## PRF admission exact executor-dependency binding candidate (2026-11-26)

Admission now verifies three exact relationships at construction: the configuration executor has the same chain-instance root as the selected genesis, `configurationExecutor.genesis()` is the exact genesis argument, and `configurationExecutor.verifierRegistry()` is the exact registry argument. The 0.2.0 and 0.4.0 candidates add all three checks; the 0.4.2 candidate already checked the instance root and now also checks exact genesis and registry addresses. Regressions cover wrong roots, mismatched code-bearing genesis/registry getters, and no-code executor/registry inputs.

Focused admission suites passed 22/22 for 0.2.0 and 0.4.0 and 23/23 for 0.4.2 under Foundry 1.7.1 / solc 0.8.33. Source SHA-256: `6fadaf22525fb955b630d8430fd005614a42c8cdc1988f406005bdb45945d71c` (0.2.0/0.4.0), `9f76462790cebabd5ae4563716278c83929165b977c73b67b785499f3790d4bc` (0.4.2). Test SHA-256: `9f58d18ef386772d719f6d7ec25440d23ad93a3bc92c4857b49e0852af0059c4` (0.2.0/0.4.0), `9dd869c6fe6f9654407fab56e7e2233873e53ea96add1e84755357a8ec9406f2` (0.4.2). The candidates remain uncommitted and deployment artifacts are not rebuilt; this does not establish runtime code identity or configure the selected registry/genesis bootstrap.

## Base Sepolia live observation refresh (2026-11-26)

The read-only governance observer queried Base Sepolia through `base-public-rpc`
and `publicnode` at common block `63968706` (hash
`0x5d8d72a2f529a8d5f7b8f0a179a51a9deb2cec30f8016808fe7296e44f9154e6`); both
providers agreed. Governor token/Timelock getters, runtime identity hashes,
1-block voting delay, 45,818-block voting period, 5,000 SEW proposal threshold,
4,000,000 SEW quorum, 172,800-second Timelock delay, Governor proposer and
canceller roles, Timelock self-admin, and open executor match the prior
observation. The token owner still delegates 99.999212% of supply to
`0xE6cCa71447dE25560a3Deea43b06Ab323d557423`; authorization, identity and key
custody remain unreviewed. The captured state remains an unqualified,
block-scoped observation, not governance approval or finality evidence. The
new record is `config/sew-core/observations/base-sepolia-governance-wiring-20261126.json`;
the standalone profile and validator/test evidence pointers now use it.

A fresh single-provider PRF dependency observation at block `63968732` (hash
`0xd08a56e4fba114a2a198e31ae7306596950718dbce31857725f4bdec1ede87e7`) reports
canonical recheck true. Sixteen of 18 dependency decisions remain `UNRESOLVED`;
only Circle USDC implementation and signature-checker transitive rows are
`QUALIFIED`, both with the observer's unresolved-input limitations. The new
record is `observations/base-pro-rata-dependency-review-20261126.json`. It does
not establish multi-provider agreement, finality, key custody, actor funding,
or runtime identity for the unresolved selected PRF contracts. No transaction
was signed or sent.

A second single-provider dependency snapshot at block `63980016` (hash
`0xbf4f71009703cc16095a5adaa13fad91cac8904322dabc208f3aac0314834ebd`)
confirms the Circle implementation and linked-library runtime hashes at the
same block as the separate two-provider role/blacklist observation. The bundle
verifier accepts it; bundle root
`0xd0c43e8ef678a121afeead2795c6499d026d9cc70a92dc9c4374dcbd4cca709b`.
It still reports 16/18 `UNRESOLVED` and 2 `QUALIFIED` Circle transitive rows
with unresolved-input caveats. Retained at
`observations/base-pro-rata-dependency-review-20261126-63980016.json` (SHA-256
`6fb1f9d0c517de9e17751d01f479d500632da11eaa0d0ac4118f2736a56f4cb5`). This
remains single-provider evidence and does not qualify selected PRF contracts,
provider independence, finality, actor funding, or runtime identity.

## SEW 0.1.1 Monad operation-disposition profile continuation (2026-11-26)

The exact-source operation matrix already identified callable paths that were
outside the selected operation list, but the profile did not carry those owner
decisions in structured form. The profile now links the matrix and records nine
unresolved or conditional dispositions: automatic timed actions, partial
release, mutual split, fee withdrawal, governance configuration, module
registry administration, inherited role administration, conditional bond-fee/
excess-ETH claims, and explicit resolution-config creation (which reverts with
the current selected default module). At exact SEW 0.1.1 pin
`6138a9fddf953cd5f651f6367c35cc9410592fd7`, source inspection confirms
`EscrowVault` grants `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to its deployer,
the registry and creation-policy constructors grant both roles to their
initial account, and `DefaultResolutionModule` grants only default admin while
its resolver setter requires `ROLE_TIMELOCK`. The matrix adds a dedicated role
administration entry covering `grantRole`, `revokeRole`, and `renounceRole` on
the selected role-bearing contracts. The profile validator requires all nine
entries to retain entrypoints and a reason. `npm run validate:monad-sew-core-profile`
reports `VALID / BLOCKED`; typecheck passes. No Monad transaction was sent and
no owner disposition or live execution was inferred. Governance identities,
role handoff, exact operation approvals, delay policy, and rehearsal evidence
remain unresolved.

## PRF 0.2.0 V1 reserve candidate independent review (2026-11-26)

I independently inspected the current V1 reserve/allocator candidate in
`/home/user/Code/.workspaces/prf-v2-assurance-scope-fix` (parent
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`). The funded-state activation change
now permits the reserve to activate only a recorded `Funded` operation whose
allocator record is also `Funded`; the cancellation/expiry path checks the
exact refund delta and terminal allocator state. No new unauthorized
capital-withdrawal path was identified in this bounded trace. Candidate source
SHA-256 `cc4df50ab112151844dea4242a21c9c1858b1bec0f19424d28a50ed5c961f188`;
current test source SHA-256 `f1a34fcebeeecfc9d99c788707b6a7ae71f6ae477a91c4d560df58ef32bc8683`.
The candidate remains uncommitted and does not update the selected release
artifact.

**Low — V1 reservation deadline does not gate operation progress.** The
candidate stores an immutable `reservationDeadline` and allows anyone to expire
an Active or Funded operation after it. However, `createAllocatorOperation`,
`fundOperation`, and `activateAllocatorOperation` do not check the deadline.
After the deadline passes, either a permissionless expiry or a privileged
activation can therefore be the first transaction to terminalize/progress the
still-live state; time alone does not expire the operation. Existing regressions
cover expiry before funding and funded refund, but do not cover funded
activation after the deadline. This is a contract-semantics/owner-policy gap,
not an unprivileged proof bypass: if the window is meant to be a hard latest
activation time, gate configuration/funding/activation at the deadline and add
a boundary regression; if expiry is intentionally an opt-in race, document
that the operation remains activatable until someone calls expiry. No tests
were added or run to settle this owner-policy question.

### PRF 0.2.0 / 0.4.0 / 0.4.2 candidate diff review boundary

I compared the current security-sensitive candidate diffs in all three isolated
JJ workspaces: 0.2.0 parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, 0.4.0
parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`, and 0.4.2 parent
`0dad4c2790a60ecca9a41c5d518f99522eab94ce`. The bounded review covered the
new bound-ratification guards, assurance-to-prepared-operation scope checks,
reciprocal controller bindings, admission executor/genesis/registry address
and instance relationships, registry adapter code-presence check, genesis
seal-time authority-root check where newly added, and proof-mode source code
validation where newly added. I found no additional cross-scope authorization
or capital-bypass route in those inspected changes. This is not an independent
full source audit, dependency review, or artifact review. The worktrees remain
uncommitted, the 0.4.0 workspace retains an unrelated tracked OpenZeppelin
subtree deletion, and none of these candidate changes has been rebuilt into a
selected release artifact. Prior focused-test results are recorded in the
respective source sections; no candidate tests were run as part of this bounded
diff comparison. The V1 reserve suite result is recorded below.

Follow-up verification: `forge test --offline --match-path
test/OnchainShortfallReserveV1.t.sol --summary` passed 18/18. The missing SP1
remapping was pointed at a separate workspace whose 131-file tree had
previously been compared against locked revision
`d3629729c3216eb51bd4859d027a8eb729399fa4`; Foundry reported
`No files changed, compilation skipped`, so this run reuses cached compilation
and is not a clean-build result. The 18 tests do not exercise activation after
`reservationDeadline`; the deadline-policy question above remains open.

`forge test --offline --match-path
test/ProductionProRataAllocatorV1.t.sol --summary` also passed 11/11 with the
same cached-build limitation. Together these selected V1 suites pass 29/29,
but this is not a clean rebuild, a full PRF 0.2.0 suite, or release/artifact
qualification.

#### PRF 0.2.0 candidate focused rerun (2026-11-26)

At candidate parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, seven focused
suites passed: V1 reserve 18/18, V1 allocator 11/11, V2 assurance 10/10,
ratification controller 13/13, V2 reserve 14/14, statement admission 22/22,
and genesis 11/11 (**99 total**). The SP1 remapping used the separate
workspace's 131-file source tree previously compared against the lock revision
`d3629729c3216eb51bd4859d027a8eb729399fa4`; Foundry reused cached compilation
for all suites, so this is not a clean-build result. The selected tests cover
the present candidate regression paths, but do not establish full PRF 0.2.0
source/dependency closure, release artifact equivalence, Gate E real-proof
execution, or deployment readiness. The worktree remains uncommitted.

#### PRF 0.4.2 ratification candidate focused rerun (2026-11-26)

At 0.4.2 candidate parent `0dad4c2790a60ecca9a41c5d518f99522eab94ce`, the
current `SourceBoundProRataEntitlementAssuranceV1.t.sol` suite passed 11/11,
`SourceBoundProRataRatificationControllerV2.t.sol` passed 13/13, and
`OnchainShortfallReserveV2.t.sol` passed 14/14 (38 total). Foundry 1.7.1 used
solc 0.8.33. Assurance and controller suites compiled their changed test files;
the reserve suite reported cached compilation (`No files changed, compilation
skipped`). The controller run emitted an unused low-level-call-return warning
in `test/mocks/V2RatificationMocks.sol:167`; tests passed. This exercises the
candidate assurance binding and unbound-reserve rejection regressions, but does
not rebuild the selected deployable package or artifact, qualify the complete
deployment graph, or establish runtime authority state. Current source/test
hashes: assurance `f02428ee3b0f68131806c0e49b250471c4df6cd86528632468bbce0dad6cecb9`,
reserve `9808df8aac8f448bd743e77421fdef724e8137cbba4d3f16a5bc75d3b56774ca`,
assurance test `ab39d797a97945b30182757fdd5065bed2756b940ac26471e5b6ba55be06741a`,
reserve test `7c75c257d071a4f89dc757704a40f9c3f2b22fcebd2b6140efb04aafdaa87694`,
and controller test `fdc99db1ef1b3ed99d26b0a5d67638052fd7effcf747aecf11e44e5b51bc4b8e`.
The JJ workspace remains uncommitted.

#### PRF 0.4.0 Base candidate focused rerun (2026-11-26)

At candidate parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`, six relevant
focused suites passed: entitlement assurance 10/10, ratification controller
13/13, reserve 14/14, V2 allocator 5/5, statement admission 22/22, and genesis
11/11 (**75 total**). Foundry 1.7.1 / solc 0.8.33 compiled the assurance,
controller, allocator, admission and genesis paths; the reserve suite reused
cached compilation. Because the checkout reports its tracked OpenZeppelin
subtree deleted, the command explicitly remapped OpenZeppelin to the separate
0.4.2 workspace whose 897-file tree was previously compared against locked
revision `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`; the SP1 source tree is
previously verified against its locked revision. Compiler warnings were
limited to an unused low-level-call result in the controller test mock and
view-mutability suggestions in admission/genesis tests. This gives focused
candidate regression evidence with dependency-source qualification, not a
clean candidate checkout, full release build, artifact rebuild, Gate E
real-proof run, or Base runtime qualification. The uncommitted worktree still
contains the pre-existing tracked OpenZeppelin deletion.

Additional current-candidate suites passed: `ProductionProRataAllocatorV2.t.sol`
5/5, `PrfStatementAdmission.t.sol` 23/23, and `PrfGenesis.t.sol` 11/11,
bringing the six selected 0.4.2 candidate suites to **77/77**. These runs
reported cached compilation. Together, the selected paths exercise the
candidate no-code proof-mode guard, admission executor/genesis/registry
instance checks, genesis authority-state seal check, registry adapter code
check, assurance-controller reciprocal binding, and reserve pre-binding
guards. This remains focused suite evidence only; no clean full-source rebuild,
selected deployable artifact rebuild, real-proof integration, or target-chain
runtime qualification was performed.

### Protocol-deployments full suite verification (2026-11-26)

At the current protocol-deployments working copy, `npm test` passed all 63 test
files: **483 passed, 5 skipped, 0 failed**. The first sandboxed attempt could
not spawn Forge/Node or start Anvil on localhost; rerunning with the required
local process/network access completed successfully. The five skips are the
one opt-in operation replay test and four PRF adapter tests requiring opt-in
evidence. `npm run typecheck`, `npm run validate:sew-core-profile`, and
`npm run validate:monad-sew-core-profile` also pass. Both SEW profile
validators report `VALID / BLOCKED`; this verifies repository test behavior
and profile structure only, and does not close the source-review queue,
protocol approvals, external dependencies, or production readiness.

### Root governance environment resolution recheck (2026-11-26)

Fresh resolution of the current configuration succeeds for `local` (9
contracts; spec hash
`0xb0790dffa77b340722e3aceb4064c1be3969363a5faf227e4440bbb5183ea300`) and
`base-sepolia-fork` (9 contracts; spec hash
`0x9918c1063c4948f0ad80ae3bf12e46cc90da97b7906c210f5cfaeac2119dc162`).
Public `base-sepolia` resolution still fails closed with
`PUBLIC_DEPLOYER_ROLE_BINDING` for `shared/timelock.admin`; the public role
holder remains unselected. This confirms the local/fork cancellation-role
configuration resolves but does not clear public governance handoff or
deployment readiness.

### PRF profile and plan gate recheck (2026-11-26)

The V2 ratification local profile resolves with 13 contracts and spec hash
`0x2e5bc2e33342b80486c3bc3d0e3c30d0eee9ac38899dbf7042213a527003bee3`.
The V2 entitlement local resolver correctly refuses to finalize the plan
without authenticated source-bound initial approval inputs
(`PRF_INITIAL_APPROVAL_REQUIRED`). The successor fork plan is structurally
valid and local-only, but its first unimplemented prerequisite is
`authorize-successor-configuration`. Base Sepolia authority policy is
`VALID / BLOCKED`; the entitlement profile has valid integrity but deployment
remains blocked by 12 named approval, deployment-ledger, verifier/metadata,
USDC, witness/proof, signer, and execution-caller prerequisites. The PRO-95
demo profile also reports `VALID / BLOCKED`. None of these structural/local
checks qualifies public deployment readiness.

### PRO-95 Base Sepolia USDC observation refresh (2026-11-26)

The existing read-only observer queried `https://sepolia.base.org` and
`https://base-sepolia-rpc.publicnode.com`; both reported chain ID 84532 and
agreed at block `63978968`, hash
`0xfe536b881f1496e2e31de3b699dd138f3924339afde3c1e43fe47070661519b6`.
USDC proxy and implementation addresses and runtime hashes match the
2026-11-23 Circle observation; the token reports USDC, 6 decimals and
`paused=false`. The observer's fixed payer
`0xdd82cceb1d515f2e4fb0432fb5d53138813945d4` has zero USDC and ETH at this
block. The snapshot is
`config/pro-95-base-sepolia-demo/observations/usdc-read-only-20261126.json`
(SHA-256 `152e96b85e38f4b7cd6b089265cd4f9212f9226e900cf9a163cf55901b047342`).
It does not refresh issuer roles, proxy-admin state, allowance or blacklist
state, nor establish provider independence, finality, source/runtime
equivalence, asset-use approval or future funding. PRO-95 remains disabled and
candidate-only.

### Circle USDC authority and selected-payer blacklist refresh (2026-11-26)

At the same block hash `0xbf4f71009703cc16095a5adaa13fad91cac8904322dabc208f3aac0314834ebd`
(block `63980016`), the existing Circle observer used EIP-1898
`requireCanonical` reads through both Base Sepolia RPC providers. They agreed
on proxy/implementation code hashes, `paused=false`, proxy admin
`0xd48f3032f64e3127883fdA62BC2C47C698d6Baf7`, owner/pauser
`0xab7dbf0fc9d32349c484419073098dcd52c14798`, master minter
`0xd52081e444544c744b3ecbb0de7ff06e63ef4e1c`, blacklister
`0xc8fb65310937cc8790c04bd85f30dbacea2e34b1`, rescuer zero address, and the
fixed PRO-95 payer's blacklist status `false`. The proxy admin, owner/pauser,
and blacklister have no code; master minter has 5,346 bytes and hash
`0x2cee5201444a81dfd35f15402f3e9dfe1f0494c950e4d84d7999c06799dfd2d0`.
Artifact: `observations/circle-base-sepolia-usdc-authority-read-20261126.json`
(SHA-256 `e6c3dfab309e3e6ee843ca7472e2640775a738cca60afcbe27cd1802afa67f37`).
This refresh does not establish key custody, actor selection, other accounts'
blacklist state, operation allowance/funding, provider independence or finality.
It does not resolve Circle implementation metadata/source mismatch or the
separate owner approval to use this testnet asset.

### PRF 0.4.2 entitlement public-values encoding follow-up (2026-11-26)

At exact coprocessor parent `18b477b6408f701cafb127072d327c3fc1c52819`,
`core/src/source_bound_entitlement.rs` defines a nine-word, 288-byte static ABI
encoding in this order: schema, prepared-operation root, reserve-state
commitment, allocation-binding root, descriptor root, EVM table root,
entitlement count, entitlement total, and allocation-claim root. Its source
SHA-256 is `ad6768b72b84ccf6bd292a1fd24a08cf235fa2eaee4d1140e78258c49d9c0e36`.
At exact PRF EVM parent `0dad4c2790a60ecca9a41c5d518f99522eab94ce`,
`PrfSourceBoundEntitlementVerifierAdapterV1.sol` declares the same field order,
fixed 288-byte length, schema hash and descriptor-root check (source SHA-256
`5e1a1a6c8f4d0cc9db4b5460b5430838df3a1af148e13a2bb26c2c18559308a9`). Its
focused Foundry suite compiled 122 files with solc 0.8.33 and passed 7/7,
including decode/offset, schema/descriptor, length and real B3 fixture
verification cases (test SHA-256
`53fd691699c6352bf45e195f9bc27e13c3eb487cc1e8cf9c73bc444a130edb9c`).

The pinned Rust unit test `public_values_are_nine_words` checks layout/length
and the two `uint128` word offsets. I retained a fixed shared vector at
`docs/protocol-source-review-vectors/prf-source-bound-entitlement-public-values-v1.json`:
288 encoded bytes, SHA-256
`7cd292ced62859540a9b3647d1c5f54393c7db80ebeba809caa480a6072b59b3`. Its
fields use schema `0x876f2aea…`, descriptor root `0x0e8b6d0e…`, roots 1/2/3/5/8,
and count/total 6/7. `cast abi-encode` generated the EVM static tuple.

The exact `allocation-kernel` package suite passed 84/84 in a disposable JJ
workspace at parent `18b477b6408f701cafb127072d327c3fc1c52819`, using Cargo
command `cargo test --manifest-path core/Cargo.toml -p allocation-kernel
--locked --offline`. This includes a temporary test comparing the Rust output
to the retained vector. The adapter accepted the same vector, all decoded
fields matched, and `abi.encode(values)` returned the identical bytes in a
separate temporary Foundry test (1/1; solc 0.8.33). To compile the Rust
package, only two temporary `include_str!` paths were corrected in a
disposable JJ workspace; those checked-in core paths still point outside the
repository. Cargo used exact Git revisions `prf-canonical-codec`
`5e2b520feca812b049ba397b7b3681963c66a48c` and
`prf-pro-rata-allocation` `48e0b362748cd39d09994a8aa1496c668199aa74`, plus
the unchanged workspace lockfile. No protocol source or lockfile changed; the
temporary workspaces and tests were removed. This verifies one encoding
vector, not the full proof or production build. The third outside-checkout
include in `sp1-script/src/bin/controlled_entitlement_source_prove.rs` remains
untested. Exact guest build identity and the configured ELF/VKey mismatch
remain open.

#### Fixture include-path candidate

In a separate JJ workspace based on the exact coprocessor parent above, all
three checked-in fixture includes used by this feature were corrected to the
repository's `vectors/source-bound-entitlement-v1.json`: the core derivation
source, its integration test, and the SP1 proof CLI test. With those path
changes, the locked offline `allocation-kernel` suite passed 83/83 and locked
`cargo check` of the proof CLI passed after fetching missing crates. The build
script emitted source-bound entitlement guest ELF SHA-256
`4b1018cc999a6ca57fbabdc678d2b480c98f60e3746f5c382a8ffb5373d54b52`, differing
from the configured `636330de…` value. The identity-only CLI later completed,
emitting VKey `0x000580b44d23fa3c85b9b12eb682c55182749bde476f6631cfbd43f8b85449e4`,
which differs from configured `0x00d90efa…`. The
three-line fix remains uncommitted at
`/home/user/Code/.workspaces/prf-entitlement-include-path-fix`; no change was
made to the pinned source checkout. This fixes fixture lookup only; guest
execution and proof generation remain unverified.

#### Identity-only guest build and pinned Timelock tests (2026-11-26)

An identity-only run of `source-bound-entitlement-prove` with passing vector
`A-minimum-realistic` completed at coprocessor source parent
`18b477b6408f701cafb127072d327c3fc1c52819`, using SP1 SDK 6.3.1 and
`rustc +succinct 1.94.0-dev`. It emitted ELF SHA-256
`4b1018cc999a6ca57fbabdc678d2b480c98f60e3746f5c382a8ffb5373d54b52` and VKey
`0x000580b44d23fa3c85b9b12eb682c55182749bde476f6631cfbd43f8b85449e4`.
These differ from the configured `0x636330de…` and `0x00d90efa…` values. No
proof was generated and the toolchain remains unpinned; the identity mismatch
is confirmed and remains a release blocker.

The official OpenZeppelin v5.4.0 `test/governance/TimelockController.test.js`
passed 53/53 from tag commit `c64a1edb67b6e3f4a15cca8909c9482ad33a02b0`.
The tested Timelock source hash
`4a5946a9ea4abbaef29225dc42da6c50c66bb13cae1b592607222599b0526f64` matches
the 5.4.0 package resolved from the selected SEW lockfile. The isolated `/tmp`
run used the tag's locked Hardhat 2.24.0 and hardhat-exposed 0.3.19 with a
temporary solc 0.8.39/IR/Cancun configuration because solc 0.8.27 was
unavailable. This covers upstream behavior, not the selected release compiler,
profile-specific role wiring, or target-chain handoff. Those Timelock rows
remain `IN_REVIEW`.

#### Selected PRF real-proof admission suites (2026-11-26)

At the exact local entitlement EVM source parent
`0dad4c2790a60ecca9a41c5d518f99522eab94ce`,
`PrfStatementAdmissionRealProof.t.sol` passed 11/11 and
`PrfSourceBoundEntitlementAdmissionRealProof.t.sol` passed 1/1; the
`PrfSourceBoundEntitlementVerifierAdapterV1.t.sol` suite passed 7/7. At the exact
Base 0.4.0 artifact source parent `353062b667e900b6735fea6fd7ef7a61fd5282e3`,
the same three suites passed 11/11, 1/1, and 7/7 respectively. Each version
therefore passed 19/19 focused tests. Both used Forge 1.7.1, solc 0.8.33,
clean JJ source workspaces, and `/tmp` build outputs. All suites were rerun
against Forge Std revision `f3dae6e6ee381f25eb6a246f7da9b85c91a68219`;
`src/Test.sol` SHA-256
`6ac6a04a9723f3b51a86fcd0c4cf02e8011f112df052a8eea8e986d85b0bb3d7` matches
that exact JJ checkout. The SP1 v6.1 verifier
source SHA-256 `48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`
matches foundry.lock revision `d3629729c3216eb51bd4859d027a8eb729399fa4`.
The OpenZeppelin 5.7.0 Timelock source hash
`50265193f9ded275033a7b87cd4f6d883f77154b000bf1c5ca7b805052b855c4` matches
official tag commit `cab19933c33c2ad1d4c7a84864a3601dddfd16f3`. Forge Std is not
in `foundry.lock`, but its exact source was used for these runs. A broader
`test/*RealProof.t.sol` run also selected five Gate E tests that failed for
absent fixture environment variables; the three scoped suites passed in both
clean source workspaces. These results verify real proof/admission and adapter
behavior for those EVM source pins, not the configured Base guest ELF/VKey,
owner approvals, or target-chain operation.

#### PRF 0.2.0 V2 ratification guard candidate review (2026-11-26)

I reviewed the uncommitted JJ candidate at `/home/user/Code/.workspaces/prf-v2-assurance-scope-fix`, parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb` (candidate working-copy change `7bdf2683`). The patch requires the V2 reserve's one-time authority to be bound before legacy/entitlement ratification, activation, and refund calls; the added regression rejects all five routes before binding. The assurance-side binding checks controller code and reciprocal assurance/prepared-controller getters, and prepared assurance now compares the receipt's configuration, epoch, verifier ID, VKey, ELF and schemas with the prepared operation. Admission also checks code and exact executor/genesis/registry relationships; genesis sealing rechecks the authority-state root. These changes address the recorded pre-binding and cross-scope gaps in this candidate only; no release artifacts or selected package pins changed.

**Finding — Medium, privileged ratification-controller misbinding remains.** The candidate's `OnchainShortfallReserveV2.bindRatificationAuthority` still checks only that the one-time caller is `applicationAuthority`, that binding has not occurred, and that `controller_` is nonzero (`src/applications/shortfall/OnchainShortfallReserveV2.sol:111-119`, candidate SHA-256 `52106f4d6539285d07267b93703c274cfcbbec3b393dd92f422f5f48107994ed`). It does not require code or verify that the address is the selected source-bound controller. After an application-authority binding to an EOA or wrong controller, that address satisfies `onlyRatificationAuthority`; `ratifyAndFundEntitlement` accepts roots from the caller and does not call the assurance contract. The new assurance/controller reciprocal checks therefore do not constrain this direct reserve entry point. The added regression covers rejection before binding but not a no-code/wrong-controller binding followed by arbitrary-root funding (`test/OnchainShortfallReserveV2.t.sol`, candidate SHA-256 `52336688179c7bf0f4517597a3db7fedd06e6a354949bbfefc152ce2890fa19c`). This requires a privileged one-time misbinding, not an unprivileged call. Before treating the candidate as closing reserve/controller integrity, bind against an expected controller identity or enforce an equivalent cross-contract identity check at the reserve boundary, and add a regression that attempts arbitrary-root funding after a wrong binding. The selected 0.2.0 source/artifact remains the unpatched parent; this candidate is uncommitted and no new tests were run in this review increment.

#### PRF 0.2.0 V2 reserve-binding follow-up (2026-11-26)

The candidate now rejects a reserve ratification authority without code and verifies the controller's `reserve`, `assurance`, and `preparedController` getters, then checks reciprocal controller addresses and finalized binding flags on the assurance and prepared controller. The regression rejects both an EOA and an unrelated allocator contract. This rejects EOA and unrelated allocator targets and mitigates accidental binding errors, but it does not authenticate the controller implementation. A deliberately deployed controller, assurance and prepared-controller trio can implement the expected getters and reciprocal flags, satisfy this graph check, and expose a ratification wrapper without the selected assurance semantics. Binding remains restricted to the privileged application authority, so this is not an unprivileged bypass; the candidate still trusts that authority to select the intended reviewed controller. If that authority or address-selection process is in scope, the expected controller identity must be independently pinned and checked. The exact selected 0.2.0 package/artifact remains unchanged.

Candidate checkout parent is `88393ad637d5c927b95b7c8a96799cdedba8f5cb`, current JJ working-copy change `b20ec131` (uncommitted). With a temporary local link to the available SP1 v6.1.0 source (the candidate workspace lacks its `lib/sp1-contracts` checkout), focused suites passed: reserve V2 15/15, assurance V2 10/10, entitlement-ratification V1 7/7, ratification controller V2 13/13, and the registry configuration-mismatch regression 1/1. The deterministic full source run passed 268 tests; its five remaining failures are opt-in Gate E tests without `GATE_E_MANIFEST`, `GATE_E_ENTITLEMENT_INPUT`, or `GATE_E_ENTITLEMENT_MANIFEST`. This is candidate-source test evidence, not clean dependency-tree or release-artifact qualification. The SP1 file used has SHA-256 `48e1db5baca3b102242ebd88280b3689a088076688146cd0d98876f5dacb76d0`, matching the prior v6.1.0 source record; the pinned submodule checkout was not independently verified in this run.

The reserve-boundary regression exposed stale test wiring in other suites: tests had bound the reserve before assurance/prepared-controller finalization or used an EOA as the authority. Those fixtures now use a finalized controller graph. No production deployment or selected release artifact changed. The composition's missing claim/withdraw route and deployment bindings remain blockers.

The deployment profile bootstrap was also reordered to bind the prepared controller before assurance, then bind the reserve authority. `npm run resolve:pro-rata-v2-ratification-local` succeeds with 13 contracts and spec hash `0xac83b84b98d606c3fc25cd967a379fdb64362bf15fedcb366f1cdf2b06bc72eb`. Resolution confirms profile consistency only; there is still no selected execution caller/dispatcher or payout/claim path.

#### PRF 0.2.0 V2 candidate full deterministic rerun (2026-11-26)

The candidate's `SourceBoundProRataAssuranceV2` constructor now rejects zero governance and no-code admission, source-adapter, or prepared-controller dependencies (`InvalidDependency`). Its new `test_ConstructorRejectsNoCodeImmutableDependencies` passes. The focused assurance suite passed 11/11. A complete deterministic Foundry run at candidate working-copy change `mwzuvskyzuon` (parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`) compiled 153 files and passed 267 tests across 25 suites, with no failures or skips. The two `GateE*DeploymentDerivedRealProof.t.sol` fixture suites were explicitly excluded because they require opt-in external manifests. The temporary SP1 source symlink was removed after the run; outputs and cache were kept under `/tmp`. Candidate assurance source SHA-256 `5dc887cfba52a85d2443994472c3868da60a1255529edabf0615f71fbe433c52`; test SHA-256 `c3c88a2106775b05692ba0b7f2bbb9ac46eea71c76afccdb64231abd45c089cb`. This closes the recorded no-code immutable-dependency liveness issue for this constructor in the candidate only. It does not prove code-bearing dependencies have intended identity, qualify the incomplete/missing dependency checkout, or rebuild the selected package artifacts. Candidate remains uncommitted; selected 0.2.0 release rows remain `IN_REVIEW`.

The same run included the PRF V1 lifecycle candidate: `OnchainShortfallReserveV1.t.sol` passed 18/18 and `ProductionProRataAllocatorV1.t.sol` passed 11/11. The new V1 cases confirm a funded-but-unactivated operation can be re-activated after the reserve clears its active-operation pointer, and can be cancelled or expired with exact allocator-to-reserve refund before activation. A later static deadline recheck found that funding and activation could still occur at/after the reservation deadline if the permissionless expiry transaction had not won the race. Candidate guards and two regression cases were added on 2026-11-27; the focused reserve suite then passed 20/20 with solc 0.8.33. Because this checkout lacks its SP1 submodule, the matching v6.1.0 verifier source was temporarily linked from the PRF workspace and removed after the run. This remains candidate-source evidence only; the selected 0.2.0 artifacts remain unchanged, and the PRF V1 profile still binds authority to the deployer and lacks usable admission-backed verifier configuration.

#### PRF 0.4.0 / 0.4.2 entitlement-assurance constructor candidate (2026-11-27)

The exact 0.4.0 and 0.4.2 entitlement-assurance source accepted nonzero
immutable `admission`, `sourceAdapter`, and `preparedController` addresses
without requiring code. An EOA or other no-code address could therefore be
permanently embedded and fail later at receipt, adapter, or prepared-operation
calls. Candidate fixes now reject no-code values for those three dependencies;
`governance` remains permitted to be an EOA or contract. Focused assurance
suites passed 11/11 (0.4.0) and 12/12 (0.4.2) with solc 0.8.33. The 0.4.0
workspace's JJ status reports its tracked OpenZeppelin subtree deleted, even
though a physical tree was present for the run; dependency source identity is
not independently qualified in this run. Candidate source/test hashes are
recorded in the review plan. These guards address no-code liveness only; they
do not pin code-bearing dependency identity or rebuild the selected artifacts.

The same candidate workspaces also hardened the immutable dependencies of
`SourceBoundProRataEntitlementRatificationControllerV1`: both versions now
require code at the prepared-controller, assurance, and reserve addresses.
Their focused controller suites passed 14/14 each with solc 0.8.33. The 0.4.0
run shares the noted OpenZeppelin dependency-source limitation. These
constructor checks prevent no-code deployment misconfiguration; they do not
pin code-bearing dependency identities or replace the required independent
review and artifact rebuild.

#### PRF 0.4.0 / 0.4.2 reserve controller-binding follow-up (2026-11-27)

The reserve's one-time `bindRatificationAuthority` boundary previously
accepted any nonzero address from the privileged application authority. Both
candidate versions now require a code-bearing controller whose `reserve`,
`assurance`, and `preparedController` getters point to this reserve and
code-bearing dependencies, then verify that the assurance and prepared
controller each point back to the controller with finalized/bound flags set.
The reserve test fixtures now build that reciprocal graph, reject an EOA and
an unrelated allocator contract, confirm second binding is rejected, and
invoke ratification through the controller wrapper. This rejects EOA and unrelated allocator targets and mitigates accidental
binding errors. It does not authenticate the controller implementation: a
deliberately deployed controller/assurance/prepared-controller trio can return
the expected reciprocal getters and flags while omitting the selected
assurance semantics. Binding remains restricted to the privileged
application authority, so this is not an unprivileged bypass; the candidate
still trusts that authority to select the intended reviewed controller. If
that authority or its address-selection process is in scope, independently pin
and check the expected controller identity.

The focused `OnchainShortfallReserveV2.t.sol` suite passed 14/14 in both
candidate workspaces with Foundry 1.7.1 / solc 0.8.33. The 0.4.0 workspace
reports `lib/openzeppelin-contracts/contracts` deleted in JJ while the physical
tree used by Forge existed, so its dependency provenance is not independently
qualified in this run. Candidate source/test SHA-256 values are 0.4.0
`e039ce512e504f5238da25b5faae92bc41d57df060c919dae35328badb4032ed` /
`76952860483ad1c5b33ea8dd28043bf884b30cd0610a13af7dc3576cc6e3f1c0`, and
0.4.2 `f91884cc10c7c50ec18a092236fc92e7b227543603c4f2967a9b47229762aa6e` /
`0c9780974994e35b7bbd7cd824477c3633c53b69bc9c7877247b69e719ab0482`.
These remain uncommitted source candidates; selected artifacts were not
rebuilt. Other release, runtime identity, deployment and readiness blockers
remain open.

#### PRF 0.4.2 guest identity locked rebuild (2026-11-27)

I rebuilt the selected source-bound entitlement guest from the exact
coprocessor source parent `18b477b6408f701cafb127072d327c3fc1c52819` using
`cargo +succinct prove build --locked -p
source-bound-entitlement-sp1-program`. The three fixture include paths in this
candidate checkout point to the checked-in vector; no guest logic or lockfile
was changed. The command compiled the locked SP1 6.3.1 dependency graph with
rustc `1.94.0-dev` and emitted an 866,672-byte ELF. Cargo.lock SHA-256 is
`acbd6d5c402eda027c91b0078353ee57a9bcad2df1ed5930b4f7b76e34aabe1a`;
ELF SHA-256 is
`4b1018cc999a6ca57fbabdc678d2b480c98f60e3746f5c382a8ffb5373d54b52`, matching
the prior identity-only build result. The recorded matching VKey is
`0x000580b44d23fa3c85b9b12eb682c55182749bde476f6631cfbd43f8b85449e4`.
Both differ from the selected profile's configured ELF
`0x636330de8e7af3485aba50bd3ca4b5e024cc4f977a2bf0f2c005f711e5ffacf8` and
VKey `0x00d90efa52d17e54670a4248f001e4da443a938f12c55d0d414c125ba68087b9`.
The host's cargo-prove reports build `8252c29` (2026-06-25), but no selected
source file pins cargo-prove and the checked-in Dockerfile is empty. The build
therefore confirms that the selected locked source under this available SP1
toolchain reproducibly yields the already-reported candidate ELF; it cannot
reconstruct the configured historical identity or authorize changing profile
pins. No proof was generated. The source candidate and selected artifact are
unchanged by this rebuild; guest identity selection, toolchain provenance and
profile qualification remain open.

#### Current PRF readiness validator refresh (2026-11-27)

Direct npm-script runs report: Base Entitlement profile integrity VALID,
deployment BLOCKED with 12 named readiness inputs; Base authority policy
VALID / BLOCKED; successor-fork plan structurally valid and local-only, with
`authorize-successor-configuration` as its first unimplemented prerequisite;
PRO-95 profile VALID / BLOCKED. No profile status changes follow from these
repository-input checks. They do not verify external approvals, selected
source/artifact identity, live Base state, or a deployable execution path.

#### PRF V1 reservation deadline guard follow-up (2026-11-27)

The current uncommitted candidate in
`/home/user/Code/.workspaces/prf-v2-assurance-scope-fix` guards funding and
activation against `block.timestamp >= reservationDeadline`, but its
`createAllocatorOperation` path was still callable after that deadline. I
added the same `ReservationDeadlinePassed` check there. This closes the
candidate's remaining post-deadline configuration path and keeps configuration,
funding, and activation consistent with a hard reservation deadline. The
candidate source hash is
`bae970eb6e34610181e715b036bfd90d712143bbc3daea2d30cdfe9e710d8857` at JJ
working-copy change `mwzuvsky`, parent
`88393ad637d5c927b95b7c8a96799cdedba8f5cb`. No tests or build were run after
this final guard. The patch remains uncommitted and unreleased; selected 0.2.0
artifacts and the local deployment profile remain unchanged. This does not
resolve the profile's unconfigured proof admission, deployer-bound reserve
authority, or source/artifact provenance blockers.

#### PRF V2 prepared-registration boundary recheck (2026-11-27)

At the current candidate source, `registerPrepared` is permissionless and
transitions a prepared operation from controller state `None` to `Prepared`.
It cannot consume assurance or move reserve funds: `ratifyAndFund` and
`cancelAndRefund` both require the separately bound `executionCaller`. Thus a
prior registration is a conditional dispatcher-liveness hazard, not an
unprivileged ratification bypass. A dispatcher that unconditionally calls
`registerPrepared` will revert if another caller registered first; the
profile's checked-in `local.edn` contains no `bindExecutionCaller` action or
selected dispatcher, so this remains an unresolved integration requirement,
with no executable selected route evidenced. Controller source SHA-256
`6201e41d521a545a95f10d1c19d68282b8580729b2f0a8238f84fecd325ba3e8` in the
uncommitted candidate parent `88393ad637d5c927b95b7c8a96799cdedba8f5cb`.
No tests were run for this static recheck.

#### PRF Base Circle USDC source-semantics recheck (2026-11-27)

The Base candidate's external asset is Circle Base Sepolia USDC, not an
implementation selected from the PRF package. I inspected Circle's exact
referenced release commit `fc85788bc7c23cefe3df1a757133048bfddadeaa` in the
official [`FiatTokenV1.sol`](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v1/FiatTokenV1.sol),
[`Blacklistable.sol`](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v1/Blacklistable.sol),
[`Pausable.sol`](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v1/Pausable.sol),
and [`FiatTokenV2_2.sol`](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/v2/FiatTokenV2_2.sol).
The selected `FiatTokenV2_2` inherits those transfer paths: `transfer` and
`transferFrom` revert while paused and reject a blacklisted sender, spender,
or recipient; `transferFrom` also consumes the allowance. This means a token
pause or an account-level blacklist can stop reserve funding or beneficiary
withdrawal even though the PRF contracts use exact balance-delta checks. The
proxy's separately recorded admin can replace the implementation through
[`AdminUpgradeabilityProxy.sol`](https://github.com/circlefin/stablecoin-evm/blob/fc85788bc7c23cefe3df1a757133048bfddadeaa/contracts/upgradeability/AdminUpgradeabilityProxy.sol), which
invalidates a prior source/runtime qualification until the implementation is
rechecked.

The candidate profile still does not identify an approved payer, all
beneficiaries, or their funding/allowances; it leaves Circle asset-use approval
and the selected implementation's full source/metadata equivalence unresolved.
The repository's 2026-11-26 role observation is newer than the profile's
embedded source-parity observation block, but confirms the same implementation
address/runtime hash and records no selected-actor funding. It is therefore
useful current-state evidence, not a qualification or approval. No new source
vulnerability is identified here; this remains an external-asset liveness and
upgrade-trust dependency. No tests or transactions were run.

#### Candidate regression and build verification follow-up (2026-11-27)

Candidate-only workspaces were used throughout; selected release source and
artifact rows were not changed or rebuilt.

For the PRF V1 lifecycle candidate at
`/home/user/Code/.workspaces/prf-v2-assurance-scope-fix`, I replaced the
no-code `ISP1Verifier(address(1))` in the reserve happy-path test with a
code-bearing test-only accept-all verifier and added a regression proving
`createAllocatorOperation` rejects at the reservation deadline while leaving
the operation Active, the allocator operation unset, and the reservation in
reserve custody. `forge test --match-path
test/OnchainShortfallReserveV1.t.sol` passed 21/21 under Foundry 1.7.1 and solc
0.8.33. The verifier stub exercises activation and claim plumbing only; it is
not cryptographic proof evidence. The candidate still does not change selected
PRF 0.2.0 or resolve its deployment-profile admission/authority/provenance
blockers.

For PRF 0.4.0 and 0.4.2 candidate workspaces, I reran targeted admission,
genesis/registry, assurance, ratification-controller, reserve, and allocator
suites. An initial ratification suite run in each workspace failed in setup:
the fixture bound reserve authority before finalizing the reciprocal
assurance-controller binding. I reordered those fixture calls and reran.
PRF 0.4.0 results: admission 22/22, assurance 10/10, ratification 14/14,
assurance V1 11/11, reserve 14/14, allocator 5/5, genesis/registry 11/11
(87 total including the additional V2 assurance suite). PRF 0.4.2
results: admission 23/23, assurance 12/12, ratification 14/14, reserve
14/14, allocator 5/5, genesis/registry 11/11 (79 total). Both candidates
include a regression rejecting a no-code verifier-registry adapter. The
dependency lockfiles pin SP1 contracts revision
`d3629729c3216eb51bd4859d027a8eb729399fa4`; the 0.4.0 workspace used the
matching local materialization via a symlink for its missing SP1 dependency.
Both lockfiles declare OpenZeppelin Contracts v5.7.0 at
`cab19933c33c2ad1d4c7a84864a3601dddfd16f3`. Forge could not read dependency
git revisions from the physical materialized trees, so the run could not
independently prove that all materialized dependency files match those lock
pins; the builds include dependency-revision warnings. The results therefore
qualify the declared lock inputs and local materializations only, not exact
dependency provenance. Full
`forge build` succeeded in both candidates with solc 0.8.33 (159.31 seconds
for 0.4.0; 260.27 seconds for 0.4.2), with existing lint/compiler warnings.
These are candidate builds, not release artifact rebuilds or provenance
qualification.

**Controller identity remains unresolved.** The candidate checks reject
no-code/wrong-shape wiring and require reciprocal reserve, assurance, and
prepared-controller getters plus finalized bindings. They do not authenticate
the implementation selected by the one-time application authority: an
intentionally self-consistent but unauthorized controller graph can satisfy
those checks. The candidate changes therefore mitigate accidental
misconfiguration only. Before selecting this route, the protocol owner must
either (a) explicitly accept the application authority as trusted to choose
the reviewed implementation and document its governance/key-custody controls,
or (b) specify an independently enforced expected identity (for example an
approved controller runtime/code identity or an approved deterministic
deployment address) and require a regression where a self-consistent
unauthorized graph is rejected. Until that decision and enforcement exist,
the V2 identity finding remains open and candidate code is not a closure.

The separate PRF 0.4.2 guest ELF/VKey decision also remains with the protocol
owner: the locked build identity differs from the profile's configured values.
Base approvals, selected runtime/proxy and actor qualification, admission and
registry bootstrap, execution-caller/dispatcher selection, and profile
readiness reasons remain production blockers. No candidate was committed or
promoted into a selected release by this verification.
