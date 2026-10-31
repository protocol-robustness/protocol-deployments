# SEW core candidate for Monad Testnet

## Launch preparation status — 31 October 2026

The retained standalone profile currently validates as **VALID / BLOCKED**.
Monad Testnet is chain ID `10143`; this profile records a 131,072-byte runtime
limit and a 38,983-byte `EscrowVault`, so contract size is not a launch gate for
this target. The remaining gates are deployment inputs, funding and fee-budget
qualification, independent review, and the signing boundary below. The profile
does not authorize signing or broadcast.

A fresh read-only observation on 31 October 2026 is retained at
[`read-only-preflight-20261031.json`](../config/sew-core-monad/observations/read-only-preflight-20261031.json).
Two RPCs returned chain ID `10143`, adjacent latest heads, the same `102 gwei`
gas price, 30 MON and nonce zero for the unapproved deployer candidate, and
matching candidate-USDC runtime hashes. The heads are adjacent rather than a
single pinned finalized block. The observation checks neither actor funding
nor the full deployment/bootstrap transaction budget.

This is the no-bonded-appeal standalone profile pinned to
`@sew/deployables@0.1.1`, source revision
`6138a9fddf953cd5f651f6367c35cc9410592fd7`, and bundle root
`0x1fc49898a45e82342f0dc9c6d6c41d162e3fa907ae2e1f4557351f31c8a76d50`.
Do not substitute the later `0.1.2` `SewCoreVault` inventory or the separate
full-appeal bundle without an explicit scope/release decision and a fresh
profile qualification. This keeps this preparation independent of the
full-with-appeal workstream.

### Remaining preparation gates, in order

1. Approve the Monad Testnet USDC candidate and select/fund the test actors;
   refresh token identity and record balances and allowances for those actors.
2. Approve and record the deployer, Timelock proposer/executor/admin policy,
   delay, guardian, resolver, and fee recipient. Confirm the role handoff and
   configuration values the local rehearsal will be expected to read back.
3. Create a transaction-complete deployment and bootstrap gas budget using the
   approved configuration, current Monad fee observations, and the selected
   deployer balance. The saved estimate covers only seven contract creations
   and is not sufficient to establish affordability.
4. Complete independent review of the pinned artifacts, links, constructor
   bindings, local rehearsal, authority handoff, and exact planned operations.
5. Complete live read-only preflight against Monad Testnet: chain identity,
   signer address, nonce, balances, token identity, and estimates for every
   planned deployment/bootstrap operation. Keep the resulting transaction
   bytes unsigned until a separately controlled signer flow is ready.
6. Resolve the host signing boundary. The checked-in Monad runtime names a
   private-key environment variable, while the reviewed host runner exposes
   secrets too broadly and no reviewed broker is installed. Do not place the
   deploy key in the agent runner or use that environment-variable signer.
   A host-controlled broker and narrowed launcher must be installed and
   reviewed before signing can be considered.

These steps prepare a Monad Testnet launch only. They do not qualify Monad
Mainnet or authorize a public-network transaction.

This profile records a Monad Testnet alternative for the standalone SEW escrow core. It uses the generic `protocol-deployments` executor as the deployment authority and the clean Sew release artifacts pinned under `fixtures/releases/sew-core-monad-0.1.1/`.

The exact seven-contract bundle was built twice from clean Sew revision `6138a9fddf953cd5f651f6367c35cc9410592fd7` using separate Forge output and cache directories. Both builds produced bundle root `0x1fc49898a45e82342f0dc9c6d6c41d162e3fa907ae2e1f4557351f31c8a76d50` and matching artifact, creation-bytecode, and runtime-bytecode hashes. The checked in package contains only that Sew core allowlist. The broad dirty working-copy fixture is not used.

## Candidate dependency

Circle USDC at `0x534b2f3A21130d7a60830c2Df862319e593943A3` was observed at Monad block `74774056` through the official Monad RPC and Ankr. Both providers reported chain ID `10143`, the same block hash, identical 1,798-byte contract code and code hash, `USDC`, and 6 decimals. This is a read-only observation. It does not approve the token, prove provider independence or finality, or establish any selected actor balance or allowance.

## Local rehearsal

The local-only rehearsal can be repeated with:

```sh
SEW_CORE_BUNDLE_DIR="$PWD/fixtures/releases/sew-core-monad-0.1.1/packages/@sew/deployables" \
SEW_ERC20_ARTIFACT="/path/to/clean/sew/out/ERC20Mock.sol/ERC20Mock.json" \
SEW_LOCAL_ANVIL_CHAIN_ID=10143 \
npm run rehearse:sew-core-local
```

This runs fresh Anvil configured with chain ID 10143, deploys and runtime-verifies all seven pinned Sew contracts, checks authority handoff, and exercises create, release, cancellation, dispute settlement, timeout, pause, and token accounting with a disposable local ERC-20. Anvil has code-size enforcement disabled. The rehearsal is not a Monad fork, sends no upstream transaction, uses a zero-second local timelock, and does not qualify the external USDC candidate.

## Release gates

The existing Sew working-copy `.env` is not a complete Monad overlay: all five Safe owner slots currently resolve to the same address with threshold three, which Safe rejects as a duplicate owner (`GS204`); its test escrow token address has no code on Monad. Do not carry those settings over as a ready-to-use Monad deployment. The source's test resolver is an EOA candidate, but its presence does not prove operator approval or liveness.

The profile remains blocked and non-executable. A read-only preflight at blocks `74775582` and `74775583` observed the configured deployer at `30 MON`, nonce zero, and no code on two RPCs. A separate `eth_estimateGas` preflight at blocks `74776233` and `74776235` estimated the seven contract creations at `12,941,770` gas units including the executor's 30,000-unit pad per deployment, or `1.32006054 MON` at the observed `102 gwei` gas price. The RPC accepted the linked 38,983-byte EscrowVault deployment simulation with the predicted registry runtime supplied as a read-only state override. This excludes bootstrap and role-wiring transactions, asset operations, and price movement, and used illustrative role values from the Sew environment; it is not a full execution budget.

Before generating live execution, resolve and approve the authority addresses and roles, guardian, resolver, fee recipient, funded test actors, and timelock configuration; approve and fund the selected test asset; complete independent review; and estimate the complete deployment and bootstrap gas-limit budget. Monad charges fees against gas limit, so the 30 MON observation alone does not establish that the full plan is affordable. No key material is read or supplied by this profile.

The Monad execution path is broker-only. Never make `TESTNET_MONAD_DEPLOY_KEY` available in the agent runner and do not use the `private-key-env` signer in `runtime/monad-testnet.edn` for a live deployment. The host broker and the bwrap secret boundary have not been installed or reviewed yet; see [the broker audit and scaffold](monad-deployment-broker.md). Until those gates are cleared, this profile remains blocked.

Validate the retained profile and observation with `npm run validate:monad-sew-core-profile`.
