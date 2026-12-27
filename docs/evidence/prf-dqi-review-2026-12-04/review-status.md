# DQI trust-boundary review status — updated 2026-12-27

## Current PRF review candidate

- Candidate: `a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139`
- Parent/current PRF `main`: `9c964eb56b1c553688ee896b5039aa7447990744`
- Source tree: `c25506f6b46664aba427cf8528f4963a3c743a1a`
- Protocol-deployments source snapshot: `b589b19ffeb056d1551f0b6f2107d8b52fb794fa` (tree `adf6724f1662d21754481b8024599bfdff74c951`)
- Review handoff: JJ bookmark `codex/dqi-attestation-projection-review-20261204`, published as [the matching remote ref](https://github.com/protocol-robustness/protocol-robustness-framework/tree/codex/dqi-attestation-projection-review-20261204). This workflow uses JJ bookmarks; a GitHub PR is not required.
- The previous candidate `b381ec0…` was based on `01570a2…` and was not found on the public remote. The current candidate was reapplied to current PRF `main`; its review must start from this new exact commit.

Technical review by Codex of exact candidate `a2cb887…` was completed on 2026-12-27. The reviewer inspected the two-file diff and reproduced the focused bundle/completeness tests in a clean JJ workspace: 60 tests, 124 assertions, 0 failures. No blocking code finding was identified. This is a code-review disposition for the exact commit; release approval remains held pending a conformance run on the selected release target and recorded artifact provenance.

## Candidate validation

- Clean-checkout PRF focused bundle/completeness suites: **60 tests, 124 assertions, 0 failures/errors**. Full output: [prf-focused-tests.log](prf-focused-tests.log).
- Broad PRF `./scripts/test.sh ci`: **not accepted as a release-candidate run**. It failed the artifact leak check and extension-package Clojure cache write, reported later generated artifact/hash mismatches, and was stopped during Monte Carlo. Treat it as incomplete environment/run evidence.
- Independently inspected GitHub conformance workflow [run 47309201918](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/47309201918): **failed**. The candidate branch is based on PRF `main` at `9c964eb…`, which has neither `prf-runner/artifact-lock.json` nor the PRF runner directory; the workflow on that branch nevertheless expects the lock file. This is a branch/workflow mismatch outside the candidate's two-file diff.
- The repository default branch advanced to `integration-dev` at `aa44b0516fd220edbfaae54b603d6a64b02bfdae`. A local JJ repair bookmark was pushed as [`codex/prf-conformance-repair-20261227`](https://github.com/protocol-robustness/protocol-robustness-framework/tree/codex/prf-conformance-repair-20261227), tip `8a0bfd7ea887c82fa6c9c2be7e82434710c6ccab`. It fixes the three stale lock paths, pins the already-published coprocessor reconciliation change `e6f056a4e8a6cc78b11dd4c87d07ec9679fbf20d`, and makes the embedded JAR build timestamp honor `SOURCE_DATE_EPOCH`.
- The pushed repair passed [PRF conformance run 52139741120](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/52139741120): Rust formatting, clippy, tests, release build, PRF JAR build, artifact and vector roots, Forge build/tests, and the Rust/Clojure conformance gate all passed. The local conformance script also matched **23/23 vectors**. The CI runner's JAR root is locked to its observed deterministic output; the local GraalVM build emits a different root, while both builds produce the same vector-set root. The prior source commit `8b4ea276…` is an ancestor of the earlier `integration-dev` head; the previous claim that it was not an ancestor came from a shallow checkout and was incorrect.
- This green run is on `integration-dev`; it does not exercise exact DQI candidate `a2cb887…`, which remains on the separate PRF `main` line. Candidate workflow run [47309201918](https://github.com/protocol-robustness/protocol-robustness-framework/actions/runs/47309201918) still lacks the runner tree and remains failed. PRF must select the release target and make that exact candidate's lineage and conformance evidence agree before release approval.
- Current protocol-deployments typecheck: passed.
- Full non-opt-in protocol-deployments suite: **488 passed, 6 skipped**. The skips are the expected opt-in adapter/replay tests; those were run separately below.
- Adapter integration against exact candidate `a2cb887…`: **6/6 passed, no skips**. Covers signed qualification, invalidation, approval, resume, clean commit pin, trust registry, identity/scope, wrong attestor, and record-root rejection.
- Retained operation replay against exact candidate: **5/5 passed**, deterministic and still BLOCKED.
- Base Sepolia entitlement profile: **integrity VALID; deployment BLOCKED** with 12 unresolved reasons. Base authority policy: **VALID / BLOCKED**.
- `git diff --check`: passed.

Full consumer command output: [consumer-acceptance.log](consumer-acceptance.log).

## Remaining owner gates

1. PRF maintainers record the exact reviewed revision and reviewer identity. The technical review of `a2cb887…` found no blocking code issue; release disposition remains held until the selected target has successful conformance evidence and provenance.
2. PRF maintainers select whether the release target is `main` or `integration-dev`, align the exact candidate and its workflow/artifact/dependency pins with that target, run the candidate's release-candidate negative matrix, then record release approval and publish an immutable release with artifact/package provenance.
3. Protocol-deployments owner and reviewer decide whether to pin that exact released commit in a separate Base Sepolia-only reviewed change, with approved registry and attestor identities/roots. This decision is not a GitHub PR; use the JJ bookmark/review workflow.
4. Consumer CI verifies the exact released pin from a clean checkout. Until then, keep `01570a…` unchanged.
5. Base authority identities/roots, deployment plan/genesis/registry orchestration, proof identity/build, USDC qualification, and fresh scoped FUND/ACTIVATE approvals remain unresolved. The Base executor is not wired to the DQI gate, so no deployment or protected resume is enabled.
