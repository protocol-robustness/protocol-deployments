# Independent security review request

Please review the exact Sew DR v3 Monad Testnet candidate below. Bind findings
and disposition to both pins; do not substitute another working tree or bundle.

- Repository: `Sew-Protocol/sew-protocol`
- Source revision: `8d73e5befb6d90094419fdeb1c11d758ba5d0625`
- Artifact: `@sew/deployables@0.3.5`
- Bundle root: `87256949ede8ce2f469e1ba67156360f598d1843c871858961faf8d8abac9a92`
- Target: Monad Testnet, chain ID `10143`
- Scope: fresh Sew token/governance, escrow and internal appeals, BondLedger,
  resolver staking, resolver slashing, and insurance pool
- Exclusions: Kleros, yield/Aave, PRF adjudication, and pro-rata

## Review focus

Assess cross-contract obligation continuity for escrow principal, appeal bonds,
resolver stake assignments, slashes, and insurance liabilities. Include the
previously reported module-rotation, appeal-finality, BondLedger disposition,
stake-lock, slash-appeal, and vindication-redemption concerns. Confirm that
reversal slashing cannot be enabled through the reviewed source and verify the
profile's required zero readback.

The six-decimal Circle USDC address is retained only as an observed candidate;
it has not been selected. The inherited escalation-cost default is `1e16`
raw token units. A local six-decimal rehearsal confirmed that this default
cannot fund the quoted appeal bond. The successful local appeal test used a
test-only curve of 10,000 base units and 10,000 step units; this is not an
approved launch setting. The observed constructor default for the slash appeal
bond is `100e18` raw units. The local slashing runs changed it to 100,000,000
raw units for the six-decimal fixture; this test value is also not approved for
launch. Review both token-decimal and economic-policy bindings as explicit
deployment gates.

## Retained qualification evidence

- Source-bound CI and CodeQL: workflow `52171142448`.
- Clean-checkout artifact rebuild: job `161330273083`, reproducing the bundle
  root above.
- Full Foundry run: 1,607 passed, 0 failed, 17 skipped. Exact identities and
  reasons are in `profile.v1.json`; pause and recovery-placeholder skips are
  not treated as passing evidence.
- Local six-decimal stake lifecycle: 19 checks and 9 successful transactions.
- Local upheld/reversed appeal and BondLedger lifecycle: 66 checks and 20
  successful transactions, under the test-only cost configuration above.
- Local rejected slash appeal, slash execution, insurance custody reconciliation,
  and delayed payout: 13 checks and 17 successful transactions. The retained
  event shows the slash-bond change from `100e18` to `100000000` raw units.
- Local upheld slash appeal, bond return, and liability reconciliation: 16
  checks and 8 successful transactions. It uses a synthetic workflow ID and
  locally seeded stake; it is not an end-to-end dispute rehearsal.

Local evidence is not Monad runtime or gas qualification. The local Timelock
test used impersonation to exercise its role boundary and does not prove
Governor voting liveness. These slash and insurance runs add component-level
local evidence but do not complete adversarial economic qualification or a
Monad rehearsal.

## Requested disposition

Return a source- and bundle-bound decision with findings, severity, affected
capability, reproduction status, and required remediation. State whether the
restricted profile is acceptable with reversal slashing disabled and the
six-decimal appeal cost explicitly configured. This request is not deployment
or broadcast authorization.
