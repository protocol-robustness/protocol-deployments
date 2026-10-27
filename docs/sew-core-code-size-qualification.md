# Sew core code-size qualification — 28 Oct 2026

**Status: blocked. No public-chain transaction was sent.**

The read-only Base Sepolia probe at block `51401233` (chain ID `84532`) accepted a 24,576-byte runtime control and rejected a 38,983-byte runtime with `CreateContractSizeLimit`.

I rebuilt the seven-artifact Base standalone profile from clean Sew revision `6138a9fddf953cd5f651f6367c35cc9410592fd7` in an isolated jj workspace. The export reproduced the exact profile bundle root `e40550c65fad0007b303384c9b1a592f88d1dfcd7a1c12c3cb9d64e168666507`. Using that bundle, a separate ephemeral Anvil 1.7.1 instance with its default code-size rule deployed the 391-byte linked library, then reverted creation of the actual linked `EscrowVault` (runtime 38,983 bytes); no code was left at the failed creation address.

The full observation, including the local receipt, artifact runtime hash, exact rebuild identity and RPC response, is [`config/sew-core/observations/code-size-qualification-20261028.json`](../config/sew-core/observations/code-size-qualification-20261028.json). Forge output and the temporary bundle are under `/tmp`; the dirty source and deployment workspaces were not changed by the rebuild.

[EIP-170](https://eips.ethereum.org/EIPS/eip-170) sets the 24,576-byte limit. [EIP-7954](https://eips.ethereum.org/EIPS/eip-7954) proposes a higher limit but remains in peer review; it does not establish network activation. Do not deploy the current oversized EscrowVault. PRO-87 remains blocked until the runtime is reduced/modularized and requalified, or a relevant Base Sepolia upgrade is independently confirmed active.
