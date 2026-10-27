# Repeatable Sew-core local rehearsal

This rehearsal uses the pinned Sew source revision and seven-artifact bundle;
it does not use the broad `@sew/deployables@0.1.0` fixture. It runs on fresh
Anvil chain ID 31337 with Anvil's code-size check disabled, a zero-delay test
Timelock, and a disposable local `ERC20Mock`. It does not qualify Base Sepolia
or authorize a live transaction.

## Pinned inputs

- Sew revision: `6138a9fddf953cd5f651f6367c35cc9410592fd7`
- Sew bundle root: `0xe40550c65fad0007b303384c9b1a592f88d1dfcd7a1c12c3cb9d64e168666507`
- Compiler/profile: solc 0.8.37, `sew-core`, Osaka, optimizer 200, via IR
- Evidence from the recorded run: [`local-rehearsal-20261027.json`](../config/sew-core/observations/local-rehearsal-20261027.json)

## Rebuild and run

In the Sew workspace, rebuild into a clean temporary output and cache:

```sh
cd /home/user/Code/.workspaces/sew-protocol
FOUNDRY_PROFILE=default forge build \
  contracts/core/EscrowVault.sol \
  contracts/core/ModuleSnapshotRegistry.sol \
  contracts/core/EscrowCreationPolicy.sol \
  contracts/modules/DefaultResolutionModule.sol \
  contracts/modules/DefaultReleaseStrategy.sol \
  contracts/libraries/EscrowVaultAccountingLibrary.sol \
  node_modules/@openzeppelin/contracts/governance/TimelockController.sol \
  --out /tmp/sew-core-rehearsal-out \
  --cache-path /tmp/sew-core-rehearsal-cache
FOUNDRY_PROFILE=default forge build \
  contracts/mocks/ERC20Mock.sol \
  --out /tmp/sew-local-token-out \
  --cache-path /tmp/sew-local-token-cache
GIT_SHA=6138a9fddf953cd5f651f6367c35cc9410592fd7 \
  pnpm deployables:export -- \
  config/deployable-allowlist.sew-core.json \
  /tmp/sew-core-rehearsal-bundle \
  --out-dir /tmp/sew-core-rehearsal-out
GIT_SHA=6138a9fddf953cd5f651f6367c35cc9410592fd7 \
SEW_FORGE_OUT_DIR=/tmp/sew-core-rehearsal-out \
  pnpm deployables:test:sew-core
```

`GIT_SHA` pins the bundle manifest to the immutable Jujutsu commit ID. It is
the exporter's explicit provenance override, not a Git repository SHA.

Then, from `protocol-deployments`, point the runner at that bundle and the
Foundry-built local token fixture:

```sh
cd /home/user/Code/protocol-deployments
SEW_CORE_BUNDLE_DIR=/tmp/sew-core-rehearsal-bundle \
SEW_ERC20_ARTIFACT=/tmp/sew-local-token-out/ERC20Mock.sol/ERC20Mock.json \
SEW_LOCAL_REHEARSAL_OUTPUT=config/sew-core/observations/local-rehearsal-rerun.json \
  npm run rehearse:sew-core-local
```

The runner checks deployment receipts and runtimes, linked-library and
immutable values, module activation after the registry slow lane, authority
handoff, selected lifecycle paths, withdrawals, and token accounting. Before
revoking either deployer vault role, it calls the generic handoff verifier
against the live successor `hasRole` readback and the exact earlier Timelock
schedule/execute transactions, including successful canonical receipts. It
also requires their callers to be non-deployer accounts that still hold the
Timelock proposer and executor roles. It records local transaction hashes and
readbacks as JSON. The saved fresh-Anvil
rehearsal was rerun after the stricter handoff proof landed (2026-10-27 16:42 UTC): all
seven deployments were verified and all 66 local transactions succeeded; the
report records `authorityHandoffGuardPassed: true`.
The Timelock uses a separate governance signer as proposer and executor; the
deployer has no Timelock admin/proposer/executor role and cannot schedule a
vault action after handoff. The governance signer successfully scheduled and
executed a vault configuration action after handoff. This remains a
zero-delay local Timelock rehearsal; production governance values still need
approval. The engine interruption/replacement/reorg matrix passes in the
deployment suite; independent reviewer and live-chain qualification remain
open in PRO-86.

## Real-token fork mode

The runner also accepts a pinned Base Sepolia fork and the observed Circle
test-USDC candidate. At fork block 50,973,336, the run used the actual USDC
proxy at `0x036CbD53842c5426634e7929541eC2318f3dCF7e`; a funded holder was
impersonated only in local Anvil to transfer 1 USDC to the rehearsal buyer.
The real proxy then handled approvals, escrow `transferFrom`, fee collection,
and withdrawals. This remains an unapproved token candidate and local fork
evidence; Anvil disables the code-size limit locally and no upstream
transaction is sent. The run recorded seven verified deployments and 67
successful local transactions:
[`local-fork-usdc-rehearsal-20261027.json`](../config/sew-core/observations/local-fork-usdc-rehearsal-20261027.json).
The refreshed fork report from 2026-10-27 16:42 UTC also records
`authorityHandoffGuardPassed: true` after checking current Timelock roles for
the liveness-call actors.

The matching two-provider read-only identity observation is
[`base-sepolia-usdc-read-20261027.json`](../config/sew-core/observations/base-sepolia-usdc-read-20261027.json).

To repeat the fork mode against the saved block:

```sh
cd /home/user/Code/protocol-deployments
SEW_CORE_BUNDLE_DIR=/tmp/sew-core-rehearsal-bundle \
SEW_LOCAL_ANVIL_FORK_URL=https://sepolia.base.org \
SEW_LOCAL_ANVIL_FORK_BLOCK=50973336 \
SEW_LOCAL_TOKEN_ADDRESS=0x036CbD53842c5426634e7929541eC2318f3dCF7e \
SEW_LOCAL_TOKEN_HOLDER=0x0db1c29b18398bf3a00209c185a4f972ebaa1f63 \
SEW_LOCAL_REHEARSAL_OUTPUT=config/sew-core/observations/local-fork-usdc-rehearsal-rerun.json \
  npm run rehearse:sew-core-local
```

This impersonates the holder only in the Anvil process, whose RPC URL is
`127.0.0.1`; it does not sign or submit a Base Sepolia transaction. Do not
remove the local code-size override until the target network limit is active.
