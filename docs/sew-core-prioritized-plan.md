# Sew core dependency closure plan

This plan closes the missing dependencies for the standalone Sew core candidate
before any live deployment work. It is Sew-only: do not expand the selected
topology into PRF, pro-rata, yield, DR3, Kleros, appeals, or the SEW
token/Governor. No step authorizes a Base Sepolia broadcast.

## Current execution status

- **Complete:** Sew source changes are pinned in clean local Jujutsu revisions;
  two independent builds/exports reproduce bundle root
  `0xe40550c65fad0007b303384c9b1a592f88d1dfcd7a1c12c3cb9d64e168666507`.
  The generic executor deployed and verified the real linked artifacts.
- **Passed locally:** a fresh permissive Anvil run deployed all seven allowlisted
  contracts, applied Timelock/registry configuration, revoked deployer admin
  roles, and exercised the selected lifecycle with a local-only ERC-20 fixture.
  It used a zero-delay test Timelock and disabled Anvil's code-size rule; this
  is behavioral evidence only, not target-network qualification.
- **Recovery progress:** generic deployment and bootstrap actions persist the
  exact signed attempt and preparation block before broadcast. Resume reconciles
  lost responses, rebroadcasts the same bytes when absent, and recognizes a
  pending or included same-nonce replacement only when the signed call matches
  exactly. Conflicting nonce use fails closed. Older uncertain records without
  signed bytes can resume only when the visible transaction matches the current
  guarded call; they are never re-signed. Deployment and bootstrap receipt
  blocks are checked for canonicality. Focused local tests cover interruptions,
  lost responses, same-call replacements, conflicting calls, included reverted
  attempts without rebroadcast, and reorged blocks.
- **Still open:** independent review, Base Sepolia token and authority/config
  values, active network-upgrade confirmation, and separate live transaction
  approval. Automatic fee-bump transactions remain unsupported.
- **Handoff safety:** generic bootstrap execution now blocks deployer-role
  revocation/renunciation until a live non-deployer `hasRole` readback and an
  earlier matching Timelock schedule/execute pair are confirmed by successful,
  canonical receipts and exact pinned calldata.
- **Evidence validation:** `npm run validate:sew-core-profile` checks the
  seven-artifact scope and fail-closed status, then cross-checks pinned token
  and code-size observations plus both local rehearsal reports against the
  profile's block, hash, bundle-root, contract-count and candidate pointers.
  It reports `VALID / BLOCKED` only when the retained evidence matches; that
  result does not satisfy external approval or independent review.

## Priority 0 — Confirm the planned network upgrade before live deployment

The observed `EscrowVault` runtime is 38,983 bytes. A standard EIP-170 EVM
rejects runtime code above 24,576 bytes, and the first actual Sew-bundle local
deployment stopped at `CreateContractSizeLimit` before the vault transaction
could be estimated. The deployment plan is to deploy after the network removes
that limit; therefore no Sew contract-size refactor is required. Preserve the
measurement and local failure as evidence, and confirm the upgrade is active
on the exact target network before preparing or broadcasting deployment.

