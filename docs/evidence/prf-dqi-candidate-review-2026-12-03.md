# PRF DQI verifier candidate evidence — 2026-12-03

This records local evidence gathered for the protocol-deployments DQI review. It is not an owner review, PRF release, consumer pin approval, or deployment authorization.

## Frozen candidate identity

- Commit: `b381ec0aab3b2429efc956a81640b03e75810e84`
- Parent: `01570a2cf6ae78b49b7379d14a5ac636ae6530c2`
- Source tree: `0a7c45eeda532e81b7df3ec4b04d2347a33ce036`
- Changed file: `src/resolver_sim/evidence/attestation_bundle.clj`
- Intended release target: not recorded; PRF maintainers must select it.
- Reviewers and owner disposition: not recorded.

The dedicated clean detached checkout was clean before the test run. Its captured focused test output is in [clean-focused-tests.log](prf-dqi-candidate-review-2026-12-03-clean-focused-tests.log).

## Test run

Command:

```sh
JAVA_TOOL_OPTIONS=-Duser.home=/tmp/dqi-java-home clojure -Srepro -M:test -e '(require (quote clojure.test) (quote resolver-sim.evidence.attestation-bundle-test) (quote resolver-sim.evidence.attestation-completeness-profile-test)) (let [r (clojure.test/run-tests (quote resolver-sim.evidence.attestation-bundle-test) (quote resolver-sim.evidence.attestation-completeness-profile-test))] (when (pos? (+ (:fail r) (:error r))) (System/exit 1)))'
```

- Clojure CLI: `1.12.5.1654`
- Java: OpenJDK `21.0.13.1`
- Result: 59 tests, 120 assertions, 0 failures, 0 errors.

This reproduces the focused PRF bundle/completeness suite only. The PRF-owned release-candidate log and full required negative-case evidence remain outstanding, as do independent PRF reviewer identities/findings, explicit approval, immutable release and provenance.

## Local source review note

The candidate changes on-disk object rehashing to use the registered `:attestation-record` hash projection and prevents an empty attestation-integrity result from passing vacuously. This is a local review observation, not independent PRF approval. The conditional Base Sepolia pin policy is approved, but approval of an exact released commit, its trusted registry root(s) and attestor identities, and released-pin verification remain outstanding. The Base deployment executor is not wired to this verifier; no Base runtime pin has been selected. Keep existing replay trust inputs unchanged until those gates are recorded.
