# Sew DR v3 on Monad Testnet

This is the separate full deployment profile for a fresh Sew governance stack,
Full Appeal, resolver staking, resolver slashing, and the insurance pool. It
does not reuse the narrower standalone Sew Core profile or the Full Appeal-only
plan.

The profile is currently **blocked and non-executable**. It is bound to
`Sew-Protocol/sew-protocol` source revision
`8d73e5befb6d90094419fdeb1c11d758ba5d0625` and the local deterministic
`@sew/deployables@0.3.5` root
`87256949ede8ce2f469e1ba67156360f598d1843c871858961faf8d8abac9a92`.
Source-bound hosted CI, CodeQL, and the independent clean-checkout rebuild have
passed. The rebuild ran as job `161330273083` in workflow `52171142448` and
reproduced the DR v3 root above. Independent security review of that exact
candidate remains pending. The CI-exported artifact archive SHA-256 is
`d7f3400b9a44dbf101caae95ce2cecc5174f6b51b8f79105d5a61827d650be10`.
The extracted CI package is retained at
`fixtures/releases/sew-dr-v3-0.3.5/packages/@sew/deployables`; the profile test
checks its provenance and all 25 artifact file hashes.

The exact-source review brief is in
[`INDEPENDENT_SECURITY_REVIEW_REQUEST.md`](INDEPENDENT_SECURITY_REVIEW_REQUEST.md).

## Graph

The 25-artifact graph includes fresh `SewToken`, `TimelockController`, and
`GovGovernor`; escrow and appeal contracts; BondLedger; the DRM; resolver
staking; resolver slashing; and `InsurancePoolVault`. Kleros, yield/Aave, PRF,
and pro-rata are excluded.

Monad uses chain ID `10143`, a 131,072-byte runtime limit, and a 262,144-byte
initcode limit in this profile. Deployment gas budgeting must account for
Monad's gas-limit fee model.

## Local rehearsal evidence

Five local-only rehearsals now use the 0.3.5 artifact root. The staking run
passed 19 checks across 9 transactions; the appeal-bond run passed 66 checks
across 20 transactions, covering upheld and reversed internal appeals and
BondLedger claims; the fast-parameter governance run passed 11 checks across 4
transactions, covering proposal, vote, queue, and Timelock execution. Two
additional slashing runs passed 13 checks across 17 transactions and 16 checks
across 8 transactions. Together they cover an upheld and a rejected slash
appeal, timeout slash execution, insurance custody reconciliation, and one
delayed insurance payout. Exact deployment spec hashes and evidence digests are
recorded in `profile.v1.json` and the `observations/local-*-rehearsal-20261228.json`
files. The governance run used 2 voting-delay blocks and a 10-block voting
period only to shorten the local test; it does not qualify the proposed launch
values or public voting custody. The upheld slash-appeal run used a synthetic
workflow ID and locally seeded stake, so it is component lifecycle evidence,
not an end-to-end dispute run.

The appeal rehearsal exposed an important input requirement: escalation bond
amounts are raw token units. The candidate's inherited default is `1e16`, which
is suitable for an 18-decimal token amount but not a six-decimal USDC amount.
The rehearsal therefore used a **test-only**, locally governed configuration
of 10,000 base units for both `baseCost` and `stepSize` (0.01 USDC each). That
value is not approved for launch. The launch profile must bind an approved cost
curve in the selected token's raw units and verify it against the observed
token decimals before enabling appeals.

The local appeal run impersonated the Governor contract only to exercise the
Timelock boundary for the cost-configuration transition. The slash runs also
used local contract impersonation for the DRM and Governor identities. These
runs did not demonstrate public Governor liveness or qualify Monad runtime and
gas behavior.

The slash contract's observed constructor default for its appeal bond is
`100e18` raw units. The local slashing runs changed it to `100000000` raw units
for the six-decimal fixture. That test value is not approved for launch; the
profile requires a separately approved slash-bond amount in the selected
token's raw units. The slashing runs provide local lifecycle evidence but do
not complete adversarial economic qualification or a Monad rehearsal.

## Required policy and identity inputs

The profile leaves the token owner, voting delegate, Timelock admin, delay,
Governor voting parameters, and selected stable-token address/runtime/decimals
unresolved. A two-provider read of Circle's published Monad Testnet USDC
candidate is retained under `observations/`; the candidate is not selected in
the profile until you approve the token. The SEW supply is pinned to 1 billion
tokens. The profile cannot
become executable until those authorities and values are approved and the new
token demonstrates delegated voting liveness.

The profile records proposed, unapproved governance defaults separately from
the constructor fields. They preserve the existing 48-hour Timelock, 500,000
SEW proposal threshold, and 4,000,000 SEW quorum. Monad documents 300 ms
blocks, so 40 voting-delay blocks are about 12 seconds and 2,016,000 voting
period blocks are about seven days. The existing 45,818-block period would be
about 3.8 hours on that cadence. These values remain recommendations until
governance parameters and authorities are approved; constructor inputs stay
null in the blocked profile. The cadence is documented in the [Monad
deployment summary](https://docs.monad.xyz/developer-essentials/summary).

Reversal slashing remains disabled. The slashing contract rejects any nonzero
reversal rate because vindication receivables have no funded redemption path.
The deployment observer must read back `slashConfig().reversalSlashBps == 0`;
any slash-configuration change invalidates the runtime configuration root.

## Qualification gates

The source-bound full suite reports 1,607 passed, 0 failed, and 17 skipped
across 152 suites. The exact skip identities and recorded reasons are pinned in
`profile.v1.json` under `testEvidence.skippedTests`. The skipped cases include
fresh-governance fork checks, pause checks, and a recovery-accounting
placeholder. `RUN_PAUSE_TESTS` is false, and the recovery test documents that
`recoverERC20` is absent; neither is accepted as passing launch evidence.

1. Resolve or explicitly disposition the skipped fresh-governance, pause, and
   recovery-accounting tests.
2. Obtain independent security acceptance for the exact candidate.
3. Integrate the graph with the deployment engine and verify all constructor
   links, authorities, module snapshots, stable-token identity, and disabled
   capabilities.
4. Approve and bind the internal appeal cost curve and slash-appeal bond in
   the selected token's raw units, then rerun the complete local profile
   rehearsal.
5. Run a Monad-equivalent rehearsal, including appeals, stake assignment and
   unlock, slash appeal, insurance liabilities, and claims.
6. Perform read-only Monad runtime, funding, nonce, and gas preflight.
7. Obtain separate broadcast authorization.

This file authorizes no signing or public-chain transaction.