**Upgrade evidence checked 2026-10-27:** Base's Glamsterdam post describes
EIP-7907 as a proposal Base supports; it is not a Base Sepolia activation
notice. EIP-7907 depends on EIP-7954, whose specification still says it is
under peer review with a 2026-11-01 last-call deadline. These sources do not
establish that Base Sepolia has adopted or activated the larger limit. See
[Base's Glamsterdam proposals](https://www.base.org/blog/glamsterdam-proposals)
and [EIP-7954](https://eips.ethereum.org/EIPS/eip-7954). The upgrade gate
therefore remains open.

The target RPC most recently confirmed the blocker directly at block 50,980,475
(chain ID 84532): an unsigned `eth_call` creation simulation accepted a
24,576-byte runtime control and rejected a 38,983-byte runtime with
`CreateContractSizeLimit`. The repeatable probe is
`npm run probe:sew-core-code-size`; its saved result is
`config/sew-core/observations/base-sepolia-code-size-probe-20261027.json`.
This simulation did not sign or broadcast a transaction.

1. **Track the network upgrade as a live-deployment prerequisite.** Record
   authoritative rollout evidence and confirm it applies to Base Sepolia and
   is active at the selected execution point. Until then, keep testnet
   broadcast blocked.
2. **Continue local lifecycle qualification with an explicit size-limit
   override.** A permissive local EVM is suitable for testing Sew behavior and
   links, but does not prove target-network deployability.

**Exit gate:** selected Sew lifecycle behavior and library links pass local
qualification; target-network upgrade activation is independently confirmed
before any live execution plan or broadcast. No Sew-specific size-reduction
task is required.

## Priority 1 — Resolve the missing inputs

These are the first blockers because they determine whether the selected
deployment can function and who will control it.

1. **Approve the external ERC-20.** Record its Base Sepolia address, chain ID,
   runtime code hash, decimals, and a successful `balanceOf`/`allowance` check
   for the chosen test accounts. It is an observed external dependency: do not
   deploy or mint a token as part of this Sew plan. Current observations agree
   across Base public RPC and PublicNode for Circle's candidate USDC identity,
   implementation, code hashes, six decimals and unpaused state at block
   50,988,572. Refresh with `npm run observe:sew-core-usdc`; see
   [`base-sepolia-usdc-read-20261027.json`](../config/sew-core/observations/base-sepolia-usdc-read-20261027.json).
   This confirms observed identity, not approval, source authenticity, finality,
   or balances/allowances for still-unselected accounts.
2. **Approve the authority set.** Record the deployer, Timelock proposer,
   executor, admin policy, delay, guardian, single resolver, fee recipient, and
   independent reviewer. Specify the Timelock's initial bootstrap authorities
   and their removal conditions.
3. **Choose all required core configuration.** Set and document escrow fee
   (currently proposed as zero), nonzero fee recipient, minimum dispute value,
   per-sender daily dispute limit, 90-day maximum dispute duration, zero yield
   protocol fee, zero auto-release/auto-cancel delays, no yield module, and the
   pause policy. Record expected readbacks for every value.
4. **Fix the execution identity.** Select the Base Sepolia RPC identity and
   deployer signer; require chain ID 84532 and record the observed chain ID
   before any transaction is prepared.

**Exit gate:** every address/value above is explicit, independently reviewed,
and represented in a Sew-only configuration record. Until then, the profile
stays non-executable.

## Priority 2 — Close the Sew artifact and library dependency

5. **Freeze a clean Sew source revision.** Complete: current local immutable
   revision is `6138a9fddf953cd5f651f6367c35cc9410592fd7`.
6. **Build and export the seven-artifact `sew-core` package.** Complete: two
   isolated build/export runs match the bundle root and artifact hashes. Use
   the pinned
   compiler/profile and the Sew allowlist. Verify the FQN, ABI, creation code,
   runtime code, and link-reference hashes. Independently rebuild the same
   revision and require an identical bundle root.
7. **Qualify the accounting-library link on the Sew bundle.** Complete: generic
   FQN-bound library-address binding, creation-code patching, target-runtime
   checks, and exact linked-runtime validation are implemented and pass local
   integration tests. Exercise them with the clean Sew bundle, bind the
   `EscrowVaultAccountingLibrary` deployment address into the `EscrowVault`
   deployment, and retain the resulting manifest/readback. Do not introduce a
   Sew-specific deployer.

**Exit gate:** passed for the pinned local candidate. The bundle reproduces,
and the local deployment verifies the linked vault runtime against the selected
library address and immutable constructor values.

## Priority 3 — Deploy and configure locally

8. **Rehearse the ordered deployment on a clean local EVM.** Deploy
   TimelockController, accounting library, ModuleSnapshotRegistry,
   EscrowCreationPolicy, DefaultResolutionModule, DefaultReleaseStrategy, then
   EscrowVault, applying the selected constructor bindings and recording each
   address and code hash.
9. **Complete bootstrap and handoff.** Configure the vault and resolver;
   install the creation policy and resolution module; register the vault; queue
   and activate the release strategy after the required slow lane; keep the
   bilateral cancellation path with no cancellation strategy installed. Verify
   all roles and configuration by readback before removing temporary deployer
   privileges. The pinned local runner now executes the same handoff guard used
   by the CLI against actual successful, canonical Timelock receipts and live
   successor-role readbacks before revoking either deployer role. It also
   verifies the recorded schedule/execute callers are not the deployer and
   still hold the Timelock proposer/executor roles.
10. **Exercise the selected operations and failure boundaries.** Selected
    happy paths are complete locally: test
    create/fund, participant release, bilateral cancel/refund, dispute,
    resolver decision and settlement, timeout, guardian pause, Timelock resume,
   and continued settlement while intake is paused. Check token balance
    conservation, role boundaries, timing, and recovery from interrupted
    bootstrap steps. Local rehearsal also covered a 1% fee, fee withdrawal,
    pull withdrawals, accounting conservation and unauthorized/duplicate
    settlement rejection. A separate local Timelock proposer/executor then
    scheduled and executed a configuration action after the deployer handoff;
    the deployer had no Timelock admin/proposer/executor role. This rehearsal
    still uses a zero-delay test Timelock. Generic deployment and bootstrap recovery now cover
    crash before broadcast, lost send response, pending visibility, exact
    same-call replacement, conflicting nonce use, and canonical-block checks.
    The graph was also rehearsed on a fork of Base Sepolia block 50,973,336
    with Circle's actual candidate USDC proxy. A fork-local impersonated holder
    funded the buyer; escrow transfers, pull withdrawals, liability accounting
    and recipient balances passed. Evidence:
    [`local-fork-usdc-rehearsal-20261027.json`](../config/sew-core/observations/local-fork-usdc-rehearsal-20261027.json).
    Anvil disabled code-size enforcement locally and sent no upstream
    transactions; the asset remains unapproved. Independent replay/review

**Exit gate:** independent review signs off on local deployment records,
readbacks, lifecycle results, and recovery evidence. This is local qualification,
not live-chain authorization.

## Priority 4 — Prepare live deployment only after approval

11. Rebuild the execution plan from the approved Sew-only config and clean
    bundle. Recheck chain ID, external token code hash, signer, constructor
    arguments, library link address, and all role handoffs immediately before
    signing.
12. Obtain explicit authorization for the specific Base Sepolia transaction
    plan. Broadcast only after that authorization; then reconcile receipts,
    deployed code hashes, role/configuration readbacks, and the independent
    reviewer sign-off.

This final stage remains blocked until priorities 0–2 pass and the user approves
the concrete live transaction plan. No Base Sepolia transaction is currently
authorized.

## Explicitly deferred

The shared executor work above includes generic library linking and exact
deployment/bootstrap-attempt recovery required by this Sew graph. It recognizes
same-call replacements but does not generate repriced transactions. The local
replacement search is bounded to 10,000 blocks; a conflict or older unindexed
attempt remains fail-closed for manual reconciliation.
The existing broader Base Sepolia architecture and its PRF/governance
dependencies are not inputs to this plan.
