# PRO-84 — standalone SEW core deployment audit

**Review status: profile design captured; deployment qualification remains
blocked.** This is a read-only source/configuration audit and candidate profile,
not a release or authorization to broadcast. The machine-readable matrix is
[`config/sew-core/standalone-profile.v1.json`](../config/sew-core/standalone-profile.v1.json).
The ordered Sew-only closure work is in
[`sew-core-prioritized-plan.md`](sew-core-prioritized-plan.md).

## Revisions and inputs inspected

| Input | Observed identity | Finding |
|---|---|---|
| `sew-protocol` supplied Jujutsu revision | Commit `6138a9fddf953cd5f651f6367c35cc9410592fd7`; change `tynloxvuonktmowouxnzlyqrvkkwwvyq`; parent `da99b50216f10f57fea563f4a5fb7b4b79727fd3` | The supplied source/config/test changes and PRO-84 exporter work are recorded in three local immutable Jujutsu revisions. The working copy is clean; no push was made. |
| Existing SEW exported fixture in `protocol-deployments` | `@sew/deployables@0.1.0`, root `0x0896e441ed9fa92763c71fb82fefcc63079f53dee92710a02d32b7b882871a0b`; source `ukqvkxyqpvpxzlolusynwzronwkqooqq`, `jj`, dirty | Broad package predates the supplied working-copy changes; it is not a release of the seven-entry `sew-core` allowlist. |
| Existing deployment configuration | `config/architecture.edn`, `config/environments/local.edn`, `config/environments/base-sepolia.edn` | The shared architecture and environment still deploy PRF contracts and couple the old SEW resolution module to PRF. No isolated SEW core plan/profile is present. |
| `protocol-deployments` executor | Current checkout | Typed constructor bindings, serial deployment, durable signed deployment/bootstrap attempts, external-contract checks, receipt-bound stage-output verification, and generic FQN-bound library linking exist. Same-call replacements are reconciled; fee-bump transactions are not generated. |

The source directory is not a Git checkout. The prior exporter treated every
Jujutsu source as dirty. The source exporter was corrected to retain Solidity
immutable references, and the current bundle was pinned to the immutable
Jujutsu commit ID through its explicit provenance override. The workspace has
no uncommitted changes.

## Selected standalone scope

The candidate topology uses the existing deployment executor and includes only
the escrow core. It deploys a new `TimelockController` as ongoing authority and
omits the SEW voting token and Governor. It excludes PRF, pro-rata, yield,
DR3, Kleros and appeals. It selects create/fund, participant release, bilateral
cancel/refund, a single resolver, dispute settlement, the configured dispute
timeout, and the intake-pause path. The selected profile and all unsettled
choices are in the JSON record.

The scoped contract dependency set is `TimelockController`,
`EscrowVaultAccountingLibrary`, `ModuleSnapshotRegistry`,
`EscrowCreationPolicy`, `DefaultResolutionModule`, `DefaultReleaseStrategy`,
and `EscrowVault`. The selected test ERC-20 is an external observed dependency;
this plan does not deploy or mint a token. No `DefaultCancellationStrategy` is
needed for the selected bilateral cancel path: without a configured strategy,
the source records each participant's consent and refunds when both agree.

## Source behavior and setup requirements

* `EscrowVault.createEscrow` fails until `EscrowCreationPolicy` is installed.
* `release` fails if the workflow has no release strategy. The default release
  strategy therefore must be selected and activated before the lifecycle test.
  `ModuleSnapshotRegistry` module changes have a seven-day slow lane, in
  addition to any Timelock delay.
* `DefaultResolutionModule` is single-resolver and has no escalation/appeal
  implementation. Its constructor grants `DEFAULT_ADMIN_ROLE` to the initial
  owner; the Timelock role/handoff must be explicitly configured and verified.
* `EscrowVault` grants `DEFAULT_ADMIN_ROLE` and `ROLE_TIMELOCK` to its deployer
  in the constructor. Do not renounce either until the Timelock has received
  the required roles and has demonstrated the actual module/configuration path.
