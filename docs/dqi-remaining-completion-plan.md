# DQI remaining completion plan

**Scope:** Close the remaining implementation and evidence gaps for protected
pro-rata Dependency Qualification and Invalidation V1. The Base Sepolia profile
remains non-executable and BLOCKED throughout. This plan does not select a Safe,
release, verifier route, authority, funding intent or recipient, and does not
authorize deployment, signing, funding or activation.

## Current position

The DQI implementation and subsequent qualification-scope fixes were reviewed
at `af16618ea39c07b609a4103f7f0ba7570631cc95` (tree
`15ecdea0534c12421ce0769539fcab5946704f7e`) and carried forward in the
published `main` history. At the reviewed
`af16618` snapshot, a clean detached checkout passed typecheck and the full
non-opt-in test suite (483 passed, 5 skipped); retained replay passed (5 tests).
The PRF adapter
integration passes through `npm run test:prf-adapter`, which runs its blocking
Clojure verifier calls serially in a thread worker with a 120-second timeout.
Base profile validation remains integrity-valid and readiness-blocked with 12
reasons. The complete positive protected Base resume path was not tested
because it remains deliberately guarded.

The source snapshot is referenced by the repository's `main`/`origin/main`.
The current checkout is detached at that commit. The PRF verifier trust
limitation remains unresolved: no approved PRF owner release or Base testnet
trust record is established by this replay. Generic `deploy.ts
--resume` still does not consume the DQI reconciliation report or gate, and the
protected Base resume path remains refused pending an approved Base plan/trust
binding.

## Ordered work

### DQI-R1 — Maintain a reviewable source snapshot

1. Keep DQI source changes on the reviewed project branch; preserve unrelated
   protocol source-review drafts and worktree changes separately.
2. Re-run clean-checkout replay and focused tests from the current reviewed
   source revision whenever DQI code changes, recording the exact commit/tree,
   PRF revision and commands.

**Exit:** Independent replay uses a clean, reviewable source revision and
reproduces the same policy, observation, qualification and gate roots. The
replay report continues to distinguish deterministic evidence reproduction
from live chain authenticity, canonicality and finality.

