# Monad full Sew escrow and bonded appeal plan

Status: **proposed; blocked pending artifact release, configuration decisions,
independent review, and explicit broadcast authorization**.

This plan replaces the size-constrained `SewCoreVault` profile for a full
appeal-enabled deployment. It targets Monad Testnet (chain ID 10143) first. The
current Monad runtime limit is 131,072 bytes; the recorded `EscrowVault`
runtime is 38,983 bytes, so EIP-170 is not a blocker on this target. Monad
charges transactions against the gas limit, so the entire bootstrap MON budget
must be qualified separately.

The old `standalone-profile.v1.json` remains the narrower, no-appeals candidate.
It is not evidence that the full appeal profile is deployable or authorized.

## Target behavior

The full profile includes the appeal-enabled `EscrowVault`, the Sew appeal
extension, the DR resolution module, the BondLedger-backed incentive facade,
and `BondLedger` custody. It must demonstrate:

1. Create, release, cancel/refund, open and resolve a dispute.
2. Post an ERC-20 appeal bond into BondLedger custody.
3. Resolve a successful appeal and allow the appellant to claim the refund.
4. Resolve a failed appeal and allow eligible resolver(s) to claim the exact
   allocation.
5. Exercise bond forfeiture/finalization cleanup and prove custody conservation.
6. Exercise governance handoff and a post-handoff governed configuration call.

Kleros escalation is a separate topology decision. If the selected dispute
path escalates to round 2, include a Monad-compatible arbitrator and the
Kleros proxy/configuration. If no approved Monad arbitrator exists, limit the
qualified profile to the supported resolver appeal rounds and do not claim
Kleros or final-round coverage.

## Minimum deployment graph

| Order | Unit / artifact | Required bindings and purpose |
| --- | --- | --- |
| 1 | `TimelockController` | Approved proposers, executors, delay; no deployer admin after bootstrap |
| 2 | `EscrowVaultAccountingLibrary` | Fully qualified library linked into the full `EscrowVault` build |
| 3 | `ModuleSnapshotRegistry` | Governed module registry; register the vault, queue and activate selected modules |
| 4 | `EscrowCreationPolicy` | Explicit resolver, token, and creation policy values |
| 5 | `BondCollector` | ERC-20 appeal-bond handoff; register the escrow as an authorized caller |
| 6 | `PaymentCalculationLibrary` | Constructor dependency of the incentive facade |
| 7 | `BondTokenRegistry` | Governed allowlist/default for acceptable appeal-bond assets |
| 8 | `DRMAdminFacet` | Admin implementation wired to the selected DR module |
| 9 | `DecentralizedResolutionModule` | Resolution rounds, resolver assignments, timeout/cost curve, and incentive binding |
| 10 | `BondLedger` | Constructor admin is the governance Timelock; custody and exact bond settlement |
| 11 | `ResolverIncentiveModuleV2BondLedger` | Constructor binds approved owner, payment library, and BondLedger |
| 12 | `DefaultReleaseStrategy` | Registered and slow-lane activated for the escrow |
| 13 | `EscrowVault` | Full appeal-enabled artifact; constructor binds fee, fee recipient and registry; link the exact library set from the qualified artifact manifest |
| conditional | `KlerosArbitrableProxy` + external arbitrator | Include only if the configured highest appeal round uses external arbitration; validate chain compatibility, fees and callbacks |

`EscrowAppealEnabled` is abstract and is compiled into `EscrowVault`; it is not
a separately deployed contract. Abstract lifecycle components are likewise
not deployment units. The source artifact exporter must establish the exact
fully qualified linked-library closure from the clean build rather than
assuming the old seven-entry Monad bundle is complete.

Resolver staking, slashing, insurance, Aave, yield, PRF and pro-rata are not
included by default. Add them only if the selected DR configuration or
operation matrix proves they are required. No `SewCoreVault` artifact is used
in this profile.

## Required bootstrap graph

All actions are persisted and observed independently. A delayed action remains
pending until its activation is observed on-chain.

1. Deploy immutable code and record canonical successful receipts and runtime
   identities for every library and contract.
