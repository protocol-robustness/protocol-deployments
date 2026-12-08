# DQI trust-boundary review status — 2026-12-04

## Current PRF review candidate

- Candidate: `a2cb8876a82e1ce3daf7ad6de92b2a1c4837d139`
- Parent/current PRF `main`: `9c964eb56b1c553688ee896b5039aa7447990744`
- Source tree: `c25506f6b46664aba427cf8528f4963a3c743a1a`
- Protocol-deployments source snapshot: `b589b19ffeb056d1551f0b6f2107d8b52fb794fa` (tree `adf6724f1662d21754481b8024599bfdff74c951`)
- Public branch: [codex/dqi-attestation-projection-review-20261204](https://github.com/protocol-robustness/protocol-robustness-framework/tree/codex/dqi-attestation-projection-review-20261204)
- The previous candidate `b381ec0…` was based on `01570a2…` and was not found on the public remote. The current candidate was reapplied to current PRF `main`; its review must start from this new exact commit.

The GitHub connector rejected the pull-request creation action with `MCP tool call requires approval, but approval policy is never`. No PR or reviewer request was created. The public branch is available for a maintainer to open/review; this record does not claim independent review or PRF owner approval.

## Candidate validation

- Clean-checkout PRF focused bundle/completeness suites: **60 tests, 124 assertions, 0 failures/errors**. Full output: [prf-focused-tests.log](prf-focused-tests.log).
- Broad PRF `./scripts/test.sh ci`: **not accepted as a release-candidate run**. It failed the artifact leak check and extension-package Clojure cache write, reported later generated artifact/hash mismatches, and was stopped during Monte Carlo. Treat it as incomplete environment/run evidence.
- Current protocol-deployments typecheck: passed.
- Full non-opt-in protocol-deployments suite: **488 passed, 6 skipped**. The skips are the expected opt-in adapter/replay tests; those were run separately below.
- Adapter integration against exact candidate `a2cb887…`: **6/6 passed, no skips**. Covers signed qualification, invalidation, approval, resume, clean commit pin, trust registry, identity/scope, wrong attestor, and record-root rejection.
- Retained operation replay against exact candidate: **5/5 passed**, deterministic and still BLOCKED.
- Base Sepolia entitlement profile: **integrity VALID; deployment BLOCKED** with 12 unresolved reasons. Base authority policy: **VALID / BLOCKED**.
- `git diff --check`: passed.

Full consumer command output: [consumer-acceptance.log](consumer-acceptance.log).

## Remaining owner gates

1. PRF reviewers record identities, exact reviewed revision, findings, and dispositions, including malformed/duplicate/empty record behavior and the preserved trust bindings.
2. PRF maintainers select an intended release target, complete their release-candidate negative matrix, approve the revision, and publish an immutable release with artifact/package provenance.
3. Protocol-deployments owner and reviewer decide whether to pin that exact released commit in a separate Base Sepolia-only reviewed change, with approved registry and attestor identities/roots.
4. Consumer CI verifies the exact released pin from a clean checkout. Until then, keep `01570a…` unchanged.
5. Base authority identities/roots, deployment plan/genesis/registry orchestration, proof identity/build, USDC qualification, and fresh scoped FUND/ACTIVATE approvals remain unresolved. The Base executor is not wired to the DQI gate, so no deployment or protected resume is enabled.