**Status:** The clean replay at `af16618` is established. Results are recorded
in the [current handoff verification record](pro-rata-dependency-qualification-handoff.md#clean-checkout-verification-on-current-main-2026-11-17);
the PRF adapter worker issue is resolved by the dedicated serial test command.

### DQI-R2 — Resolve the PRF evidence-verifier trust boundary

1. Submit the current PRF candidate
   `a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139` (parent
   `9c964eb56b1c553688ee896b5039aa7447990744`) for PRF owner review; do not
   add it to Base Sepolia testnet trust meanwhile. The prior `b381ec0…`
   candidate is superseded for release review.
2. If accepted, publish it through PRF's normal release process; the consumer
   then makes the separate Base Sepolia trust decision described below. If
   declined, implement an approved compatible fix through that same process.
3. Against the resulting released revision, verify the exact DQI qualification,
   invalidation, approval and resume records as `fully-verified`; retain
   negative cases for wrong registry, identity, purpose, subject and attestor.
4. Re-run the gate and replay from the reviewed protocol-deployments snapshot.

**Exit:** A separately reviewed Base Sepolia testnet trust record names an
approved PRF release and verifies required evidence end to end, or the
limitation remains an explicit blocker and the gate continues failing closed.
A local candidate must never be represented as a released verifier.

**Owner boundary:** PRF review/release belongs to PRF maintainers. The
protocol-deployments change must not self-approve or silently repin it.

#### Review and release checklist

Keep the existing verifier reference at
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2` in retained replay trust inputs,
and keep the DQI operation gate fail-closed until every gate below is recorded.
The Base deployment executor is not wired to this verifier yet, so there is no
active Base testnet runtime pin to change in this step.
The current review candidate is
`a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139` (source tree
`c25506f6b46664aba427cf8528f4963a3c743a1a`), based on PRF `main` at
   `9c964eb56b1c553688ee896b5039aa7447990744`. It is review input, not a release
   or an approved testnet trust decision. The earlier `b381ec0…` candidate is
historical and superseded for release review.

**Gate status snapshot (2026-12-27):** This checklist is reviewable, but it is
not complete for PRF release or Base Sepolia testnet trust selection. The
status below distinguishes local evidence from decisions that only the relevant
owners can make.

| Step | Status | Evidence or remaining action |
|---|---|---|
| 1. Freeze review input | Frozen locally; release target pending | Candidate `a2cb887…`, parent `9c964eb…`, tree `c25506f…`, both changed files, and the JJ bookmark handoff are recorded in [review status](evidence/prf-dqi-review-2026-12-04/review-status.md). PRF maintainers still need to select the intended release target. |
| 2. Review trust-boundary change | Exact candidate technical review complete; release disposition held | Candidate `a2cb887…` was reviewed; focused bundle/completeness suites passed 60 tests and 124 assertions. No blocking code finding was identified. The review is handed off through the JJ bookmark; no GitHub PR is required. |
| 3. PRF-owned tests | Integration-dev conformance passed; exact candidate target unresolved | Repair bookmark [codex/prf-conformance-repair-20261227](https://github.com/protocol-robustness/protocol-robustness-framework/tree/codex/prf-conformance-repair-20261227) passed run [52139741120](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/52139741120), including 23-vector Rust/Clojure conformance. Candidate run [47309201918](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/47309201918) remains failed on PRF `main`; maintainers must choose the release target and align the exact candidate workflow before release acceptance. |
| 4. Consumer adapter integration | Passed against current candidate (2026-12-04) | Exact `a2cb887…` candidate: adapter integration 6/6, no skips; retained replay 5/5; full non-opt-in consumer suite 488 passed, 6 skipped. Logs are linked from [review status](evidence/prf-dqi-review-2026-12-04/review-status.md). This is candidate evidence, not release or pin approval. |
| 5. PRF release | Blocked on PRF maintainers | No owner disposition, immutable release reference, or artifact/package provenance is recorded. |
| 6. Consumer pin decision | Policy approved conditionally (2026-12-04); released pin pending | Protocol-deployments owner approved a separate Base Sepolia testnet pin to an immutable PRF release after PRF approval, provenance, and released-pin verification. No candidate or unreleased revision is approved or configured. |
| 7. Verify released consumer snapshot | Blocked by steps 5–6 | No released, reviewed pin exists to test. |

Candidate tests and consumer review do not substitute for PRF owner approval,
release, or the consumer's separate exact-release pin decision. The review
handoff uses JJ bookmarks; GitHub PR creation is not a gate in this workflow.

1. **Freeze review input.** The current local packet records candidate
   `a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139`, parent
   `9c964eb56b1c553688ee896b5039aa7447990744`, source tree
   `c25506f6b46664aba427cf8528f4963a3c743a1a`, and the two changed files.
   PRF maintainers still need to select the release target. Any follow-up fix
   gets a new candidate revision and restarts review of the changed scope.
2. **Review the trust-boundary change.** PRF reviewers trace the registered
   `:attestation-record` projection from object hashing through bundle
   verification and confirm the attestation ID, subject hash/kind, claim,
   signature, integrity, registry root, and object-integrity results remain
   bound. Review empty-attestation behavior and malformed/duplicate records.
   Record reviewer identities, findings, disposition, and the exact source
   revision reviewed.
3. **Run PRF-owned tests on a clean checkout.** Run the focused bundle and
   completeness suites at the frozen candidate revision and retain command,
   tool versions, test/assertion counts, and logs. Include positive signed DQI
   qualification, invalidation, approval, and resume records; negative cases
   for wrong registry, identity, purpose, subject, attestor, signature,
   integrity, malformed records, and empty attestations. Candidate-only
   focused-suite results do not replace the release-candidate run.
4. **Run the consumer adapter integration.** The clean consumer checkout has
   passed adapter integration 6/6 with no skips against exact candidate
   `a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139`, including signed DQI record
   kinds and fail-closed negative cases. Retained replay passed 5/5 and the
   full non-opt-in suite passed 488 tests with 6 opt-in skips. Re-run these
   against the released PRF revision after PRF release; candidate results do
   not substitute for owner approval or released-pin verification.
5. **Release through PRF's normal process.** PRF maintainers approve the
   reviewed revision, publish the release, and record the immutable release
   commit/tag plus artifact/package provenance. If review requires changes,
   return to step 1 with the new revision. No protocol-deployments pin change
   is part of PRF release approval.
6. **Make the consumer pin decision explicitly.** The protocol-deployments
   owner has approved the policy to use a separate Base Sepolia testnet pin
   after PRF release and verification. The actual pin remains pending: record
   approval for the exact released commit, registry root(s), and attestor
   identities in a separate reviewed change. The trust record must be scoped to
   Base Sepolia and the selected profile/release. Do not point at an isolated
   workspace or mutable branch, and do not change unrelated trust inputs.
7. **Verify the pinned consumer snapshot.** From a clean reviewed
   protocol-deployments revision, rerun the adapter integration and retained
   operation replay with the released commit. Confirm expected DQI records
   verify, negative mutations fail closed, and replay roots/results are
   deterministic. Record skipped or environment-blocked runs as incomplete.

**Release exit evidence:** PRF review disposition and release reference;
clean candidate test logs; successful adapter integration for the exact
released commit; consumer pin review; and a clean retained replay report.
Until all are present, keep retained replay trust inputs unchanged and the
DQI gate fail-closed. This checklist does not approve Base authority roots,
operation authorizations, or deployment.

### DQI-R3 — Integrate read-only resume reconciliation at the execution boundary

1. Specify the interface between retained session/receipt records,
`reconcile-deployment-resume.ts`, and the pending-operation DQI gate.
2. Add a dry-run/local-only integration point to the existing resume path that
   reconstructs deployment/session/plan/release identity, reconciles submitted
   transaction identity and canonical receipt/state, and evaluates the pending
   operation gate before any continuation is proposed.
3. On unknown outcome, dropped/replaced transaction, receipt reorganization,
   changed dependency, missing evidence or failed pending-operation gate, stop
   without replaying the action. A reconciliation result must never act as an
   approval.
4. Test successful prior deployment/governance actions are not repeated, and
   test ambiguous transaction outcomes and reorganization with local EVM
   fixtures. Keep this integration disabled for the Base profile.

**Exit:** Resume is idempotent in local deterministic tests, reconciles actual
chain state before proposing continuation, reruns the pending operation gate,
and cannot bypass FUND or ACTIVATE requirements. No Base transaction path is
enabled.

**Progress:** The read-only Base observer and CLI now support an explicit
`RESUME` observation bound to a required pending operation. The local Anvil
resume CLI test feeds the actual reconciliation and fresh observer bundle into
the operation evaluator; the pending FUND remains BLOCKED. This is a read-only
integration test, not execution-runner integration. `deploy.ts --resume` still
does not consume the report or gate.

### DQI-R4 — Final combined acceptance and handoff

Run from the reviewed clean checkout:

- Typecheck and the focused DQI-2A..2F/operation/resume test suites.
- PRF adapter tests against the approved pinned PRF revision.
- Deterministic retained-bundle replay, including negative mutations and
  synthetic allow plus Base BLOCK paths.
- Base profile validation and `git diff --check`.
- Regenerate the operation-by-dependency matrix from the exact validated
  policies used by the gate; verify withdrawal scopes against selected
  contract behavior and label on-chain versus off-chain controls.

Retain exact command output/counts, source revisions, policy and evidence roots,
skipped-test explanations, supersession links and limitations in the handoff.
Never relabel fixture tests as live Base qualification.

**Exit:** Another reviewer can reproduce the blocked Base decision and synthetic
test decisions from retained inputs without conversational context. The Base
profile remains integrity-valid, non-executable and BLOCKED.

## Separate Base readiness inputs

These are explicit selection, authority, release or live-evidence blockers, not
defaults for implementation work:

- Coherent release/proof/schema decision keeping Base `0.4.0`, local `0.4.2` and
  PRO-95 `0.4.3` distinct until an approved composition is recorded.
- Selected Safe address and independently approved authority configuration,
  approval roots and execution caller.
- Selected verifier/key/schema bindings required by the approved release; do
  not invent a gateway or route for the current direct-verifier profile.
- Final USDC provenance/capability evidence, and an approved funder, spender,
  recipient, amount and operation intent before balance/allowance qualification.
- Live observations at a pinned, canonical Base Sepolia block, independent
  checks/finality policy, and release-specific positive/negative behavior tests.
- Separate, fresh approvals for funding and activation.

Resolving any item requires the appropriate owner or authority decision. DQI
implementation must keep these unresolved values explicit and preserve the
BLOCKED readiness result.

## Completion rule

DQI implementation completion and Base deployment readiness are separate
claims. R1–R4 close the remaining software/evidence work. They do not qualify a
live Base deployment or authorize any operation. Base remains BLOCKED until its
separate release, authority, dependency, live-evidence and operation-approval
requirements are satisfied through approved processes.

## Latest reviewability update (2026-11-07)

The DQI snapshot has been rebased onto current `main` and the resume observer
adapted to current deployment records, which do not retain raw signed
transactions or replacement attempts. The observer checks known hashes,
receipts and canonical block-pinned state; when the transaction cannot be
reconciled it blocks with an ambiguous outcome and does not propose a retry.
On the rebased snapshot: typecheck passed, the full suite passed (405 passed,
5 skipped), `git diff --check` passed, and Base profile validation remains
integrity-valid and BLOCKED. This does not connect the observer to the
`deploy.ts --resume` executor. The source is now in persistent local branch
`codex/dqi-v1-review` at
`~/Code/.workspaces/protocol-deployments-dqi-v1` (commit
`b82fd18fccd8513c50f9564588a84c3e6ce555fa`); no remote branch or PR was
created. The original project checkout `.git` is read-only, direct pushes lack
credentials, and the GitHub connector write action is blocked by its approval
gate. The next R1 step requires a supported project-branch publishing path.

The receipt/head consistency finding was fixed in commit `de6e4d2`:
transactions and receipts newer than the captured observation head now block
with `TRANSACTION_AFTER_OBSERVATION_HEAD`, and the observation-head identity is
included in transaction evidence. The change is now applied in the main
`~/Code/protocol-deployments` workspace. There, typecheck and all tests (420
passed, 5 skipped) pass, and Base profile validation remains blocked. Four
legacy TypeScript files removed by current main were deleted; other older
historical paths removed upstream were retained. The separate R3 release blocker remains:
`deploy.ts --resume` is not wired to the gate because no approved plan binding
is available. No merge commit was created because the workspace `.git` is
read-only. Do not enable Base resume.

## Current sequenced status (2026-11-08)

R1 now has a committed local review snapshot based on current workspace base
`b5f6a2e`: implementation commit `7d7e59b08da23778e6da09ba18f37e51b8bc8d0c`
(tree `3779dee867b139ea478b7537025ee454b1c12e13`). The clean detached checkout
passed typecheck, the full suite (477 passed, 5 opt-in skips), Base profile
validation and diff checks. This is not a remote branch or maintainer review.

R2 was tested against clean worktrees at the configured PRF replay trust pin
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2` and local candidate
`b381ec0aab3b2429efc956a81640b03e75810e84`. The pinned verifier returns false
for the DQI records (`hash-linked`); the candidate returns fully verified for
the signed fixtures while rejecting mutations. Read-only GitHub inspection
found no remote candidate branch or PR. Owner review, release and a reviewed
pin decision remain outstanding; existing replay trust inputs were not changed.

R3's missing binding is now confirmed in the actual profile: it declares no
Base deployment plan, has an empty `trustedApprovalAuthorityRoots` list, and
contains no runner resume/replay trust binding. The only selected plan file is
the local successor-fork plan for the separate `0.4.2` candidate. It cannot
serve as a Base `0.4.0` plan. `deploy.ts` refuses protected Base resume before
profile/runtime setup, with a CLI-level regression test. Positive runner-gate
integration cannot safely reconstruct a Base plan/session identity or trust
the gate until the approved Base plan and trust roots exist. Do not infer them
from local artifacts or caller-supplied replay inputs.

R4 deterministic acceptance is reproducible from the local review snapshot;
the exact PRF pin/candidate test results and limitations are recorded in the
handoff. Live Base qualification, authority approval and operation
authorization remain absent.

## Clean-checkout R1 replay (2026-11-15)

The committed source was cloned to `/tmp/protocol-deployments-r1-clean` and
checked out detached at `4521a2feb9378bb8cd57762f0f63a923e5c47f08`; the source
worktree was clean and its tree root was
`43a2e0f7267cb78211efa69d580ecab94dc05bc3`. The PRF checkout used for pinned
adapter checks was clean at `01570a2cf6ae78b49b7379d14a5ac636ae6530c2`.

Commands and results from that checkout:

- `npm run typecheck` — passed.
- `npm test -- --reporter=dot` — 63 files passed; 479 passed, 5 opt-in PRF
  integration tests skipped.
- `npm test -- --reporter=dot test/operation-replay-package.test.ts` with the
  pinned PRF test repository and commit — 5 passed. Retained replay was
  deterministic and continued to report the Base operation as BLOCKED.
- `test/prf-evidence-adapter.test.ts` was run by scenario against the clean
  pinned PRF revision with a writable temporary Java/Maven cache and extended
  test timeout. Qualification verification, invalidation/approval/resume
  verification, and untrusted registry/identity/attestor rejection each
  passed individually. Running the whole adapter file as one command caused a
  Vitest worker `onTaskUpdate` timeout after the tests reported passed, so the
  per-scenario results are the valid recorded runs.
- `npm run validate:base-sepolia-entitlement-profile` — integrity VALID;
  deployment BLOCKED with 12 unresolved readiness reasons.
- `git diff --check` — passed.

An initial full-suite run with the PRF opt-in environment enabled used the
read-only default Maven cache and printed dependency-write errors; it is not
used as acceptance evidence. The clean full-suite result above ran without
opting into those slow PRF tests. The separate pinned adapter scenarios used
`JAVA_TOOL_OPTIONS=-Duser.home=/tmp/dqi-java-home` to keep Maven writes out of
the read-only home directory.

R1 reproducibility is now satisfied for this committed local snapshot. Remote
publication and maintainer review remain outstanding. R2 still requires PRF
owner review/release and an exact released Base testnet trust decision. R3
still requires an approved Base plan/trust binding before safe positive runner
integration can be implemented. Base readiness and execution remain blocked.

**Supersession note (2026-11-17):** The scope fixes and clean-checkout
verification on current `main` supersede the historical 2026-11-15 results.
See the [current handoff verification record](pro-rata-dependency-qualification-handoff.md#clean-checkout-verification-on-current-main-2026-11-17)
for the latest exact commit/tree and test results. The full non-opt-in suite
and PRF adapter integration both passed; the latter requires the dedicated
serial test command.

## Historical candidate evidence refresh (2026-11-30; superseded 2026-12-04)

At the time of this record, the PRF review candidate was
`b381ec0aab3b2429efc956a81640b03e75810e84`,
parent `01570a2cf6ae78b49b7379d14a5ac636ae6530c2`. Its source change is limited
to `src/resolver_sim/evidence/attestation_bundle.clj`: persisted attestation
objects now use the registered `:attestation-record` projection, and an empty
attestation-integrity result is warning rather than accidentally passing via
`every?` on an empty set. Source review found this consistent with PRF's
attestation ID and signature projection. This is a local source review, not
PRF maintainer approval.

In a clean JJ workspace at the exact frozen candidate, the focused bundle and
completeness tests passed: 59 tests, 120 assertions, 0 failures/errors. The
consumer fixture had become stale after DQI qualification roots gained
profile/operation/pending-operation/observation scope: its signature named old
root `0x899859…`, while the current record computes `0x0aab5a…`. I regenerated
the test-only attestation with a fresh local Ed25519 key and updated the V2
fixture. New bundle root:
`sha256:f45876513545be70aa2d8e28889b98dd9f7426ea39723d4534480ce5d3811029`;
attestor registry root:
`sha256:dc25c076384b6a165a374895f9e54783b6d72822a454c459d7a83e2bfb0bf02a`;
attestation ID:
`3ad760f377b7df7705ba815605a588d386dce85b0c29f2703ff943117fa66953`.
The private test key was not retained. Candidate PRF direct bridge verification
reports `fully-verified`, with bundle, registry, signature, record integrity
and object integrity passing. The pinned `01570a2…` direct bridge reports
`hash-linked` and fails persisted-object integrity for the same signed record.
A malformed-record mutation against the candidate reports `invalid`,
`verified=false`, with integrity/signature failures.

The exact-candidate consumer adapter integration completed on 2026-12-03 from
a clean JJ workspace whose parent was
`b381ec0aab3b2429efc956a81640b03e75810e84`. With
`PRF_DQI_TEST_COMMIT=b381ec0aab3b2429efc956a81640b03e75810e84`, all six
adapter tests passed with no skips, including the dirty-checkout regression.
The candidate-backed `test/operation-replay-package.test.ts` run passed all
five tests and retained the Base BLOCK result. `npm run typecheck` passed;
Base authority policy validation reported VALID / BLOCKED; the focused
authority-policy and successor-profile suites passed 16/16.

The first sandboxed adapter attempt failed because Node could not spawn JJ
(`EPERM`); rerunning the same test with approved command access completed.
This records candidate integration, not PRF owner approval, release, consumer
pin approval, or verification against a released revision.

PRF owner source review/release remains outstanding (step 5). The conditional
testnet pin policy is approved, but selection of an exact released revision
and its trust roots (step 6), followed by released-pin verification (step 7),
cannot start yet. Keep existing replay trust inputs unchanged and the Base
resume gate fail-closed. No Base deployment plan, trust roots,
operation authorizations, or deployment approval were inferred or added. This
refresh ran no live-chain checks and does not itself constitute deployment
approval.

## Execution plan for remaining integration and approvals (2026-12-01)

Run these phases in order. A later phase cannot waive an earlier gate. The
existing replay trust reference remains
`01570a2cf6ae78b49b7379d14a5ac636ae6530c2`; Base deployment and protected
resume remain fail-closed.

### A. Complete the consumer integration run

**Owner:** protocol-deployments maintainer or CI operator.

1. Use clean checkouts of the reviewed protocol-deployments revision and PRF
   current PRF candidate `a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139`. Record
   both immutable revisions and tree identities.
2. In a runner that permits Node child processes to invoke JJ and Clojure, run:

   ```sh
   npm ci
   npm run typecheck
   PRF_DQI_TEST_REPOSITORY=/absolute/path/to/clean/prf PRF_DQI_TEST_COMMIT=a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139 npm run test:prf-adapter
   ```

   Give Java/Maven a writable temporary cache if required. Do not weaken
   checkout, signature, scope, or integrity checks to accommodate the runner.
3. Require all adapter integration cases to execute with no integration skips.
   Retain commands, tool versions, exit status, and complete output. Confirm
   all four DQI record kinds verify only for the matching signed scope, while
   wrong commit, dirty checkout, malformed/tampered record, invalid signature,
   untrusted registry/identity, wrong attestor, and scope mutations fail closed.
   The current adapter suite includes the dirty-checkout regression; the
   recorded 6/6 candidate run passed it. Retain a clean checkout and preserve
   that negative case in any follow-up candidate.
4. Run retained operation replay with the same candidate using:

   ~~~sh
   PRF_DQI_TEST_REPOSITORY=/absolute/path/to/clean/prf PRF_DQI_TEST_COMMIT=a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139 npm test -- --pool=threads --maxWorkers=1 --minWorkers=1 --testTimeout=120000 test/operation-replay-package.test.ts
   ~~~

   Record replay roots and results. Base must remain BLOCKED. If a case fails
   or skips, fix the runner setup and repeat from clean checkouts. Direct bridge
   output and the temporary test harness are supporting evidence, not a
   substitute for this integration.

**Exit evidence:** successful adapter and replay logs from the exact clean
revisions, with every required integration case executed and trust checks
unchanged.

### B. Obtain PRF review and release

**Owner:** PRF maintainers. The consumer can provide evidence but cannot approve
on PRF's behalf.

1. Submit a review packet with the frozen candidate and parent, source tree
   hash, changed-file summary, trust-boundary analysis, candidate test logs, and
   completed consumer integration evidence from phase A.
2. PRF reviewers record reviewer identities, reviewed commit, findings,
   disposition, and required fixes. A changed candidate restarts review and
   phases A/B against the new immutable revision.
3. If accepted, PRF maintainers publish through their normal release process
   and record the immutable release tag/commit and artifact/package provenance.
   If rejected or unreleased, leave existing replay trust inputs unchanged and
   record the blocker; do not consume the candidate in Base testnet trust.

**Exit evidence:** explicit PRF owner approval and an immutable released
revision with provenance. Local test success is not approval.

### C. Make and verify the consumer pin decision

**Owner:** protocol-deployments owner and reviewer.

1. Review PRF's disposition and release evidence. Record a separate explicit
   decision naming the Base Sepolia profile, release, exact commit, registry
   root(s), trusted evidence attestors, and testnet-only rationale.
2. Only after approval, add the verifier reference to a separately reviewed
   Base Sepolia trust configuration. Pin the immutable release, never a local
   workspace or mutable branch; leave unrelated trust inputs unchanged.
3. From a clean checkout of the reviewed pin change, rerun typecheck, the full
   non-opt-in suite, adapter integration, and retained replay against the
   released PRF commit. Require no skipped required integration cases,
   deterministic replay roots, expected positive verification, and rejection
   of negative mutations. Validate Base profile integrity and retain its
   BLOCKED readiness reasons.

**Exit evidence:** reviewed testnet pin decision/change and clean
release-pinned test report. Until those exist, leave retained replay trust
inputs unchanged and keep DQI evidence gates fail-closed. This conditional
testnet policy does not approve the candidate, authorize a release, or change
any production pin. The deployment executor still needs a separately reviewed
integration with the approved testnet trust record before the gate can protect
deployment or resume.

### D. Resolve Base bindings before positive resume integration

**Owners:** protocol/release owner and designated Base approval authority.

Obtain and review through the approved authority process: a coherent Base
release/proof/schema selection, deployment plan, Safe and trusted approval
roots, execution caller, verifier/key/schema bindings, dependency provenance,
funding/recipient/amount intent, canonical live observation and finality policy,
and separate fresh FUND and ACTIVATE approvals. Record the authoritative
source and immutable scope for each. Do not derive values from local fixtures,
the successor-fork plan, replay inputs, or this implementation work.

Only after those inputs are selected, connect read-only reconciliation to a
local/dry-run resume evaluator. Test that completed actions are not repeated
and that changed dependencies, missing or changed approvals, unknown or
replaced transactions, receipt reorganizations, and gate failures stop without
continuation. Keep Base transaction execution disabled; reconciliation is not
approval.

**Exit evidence:** independently approved Base plan and trust bindings,
positive and negative local resume-gate tests, and review confirming no
transaction path was enabled. Without the owner inputs, R3 stays blocked and
`deploy.ts --resume` must continue refusing protected Base resume.

### E. Final acceptance and handoff

After A–D, run the R4 acceptance list from one clean reviewed snapshot. Record
source and dependency revisions, test commands/results, policy and evidence
roots, skipped tests, approval/release references, Base readiness reasons, and
remaining limitations in the handoff. An independent reviewer must be able to
reproduce released-pin verification and the fail-closed Base decision.
Engineering acceptance does not itself authorize deployment.

**Current status (2026-12-04):** A passed against the frozen candidate. B still
needs PRF owner review/release. C's conditional testnet-only pin policy is
approved, but the exact released commit, trusted registry root(s), attestor
identities, and clean released-pin verification remain outstanding. No
candidate is pinned, and the Base executor has no selected DQI verifier
configuration. D needs the approved Base Sepolia plan and scoped testnet
authority/operation inputs; E needs final clean acceptance after those inputs
and decisions exist. This plan does not approve a release, supply trust roots,
or authorize deployment.

## Accepted bounded testnet planning defaults (2026-12-03)

The user accepted these defaults for planning. This records scope and review
criteria only; it does not select trusted inputs, change the profile's blocked
status, authorize deployment, or populate approval roots.

| Setting | Proposed default | Boundary |
|---|---|---|
| Network | Base Sepolia, chain ID 84532 | Fixed testnet scope; no mainnet use. |
| Artifact scope | Existing Base profile's 0.4.0 bundle | Use only to review/reproduce this profile. Do not substitute the separate local 0.4.2 successor-fork bundle or claim the 0.4.0 findings are fixed. |
| Deployment graph | The 13 contracts enumerated in config/pro-rata-v2-entitlement/base-sepolia.profile.json | Scope only. Circle USDC is an external token; the authority Safe is selected externally. Do not deploy a token, Safe, Governor, or Timelock under this proposal. |
| Test asset | Circle Base Sepolia USDC, 0x036CbD53842c5426634e7929541eC2318f3dCF7e | Planning selection only. Recheck code/metadata at the selected block and resolve the recorded full source/artifact equivalence gap before funding. |
| Demonstration cap | 80 USDC total reserve; 10 protected; 70 allocatable | Accepted planning cap, using 6-decimal base units; a separate exact-amount operation approval remains required. |
| Beneficiary split | 35 / 21 / 14 USDC | Accepted planning split; actual recipients and a separate operation approval are still required. |
| Governance authority model | One dedicated Safe, 2-of-3 threshold | Accepted topology only. Require authority-owner selection, independent signer/custody review, recovery and revocation plan. No Safe address, owners, signer root, or trust root is selected here. |
| Role separation | Reviewer distinct from deployer, governance/registry authority, operator, and funding authority; operator distinct from reviewer and governance/registry authority | Retain the existing authority-policy separation rules; document any exception through the approved governance process before use. |
| Execution caller | A separately reviewed contract with pinned runtime identity and exact approved-plan binding | No EOA or arbitrary caller default; leave unset until the deployment owner selects and approves it. |
| Proof identity/schema | No default until an exact-source reproducible build agrees with ELF, VKey, and schema pins | Keep admission disabled while the recorded source/build mismatch remains unresolved. |
| Finality | Require block-hash-pinned observations, independent RPC agreement, and an owner-approved Base finality policy | No fixed confirmation count is proposed; record the policy before qualification. |
| Operation approvals | Fresh, separate FUND and ACTIVATE approvals bound to the exact profile, release, operation, amount, recipients, policy, and evidence roots | Never reuse an approval across operations or sessions. Leave trustedApprovalAuthorityRoots empty until the authority and trust roots are independently approved. |
| PRF verifier | Leave existing replay trust references unchanged until PRF review/release and a separate consumer pin decision | Current candidate a2cb887… remains review input only; b381ec0… is superseded. Acceptance of planning defaults or the conditional testnet pin policy does not approve an exact commit. |

Applying these defaults records the user's planning choices. It does not mean
filling unresolved addresses or roots with fixture values. The profile must
continue reporting deploymentEnabled: false and BLOCKED until each required
owner supplies and approves its own scoped inputs.

## Testnet verification update (2026-12-03)

The exact frozen PRF candidate was checked out in a clean JJ workspace at
b381ec0aab3b2429efc956a81640b03e75810e84. From this protocol-deployments
working tree:

- PRF_DQI_TEST_REPOSITORY=/tmp/prf-dqi-candidate-20261203
  PRF_DQI_TEST_COMMIT=b381ec0aab3b2429efc956a81640b03e75810e84
  npm run test:prf-adapter — 6 passed, 0 skipped. This includes the new
  dirty-checkout regression and verifies signed qualification, invalidation,
  approval, and resume evidence.
- PRF_DQI_TEST_REPOSITORY=/tmp/prf-dqi-candidate-20261203
  PRF_DQI_TEST_COMMIT=b381ec0aab3b2429efc956a81640b03e75810e84
  npm test -- --pool=threads --maxWorkers=1 --minWorkers=1 --testTimeout=120000
  test/operation-replay-package.test.ts — 5 passed; retained replay remained
  deterministic and BLOCKED.
- npm run typecheck — passed.
- Authority policy validation — VALID / BLOCKED; focused authority-policy and
  successor-profile suites — 16 passed.
- npm run validate:base-sepolia-entitlement-profile — integrity VALID;
  deployment BLOCKED with the 12 unresolved reasons listed above.
- Full non-opt-in suite — 488 passed, 6 skipped. An earlier run had one
  missing-replacement-receipt assertion; that test passed alone, and two
  subsequent full-suite runs passed (487/6 and 488/6). Monitor this intermittent
  deployment-engine test timing issue; it is not consistently reproduced.

The sandboxed first adapter invocation could not spawn JJ (EPERM); the same
test passed when run with command access that permits its JJ/Clojure subprocesses.
This resolves the candidate adapter integration gap, but PRF owner review and
release, selection of the exact testnet pin, and verification against that
released pin remain pending. The conditional pin policy is approved; no Base
runtime verifier binding is selected. The full-suite runs and one intermittent
test failure are recorded above.

No Base Sepolia transaction was sent. The Safe 2-of-3 topology is accepted for
planning, but is not an approved signer configuration. Testnet deployment still requires an
approved Base plan and genesis/registry orchestration, exact-source proof
identity, testnet authority assignments and operation approvals, fresh asset
qualification and funding readiness. These are testnet blockers; no mainnet
authority or deployment approval is claimed or required by this plan.

## PRF trust-boundary update (2026-12-04)

The frozen `b381ec0…` review input was based on the older pin commit and is not
present on the public PRF remote. Current PRF `main` is
`9c964eb56b1c553688ee896b5039aa7447990744`; the same source fix and a persisted
object-integrity regression test were reapplied there as review candidate
`a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139` (tree
`c25506f6b46664aba427cf8528f4963a3c743a1a`). Changed files:
`src/resolver_sim/evidence/attestation_bundle.clj` and
`test/resolver_sim/evidence/attestation_bundle_test.clj`.

The candidate focused bundle and completeness suites passed 60 tests and 124
assertions. The review handoff uses the JJ bookmark
[`codex/dqi-attestation-projection-review-20261204`](https://github.com/protocol-robustness/protocol-robustness-framework/tree/codex/dqi-attestation-projection-review-20261204).
JJ bookmarks are the review handoff; a GitHub PR is not required. A prior PR
creation attempt was rejected by the active approval gate, but that is not a
blocker for the bookmark review process. The broad PRF CI run did not complete
successfully in this runner: its artifact leak checks and Clojure cache write
failed, later suite artifacts had hash mismatches, and the run was stopped
during Monte Carlo. Do not count it as release-candidate acceptance.

Against this new exact candidate, protocol-deployments passed typecheck, the
full non-opt-in suite (488 passed, 6 skipped), adapter integration (6/6, no
skips), and retained replay (5/5). Base profile and authority-policy validation
remain VALID / BLOCKED, and `git diff --check` passed. Full command output is
retained in [consumer-acceptance.log](evidence/prf-dqi-review-2026-12-04/consumer-acceptance.log);
the focused PRF test output is in
[prf-focused-tests.log](evidence/prf-dqi-review-2026-12-04/prf-focused-tests.log).

## Consumer review and conformance workflow update (2026-12-12)

The technical review of exact candidate `a2cb887…` inspected its two-file diff
and reproduced the focused bundle and completeness suites in a clean JJ
workspace: 60 tests, 124 assertions, 0 failures. No blocking code finding was
identified. Release approval remains held pending a conformance run on the
selected release target and recorded artifact provenance.

The PRF conformance workflow [run 47309201918](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/47309201918)
failed in its Rust/Clojure/Forge job at the artifact check because the candidate
branch, based on PRF `main` at `9c964eb…`, has neither
`prf-runner/artifact-lock.json` nor the PRF runner directory even though its
workflow expects that path. This is a branch/workflow mismatch outside the
candidate's two-file diff.

The repository default branch advanced to `integration-dev` at
`aa44b0516fd220edbfaae54b603d6a64b02bfdae`. The workflow and artifact-lock
repair was pushed with JJ bookmark
[`codex/prf-conformance-repair-20261227`](https://github.com/protocol-robustness/protocol-robustness-framework/tree/codex/prf-conformance-repair-20261227),
tip `8a0bfd7ea887c82fa6c9c2be7e82434710c6ccab`. It fixes all three stale lock
paths, pins the published coprocessor reconciliation revision
`e6f056a4e8a6cc78b11dd4c87d07ec9679fbf20d`, and makes the embedded JAR build
timestamp honor `SOURCE_DATE_EPOCH`.

The repair passed [PRF conformance run
52139741120](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/52139741120):
Rust formatting, clippy, tests, release build, PRF JAR build, artifact and
vector roots, Forge build/tests, and Rust/Clojure conformance. Local conformance
also matched **23/23 vectors**. The CI runner's JAR root is locked to its
observed deterministic output; the local GraalVM build emits a different root,
while the vector-set root agrees. Full history confirms locked source commit
`8b4ea276…` is an ancestor of the earlier `integration-dev` head; the contrary
statement came from a shallow checkout and was incorrect.

The successful run is on `integration-dev`. Candidate `a2cb887…` remains on
the separate PRF `main` line, and its [workflow run
47309201918](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/47309201918)
still fails because that branch lacks the runner tree expected by its workflow.
PRF must choose the release target and align the exact candidate and workflow
lineage before candidate release acceptance.

The review is handed off through JJ bookmark
`codex/dqi-attestation-projection-review-20261204`; no GitHub PR is expected.
PRF release disposition, intended release target, successful conformance run
for the exact candidate on that target, release approval, and artifact
provenance remain outstanding. The conditional
consumer policy does not authorize pinning this candidate. Existing replay
trust inputs remain unchanged, and verification against a released pin cannot
begin until PRF release and the exact consumer decision exist. The Base executor
still does not consume the DQI gate; protected Base resume remains disabled. No
Base approvals, roots, plan, or deployment authorization were supplied or
inferred.
