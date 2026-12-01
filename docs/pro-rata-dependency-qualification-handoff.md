# Protected pro-rata dependency qualification handoff

## Selected scope

Base Sepolia protected pro-rata successor profile:
`config/pro-rata-v2-entitlement/base-sepolia.profile.json`, chain ID 84532.
Its declared artifact release is PRF EVM deployables **0.4.0**, bundle root
`0x566c4d62b254af86a687116faa50614b301065d3eef1052b3985418be54eb0ff`, source
commit `353062b667e900b6735fea6fd7ef7a61fd5282e3`. The local successor
deployment plan uses a separate **0.4.2** candidate. PRO-95 V3's **0.4.3**
candidate is separate and out of scope. No release was selected or reconciled.

## Completed in Prompt 1

- Added a non-executable dependency inventory to the Base profile, covering its
  contract inventory, external USDC and Safe authority, plus relevant SP1 and
  Circle transitive dependencies.
- Validator checks completeness, duplicate IDs, source classification,
  artifact/runtime pins, package/version consistency and unresolved inputs.
- Base proof/schema identities are checked against Base's own declarations;
  they are not inherited from local 0.4.2 topology assertions.
- The profile remains blocked regardless of inventory integrity.

Changed files: `config/pro-rata-v2-entitlement/base-sepolia.profile.json`,
`src/validate/successor-entitlement-profile.ts`,
`test/successor-entitlement-profile.test.ts`.

## Repeat-session coverage and gaps

- Deployment identity is persisted in the existing deployment record; resume
  requires matching resolved spec hash and deployer. Completed deployments are
  rechecked against retained transaction/block/runtime evidence before reuse.
- External contracts and stage-output inputs are revalidated at deployment
  invocation. Cross-plan evidence authenticates producer plan, manifest,
  receipt and current chain contract state.
- Bootstrap/transition receipts are retained and read back; verified actions
  are skipped on resume, with special role-revocation actions handled
  idempotently. Independent plan verification replays retained PRF evidence and
  rechecks manifest/runtime/verifier closure.
- A verification report is an attempt artifact, but there is no shared
  per-dependency qualification attempt record yet. Current external observations
  are overwritten into the deployment record on resume, so historical failed
  or superseded external qualification attempts are not preserved there.
- Mutable dependencies are observed at a fresh block when deployment/resume is
  invoked, but no Base pro-rata pre-capital recheck exists. Funding balance and
  allowance, token pause/implementation, selected Safe state and active
  verifier/configuration must be rechecked at that later operational gate.
- Safe and USDC are not yet bound into an executable Base plan, so the existing
  mechanisms cannot provide Base-specific resume qualification evidence.

No new tests or execution logic were added for this addendum. Existing focused
resume, stage-output, manifest, live-verification and PRF evidence tests remain
the baseline; later increments should add attempt-history and changed-external-
state-on-resume cases only when implementing those qualification records/gates.

## Outstanding blockers

Safe address/policy/approval; Base release and proof compatibility decision;
Base staged deployment/profile; complete USDC proxy implementation source
parity and capability qualification; deployed PRF/SP1 runtime and positive/
negative proof behavior; capital-operation funding/allowance and recipients;
pre-capital mutable dependency recheck. No Base deployment or funding has been
performed. Continue from this file and the profile's `dependencyInventory`,
not conversational assumptions.

## Integrity fixes and Luna handoff (2026-11-03)

Resolved: runtime hashes now use decoded EVM bytes; failed dry runs do not
write deployment records; failure capture cannot overwrite an existing record
without resume; lost/unavailable canonicality blocks every observation decision;
the observer accepts PLAN only; evaluator enforces declaration identity predicates
and requires pinned-block freshness context. Mutable identity mismatch is now
INCOMPATIBLE: CHANGED requires an accepted baseline comparison, still pending.
Generated evaluation inputs are retained in new bundles for inspection.

The two existing `observations/base-pro-rata-dependency-qualification-v1*.json`
files retain historical raw reads but contain INCORRECT derived runtime hashes
and decisions. Do not use those decisions as qualification or change evidence.
Independent byte hashing of the live file's raw proxy and implementation code
matches the profile pins. The prior claim of an actual USDC code change was false.
Preserve these files as negative implementation evidence; generate a new bundle
with the corrected observer for current qualification work.

Luna: complete Safe/SP1/PRF adapters; explicit dependency closure and approved
operation policies; strict inventory completeness/transitive checks; accepted
baseline comparison and scoped invalidation; partial-read/error retention;
independent bundle replay; network confirmation and source comparison. Review
record attempt identity/history integration and add CLI failure-path integration
tests. No Base release/Safe/authority/funding selections have been approved.
Validation for this fix: typecheck; 14 evaluator/observer/record tests pass.

## DQI-2E operation policy implementation (2026-11-05)

Added `src/deployment/operation-policies.ts` and focused tests. The eight
operation policies derive logical IDs and contract closure from the Base
profile inventory; the profile now declares the USDC implementation/checker
edges and the PRF authority-adapter to Safe edge. A canonical policy-set root
is pinned in `operationPolicyTrust`, bound to Base chain 84532, release 0.4.0,
unresolved dependency IDs and the approved authority-root set (currently
empty). The profile validator rebuilds and checks that root. The evaluator only
accepts a validated, deeply immutable policy set and explicitly blocks
unresolved dependencies.

The coverage matrix separates direct, transitive and contract-enforcement
dependencies. Beneficiary withdrawal uses the allocator and token operation
path; depositor withdrawal uses the reserve and token path. Neither inherits
Safe or SP1 invalidation. Both remain subject to their contract code and token
qualification. Synthetic fully qualified tests are not live Base evidence.

Validation: operation-policy and successor-profile tests, 21 passed;
typecheck passed; Base profile validation reports integrity valid and readiness
BLOCKED. A full suite run reported 409 passed and 3 failures in unrelated
error-code coverage and successor-plan assertions; retain those as repository
follow-up rather than treating them as DQI-2E failures.

Remaining before DQI-2F: wire accepted DQI-2D qualification/invalidation and
PRF-verified approval records into the operation gate; review zero-block
freshness and Base 0.4.0 contract-level withdrawal behavior against source or
executable release fixtures; add the final combined integration evidence.
Base has no trusted approval authority roots, selected Safe or live operation
authorization. Do not enable deployment, funding or activation.

## DQI-2A Safe read-only adapter (2026-11-05)