* The current `EscrowVault` constructor initializes the yield protocol fee to
  3000 bps. The candidate profile requires setting it to zero and verifying the
  readback, with no yield module installed. Escrow fee zero is proposed for the
  test profile; its fee recipient still must be a nonzero approved address.
* The scoped dispute timeout defaults to 90 days and the appeal-window field
  to two days. Auto-release and auto-cancel defaults are zero. The minimum
  dispute value and per-sender dispute limit still need selected values and
  readbacks.
* The Sew source describes pause as an intake stop: the
  guardian can pause new creation and only the Timelock can resume, while
  existing settlement remains available. The exact local and live negative
  tests must verify that boundary. Focused guardian-pause tests and the fresh
  local rehearsal confirmed the selected boundary.

## Artifact and executor gaps

The supplied source change adds `config/deployable-allowlist.sew-core.json`
for bundle version `0.1.1`, including the accounting library, resolution
module, release strategy, creation policy, module registry, vault, and
TimelockController. The exporter now binds each artifact to its fully qualified
source/contract identity, Solidity immutable-reference metadata, and has an
isolated `sew-core` replay test. The current immutable Sew revision is
`6138a9fddf953cd5f651f6367c35cc9410592fd7`; two independent targeted builds
and exports produced the same root
`0xe40550c65fad0007b303384c9b1a592f88d1dfcd7a1c12c3cb9d64e168666507`, with
matching artifact hashes, compiler settings, link references and immutable
references. The bundle reports `dirty=false`. The existing broad `deployables/`
package remains version `0.1.0` and dirty.

Focused Forge suites passed for lifecycle (3 passed, 1 skipped), vault
coverage (30), guardian pause (18), appeal authoritative settlement (30),
default cancellation strategy (13), cancellation integration (6), resolution
hash/finality (3), dispute (5), timeout/refund (2), and release authorization
(14). The Sew-specific exporter replay passed, verifying two matching exports
and immutable-reference metadata. The Sew workspace's full TypeScript check
still reports pre-existing errors in unrelated deploy scripts.

The generic executor binds libraries by exact Solidity FQN, patches
compiler-declared creation-bytecode locations, checks the selected library
artifact identity and runtime, and compares linked runtime addresses exactly.
Resume, external-contract, live-manifest and stage-output verification use the
same linked-runtime check. The actual clean Sew bundle now deploys its linked
accounting library, registry and 38,983-byte vault on Anvil with the local
code-size limit disabled. Receipt, linked library runtime, vault runtime,
library address and Solidity immutable values all pass executor verification.
The full selected seven-contract graph was then exercised on the same fresh
local EVM setup: Timelock-mediated registry registration, queued release and
resolution modules, seven-day registry delay, activation, configuration
readbacks, deployer privilege revocation, guardian pause and Timelock resume,
release, bilateral refund, resolver decision/settlement, and dispute timeout.
Terminal states were RELEASED, REFUNDED, RELEASED, REFUNDED, RELEASED. The run
then set a 1% fee, released a 10,000-unit escrow, withdrew the 100-unit fee
and all pull claims, and verified zero remaining vault balance/liabilities
with exact recipient balances. Unauthorized post-handoff configuration,
settlement, timeout, and duplicate settlement attempts were rejected. This was
an isolated local rehearsal using an ephemeral ERC-20, zero Timelock delay, and
disabled Anvil code-size checks. It does not qualify Base Sepolia. A standard
local Anvil still rejects the runtime before transaction estimation. The
deployment plan is to wait until the target network removes this limit; no
Sew-specific code-size reduction is required.
The latest rehearsal uses a distinct governance signer as Timelock proposer
and executor. After the vault handoff, the deployer cannot propose a Timelock
action, while the governance signer successfully schedules and executes a
vault configuration change. Timelock delay remains zero only for this local
behavior run; approved production governance parameters are still missing.
The graph was also deployed on a local Anvil fork of Base Sepolia block
50,973,336 using the real candidate USDC proxy. An impersonated holder funded
the buyer only in fork-local state; `transfer`, `approve`, escrow
`transferFrom`, pull withdrawals and final balance conservation passed. That
run verified seven deployments and recorded 67 successful local transactions.
It does not approve the asset or qualify deployability: the candidate remains
unapproved and Anvil's code-size limit was disabled. Matching provider
observations for the token proxy and implementation are retained at block
50,988,572 in `config/sew-core/observations/base-sepolia-usdc-read-20261027.json`.
Refresh the read-only two-provider observation with `npm run
observe:sew-core-usdc`; it does not establish approval, finality, or account
funding. An unsigned Base Sepolia `eth_call` probe at block 50,980,475 (chain ID
84532) accepted a 24,576-byte runtime control and rejected a 38,983-byte
runtime with `CreateContractSizeLimit`. This confirms the deployment gate is
still active at that observation; repeat it with `npm run
probe:sew-core-code-size` after a network upgrade candidate.
Generic contract deployment and bootstrap actions journal the signed hash,
exact bytes, and preparation block before broadcast. Resume handles lost send
responses, rebroadcasts an absent attempt using the same bytes, and searches
pending transactions or up to 10,000 included blocks for same-nonce attempts.
It accepts a replacement only when sender, chain, target, calldata, and value
match the original call; conflicting nonce use fails closed. Receipt block
canonicality is checked on resume. Focused Anvil tests cover interruption,
lost response, included replacement and revert, nonce conflict, calldata
mismatch, and noncanonical receipt blocks. Automatic fee bumping, a search beyond the
10,000-block window, external review, and live-chain qualification remain open;
avoid building a Sew-specific deployer.

