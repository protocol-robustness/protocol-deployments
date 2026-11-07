# DQI-2E completion plan

**Scope:** Close the remaining protected pro-rata operation-policy acceptance
gaps in the current workspace. Base Sepolia remains non-executable and blocked.
This plan does not select a Safe or release, or authorize deployment, signing,
funding or activation.

## Current state

- Eight versioned operation policies and a deterministic evaluator exist in
  `src/deployment/operation-policies.ts`.
- Policies are built from the profile dependency inventory, closure is
  deterministic, unresolved Base dependencies block, and synthetic tests
  exercise operation-specific invalidation and approvals.
- The gate accepts only PRF bundles reported as `fully-verified`. The pinned
  PRF checkout reports the retained DQI bundle as `hash-linked`, and the
  adapter correctly rejects it. A disposable PRF candidate with the targeted
  integrity fix verifies the same bundle as `fully-verified`.
- Corrected the contradictory gate fixture: a `hash-linked` reference now
  blocks, while only a `fully-verified` synthetic reference can satisfy the
  gate test. Split malformed commit-pin validation from the integration check
  that compares a valid-shaped wrong pin to an available clean checkout.
- Generated a retained operation/dependency coverage matrix from the
  profile's validated, unresolved Base policy set at
  `config/pro-rata-v2-entitlement/operation-policy-coverage.v1.json`; a test
  checks the artifact against regenerated policy output.
- Removed the evaluator's boolean `verifyEvidence: () => true` success path;
  evidence verification must return a structurally valid `fully-verified`
  PRF reference. Added negative checks for boolean success and a qualification
  carrying a substituted baseline root that the verifier rejects. `RESUME`
  also rejects itself as its pending operation.
- A `RESUME` allow decision now retains the pending operation gate's own
  decision root and the pending operation's accepted qualification and approval
  references. All eight allow paths have a regression check for policy root,
  policy-set root, decision commitment and applicable evidence roots.
- The Base profile has no selected Safe and no trusted operation-approval
  authority roots. This is an intentional readiness blocker, not an
  implementation task to fill with invented values.
- The working tree contains other existing changes. Keep this increment
  limited to the DQI evidence/gate tests and documented results; do not reset
  or rewrite unrelated files.

## Ordered work

### 1. Lock the PRF evidence trust boundary

1. Make all gate tests reject a `hash-linked` bundle, including qualification,
   invalidation, approval and resume evidence. Verify the precise blocking
   reason code and ensure no evidence reference is emitted as verified.
2. Exercise the adapter against the currently pinned clean PRF commit and
   confirm that it fails closed for the retained bundle.
3. Exercise it against the candidate PRF source fix in a clean disposable
   checkout. Confirm the exact bundle becomes `fully-verified`, signatures,
   registry and subject roots still validate, and the returned verifier commit
   is the tested commit.
4. Keep the candidate source change unapproved/unpublished until its owning PRF
   review and release process accepts it. Do not silently repin production
   configuration to the candidate commit.

**Progress:** the source gate rejects `hash-linked`; focused operation-policy
tests assert this exact reason. Adapter tests pass against both the old pinned
checkout (fail closed) and the fixed candidate (fully verified). Candidate PRF
review and production pin adoption remain open governance/release work.

**Exit:** after the gate suite passes, preserve the explicit statement that
the current production trust configuration blocks evidence its pinned verifier
cannot fully verify.

### 2. Close operation-policy acceptance tests

Run a table-driven matrix for all eight operations. For each, assert policy
root, exact dependency closure, structured reason codes and evidence roots for
both allow and block cases. Cover:

- missing, unknown, unresolved and invalid-baseline dependencies;
- relevant versus unrelated invalidation;
- stale and noncanonical observations;
- wrong chain, release, deployment and session;
- qualification without authorization;
- missing FUND approval, FUND approval reused for ACTIVATE, and cross-session
  approval replay;
- Safe and SP1 scoped invalidation; unrelated Safe/SP1 changes must not block
  beneficiary or depositor withdrawal;
- `RESUME` reconciliation followed by re-evaluation of the pending operation.

Use a synthetic, fully qualified fixture only for positive gate tests. Keep it
clearly identified as test evidence, never Base qualification evidence. Verify
the generated operation/dependency matrix against the evaluator's actual
closure and invalidation behavior.

**Progress:** the focused policy tests cover all eight positive paths and
operation-specific missing qualification/approval paths, plus invalidation,
freshness, identity, authority and resume cases. The regression tests assert
exact policy and evidence-root commitments for all eight allow decisions.

**Exit:** run the final focused suite and retain the exact profile-blocked
result in the handoff. No public operation is authorized by these fixtures.

### 3. Verify evidence replay and decision determinism

From a clean copied workspace, replay retained inputs and verify that identical
policy, qualifications, invalidations, approvals, identity and current-block
inputs produce byte-identical decisions and roots. Mutate one input at a time
and assert the corresponding root or decision changes. Preserve prior failed
and superseded records; do not rewrite historical evidence.

**Exit:** replay is deterministic and clearly distinguished from authentic,
canonical live-chain observation or authority approval.

**DQI-2F progress:** the current tree passed this replay from an isolated copy.
The test independently rehashes the policy-bound gate decision and composed
qualification record, verifies the retained observation/policy roots, and
checks two output files are byte-identical. Replay report flags live reads as
false and observation authenticity/canonicality as not independently
reverified. This does not qualify the live Base dependencies.

The capability-evaluator correction required a new deterministic rescore of
the retained observation bundle. The prior bundle remains unchanged and is
rejected by current replay; the superseding bundle retains the same observation
block/reads, contains a reproducible change from missing-capability
`INCOMPATIBLE` to `UNRESOLVED`, and explicitly records that no live observation
or canonicality recheck occurred. The current bundle passes clean-copy replay.

### 4. Run final checks and report blockers

Run typecheck; focused policy and PRF-adapter tests against both pinned and
candidate clean PRF checkouts; the DQI focused suite; Base profile validation;
and `git diff --check`. Confirm profile integrity remains valid while
readiness remains `BLOCKED` and no executable Base path was introduced.

**Exit:** publish the exact changed-file list, test commands/results, policy
coverage matrix, evidence roots and residual blockers in the handoff.

## Explicitly outside this completion plan

- Selecting Safe address, owners, approval roots, release composition or
  proof-route values.
- Converting technical qualification into authority or capital authorization.
- Live Base qualification, deployment, signing, funding or activation.
- DQI-2F expansion beyond deterministic integration/replay checks needed to
  prove the DQI-2E gate interface.

## Remaining blockers after implementation

Even if all software acceptance tests pass, Base remains blocked until the
release/proof composition and Safe authority are explicitly selected and
approved, trusted PRF operation-authority roots are established through the
approved process, required dependencies are live-qualified, and each intended
capital operation receives its own fresh authorization. PRF verifier changes
must also pass that repository's review and be pinned through an explicit
release decision before their evidence can be trusted in production.
