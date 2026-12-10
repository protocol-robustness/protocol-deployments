# DQI trust-boundary review status — updated 2026-12-08

## Current PRF review candidate

- Candidate: `a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139`
- Parent/current PRF `main`: `9c964eb56b1c553688ee896b5039aa7447990744`
- Source tree: `c25506f6b46664aba427cf8528f4963a3c743a1a`
- Protocol-deployments source snapshot: `b589b19ffeb056d1551f0b6f2107d8b52fb794fa` (tree `adf6724f1662d21754481b8024599bfdff74c951`)
- Review handoff: JJ bookmark `codex/dqi-attestation-projection-review-20261204`, published as [the matching remote ref](https://github.com/protocol-robustness/protocol-robustness-framework/tree/codex/dqi-attestation-projection-review-20261204). This workflow uses JJ bookmarks; a GitHub PR is not required.
- The previous candidate `b381ec0…` was based on `01570a2…` and was not found on the public remote. The current candidate was reapplied to current PRF `main`; its review must start from this new exact commit.

Consumer-side technical review of exact candidate `a2cb887…` was completed on 2026-12-08. The reviewer reproduced the focused bundle/completeness tests in a clean checkout: 60 tests, 124 assertions, 0 failures. The review found no blocking defect in the narrow diff. This is not PRF owner disposition or release approval.

## Candidate validation

- Clean-checkout PRF focused bundle/completeness suites: **60 tests, 124 assertions, 0 failures/errors**. Full output: [prf-focused-tests.log](prf-focused-tests.log).
- Broad PRF `./scripts/test.sh ci`: **not accepted as a release-candidate run**. It failed the artifact leak check and extension-package Clojure cache write, reported later generated artifact/hash mismatches, and was stopped during Monte Carlo. Treat it as incomplete environment/run evidence.
- Independently inspected GitHub conformance workflow [run 47309201918](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/47309201918): **failed**. The candidate branch is based on PRF `main` at `9c964eb…`, which has neither `prf-runner/artifact-lock.json` nor the PRF runner directory; the workflow on that branch nevertheless expects the lock file. This is a branch/workflow mismatch outside the candidate's two-file diff.
- The repository default branch is `integration-dev`, currently at `1b78c9a1d18be920539a40eb10130a3428a66376`. Its [conformance run 48857376146](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/48857376146) failed at “Set deterministic distribution timestamp” because the workflow used the stale `prf-runner/artifact-lock.json` path; the lock is at `scripts/prf-runner/artifact-lock.json`. A local workflow and artifact-lock repair is preserved in [the PRF conformance repair packet](prf-conformance-repair/README.md). The GitHub branch-creation action was rejected by the active approval gate, so this repair is unpublished and has not had a remote rerun.
- Full-history inspection confirms locked PRF source commit `8b4ea276cee3395e95598f8aae3b155b60d104f9` **is an ancestor** of `integration-dev` at `1b78c9a…`; the earlier contrary statement came from a shallow checkout and was incorrect. After correcting the local workflow and artifact lock, conformance exposed a real cross-implementation mismatch: Rust accepted a stale committed result root while PRF rejected it. I fixed the Rust reconciliation and assertion-reason projection locally, then reran conformance: **23/23 vectors matched**. The PRF allocation crate's 53 tests passed, as did coprocessor formatting, clippy, tests, and release build. These are local results against the prepared patches, not a published PRF CI run.
- Current protocol-deployments typecheck: passed.
- Full non-opt-in protocol-deployments suite: **488 passed, 6 skipped**. The skips are the expected opt-in adapter/replay tests; those were run separately below.
- Adapter integration against exact candidate `a2cb887…`: **6/6 passed, no skips**. Covers signed qualification, invalidation, approval, resume, clean commit pin, trust registry, identity/scope, wrong attestor, and record-root rejection.
- Retained operation replay against exact candidate: **5/5 passed**, deterministic and still BLOCKED.
- Base Sepolia entitlement profile: **integrity VALID; deployment BLOCKED** with 12 unresolved reasons. Base authority policy: **VALID / BLOCKED**.
- `git diff --check`: passed.

Full consumer command output: [consumer-acceptance.log](consumer-acceptance.log).

## Remaining owner gates

1. PRF reviewers record identities, exact reviewed revision, findings, and dispositions, including malformed/duplicate/empty record behavior and the preserved trust bindings. The consumer-side review above does not substitute for this owner review.
2. PRF maintainers review and publish the repair packet on the intended release target, rerun the conformance workflow successfully, complete the release-candidate negative matrix, record owner disposition, approve the exact revision, and publish an immutable release with artifact/package provenance.
3. Protocol-deployments owner and reviewer decide whether to pin that exact released commit in a separate Base Sepolia-only reviewed change, with approved registry and attestor identities/roots. This decision is not a GitHub PR; use the JJ bookmark/review workflow.
4. Consumer CI verifies the exact released pin from a clean checkout. Until then, keep `01570a…` unchanged.
5. Base authority identities/roots, deployment plan/genesis/registry orchestration, proof identity/build, USDC qualification, and fresh scoped FUND/ACTIVATE approvals remain unresolved. The Base executor is not wired to the DQI gate, so no deployment or protected resume is enabled.