2. Grant only required bootstrap privileges to the executor; persist every
   action intent before sending.
3. Configure `BondCollector`, `EscrowCreationPolicy`, and the DR module.
4. Register the escrow with the module registry, BondCollector, and DRM.
5. Queue and activate the resolution and release snapshots; verify the active
   module addresses and versions.
6. Grant `BondLedger.AUTHORIZED_CALLER` to the facade through the Timelock.
7. Through the selected governance path, bind the DRM incentive module to the
   facade and bind the admin facet and BondTokenRegistry.
8. Verify the facade's immutable BondLedger address, the Ledger's Timelock
   authority, and the escrow's selected resolution module before handoff.
9. Exercise the planned appeal-bond posting and settlement path locally while
   the deployer retains only temporary bootstrap authority.
10. Verify successor governance reachability, then revoke deployer roles.
    Refuse to qualify removal of the facade as an authorized Ledger caller
    while it has pending bond positions.
11. Perform a governed configuration change and a second appeal lifecycle
    after deployer revocation.

## BondLedger findings and fixes required before artifact export

- **Terms commitment:** require a nonzero `termsHash`. The Sew facade derives a
  domain-separated commitment over chain, facade, escrow, workflow, round,
  depositor, escalator, asset and fee-net principal. Store and verify this in
  the post and realized-distribution events.
- **Claim asset integrity:** claims are asset-scoped. The facade must derive
  each position's asset from BondLedger and only claim positions matching the
  requested token; emitted refund events must use the observed position asset.
- **Pending-position handoff safety:** BondLedger tracks unsettled positions
  by opening operator and rejects removal of an authorized caller with
  pending liabilities. The facade uses beneficiary-scoped permissionless
  Ledger claims so claims remain live after the posting facade is retired.
  Rehearse settlement, role removal after settlement, and interrupted
  governance actions.

These code corrections are implemented in the current `sew-protocol` working
copy and the focused BondLedger unit/differential suites pass. The deployment
artifact package must not be generated from a dirty source tree. A current
`forge build --sizes` run reports 26,147 bytes for the corrected facade and
36,104 bytes for `EscrowVault` under the repository's default settings. Older
evidence reports different sizes from the pinned Monad artifact build, so the
release gate must record sizes from the exact final clean Monad build rather
than reusing either number. Both observed facade sizes are below Monad's limit.

## Artifact and rehearsal gates

1. Produce a new clean, pinned `@sew/deployables` release from the corrected
   Sew source, with FQNs, compiler settings, linked-library references, source
   digests, creation/runtime bytecode digests, and immutable-reference maps.
   Do not reuse dirty broad fixtures or the old `sew-core-monad` 0.1.1 bundle.
2. Independently rebuild it twice in clean source/dependency contexts and
   verify the package root and each artifact digest.
3. Extend the native `protocol-deployments` graph/bindings to include the
   complete full-appeal graph. Do not add a Sew-specific execution engine.
4. Run a local Monad-equivalent rehearsal with the 128 KiB code limit and
   gas-limit-based fee accounting. Existing EVM local evidence is not by
   itself Monad fee-model qualification.
5. Fault-inject restart boundaries across deployment, slow-lane activation,
   bond posting, appeal settlement, token claims, and authority revocation.
6. Reconcile token balances, escrow liabilities, protocol fees, bond principal,
   claimables and forfeited reserve after every terminal path.
7. Independently verify final code, links, constructor immutables, active
   modules, governance/guardian/resolver roles, Ledger authority, and the full
   operational path after deployer privilege removal.

## Remaining blockers

- Decide resolver round count, bond schedule, approved token, fee values,
  dispute/appeal windows, and whether round-2 Kleros arbitration is required.
- Approve Monad governance, guardian, resolver, proposer/executor identities,
  delay and fee recipient.
- Approve and fund the Monad test token and operational actors.
- Provide the authorized Monad testnet deploy key to the execution runner.
- Produce and independently review the corrected clean artifact bundle and
  rehearse the final package.
- Independently verify the actual Monad runtime limit and gas behavior in the
  deployment preflight, then obtain separate broadcast authorization.

No public-network transaction is authorized by this plan.
