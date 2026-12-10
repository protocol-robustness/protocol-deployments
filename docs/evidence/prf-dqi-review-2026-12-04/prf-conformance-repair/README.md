# Local PRF conformance repair packet

Prepared against these exact upstream bases:

- PRF `protocol-robustness-framework` `integration-dev`: `1b78c9a1d18be920539a40eb10130a3428a66376`
- `prf-pro-rata-allocation`: `0b7b2a8badbaa2c345e8b9626aa68907510fc52f`
- `prf-coprocessor`: `80b8247146f828ee108d0d5f93368c6aa905c793`

The patches are local review artifacts, not published commits or owner-approved changes. Apply them in this order in their respective repositories:

1. `prf-pro-rata-allocation.patch` to `prf-pro-rata-allocation`.
2. `prf-coprocessor.patch` to `prf-coprocessor`.
3. `prf-framework-integration-dev.patch` to PRF `integration-dev`.

The framework patch updates the workflow's three stale lock paths and rebuilds the deterministic artifact lock for the exact `integration-dev` source revision. Before a remote rerun, PRF maintainers must publish the allocation and coprocessor fixes, then update the framework's `data/prf/external-repositories.json` pin to the published coprocessor revision that contains the assertion-reason projection (and verify any other repository pins expected by that workflow). The local conformance invocation used a locally built kernel; it did not exercise a GitHub workflow against published dependency commits.

Local validation performed on these patches: allocation crate tests passed (53); coprocessor formatting, clippy, tests, and release build passed; the PRF conformance script matched 23/23 vectors. These results diagnose and repair the local mismatch; they do not establish remote CI success, PRF owner disposition, release approval, or provenance.

The patch files contain no temporary Cargo path overrides. No candidate commit, replay trust input, verifier pin, or deployment gate is changed by this packet.