Added `src/deployment/safe-observer.ts` and integrated selected Safe observations
into the Base observer. Reads are pinned by EIP-1898 block hash. The adapter
checks proxy code and `masterCopy`, singleton code and `VERSION`, owners and
threshold, complete `getModulesPaginated` enumeration, and guard/fallback
storage. It supports Safe 1.3+ only and fails closed on unsupported versions,
incomplete pagination, malformed storage words, missing code or invalid
threshold. This version gate matters because current Safe implementations do
not expose `getGuard` publicly; the guard and fallback values use versioned
SafeStorage slots. See the [Safe proxy](https://github.com/safe-fndn/safe-smart-account/blob/main/contracts/proxies/SafeProxy.sol),
[GuardManager](https://github.com/safe-fndn/safe-smart-account/blob/main/contracts/base/GuardManager.sol),
and [SafeStorage](https://github.com/safe-fndn/safe-smart-account/blob/main/contracts/libraries/SafeStorage.sol)
sources.

Fixture tests cover 101 paginated modules, authority observations, wrong
singleton identity through qualification, unsupported version, missing code,
bad threshold, failed storage reads and inconsistent pagination. The Base
profile still has no selected Safe; these are adapter tests, not live
qualification. Signer independence and a positive/negative Safe execution
capability test remain unqualified and must not be inferred from owner count.

## DQI-2B SP1 read-only adapter (2026-11-05)

Added `src/deployment/sp1-observer.ts` with pinned-block observation for (1) a
direct SP1 verifier's runtime code, `VERSION`, `VERIFIER_HASH` and `VK_ROOT`,
and (2) an explicitly selected SP1 gateway route's verifier, frozen flag,
verifier runtime and selector/hash agreement. Integrated the direct verifier
adapter into `base-pro-rata-observer.ts` for selected `SP1VerifierGroth16`
inventory entries. No gateway address or proof selector was inferred or added:
the Base profile selects a direct `SP1VerifierGroth16` deployable, currently
unresolved pending deployment, and has no selected gateway route.

Fixture tests in `test/sp1-observer.test.ts` cover pinned direct-verifier reads,
successful and frozen routes, selector mismatch, missing gateway/verifier code,
unconfigured route and malformed selector. Combined focused Safe/SP1/Base
observer run: 10 tests passed; typecheck passed. Base profile validation reports
integrity valid and deployment BLOCKED. These are adapter tests, not live Base
qualification or proof-behavior tests. Positive/negative release proof tests,
gateway qualification if a gateway is ever selected, and live verifier runtime
observation remain outstanding.

## DQI-2C PRF contract graph observation (2026-11-05)

Added `src/deployment/prf-graph-observer.ts` and wired selected Base `deploy`
inventory nodes through it. It records raw code, Keccak and SHA-256 runtime
identities against the inventory pin and reads explicitly declared zero-argument
address getters at the same EIP-1898 block hash. Observations retain expected
and observed edge addresses and do not collapse missing edge bindings into a
pass. The observer derives required edge IDs from the profile's selected
0.4.0 `contracts[].dependsOn` composition and maps them to canonical inventory
IDs; unresolved release references remain explicit. It does not infer getter
names or target addresses.

Fixture tests cover matching and mismatched references, missing code, unsupported
getter signatures and missing edge bindings. Base observer integration confirms
a selected PRF node with an unbound declared edge is blocked by the evaluator.
Focused typecheck and PRF/Base observer tests passed (8 tests). No PRF contract
is deployed or selected at Base, and the current profile has no artifact-validated
getter binding declarations; therefore this is implementation coverage only.
Before any selected PRF graph can qualify, getter bindings must be derived and
validated against the pinned 0.4.0 artifacts, and the deployed addresses and
runtime observations must exist. End-to-end contract reference compatibility
and deployment-derived immutable checks remain outstanding.

## DQI-2D accepted-baseline trust hardening (2026-11-05)

Extended `dependency-invalidation.ts` so an accepted baseline binds an explicit
authority root and its acceptance evidence. Baseline verification checks the
trusted policy root, authority allowlist, observation identity, material-property
scope and a PRF acceptance-evidence verification callback before comparison.
Comparison now distinguishes `UNRESOLVED`, `INCOMPATIBLE`, `CHANGED`,
`UNAVAILABLE` and `STALE`, detects an accepted baseline that is no longer
canonical, and emits content-addressed immutable result records with scoped
operations. Identical material state at later blocks remains unchanged.

Focused tests cover authority/policy trust failure, failed acceptance evidence,
identity changes, stale reads, current and baseline canonicality, deterministic
record roots, and operation scopes. Typecheck and 24 DQI-2D/E plus observer tests
passed. The PRF evidence adapter still must supply the acceptance verification
callback from independently trusted configuration. DQI-2E must consume only
verified immutable qualification/invalidation records; its current gate still
needs that trust-bound integration. No Base baseline has been approved.

## DQI-2E evidence-gated operation policies (2026-11-05)

Aligned observer and operation-policy qualification roots through
`base-dependency-policy.ts`. Policies now derive from canonical inventory pins,
release root, declared required capabilities and the selected contract graph.
The inventory explicitly carries the existing Circle proxy/implementation/
library pins and token capability requirement; the profile validator checks
those values against the original token identity. The generated policy-set root
was recomputed (`0xa6d4c3121cc6b269cc64408f9b1b2362ff05ad0f9f587d09c8d3607b4c0bf729`);
no release or code identity pins changed.

The operation gate now requires an injected trusted PRF evidence verifier for
qualification, invalidation and approval records. It validates canonical record
roots and returns the exact verified evidence roots used in the gate decision.
Missing or rejected evidence blocks. Funding and activation approvals remain
separate and bind chain, release, deployment and session; resume re-evaluates
the pending operation and commits its reconciliation state. The evaluator
consumes records only and performs no chain reads. Coverage output includes
evidence, freshness, invalidation scope, approvals, identity bindings, contract
enforcement dependencies and the off-chain/direct-call boundary.

Focused operation-policy and Base-observer tests: 19 passed; typecheck and Base
profile validation passed. The profile remains integrity-valid and BLOCKED. A
concrete PRF adapter that invokes an approved operation-authorization verifier
is not present in this repository/workspace; until it supplies the trust
callback and approved authority roots, no operation can be authorized. There
are no accepted Base dependency baselines or live Base qualification records.
PRF approval integration and DQI-2F combined evidence remain outstanding.

## DQI-2F deterministic integration qualification (2026-11-05)

Added `src/deployment/pro-rata-operation-qualification.ts`. It replays and
validates the retained Base observer bundle, binds DQI-2D comparison records to
their exact observation roots, policy roots and operation scopes, then passes
the immutable records to the DQI-2E gate. The resulting content-addressed report
retains the observation bundle, comparison, invalidation, approval and policy
roots used. It performs no RPC reads or transaction actions. Bundle verification
now rejects duplicate dependency IDs and observation/evaluation substitution,
even if the bundle commitment is recomputed.

Fixture integration tests cover a synthetic allow with qualified dependencies,
accepted baseline comparisons and operation-specific approval; separate funding
versus activation authorization; stale evidence; untrusted evidence; substituted
bundle/observation roots; release mismatch; and the real Base policy set remaining
blocked when qualifications and approvals are missing. Typecheck, profile
validation and focused DQI-2D/E/F plus observer tests passed (27 tests in the
latest focused run). Synthetic allow is test-only and is not live qualification.

DQI-2F still lacks a concrete PRF adapter for accepted operation-approval and
baseline evidence in this repository. Base has zero trusted approval authority
roots, no accepted dependency baselines, no selected Safe, and no deployed PRF or
SP1 contracts. Therefore live observation may be retained, but technical
qualification and every privileged operation remain blocked. This integration
does not enforce policy against direct permissionless contract calls.

## Pinned PRF reference binding completion (2026-11-05)

The Base inventory now declares explicit PRF address-reference getters for the
selected `0.4.0` contract graph. Profile validation loads the ABIs from the
profile's pinned bundle and rejects unknown dependency IDs, non-edges, duplicate
targets, missing/ambiguous getters and getters that do not return one address.
The read-only graph observer retains the declared getter set in its observation
and requires it to match the qualification policy before reading selected
addresses. The policy root commits to both dependency IDs and getter signatures;
the observer separately records expected and observed target addresses.

The Base policy-set commitment is now
`0xbefb21d2ba52c31fc7f5c9f2d4a9c5c44cb91e9bb745c922059c9327b5cf479a` for the
current graph. This is a policy definition commitment, not a trust approval or
deployment authorization. The prior `0xa6d4...` value is superseded because the
inventory and policy definition now include the expanded graph and reference
requirements. Release `0.4.0` and its artifact pins remain unchanged; Base
contract addresses and authority selections remain unresolved.

Focused validation covers wrong or undeclared getter bindings against pinned
ABIs and graph-observer reference mismatches. Base profile integrity validates,
while deployment remains BLOCKED. No live PRF/Safe/SP1 contract qualification
was created by this change.

## DQI-2F block consistency and DQI-2D freshness hardening (2026-11-05)

Offline observation-bundle replay now requires every observation to match the
bundle's claimed chain, network, block number and block hash. This prevents the
operation integration from assigning the bundle block's freshness to an
observation made at another block, even when a substituted bundle is
recommitted. Replay comparisons use canonical JSON. A deterministic regression
test reconstructs the decision and bundle commitment for a mixed-block bundle
and confirms the integration rejects it.

Accepted-baseline comparison now requires an explicit current block and maximum
observation age. Omitting the freshness policy produces `UNRESOLVED` with
`BASELINE_FRESHNESS_POLICY_MISSING`, not a passing comparison. Focused DQI-2D/F
tests, typecheck, Base profile validation and diff checks pass. The profile
remains integrity-valid and BLOCKED; fixture evidence is not live qualification.

## Operation-gate withdrawal scope audit (2026-11-05)

Checked the pinned PRF source commit recorded by the profile
(`353062b667e900b6735fea6fd7ef7a61fd5282e3`), rather than relying on current
unreleased source. `ProductionProRataAllocatorV2.withdraw` reads
`proofModeSource.currentEntitlementProofMode()` before enforcing the claim proof,
so `BENEFICIARY_WITHDRAW` now includes the selected `SewConfigurationExecutor`
alongside allocator and token. Its invalidation scope still excludes the Safe
authority and SP1 verifier: the deployed claim checks an allocation proof
according to the live mode and does not call SP1.

Pinned `cancelAndRefundEntitlement` flows through the ratification controller,
reserve and allocator. `DEPOSITOR_WITHDRAW` now includes those nodes and token,
and requires its own `depositor-refund-operation-approval`; it cannot inherit
funding or activation approval. This scope does not add Safe or SP1 invalidations.
The bound `executionCaller` remains an unresolved post-deployment authority
selection; Base cannot qualify or authorize this route before it is selected and
observed. No address was inferred. The current policy-set root is
`0xbf26b4f2190c5b78d6c76e1058448700628688eb296515d9a19b1f7abd9c91ff`.

Focused operation/profile/integration tests (29), typecheck and profile
validation pass. Synthetic positive cases are evaluator tests only; Base remains
blocked.

## Resume gate evidence hardening (2026-11-05)

`RESUME` no longer treats the caller-supplied `receiptsReconciled` boolean as
evidence. It requires an immutable `operation-resume-reconciliation.v1` record
with the pending operation, chain/release/deployment/session identity, canonical
block identity, transaction evidence roots, state evidence root, disposition,
and exact next action. Its commitment is verified and the trusted PRF evidence
adapter must accept it. The record must be from the current block under the
versioned `RESUME` freshness policy. Already-complete, ambiguous, reorged,
noncanonical, stale, substituted or unverified records block. A valid record
does not authorize the pending operation: the evaluator re-runs that operation's
full dependency and approval gate.

The current operation policy-set root is
`0xd1c81095cf1287ba84ce7dba30730759722f56d7688aae44ce3eda435a6c02a6`.
Focused operation, integration and profile tests (30), typecheck and Base
profile validation pass. This is a DQI gate interface, not a Base resume runner:
the Base profile still records that staged genesis/governance output
reconciliation is not implemented. No deployment or transaction action was
performed; Base remains BLOCKED.

## Refund execution-caller observation (2026-11-05)

The selected-release source confirms that `bindExecutionCaller` is a separate,
one-time governance action and that `ratifyAndFund`, `activateEntitlement` and
`cancelAndRefundEntitlement` require the bound caller. The PRF graph observer
now reads `executionCaller()` and `executionCallerBound()` at the pinned block,
checks code at the bound address, and only satisfies
`executionCallerMatchesApprovedPlan` when the profile supplies the exact
approved expected address. The Base ratification-controller inventory requires
this capability, and the profile validator requires the caller selection to
remain an explicit readiness blocker. The read-only observer test proves a
bound but unselected caller is reported and does not qualify.

This does not select or approve a caller, verify a live governance transaction,
or connect the resume evidence schema to a Base execution runner. Those remain
outstanding. The `DEPLOY` policy was corrected to qualify selected external
prerequisites and the pinned release before any deployment, rather than
requiring contracts that have not yet been deployed to already have runtime
qualification. The current policy-set root includes this pre-deployment closure
and the new caller qualification requirement. Full focused DQI tests (52),
typecheck, Base profile validation and diff checks pass; tests are fixture-backed,
not live Base qualification.

## Remaining completion plan

This plan separates DQI implementation completion from Base deployment
readiness. The Base profile remains non-executable and BLOCKED throughout.
DQI-2A through DQI-2E now have implementation in the workspace. DQI-2F has a
combined replay implementation, a standalone replay command and a real retained
Base-bundle deterministic replay test. Remaining DQI-2F acceptance is the
clean-checkout handoff audit plus resolving or explicitly carrying the PRF
`hash-linked` bundle-verifier limitation; this does not affect the deterministic
replay result but limits the strength of PRF bundle-level assurance.

### 1. Close DQI-2F independent replay acceptance

- Run the replay from a clean protocol-deployments checkout using only retained
  profile, corrected observation bundle, policy definitions, DQI-2D baseline /
  invalidation records, and DQI-2E gate evidence. Do not rely on in-memory
  callbacks or conversational state.
- Independently recompute every canonical root and final decision; compare the
  output to the retained report. Reject mixed-block, wrong-policy, wrong-scope,
  noncanonical, stale and superseded inputs with exact reason codes.
- Exercise both deterministic synthetic allow and Base blocked paths. Label
  fixture replay separately from live chain qualification.
- Verify all authority checks use roots configured outside the evidence being
  checked. Keep Base authority roots empty; fixture authorities must be clearly
  test-only.
- Resolve or explicitly retain the PRF `hash-linked` limitation. Do not present
  individual valid signatures as proof that the whole bundle is
  `fully-verified`.

**Exit:** clean-checkout replay reproduces the same commitments and decisions;
all evidence sources and trust roots are explicit; Base remains BLOCKED.

### 2. Finish DQI-2A through DQI-2C adapter acceptance

- Complete the remaining review of provider-specific pins and failure semantics,
  particularly Circle's account-specific blacklist and transfer behavior checks
  and whether the selected release needs a gateway route beyond the direct SP1
  verifier.
- Keep unselected live dependencies unresolved; local fixture code, addresses
  and observations are test-only.
- Confirm repeated unchanged observations do not create false invalidations
  and post-observation reorg checks supersede only affected operation scopes.

**Exit:** each adapter has substantive positive and negative executable tests;
implementation coverage is reported separately from live Base qualification.

### 3. Implement execution-side resume reconciliation

- Connect the existing resume evidence record to deployment receipts and
  read-only transaction/state inspection. Reconstruct session, pending
  operation, nonce/transaction identity and expected state from retained
  records.
- Reconcile mined, dropped, replaced, unknown-outcome and reorganized
  transactions before proposing a next action. Never blindly retry a
  non-idempotent action or repeat a successful deployment/governance operation.
- Re-run the pending operation's DQI-2E gate after reconciliation; reconciliation
  evidence must not become operation authorization.
- Keep this work read-only for Base and preserve append-only prior receipts.

**Exit:** interruption/resume behavior is idempotent under deterministic local
chain tests, including ambiguous outcomes and reorgs; no Base transaction is
sent.

### 4. Run the integrated DQI acceptance suite and retain handoff

- Run typecheck, focused DQI-2A..F tests, Base profile validation and diff
  checks. Include exact commands, result counts, evidence roots and known test
  limitations in this handoff.
- Generate the final operation/dependency matrix from the same validated policy
  set used by replay. Check withdrawal rows against selected deployed contract
  behavior and clearly identify on-chain versus off-chain enforcement.
- Confirm old observation bundles and findings remain immutable, with explicit
  supersession records where corrected evidence applies.

**Exit:** DQI implementation status is auditable and reproducible by another
session; no claim of live qualification or deployment readiness is made.

### 5. Keep external decisions and live qualification separate

The following are unresolved user/governance/release inputs, not implementation
defaults. Do not choose them as part of DQI completion:

- Safe address, owner/threshold configuration, approval authority roots, and
  PRF execution caller.
- A coherent release/proof/schema decision among Base `0.4.0`, local successor
  `0.4.2` and PRO-95 `0.4.3`; preserve their distinct identities.
- SP1 gateway, proof selector, verifier route, VKey and schema.
- Final USDC source/provenance and capability policy. The corrected
  block-53979368 proxy and implementation hashes match current pins; the earlier
  mismatch is superseded evidence.
- Recipients, limits, funding source and distinct operation authorities for
  funding and activation.

Only after these inputs are explicitly approved should a separate read-only
Base qualification effort observe selected dependencies at a pinned canonical
Base Sepolia block, obtain independent cross-checks/finality evidence, and
re-evaluate the operation gates. Any still-unresolved input remains an explicit
blocker. No deployment, signing, funding or activation is part of this plan.

## Completion plan progress (2026-11-05)

Plan item 1 is complete for this increment: coverage generation accepts only
the deeply validated policy set consumed by the operation gate, and the matrix
commits to that policy-set root and each operation's policy root. Focused tests
exercise missing dependencies, missing operation approvals, stale and
noncanonical evidence, and identity mismatches across all eight operations;
they also check Safe/SP1 invalidation scope and withdrawal isolation, plus
RESUME's pending-operation recheck. The focused operation/profile tests pass
(29 tests), typecheck passes, and profile validation remains integrity-valid /
BLOCKED.

Plan item 2 interface discovery and the first adapter implementation are
complete, with the trust-boundary limitation detailed below. DQI-2F replay
exists and has fixture tests; the next work is independent clean-checkout
replay acceptance, adapter acceptance audit, and execution-side resume
reconciliation, in that order. External selections and live Base qualification
remain separate and are not prerequisites to completing the offline DQI code.

## DQI-2F standalone replay increment (2026-11-05)

Added `src/deployment/operation-replay-package.ts` and
`src/cli/verify-pro-rata-operation-qualification.ts`, exposed as
`npm run verify:pro-rata-operation-qualification`. The command accepts a
content-addressed replay package containing the retained observation bundle,
baseline comparisons, invalidations, approvals, operation and session identity.
It rebuilds the operation policy set from the selected profile and checks its
pinned policy root rather than accepting policy definitions from the package.

PRF verifier trust and evidence-bundle references come from a separate strict
trust file. The caller must provide that file's expected root through the
`--trusted-root` argument; the output retains this root. Bundle paths resolve
relative to the trust file. Duplicate evidence mappings, tampered package
content, profile mismatch and trust-root mismatch fail closed. The command
recomputes the DQI decision and writes an immutable report with `wx`; it does
not read RPC or execute transactions.

`test/operation-replay-package.test.ts` covers package commitment tampering,
external trust-root binding, duplicate evidence mappings, and an end-to-end
replay of the corrected retained Base observation bundle. With the clean pinned
PRF test checkout, running the replay twice produced byte-identical reports
and the expected `BLOCK` with unresolved dependencies and missing operation
approval. Typecheck passed; focused operation-policy, integration-replay and
package tests passed (27); Base profile integrity remains VALID / BLOCKED; and
`git diff --check` passed. This establishes deterministic evidence replay, not
new canonicality/finality evidence and not live qualification. The test uses a
clean pinned PRF source checkout but the current protocol-deployments worktree;
a clean-checkout replay remains on the acceptance list. No Base authority,
dependency selection, release pin or readiness state changed.

## DQI-2A..2C local EVM adapter coverage (2026-11-05)

Added a Foundry fixture project under `test/fixtures/dqi-circle-proxy/` and
`test/dependency-adapters-local-evm.test.ts`. The test compiles fixtures and
uses a local Anvil chain with the production `RpcTransport` and pinned
block-hash reads. It demonstrates Circle-style `implementation()` discovery
and `admin()` upgrade-authority discovery when those pointers are held in
ordinary slots (not ERC-1967), plus the delegated token control roles. It also
exercises Safe-style singleton/version and authority reads with 101 paginated
modules plus guard and fallback storage, an EVM `routes(bytes4)` route that
changes to frozen, and a PRF reference getter whose target matches the expected
release edge.

These are interface and storage behavior fixtures, not the production Safe,
Circle, SP1 or PRF contracts. They strengthen adapter execution coverage but do
not qualify any selected Base deployment. None of the corresponding live Safe,
gateway or PRF addresses are selected in the Base profile. The local `prf-evm`
SP1 source confirms the gateway route key and proof prefix use the first four
bytes of `VERIFIER_HASH()`; the selected Base profile still has no gateway or
route selection, and deployed verifier behavior remains an unresolved release
qualification.

The local-EVM adapter tests passed (2); the focused DQI/adapter suite passed
(55 tests); typecheck and Base profile validation passed. Circle's `admin()`
and delegated `owner`, `masterMinter`, `pauser`, `blacklister` and `rescuer`
observations are retained, but no observed authority is thereby approved.
Remaining adapter review is account-specific blacklist and transfer behavior,
and whether the Base release's direct verifier path requires any additional
gateway dependency. Fixture observations are not live Base evidence.

## DQI to PRF evidence adapter progress (2026-11-05)

Added `src/deployment/prf-evidence-adapter.ts` and
`scripts/verify-prf-attestation-bundle.clj`. The TypeScript adapter requires an
exact, clean PRF source commit; one or more externally trusted attestor-registry
hashes; separately configured evidence attestors and operation-authority-root
to-attestor bindings; and a trusted evidence-store resolver from DQI record root
to retained PRF bundle. It rejects missing/untrusted registries, invalid bundle
roots, bad DQI record commitments, identity mismatches, unsigned/invalid
attestations, wrong purpose/subject, wrong claim result and unapproved
attestors. It supports qualification, invalidation, operation-approval and
resume-reconciliation records. Gate decisions now retain the exact PRF bundle
root, attestation ID, attestor, verifier commit, and verification mode.

The PRF verifier reports the current PRF-format fixture bundles as
`hash-linked`, not `fully-verified`, because its generic object-integrity check
hashes attestation objects under a different domain from their own attestation
content hashes. The adapter does not treat `valid?` as bundle assurance or claim
full verification. It requires a valid manifest root, externally trusted
registry, valid bundle, and PRF's individual attestation-integrity and
cryptographic-signature checks; it accepts only the known hash-linked container
case where every object-hash mismatch is the exact selected attestation whose
content and signature independently pass. This status and the adapter mode
`prf-attestation-record.v1` are retained in the gate decision. Other warnings,
unknown object mismatches, invalid bundles and all other incomplete statuses
block.

Added signed synthetic PRF fixtures and an opt-in integration test. Run it with
`PRF_DQI_TEST_REPOSITORY=<clean-PRF-checkout>`; the checkout must be at pinned
commit `01570a2cf6ae78b49b7379d14a5ac636ae6530c2` and have Clojure CLI available.
It verifies all four evidence kinds, authority mapping, registry rejection,
record-root binding, scope binding and attestor rejection. The fixture is local
test evidence, not an approved Base authority or live Base qualification.
Validation with the clean detached PRF test checkout: PRF adapter tests (4),
operation-policy tests (18) and typecheck pass. Base remains integrity-valid /
BLOCKED; its trusted authority roots remain empty. PRF bundle hash-linked
behavior remains a PRF-side limitation and no PRF source file was changed.

## PRF evidence interface survey (2026-11-05)

The PRF source tree provides reusable generic evidence primitives:

- `resolver-sim.evidence.attestation-signature/verify-attestation-signature`
  verifies an attestation signature against an externally supplied trusted
  attestor registry and checks key status/validity at signing time.
- `resolver-sim.evidence.attestation-bundle/verify-attestation-bundle` checks
  bundle/object/attestation integrity, registry trust, and signatures. Its
  documented consumer contract requires `:verified?`, not merely `:valid?`.
- `resolver-sim.assurance.three-member-authority` evaluates the separate PRF
  researcher ratification authority model; a Safe 2-of-3 threshold cannot stand
  in for it.

These APIs are generic and do not define or validate the protocol deployment's
DQI qualification, invalidation, operation approval or resume schemas. The
quorum helper also explicitly does not perform cryptographic signature
verification by itself; the bundle signature path or direct signature verifier
must be used with external trust configuration. No ready-made, versioned
deployment operation-authorization adapter/CLI is exposed to this repository.

The adapter described above reuses these APIs and explicitly distinguishes a
verified individual attestation from a fully verified bundle. The PRF-side
object-hash mismatch remains unresolved; no PRF source code was changed. Base
has no trusted approval roots, so no Base operation approval can pass even
though the adapter is implemented and fixture-tested.

## Read-only resume reconciliation completion increment (2026-11-05)

Added `src/deployment/resume-reconciliation.ts` as a read-only bridge from the
append-only deployment journal to the DQI `RESUME` evidence record. The pinned
plan must now supply the full contract and bootstrap inventories, the exact
expected completed subsets, expected execution-spec hash, and state-check root.
The reconciler rejects journal/plan set mismatches, unverified prior outputs,
unknown next actions, wrong chain/deployment/spec identity, mismatched signed
transaction hashes/calls, uncertain receipts/nonces, failed block-pinned state
checks and noncanonical observations. It signs, broadcasts and mutates nothing.
The reconciler also fails closed when a journal transaction lacks its exact
signed intent; a mined receipt alone cannot establish what was authorized. A
missing head block produces an immutable `unavailable` result with no fabricated
block identity, and the resume gate rejects that result.

The `RESUME` policy now re-evaluates the pending operation gate for both
`safe-to-continue` and `already-complete` reconciliation results. Thus a
reconciliation cannot bypass a currently failed funding or activation gate.
Deployment records now retain a stable `sessionId` distinct from `deploymentId`.
Resume refuses historical records without that session binding, and the
reconciler compares the requested session to the stored value.
Focused tests cover deterministic partial continuation, plan/journal mismatch,
unsupported EIP-1898 state read, unavailable head observation without a
fabricated block identity, reorganization and wrong chain/unknown action; an
operation-policy regression checks that an invalidated pending operation blocks
even an `already-complete` resume.

Validation: `npm run typecheck` passed; the initial focused run passed (3 files,
29 tests). After signed-intent and unavailable-head hardening,
`npm run typecheck && npx vitest run test/resume-reconciliation.test.ts
test/operation-policies.test.ts` passed (2 files, 25 tests).
These are deterministic fake-transport tests, not live Base or real-EVM resume
qualification. A runner integration must still provide trusted plan-derived
expectations and retain/verify the resulting record; Base remains blocked.

Added `src/cli/reconcile-deployment-resume.ts` and the
`reconcile:deployment-resume-readonly` command. It requires a plan-bound
expectations file plus a separately supplied trusted root, validates the
execution-spec/session bindings, reads only through `RpcTransport`, and writes
a new reconciliation report without modifying the deployment record. The
expectations root prevents accidental substitution only when the supplied root
is independently pinned; the command itself does not establish authority.
Anvil integration tests verify block-pinned state checks and reject a forged
expectations root before writing output. New deployment records get a stable
session ID; resume rejects historical records without one rather than assigning
a fresh session to old transactions.

Validation after CLI/session integration: typecheck passed and focused record,
operation policy and resume tests passed (4 files, 34 tests, including a local
Anvil CLI run). The complete DQI suite and Base profile validator should be run
again after this latest integration change.

The final broad command before the read-only resume CLI/session integration
passed `npm run typecheck`, the DQI suite (12 files, 66 tests, including PRF
evidence integration and local EVM fixtures), Base profile validation
(`integrity: VALID`, deployment `BLOCKED` with 12 readiness blockers), and
`git diff --check`.

The independent replay test was also rerun from an isolated copy at
`/tmp/protocol-deployments-dqi-replay`, using the copied profile, retained
corrected observation bundle, replay code and external PRF test checkout. It
passed (4 tests), including two byte-identical reports and a BLOCK result. This
is an isolated workspace replay, not a release checkout or live-chain
requalification.

## Circle account blacklist observation increment (2026-11-05)

Extended `circle-usdc-observer.ts` with optional, explicit account-specific
`isBlacklisted(address)` reads at the same EIP-1898 block hash as proxy,
implementation, role and metadata observations. Selected account addresses and
raw/decoded results are retained. If no account is supplied, the observation
explicitly reports `blacklistSelectionResolved: false`; it does not infer that
the payer or beneficiaries are clear. The read-only CLI accepts repeated
`--usdc-account <address>` arguments for an operator-selected observation. It
does not change profile pins or readiness.

The Circle-like local EVM fixture exercises the delegated blacklist getter
against a selected blacklisted account. Typecheck and the focused local EVM,
observer, policy and resume tests passed (4 files, 34 tests). This proves the
adapter path only; no Base payer or beneficiary was selected or live-checked.

After adding read-only resume CLI integration and record session binding, the
final focused DQI run passed typecheck, 14 test files / 80 tests (including the
local Anvil resume CLI test and PRF evidence integration), Base profile
validation (`integrity: VALID`, deployment `BLOCKED` with 12 readiness
blockers), and `git diff --check`.

The transaction reconciliation suite now also exercises signed fixture bytes,
canonical receipt acceptance, same-call replacement receipts, conflicting
nonce replacement, consumed nonce without visible transaction, mismatched
receipt transaction hash, unavailable receipt-block read, and receipt
reorganization. Results are local deterministic evidence; no public transaction
was signed or submitted.

## DQI-2E PRF evidence gate hardening (2026-11-05)

The operation gate and PRF adapter now accept only PRF evidence bundles whose
verifier reports `fully-verified`; `hash-linked` is rejected. Corrected the
operation-policy test that had incorrectly expected a `hash-linked` PRF
reference to satisfy a FUND gate. The positive synthetic gate reference now
uses `fully-verified`, and the focused negative case asserts that a
`hash-linked` reference produces `QUALIFICATION_EVIDENCE_UNVERIFIED`. Split the
malformed commit-pin test from the integration test that checks a valid-shaped
wrong pin against an available clean PRF checkout.

The PRF-side cause was reproduced: persisted attestation objects were checked
using the generic evidence-record projection instead of the registered
attestation-record projection, and a fully passing attestation integrity set
was marked warning. Targeted fixes and a regression test are present in the PRF
workspace files `src/resolver_sim/evidence/attestation_bundle.clj` and
`test/resolver_sim/evidence/attestation_bundle_test.clj`. The PRF target test
passed (36 tests, 85 assertions, 0 failures/errors). A disposable clean PRF
checkout at candidate commit
`b381ec0aab3b2429efc956a81640b03e75810e84` verifies the retained signed DQI
bundle as `fully-verified`; the existing clean pinned checkout at
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2` still reports `hash-linked` and is
rejected. The candidate is not an approved or published PRF release. Do not
change the production PRF pin until the PRF review/release decision is recorded.

Validation in `protocol-deployments`: the focused 14-file DQI suite passed (87
tests), including operation policies, PRF adapter integration against the
currently pinned clean PRF checkout, observer adapters, local EVM, resume and
independent replay tests; typecheck passed; Base profile validation reports
`integrity: VALID` and deployment `BLOCKED` with 12 readiness blockers; diff
check passed. Separately, the PRF adapter integration suite passed all 4 tests
against the pinned checkout and all 5 tests (including explicit wrong-commit
rejection) against the disposable fixed candidate. This is verifier replay,
not live Base qualification or production trust in the candidate commit.

DQI-2E adversarial acceptance audit now covers all eight allow paths and asserts
their exact policy root, policy-set root, deterministic decision root and
accepted qualification/approval evidence roots. Existing negative tests cover
missing/unknown/unresolved dependencies, forged policy and qualification
baseline evidence, relevant and unrelated invalidation, stale/noncanonical
observations, identity mismatch, separated funding/activation authorization,
Safe/SP1 scope, and resume re-evaluation. The gate no longer accepts a boolean
success callback as evidence. Latest focused DQI run: 14 files, 88 tests
passed; typecheck, Base profile validation and diff check passed. Base
validation remains integrity-valid / BLOCKED with 12 readiness blockers.

Still open for Base: selected Safe/release/proof composition, trusted operation
approval roots, live dependency qualifications and fresh operation-specific
authorizations. Base remains blocked and non-executable.

Generated `config/pro-rata-v2-entitlement/operation-policy-coverage.v1.json`
from the validated Base profile policy set and pinned policy-set root
`0xd1c81095cf1287ba84ce7dba30730759722f56d7688aae44ce3eda435a6c02a6`. The
operation policy test regenerates the artifact and compares it structurally,
so inventory or policy drift fails the focused suite. The matrix distinguishes
direct/transitive/complete dependency closure, freshness, approval requirements,
invalidation scopes, identity bindings and on-chain enforcement dependencies.
`RESUME` re-evaluates the pending operation's gate; its static direct closure
is empty because the pending operation is session-specific. The matrix now
enumerates every allowed pending-operation closure under `pendingOperationScopes`
and the evaluator rejects `RESUME` as its own pending operation. The matrix is
policy documentation, not qualification evidence or authorization.

The DQI-2E gate no longer treats a boolean `verifyEvidence: () => true` as
proof. Verification callbacks must return a structured `fully-verified` PRF
reference; regression coverage confirms boolean success and a substituted
baseline root rejected by the evidence verifier both block qualification.
Synthetic gate tests use a structured fixture reference and are not authority
evidence. The latest post-hardening operation-policy and composed-operation
tests passed (23 tests), and typecheck passed.

Added an all-operation gate-evidence audit: for each of the eight policies, a
synthetic allow decision must carry the exact policy/policy-set roots, a
recomputable decision root, and the qualification/approval PRF references in
its effective scope. This exposed a RESUME evidence omission: the pending
operation had been re-evaluated but its accepted evidence references were
discarded. RESUME now includes those references and a reference to the nested
pending-operation decision root, including when that nested gate blocks. The
policy tests now pass 19/19 after this check.

Replayed the corrected retained Base bundle from an isolated copy of the current
workspace using the pinned clean PRF checkout. Four replay-package tests pass;
the end-to-end test runs the replay twice byte-for-byte identically and
independently recomputes both the inner operation-gate decision root and outer
qualification root, while checking the pinned observation and policy-set
roots. It reports `BLOCK`, as expected. The report explicitly distinguishes
deterministic replay from live chain authenticity/canonicality verification.

### DQI-2F qualification-state and replay audit (2026-11-05)

Corrected `evaluateDependencyQualificationV1` so an absent/null required
capability observation is `UNRESOLVED` (`CAPABILITY_MISSING`), while a
positively observed false capability is `INCOMPATIBLE`
(`CAPABILITY_UNSUPPORTED`). This matches the result definitions: unavailable
evidence does not prove a dependency incompatible. The PRF graph adapter now
leaves `referencesMatch` unset if required bindings were not selected/observed,
and leaves `executionCallerMatchesApprovedPlan` unset until an approved caller
is supplied. Explicit mismatched observed addresses/callers remain false and
incompatible.

This evaluator correction invalidated the older derived decisions in
`observations/base-pro-rata-dependency-qualification-v1-corrected.json`; that
historical bundle is preserved unchanged and fails current deterministic replay.
Added the explicitly superseding
`observations/base-pro-rata-dependency-qualification-v1-capability-rescored.json`
with the same 18 block-pinned observations and re-evaluated decisions. Its
supersession block says no live observation or canonicality recheck occurred.
The new bundle root is
`0x8d699e2b143c109393d42e233d3092e2e819fd8b5d86937b0c1779a0fccbdd27`,
superseding
`0x6378c136552f311711090fa6c45e479ff576961c6e2c6fe81fa59568762f587b`.
An executable regression recomputes the rescore from the earlier bundle,
verifies the prior bundle no longer satisfies current evaluator replay, and
checks the observations are byte-semantically preserved.

The updated DQI-2F replay passed from an isolated copy of the current workspace
(5 replay-package tests), using the pinned clean PRF checkout. Its end-to-end
blocked report verifies both final roots independently and is byte-identical
across two runs. The capability evaluator, Base observer, PRF graph observer,
and local-EVM adapter suite also passed (17 tests); latest full focused DQI run
after this semantic correction and local token fixture addition passed (14 files, 90 tests), followed by
typecheck, Base profile validation and `git diff --check`. Profile integrity is
VALID and readiness remains BLOCKED with 12 reasons. This is an offline
evidence rescore, not a fresh live-chain qualification.

The Circle adapter records `transferBehavior` as
`requires-transaction-level-test` and its local-EVM test confirms that the
missing `tokenBehaviorQualified` fact prevents qualification. It does not
exercise real Circle token transfers, nor does it currently observe a selected
funder's balance or allowance: no funder, spender, amount or capital intent has
been approved. These remain required before any capital operation. The
protected profile selects the direct SP1 verifier contract, not an SP1
gateway route; gateway-route adapter behavior is fixture-tested, while no live
route is selected. Safe remains unselected; local Safe tests establish adapter
behavior only.

### Next qualification gaps

1. Add explicit, read-only, block-pinned funding balance/allowance observations
   parameterized by an approved funder, spender, token amount and operation
   intent. Keep them unresolved in Base until those selections exist; bind
   resulting facts to the `FUND` gate and its exact approval.
2. Run transaction-level behavior qualification against the actually selected
   Circle implementation or a source-matched fork before allowing token use.
   A local-only Circle-like fixture test now covers transfer, allowance and
   `transferFrom`, pause and blacklist reverts, but it is not Circle behavior
   evidence.
3. Preserve the PRF verifier candidate as unapproved until PRF review and an
   explicit source/release pin decision. The existing pinned verifier must
   continue to reject the retained `hash-linked` bundle.

## FUND balance, allowance and intent gate (2026-11-06)

The Circle observer's existing optional funding-check reads are now consumed by
DQI-2E instead of remaining observational-only. `AUTHORIZE_FUNDING` and `FUND`
require a versioned funding intent binding chain, release, plan root, deployment,
session, token, funder, spender, recipient and positive token-unit amount.
Approvals for both operations commit to the exact intent root; FUND still
requires both its funding-authorization and fund-operation approvals.

For `FUND`, the protected-pro-rata integration derives readiness only from the
`operation-token` observation retained in the same canonical, block-pinned
bundle as the token qualification. It requires an exact matching funder,
spender and amount observation, selected token address equality, sufficient
balance and allowance, and the current operation block. The readiness root is
retained in the gate evidence references and the full intent is retained in the
decision/replay report. `RESUME` of FUND re-runs the same gate. Policy loading
rejects attempts to remove the mandatory intent, freshness, token dependency or
separate funding approvals. The operation coverage matrix now declares the
intent/readiness requirements.

The policy-set root changed to
`0xd7eb0542de169ac67c7e360ccda45f32e34cf6fb1e280909c3ba24136d170ff1` because
these requirements are part of the versioned operation policies. Release and
contract artifact pins were not changed. The Base profile still has no selected
funder, spender, recipient, plan-specific funding intent or trusted operation
authority; observer CLI values remain explicit inputs and do not configure the
profile. Base stays non-executable and BLOCKED.

Focused checks: typecheck passed; operation-policy, integrated qualification,
replay-package and local-EVM adapter tests passed (4 files, 33 tests, 1
opt-in PRF integration skipped); profile integrity VALID / deployment BLOCKED
with 12 readiness blockers; `git diff --check` passed. Synthetic funding values
are test-only. No live balance/allowance qualification or capital authorization
was produced.

Remaining within the planned list: clean-checkout independent DQI-2F replay,
production PRF verifier acceptance of fully verified evidence, and connection
of the read-only resume reconciler to its deployment-runner continuation path.

Broader DQI validation for the funding gate completed after this increment:
`npm run typecheck`; 13 focused DQI test files passed with 75 tests passed and
5 opt-in PRF integration tests skipped; Base profile validation reported
integrity VALID / deployment BLOCKED with 12 readiness blockers; and
`git diff --check` passed. The skips require a configured clean PRF checkout and
Clojure CLI and are not represented as passed integration evidence.

## Replay and pinned PRF verifier audit (2026-11-06)

Created a clean temporary checkout of PRF at the exact pinned commit
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2`; its Git status was clean. With
`PRF_DQI_TEST_REPOSITORY` set to that checkout, the PRF adapter and replay
package tests passed (10 tests). The tests confirm that this pinned verifier
rejects the synthetic DQI records (`false`) and that the replay command still
reproduces a deterministic BLOCK report. This preserves the PRF trust
limitation; it does not turn hash-linked evidence into verified evidence.

The same two test files passed from an isolated snapshot of the current
protocol-deployments workspace with that clean PRF checkout (10 passed). This
snapshot replay is independent of process memory and conversational state, but
is not a Git checkout of a reviewed protocol-deployments commit because the
current DQI implementation is still uncommitted in this workspace. The replay
report labels chain authenticity/canonicality as not independently reverified.

The read-only resume reconciler already inspects retained deployment/bootstrap
receipts and block-pinned expected state, emits immutable reconciliation
records, and is exercised through its CLI with local Anvil. The existing
`deploy.ts --resume` transaction runner does not consume this DQI report or
operation gate before continuing. That execution-path integration remains a
separate review item; this increment did not change execution permissions or
connect the non-executable Base profile to a runner.

## Clean Git-checkout replay confirmation (2026-11-06)

To remove dependence on the dirty source workspace, I copied its current
snapshot (excluding `.git` and `node_modules`) into `/tmp`, initialized a
throwaway Git repository, committed that snapshot, and cloned a clean checkout.
The temporary checkout commit is `f21fc3618af17aea77fd9f00aac599cc62110b3c`
(tree `32be572591f4f7f5c87f0b611501cbd910750a54`); `git status --porcelain`
was empty. With the clean pinned PRF checkout, operation replay and PRF
adapter tests passed from this checkout (10 tests). The retained Base replay
produced identical output files and the expected BLOCK. The pinned PRF verifier
continued to reject the synthetic signed records as untrusted, as its tests
require. This is reproducibility evidence for the snapshot only, not a reviewed
project commit, PRF release, live chain observation or Base qualification.

## PRF verifier candidate assessment (2026-11-06)

The existing isolated PRF candidate branch `dqi-attestation-object-hash` points
to commit `b381ec0aab3b2429efc956a81640b03e75810e84`, parented directly on the
pinned `01570a2cf6ae78b49b7379d14a5ac636ae6530c2`. Its change applies the
registered `:attestation-record` projection when checking persisted
attestation-record object hashes, instead of the generic object projection
that disagreed with the attestation's own ID. It also avoids treating an empty
attestation set as “all warning”.

In the clean candidate worktree, PRF's focused completeness and bundle tests
passed (59 tests, 120 assertions). Against the same candidate, deployment's
PRF DQI adapter tests passed (5 tests): the exact signed qualification,
invalidation, approval and resume records returned `fully-verified`; registry,
identity, purpose and attestor rejection cases remained enforced. The pinned
commit tests separately passed while rejecting those records, as expected.

This is candidate behavior only. No PRF branch was merged, no production trust
pin changed, and no Base authority root was added. PRF owner review and an
explicit release/pin decision remain necessary before production evidence can
use this verifier. Base is still BLOCKED.

## Read-only resume-to-operation-gate integration (2026-11-06)

Extended the local Anvil resume CLI integration test to feed the exact
`operation-resume-reconciliation.v1` report into
`evaluateProtectedProRataOperationFromEvidence` for `RESUME → FUND`. The
reconciler reports `safe-to-continue` for its pinned fixture state, but the DQI
result remains BLOCK and includes `PENDING_OPERATION_BLOCKED` because the Base
FUND dependency qualifications and operation approvals are absent. The test
also checks the reconciliation root is retained by the gate report. It submits
no deployment transaction and uses a synthetic evidence-verifier callback only
inside the test.

Validation after this integration: typecheck passed; resume reconciler, resume
CLI/gate integration and operation qualification tests passed (3 files, 21
tests). This proves the read-only reconciliation record shape is consumed by
the DQI gate. It does not wire the generic `deploy.ts --resume` transaction
runner to DQI authorization; Base remains non-executable and BLOCKED.

## Remaining completion plan (2026-11-06)

The current sequenced plan is [DQI remaining completion plan](dqi-remaining-completion-plan.md).
It supersedes earlier “remaining completion plan” checklists in this handoff
where later evidence has closed an item. The remaining software/evidence work is
to establish a reviewed clean source snapshot, resolve the PRF verifier release
and trust pin through PRF's normal review process, integrate read-only
reconciliation at the resume continuation boundary while keeping Base disabled,
and run final combined acceptance from that reviewed snapshot. These are
separate from unresolved Base release, Safe, authority, verifier, USDC and
operation-approval inputs. No current DQI replay or fixture result is live Base
qualification.

## Completion-plan audit and PRF verifier test follow-up (2026-11-06)

R1 audit: the workspace is detached at base commit
`b5f6a2eddf971a54105562ac28c65cd28fad0e77` with 65 modified/untracked paths.
The paths inspected group under Base inventory/profile validation, DQI
observers/evaluation/evidence, deployment-record resume evidence, tests and
handoff artifacts; no unrelated path was identified. The DQI implementation is
still uncommitted and unreviewed, so clean-checkout replay of a temporary
snapshot does not satisfy R1's reviewable-source exit criterion. Focused
verification on the current tree passed typecheck, Base profile validation
(integrity VALID, deployment BLOCKED with 12 blockers), 14 focused DQI files
(87 passed, 5 opt-in PRF integration tests skipped), replay package tests
(4 passed, 1 PRF-dependent test skipped without its repository setting), and
`git diff --check`.

R2 test-harness correction: the retained Base replay test had hardcoded the
pinned PRF commit, preventing an explicit test-only candidate run. It now reads
`PRF_DQI_TEST_COMMIT` when set and defaults to the production pin. The candidate
replay test passed (5 tests); the default pinned replay suite passed (4 passed,
1 PRF-dependent integration test skipped). Against the clean, pinned PRF
checkout, the evidence-adapter qualification case passed while confirming that
the pinned verifier rejects the DQI record. Against the clean candidate
checkout, all three slow evidence-adapter scenarios passed individually with
`--testTimeout=90000`: qualification; invalidation/approval/resume; and
untrusted-registry, wrong-root/scope and unapproved-attestor rejection. The
combined candidate adapter run exceeds Vitest's per-test/default worker timing
limits; its three scenarios were run separately, and the candidate remains
unapproved. PRF owner review, release and an explicit production pin decision
are still required before candidate evidence can be trusted.

R3 remains: `deploy.ts --resume` does not yet consume the read-only
reconciliation record and pending-operation gate. Existing local tests prove
the reconciler record is consumed by the gate, not by the deployment
continuation path. No transaction execution behavior was changed in this
follow-up. Base remains non-executable and BLOCKED.

The subsequent full repository run passed 471 tests and skipped 5 opt-in PRF
tests; 2 unrelated `successor-plan.test.ts` assertions still fail on stale
successor metadata expectations and duplicate `shared/timelock` unit ownership.
The earlier ConfigError coverage failure is resolved: exact tests now cover
dependency graph duplicate/missing/cycle codes, missing resume session identity,
and required external assertions; the one existing non-DQI local-devnet guard
is explicitly listed as CLI-only in the coverage test. Current typecheck passed.

## Fresh RESUME dependency observation (2026-11-06)

Extended the read-only Base observer to accept `RESUME` with an explicit
non-RESUME pending operation. The emitted canonical observation bundle binds
both operation names; RESUME without a pending operation, PLAN with a pending
operation, and capital-operation observation requests fail closed. The observer
CLI now exposes these explicit arguments. Existing plans and profile pins are
unchanged.

The local Anvil resume integration test now obtains a fresh, block-pinned
RESUME observation from the actual observer, checks it matches the reconciliation
block, then evaluates that bundle together with the read-only transaction/state
reconciliation. The resulting RESUME → FUND decision remains BLOCKED on
unresolved Base qualifications and missing operation approvals. Typecheck,
observer tests (8), resume/reconciliation/gate tests (21), and the targeted Anvil
CLI integration (1) passed. This improves DQI evidence integration but does
not connect `deploy.ts --resume` to the gate. Base remains non-executable and
BLOCKED.

## Isolated review snapshot and remaining-boundary audit (2026-11-06)

The project `.git` is read-only in this workspace. The DQI source snapshot is
available in the isolated review repository at commit
`6afdf07825d1db19ec0e585ea15980d7e24538a8`, tree
`dd57e140944fb083657426c7017421ef2f0c6284`. This is an agent-authored review
snapshot, not a project-history commit, merge, PRF release or owner approval.

From its fresh clone: typecheck passed; Base validation reported integrity
VALID and deployment BLOCKED with 12 reasons; 17 focused DQI files passed (103
tests, 5 opt-in tests skipped). Operation replay passed against both the pinned
PRF checkout and the candidate. Each of the three PRF adapter scenarios passed
individually against both revisions with `--testTimeout=90000`. The pinned
verifier rejects the DQI attestations, while the candidate returns
`fully-verified`; the candidate remains unapproved pending PRF owner review,
release and an explicit production pin decision.

R3 runner integration remains unimplemented. The protected Base profile has
no selected executable deployment plan, no trusted operation-approval roots,
and no approved release composition. `deploy.ts`'s Base environment is generic
and does not select this blocked profile. Connecting the DQI gate to that
runner would therefore require inventing the profile/plan binding or changing
generic resume behavior. Keep the read-only RESUME observer and gate integration
available, but do not imply it gates `deploy.ts --resume`; complete runner
integration only after an approved DQI-enabled deployment plan is supplied.

The earlier full-suite result above is from the pre-rebase snapshot and has
been superseded by the 405-pass full-suite result below.

## Rebase and current-main resume compatibility (2026-11-06)

Rebased the DQI snapshot onto GitHub `main` at
`d7b11e43f57bd17e8ec5f8df5df0ace7bf6d5eff`. Resolved the overlapping package,
deploy CLI and test edits while retaining current-main changes. The new-main
record intentionally omits serialized signed transactions and replacement
attempt history. The read-only DQI resume reconciler now inspects only retained
transaction hashes, RPC transaction/receipt observations and block-pinned
state. A transaction with no reproducible receipt remains `ambiguous`; the
observer does not infer a nonce replacement or authorize a retry. This avoids
reintroducing sensitive signed bytes and keeps unknown outcomes fail-closed.

The `deploy.ts --resume` path still does not consume the DQI operation gate.
This observer remains read-only and cannot authorize continuation by itself.

On the rebased snapshot, typecheck passed; the complete repository suite passed
(405 tests, 5 skipped); Base profile validation reported integrity VALID and
deployment BLOCKED with 12 blockers; `git diff --check` passed. The
previously added `EXTERNAL_CONTRACT_ASSERTIONS_REQUIRED` test was removed because
the runtime never emitted that code and the canonical external dependency type
has no such runtime-hash field. The two no-longer-emitted error-code entries
were removed from the coverage allowlist. No approved dependency or release pin
changed.

## Persistent review workspace (2026-11-07)

The rebased source is now in the persistent clone
`~/Code/.workspaces/protocol-deployments-dqi-v1`, branch
`codex/dqi-v1-review`, at commit `b82fd18fccd8513c50f9564588a84c3e6ce555fa`
on top of `d7b11e43f57bd17e8ec5f8df5df0ace7bf6d5eff`. The worktree is clean.
Verification was repeated there: typecheck passed, all 56 test files passed
(405 passed, 5 skipped), the Base profile remained integrity-valid and BLOCKED
with 12 blockers, and `git diff --check` passed. This is a local review branch,
not a remote branch or pull request. Publishing could not proceed because SSH
and HTTPS Git credentials are unavailable and the connected GitHub blob-write
tool requires approval, which the environment policy does not grant.

## Resume reconciliation review follow-up (2026-11-07)

Addressed the finding that a successful receipt could be newer than the
captured state-observation head. Journal transaction and receipt observations
are now compared with the captured head number. If either is newer, the
reconciler records `TRANSACTION_AFTER_OBSERVATION_HEAD` with the head and
observed block numbers, includes the snapshot head identity in transaction
evidence, and blocks continuation. State checks remain pinned to the captured
head hash; receipt checks remain independently canonicality-checked.

Added a regression case with head block 100 and a successful receipt and
transaction in block 101. It asserts the exact finding, ambiguous result, and
no continuation action. Validation on this branch: typecheck passed; full test
suite passed (406 passed, 5 skipped); Base profile validation remained
integrity-valid and BLOCKED with 12 blockers.

The release blocker remains: `deploy.ts --resume` does not consume the
reconciliation report and operation gate. No runner integration was added;
the branch remains non-executable for Base resume until an approved plan
binding and runner integration are supplied.

## Main workspace transfer (2026-11-07)

The reviewed branch's added and modified files are now applied in the main
workspace at `~/Code/protocol-deployments`. Four legacy TypeScript files that
the reviewed branch removed were deleted because they no longer typechecked
against the updated artifact, resolver and execution interfaces. Other older
files removed upstream were preserved in this workspace to avoid deleting
unrelated historical artifacts. Verification in this workspace: typecheck
passed; all 59 test files passed (420 passed, 5 skipped); Base profile
validation remains integrity-valid and BLOCKED with 12 blockers; `git diff
--check` passed. The workspace Git metadata is read-only, so these changes are
present in the working tree without a merge commit. The actual deployment
resume runner is still not gated by DQI.

## Protected Base resume fail-closed guard (2026-11-07)

The `deploy.ts` entry path now detects the selected protected pro-rata Base
profile and refuses `--resume` before binding the runtime unless an approved
DQI plan binding is available. No such binding exists in the selected profile
or plan. The read-only replay verifier accepts a caller-supplied trust root,
which is insufficient as a runner authorization. The guard therefore closes
the unqualified continuation path without treating a replay result as an
approval, and does not alter local `0.4.2` or other Base profiles.

This is a fail-closed containment, not completion of positive runner-gate
integration. The release remains blocked until an approved Base plan binds the
policy, replay trust, deployment identity and operation gate roots; the runner
can then consume and verify that bound gate. Focused tests passed (4 tests),
and typecheck passed. `jj status` is available in the main workspace; it shows
the existing uncommitted DQI working-copy changes.

## DQI-R1 current-main overlay audit (2026-11-08)

The main workspace source overlay is not yet a reviewable merge. Its current
parent is `b5f6a2ed` (`Rehearse existing Sew governance voting liveness`), while
the DQI files came from the separate `codex/dqi-v1-review` snapshot. A focused
diff audit found unrelated current-main behavior missing from the overlay:
linked-library binding validation, bootstrap delay/authority-handoff and
idempotent resume safeguards, and signed-transaction recovery/replacement
journaling. The corresponding current-main tests and `bootstrap-handoff.ts`
are also absent. The removed Sew deployment-unit entries were restored from
HEAD; the remaining source/test removals still need a proper merge.

The prior 420/5 and 426/5 suite counts are not release-grade verification of
the pre-audit overlay because that version removed current-main tests/features.
The merge has now restored current-main artifact FQN and library-link
validation, external runtime pins, typed signer/delayed bootstrap support,
bootstrap authority handoff, signed transaction recovery/replacement, and
their tests. `RpcTransport` retains these current-main APIs plus the DQI
EIP-1898 block-hash methods. The Sew deployment-unit catalog and npm scripts
were preserved; its mutually exclusive profile variants are handled without
removing their entries. The deploy runner keeps its current transaction
recovery path and has an early protected-Base `--resume` refusal while no
trusted DQI plan binding is approved.

Deployment records now append external qualification attempts and retain a
stable session ID. The session ID is required on resume, while historical
signed transaction journals remain intact. Validation after the merge:
typecheck passed; full suite passed (473 passed, 5 skipped); focused bundle and
successor-plan regressions passed (61 tests); Base profile integrity is VALID
and readiness remains BLOCKED. Re-run final verification after the next source
snapshot. R1 still requires a reviewed source commit and clean-checkout replay;
do not treat this broad working copy as already merged or published.

## Protected Base resume refusal path verification (2026-11-08)

Moved the protected-profile resume refusal to immediately after CLI argument
validation and before profile resolution, runtime binding, or signer setup. This
ensures incomplete profile files cannot mask the fail-closed refusal. Added a
CLI-level regression test that invokes `deploy.ts base-sepolia --profile
config/pro-rata-v2-entitlement --legacy-flat --resume --dry-run` and confirms
the protected-profile refusal occurs before the missing profile environment or
any RPC configuration is needed. The resume reconciliation regression suite
also passes, including the transaction-after-observation-head case.

Focused validation: 18 tests passed; typecheck and `git diff --check` passed.
This confirms containment at the actual CLI entry path, not positive DQI gate
integration. `deploy.ts --resume` still cannot continue based on a reconciler
report; an independently approved plan binding and trusted replay/approval
roots are absent. Base remains non-executable and BLOCKED.

## Current-main review snapshot (2026-11-08)

Transferred the full DQI working tree, including restored Sew/current-main
behavior and the protected-Base CLI refusal regression, onto local branch
`codex/dqi-v1-current-main` based on current workspace commit `b5f6a2e`.
Implementation snapshot: commit `7d7e59b08da23778e6da09ba18f37e51b8bc8d0c`,
tree `3779dee867b139ea478b7537025ee454b1c12e13`. A detached clean worktree at
that commit passed `npm run typecheck`, `npm test` (63 files; 477 passed, 5
skipped), `npm run validate:base-sepolia-entitlement-profile` (integrity VALID;
readiness BLOCKED with 12 blockers), and `git diff --check`.

This is a reproducible local source snapshot, not a maintainer-reviewed or
published merge. The five skips in the no-PRF full-suite run were then covered
against clean persistent PRF worktrees. At pinned PRF commit
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2`, the replay package test passed
(5); focused qualification, invalidation/approval/resume, and negative trust
tests passed individually. As expected, the pinned verifier returns false for
the DQI records because its bundle status is `hash-linked`, not
`fully-verified`. At candidate commit
`b381ec0aab3b2429efc956a81640b03e75810e84`, those same three adapter tests
passed individually and returned `fully-verified` for the signed fixtures;
wrong registry, record root, scope and attestor cases remained rejected. The
candidate replay test also passed (5), with the retained Base decision still
BLOCK. Clojure used a writable Maven cache outside both clean PRF checkouts;
both checkouts remain clean. Candidate behavior is test evidence only, not
production trust. Read-only GitHub inspection found no remote
`dqi-attestation-object-hash` branch (404) and no PR for that branch; no PR or
other message was created. R2 still requires PRF owner review/release and a
reviewed pin decision. R1 still needs normal repository review; R3 still lacks
approved Base plan and trust bindings for positive runner-gate integration.
No live Base qualification or operation authorization was produced.

## DQI-R3 binding audit (2026-11-08)

The actual Base profile has no selected deployment plan, no
`resumeGateBinding`, and no trusted operation-approval authority roots. Its
only available deployment plan is `successor-fork.plan.v1.json`, which is the
local `0.4.2` candidate and cannot be used to bind the distinct Base `0.4.0`
composition. Therefore the runner cannot reconstruct an approved Base
deployment/session/plan identity or independently trusted RESUME gate from the
current profile. The existing early refusal is the correct fail-closed
behavior; positive execution-path integration is not implementable safely
until the approved Base plan, replay-trust root and approval-authority roots
are supplied through the approved configuration process. Caller-supplied
replay roots and local `0.4.2` roots are not substitutes. No Base transaction
path was enabled.

DQI-R4's deterministic source acceptance was run on clean detached commit
`7d7e59b08da23778e6da09ba18f37e51b8bc8d0c`: typecheck passed; 63 test files
passed (477 tests passed, 5 opt-in PRF integration tests skipped in the full
run); profile validation reported integrity VALID and readiness BLOCKED with
12 blockers; and `git diff --check` passed. The skipped PRF cases were then
run against clean pinned and candidate PRF worktrees as recorded above. This
covers deterministic code/evidence replay only; it does not establish live
Base authenticity, finality, authority approval, or permission to execute.

## Main-workspace DQI integration and verification refresh (2026-11-08)

The DQI implementation and protected-Base resume refusal are present in the
shared `/home/user/Code/protocol-deployments` working tree. The receipt/head
consistency change is present in `resume-reconciliation.ts`: any known
transaction or successful receipt newer than the captured observation head is
reported as `TRANSACTION_AFTER_OBSERVATION_HEAD`. The early
`deploy.ts --resume` refusal is also present and tested. It intentionally
keeps the Base path disabled; it does not claim the deployment executor
consumes a RESUME gate.

Fresh verification from this working tree: `npm run typecheck` passed; the
focused DQI suite passed (14 files, 80 tests; 5 opt-in PRF tests skipped);
the full suite passed (63 files, 479 tests; 5 opt-in PRF tests skipped); and
Base profile validation reported integrity VALID and deployment BLOCKED with
12 blockers. Added diff lines passed a JJ-generated patch whitespace check.
The operation replay package and PRF evidence adapter were then run against
both clean PRF worktrees: pinned revision
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2` passed 10 tests while rejecting
DQI evidence as untrusted under the pinned verifier; candidate revision
`b381ec0aab3b2429efc956a81640b03e75810e84` passed 10 tests and verified the
signed fixtures as fully verified, including negative mutations. The
candidate remains unreviewed/unreleased test evidence and is not a production
trust pin. Clojure used the writable Maven cache under
`/home/user/Code/.workspaces/prf-dqi-maven-cache`.

JJ state: the source checkout's `.git` backing store is read-only, so JJ
cannot snapshot its working-copy diff or persist a bookmark there. The
reviewable persistent JJ snapshot remains at
`/home/user/Code/.workspaces/protocol-deployments-dqi-v1`, bookmark
`codex/dqi-v1-current-main`, implementation commit
`7d7e59b08da23778e6da09ba18f37e51b8bc8d0c`. This local snapshot is not a
maintainer-reviewed or published merge. R1 still requires a supported review
branch in the project repository. R2 still requires PRF owner review/release
and a reviewed pin decision. R3 remains fail-closed until the approved Base
plan and replay/approval trust roots exist; no runner continuation or Base
transaction is enabled. No live Base qualification or capital authorization
was produced.

## PRF verifier trust-boundary candidate refresh (2026-11-08)

Rebased the PRF attestation-object hashing fix onto current PRF `main`
(`85983ba2766908d8c68792b090fcfafb378ea468`) in a persistent JJ workspace:
`/home/user/Code/.workspaces/prf-dqi-current-main-review`. The candidate is
`dab7ff7a027b7ae37278ce1310ba2350856ebe0d` (fix
`b6e36fdbcc583feab0c0671c828f0b3ab0cead6e` plus a persisted-bundle regression
test). The fix uses the registered `:attestation-record` hash projection when
checking persisted attestation objects and no longer downgrades a nonempty set
of passing integrity checks to `warning`.

Focused verification passed on the candidate: 36 tests, 87 assertions, 0
failures or errors in `resolver-sim.evidence.attestation-bundle-test`. The
candidate is content-equivalent to the earlier tested fix but based on current
PRF `main`; it has not been reviewed or released. Creating a remote branch or
PR was attempted through the connected GitHub API but rejected by its approval
gate (`MCP tool call requires approval, but approval policy is never`). No
remote branch or PR was created, and the production PRF verifier pin remains
unchanged. R2 therefore remains open pending PRF owner review and release.

## DQI-R2 PRF adapter validation in JJ workspaces (2026-11-08)

The PRF DQI adapter now supports a PRF source checkout managed by JJ: it
requires a clean JJ working copy and resolves the exact source commit from its
current revision (or its parent when the working-copy commit is empty). The
existing Git-based check remains for conventional Git-only checkouts. This
allows the evidence gate to verify the current PRF candidate without requiring
a separate Git checkout.

Typecheck passed and the full local DQI suite passed (63 files, 477 passed, 5
opt-in PRF cases skipped) after this change. Against the clean JJ PRF candidate
`dab7ff7a027b7ae37278ce1310ba2350856ebe0d`, focused integration cases passed
for signed qualification verification, invalidation/approval/resume purpose
binding, wrong-registry rejection, wrong-source-commit rejection, and retained
Base bundle replay. Each was run separately with the writable Maven cache at
`/home/user/Code/.workspaces/prf-dqi-maven-cache`. A combined two-file run
reported 10 passing tests but also a Vitest worker RPC error; it is not counted
as a clean combined run. This is deterministic verifier evidence against a
local JJ source snapshot, not PRF owner review or a production trust pin.

The change is recorded on the persistent local JJ bookmark
`codex/dqi-v1-current-main` at `25d6c219`, based on the protected-pro-rata DQI
snapshot. It is not a remote merge or maintainer approval. R2 publication still
awaits the GitHub approval gate and PRF owner review; R3's approved Base plan
and trust roots remain unresolved.

## Clean-checkout replay against committed snapshot (2026-11-15)

R1 replay was completed from a clean detached clone of protocol-deployments
commit `4521a2feb9378bb8cd57762f0f63a923e5c47f08` (tree
`43a2e0f7267cb78211efa69d580ecab94dc05bc3`). Typecheck passed; the full
non-opt-in suite passed (479 passed, 5 skipped); retained operation replay
passed (5 tests); the PRF adapter's three scenarios passed individually against
the clean production-pinned PRF revision `01570a2cf6ae78b49b7379d14a5ac636ae6530c2`;
Base profile validation remains integrity VALID and readiness BLOCKED with 12
reasons; and `git diff --check` passed. Detailed commands and the Vitest
combined-worker timeout note are in the [remaining completion plan](dqi-remaining-completion-plan.md#clean-checkout-r1-replay-2026-11-15).

The committed snapshot now satisfies clean-checkout reproducibility, but is
still a local commit without remote publication or maintainer review. R2's PRF
owner review/release and production pin decision remain outstanding. R3's
positive resume-runner integration still depends on an approved Base plan and
trust binding; the existing protected Base resume refusal remains in place.
Base dependency qualification, authority approval and operation authorization
remain outstanding.

## Clean-checkout verification on current main (2026-11-17)

The current source is `af16618ea39c07b609a4103f7f0ba7570631cc95` (tree
`15ecdea0534c12421ce0769539fcab5946704f7e`), verified from a clean detached
clone. The qualification-scope finding reported after the earlier replay is
addressed in commits `fd72053` and `ae94d94`: the signed dependency
qualification record includes `profileId`, `operation`, `pendingOperation`,
and `observationBundleRoot`; the operation gate supplies the requested scope
to the PRF evidence verifier, which checks those fields before accepting the
attestation. The observation bundle itself is also checked against the
requested operation and, for RESUME, pending operation. This prevents reuse
of an attested qualification across profiles, operations, or observation
bundles, assuming the configured PRF verifier and trusted-attestor policy.

Clean-checkout verification results:

- `npm run typecheck` — passed.
- `npm test -- --reporter=dot` — passed; 63 files, 483 passed, 5 skipped.
- PRF-enabled `test/operation-replay-package.test.ts` — 5 passed; retained
  replay remained deterministic and BLOCKED.
- `npm run validate:base-sepolia-entitlement-profile` — integrity VALID;
  deployment BLOCKED with 12 readiness reasons.
- `git diff --check` — passed.
- `PRF_DQI_TEST_REPOSITORY=/home/user/Code/.workspaces/prf-dqi-clean
  PRF_DQI_TEST_COMMIT=01570a2cf6ae78b49b7379d14a5ac636ae6530c2
  JAVA_TOOL_OPTIONS=-Duser.home=/tmp/dqi-java-home npm run test:prf-adapter` —
  passed; 1 file, 5 tests. The default fork pool had raised an
  `onTaskUpdate` worker error because verifier calls synchronously block while
  Clojure/Maven runs. The dedicated command uses a single thread worker and a
  120-second test timeout; the earlier timeout/worker-error results are
  superseded by this clean run.

The earlier 2026-11-15 note that the full suite had not been rerun is
superseded by this run. Base readiness remains blocked by the 12 listed
reasons; no live dependency observation, owner approval, or deployment was
performed. PRF owner review/release and the approved Base plan/trust binding
remain external blockers. Protected Base resume remains refused.

## Review findings addressed (2026-11-15)

The operation qualification boundary now requires the observation bundle's
operation to match the requested operation. RESUME bundles must also match the
requested pending operation. The observer and CLI can produce operation-scoped
bundles, and bundle verification checks that every retained evaluation carries
the same operation and pending-operation scope as the bundle.

Resume reconciliation now inspects each retained deployment/bootstrap attempt,
plus any top-level transaction hash not already present in the attempt list.
Duplicate hashes are inspected once; attempt index and replacement linkage are
included in transaction evidence. An unresolved earlier attempt remains a
blocking finding rather than disappearing when a later replacement becomes
the top-level hash.

The stale synthetic fixtures and replay package were updated without changing
the earlier retained bundles. A new FUND-scoped derived bundle preserves the
prior observations, records the explicit scope rescore, and supersedes the
historical PLAN-scoped capability rescore. Its bundle root is
`0xfe0462ec626c6df664bc6893ff59d64df7d08a0f8665529867e48576e35ac235`.
Tests now cover PLAN-to-FUND
rejection, mismatched RESUME pending-operation rejection, relabelled bundle
rejection, and an unresolved earlier replacement attempt blocking resume.

Verification after these changes:

- `npm run typecheck` — passed.
- `npm test -- --reporter=dot test/pro-rata-operation-qualification.test.ts test/base-pro-rata-observer.test.ts test/resume-reconciliation.test.ts test/resume-reconciliation-cli.test.ts` — 4 files, 31 tests passed.
- `PRF_DQI_TEST_REPOSITORY=/home/user/Code/.workspaces/prf-dqi-clean PRF_DQI_TEST_COMMIT=01570a2cf6ae78b49b7379d14a5ac636ae6530c2 JAVA_TOOL_OPTIONS=-Duser.home=/tmp/dqi-java-home npm test -- --reporter=dot test/operation-replay-package.test.ts` — 5 tests passed; retained replay remained deterministic and BLOCKED.
- `npm run validate:base-sepolia-entitlement-profile` — integrity VALID; deployment BLOCKED with 12 readiness reasons.
- `git diff --check` — passed.

The full repository suite has not been rerun after these review fixes. Earlier
R1 full-suite results predate them. No live observation was performed or
canonicality rechecked for the derived fixture. Base remains blocked and
protected Base resume remains disabled.

## Fresh Base dependency observation (2026-11-26)

A single-provider read-only observation at Base Sepolia block `63968732`
(`0xd08a56e4fba114a2a198e31ae7306596950718dbce31857725f4bdec1ede87e7`)
passed the observer's canonical block recheck. The retained bundle is
`observations/base-pro-rata-dependency-review-20261126.json` with verified
bundle root
`0x5b5917e2f69d10ccff1fbe2f9ece8b931e8adad45dd75d9efdf4857b5f549477`. It reports 16 of
18 dependencies `UNRESOLVED`; Circle USDC implementation and signature-checker
transitive rows are `QUALIFIED` subject to unresolved-input caveats. This is
not a multi-provider or finality-qualified observation and does not qualify
funding actors, external authorities, or selected PRF runtime contracts. No
transaction was signed or broadcast.

## Repeat-session support status (2026-11-27)

The implementation supports repeat verification and read-only transaction
reconciliation; it does not yet support safely continuing the protected Base
Sepolia pro-rata deployment end to end.

- **Implemented and tested:** stable deployment/session identity; append-only
  dependency verification attempts; deterministic repeat checks for pinned
  inputs; dependency baseline comparison, invalidation and operation-scoped
  policies; and read-only reconciliation of retained transaction attempts,
  receipts, state expectations and canonicality. Unknown or ambiguous
  transaction outcomes and reorg-sensitive observations fail closed.
- **Partial:** the read-only resume CLI re-evaluates dependencies and produces
  a gate report, but `deploy.ts --resume` does not consume that report to
  continue the protected deployment. There is no approved Base deployment plan
  or trust binding to authorize that integration. Handoff documentation is
  retained, but automatic cross-session agent orchestration is not implemented
  or demonstrated.
- **Blocked:** the selected PRF evidence verifier still needs owner review,
  release and an explicit production pin decision. Base needs an approved
  deployment plan, trusted approval/replay roots and operation authorizations.
  Independent live Base qualification has not been demonstrated.

Completion is limited to these three gates:

1. Approve, release and pin a PRF verifier that verifies the DQI evidence
   records.
2. Bind protected resume to the approved Base deployment plan, trusted roots
   and operation authorizations; keep the existing fail-closed guard until
   those bindings are accepted.
3. Qualify the positive resume path: resume only the exact pending action,
   never repeat completed transactions, and refuse continuation after
   dependency, canonicality or authorization changes.

For another agent session, carry a short handoff with source revision, selected
profile, completed work, exact test commands/results and unresolved blockers.
This is a documentation convention; no automatic session orchestration is
claimed. The earlier sections describe implementation increments and should be
read with this current status summary.

## Independent verifier and Base-binding disposition (2026-11-27)

**PRF evidence verifier: needs more evidence; do not pin.** The adapter's
fail-closed boundary checks the expected PRF commit and clean checkout, accepts
only fully verified bundles, recomputes the DQI record root, and requires a
signed attestation for the exact record and scope. At the clean pinned PRF
revision `01570a2cf6ae78b49b7379d14a5ac636ae6530c2`, the verifier reportedly
returns `hash-linked` for DQI records, which the adapter rejects. Candidate
`b381ec0aab3b2429efc956a81640b03e75810e84` reportedly verifies retained
fixtures and rejects mutations. This supports a verifier change, but candidate
results are not PRF owner approval, a release, or a production pin decision.
Keep the production pin unchanged pending owner review, release and explicit
reviewed pin selection.

**Base resume bindings: not reviewable as approvals; remain blocked.** The
selected Base profile has an empty `trustedApprovalAuthorityRoots` set, no
selected Base deployment plan, and no runner resume/replay trust binding. The
local 0.4.2 successor-fork plan does not authorize Base 0.4.0. Further, the
`deploy.ts --resume` path does not consume the reconciliation report and gate.
Do not infer trust roots or operation authorizations from local artifacts,
caller-supplied replay inputs or test fixtures. After bindings are selected
and approved, executor integration and positive resume qualification are still
required.

This review ran no tests or replay and grants no deployment approval. Evidence
references are the adapter implementation, replay CLI, this handoff, the
recorded pinned/candidate PRF checks, the Base operation trust configuration,
and the remaining completion plan.

## Frozen PRF verifier candidate evidence refresh (2026-11-30)

At frozen candidate `b381ec0aab3b2429efc956a81640b03e75810e84` (parent
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2`), PRF's focused bundle and
completeness suites pass 59 tests / 120 assertions. The source diff is one file
and applies the registered `:attestation-record` projection when checking
persisted attestation hashes; the empty-set integrity status no longer masks
an empty set as a passing integrity check. This local review is not PRF owner
approval.

The signed qualification fixture was stale after DQI qualification records
became scope-bound. It is regenerated with a fresh test-only Ed25519 key for
root `0x0aab5abd14c70513907755119f43e955e3a1488e23323596f33c6f3a645110d2`.
Updated bundle root is
`sha256:f45876513545be70aa2d8e28889b98dd9f7426ea39723d4534480ce5d3811029`;
registry root is
`sha256:dc25c076384b6a165a374895f9e54783b6d72822a454c459d7a83e2bfb0bf02a`.
The private test key was not retained. The exact frozen candidate's direct PRF
bridge verifies it as `fully-verified`; the pinned verifier still returns
`hash-linked` on the same record, and a malformed-record mutation is invalid.

The Node consumer adapter subprocess test remains inconclusive in this
sandbox: `execFileSync` cannot launch child processes here (`EPERM`, then
`ETIMEDOUT` for JJ), although direct JJ and Clojure shell commands work. A
temporary harness using the actual candidate PRF verifier outputs passed the
adapter's five assertions, but does not replace the required unsandboxed
adapter integration. Protocol-deployments typecheck passed and the focused
adapter test's non-integration case passed; four integration cases were
skipped without the PRF environment. PRF owner review/release and an explicit
consumer pin decision remain outstanding; the production pin is unchanged.
Base plan/trust bindings remain absent, the protected resume gate remains
fail-closed, and this work provides no deployment approval.

## Testnet integration refresh (2026-12-03)

This update supersedes the Nov 30 adapter-integration status above. A clean JJ
workspace was created at the exact PRF candidate
`b381ec0aab3b2429efc956a81640b03e75810e84`. The consumer adapter integration
then passed all 6 tests with no skips, including exact-commit checks, dirty
checkout rejection, scope/root/registry/attestor rejection, and signed record
verification. Candidate-backed retained operation replay passed 5/5 and still
reported Base BLOCKED. Typecheck passed; authority policy validation reported
VALID / BLOCKED; the focused authority and successor-profile suites passed
16/16; Base profile validation reported integrity VALID and 12 unresolved
readiness reasons. The full non-opt-in suite passed 488 tests with 6 skipped.
One earlier full-suite run had a missing replacement receipt; the affected test
passed alone and two subsequent full-suite runs passed.

The testnet verifier owner review/release and the protocol-deployments owner's
separate testnet pin decision remain open. The profile still has no approved
Base Sepolia deployment plan, genesis/registry orchestration, Safe address or
signer set, trusted approval roots, execution caller, funding/recipient
assignments, or FUND/ACTIVATE approvals. The proposed 2-of-3 Safe is only a
recommendation. The configured proof ELF/VKey identity still requires a
protocol-owner selection tied to an exact reproducible source build; current
Base USDC source/artifact equivalence is incomplete. No Base Sepolia
transaction was sent. These are testnet readiness blockers; mainnet authority
and deployment approval are outside this scope.
