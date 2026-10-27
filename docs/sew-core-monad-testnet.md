# SEW core candidate for Monad Testnet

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