**Handoff guard implemented:** before a generic `revokeRole` or
`renounceRole` removes the current deployer's role, the CLI now requires a
live `hasRole(role, successor) == true` readback for a non-deployer successor
and a preceding Timelock `schedule`/`execute` pair with the exact same target,
value, calldata, predecessor and salt. Both transactions must match their
pinned plan calls and have successful receipts in canonical blocks. Focused
tests cover valid handoff evidence, missing successor authority, failed
liveness evidence, unrelated-account revocation, deployer-submitted liveness
calls, and missing current Timelock proposer authority. The local rehearsal
also proves schedule/execute callers retain current proposer/executor roles.
This protects the generic CLI path as well as the separate local rehearsal;
independent review remains required.

## Decisions and blockers

No test ERC-20 address/runtime, resolver, fee recipient, guardian, proposer,
executor, Timelock admin/threshold, or independent reviewer is approved in the
inspected material. The minimal topology is selected, but those role and asset
inputs remain blockers. The candidate JSON sets `profileExecutable` and
`testnetBroadcastAuthorized` to false. No Base Sepolia transaction is
authorized or claimed.

The runtime-size observation is retained as a deployment prerequisite: confirm
through authoritative Base network rollout evidence that the limit-removal
upgrade is active on Base Sepolia before live execution. No code-size refactor
is required by the selected plan. A local EVM with code-size checks disabled
can qualify behavior and links, but does not establish target-network
deployability.

PRO-84's source and reproducible artifact gates now pass. Remaining release
acceptance requires explicit test-token and authority/configuration inputs,
independent review, and confirmation that the planned Base Sepolia upgrade is
active before live execution. The clean bundle and selected local lifecycle,
fee, withdrawal and authorization paths now pass. Generic deployment and
bootstrap recovery are covered locally, while automatic fee bumping, deeper
replacement discovery, independent review, and live-chain qualification remain
in PRO-85/PRO-86; the repeatable
instructions are in [`sew-core-local-rehearsal.md`](sew-core-local-rehearsal.md),
the runner is in
[`scripts/rehearse-sew-core-local.cjs`](../scripts/rehearse-sew-core-local.cjs)
and [`observations/local-rehearsal-20261027.json`](../config/sew-core/observations/local-rehearsal-20261027.json).
Live chain qualification remains in PRO-87.
