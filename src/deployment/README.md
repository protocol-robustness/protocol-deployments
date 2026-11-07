# Deployment execution

This directory contains the deployment engine and the immutable deployment
evidence it produces:

| File | Responsibility |
| --- | --- |
| `engine.ts` | deploy one logical contract from the frozen resolved spec |
| `bootstrap.ts` | run declared initialization calls and their read-only assertions |
| `bindings.ts` | shared resolution of typed bindings against observed runtime facts |
| `execution-spec.ts` | materialize constructor bindings into the hashed execution spec |
| `record.ts` | the durable deployment record (reconciliation + `--resume` state) |
| `manifest.ts` | immutable manifest + registry-binding candidate, with the completeness gate |
| `live-verification.ts` | read-only re-verification of a sealed manifest against a live chain |

The engine executes the **frozen resolved spec** against an ordinary
**JSON-RPC** endpoint via a thin transport and a local signer. It is:

- Hardhat-independent
- Forge-independent
- Anvil-independent
- provider-independent

The canonical submission path is `eth_sendRawTransaction` (the node never holds
the signing key). viem is used for the mechanical Ethereum primitives (ABI/
constructor encoding, transaction serialization, signing, keccak, receipt
normalization) — never for orchestration.

## Pipeline

```
load artifact → verify identity/hashes → resolve constructor args → encode init code
→ read chain id → read signer nonce → predict CREATE address → construct unsigned tx
→ estimate/determine gas → sign → eth_sendRawTransaction
→ wait receipt → verify success → eth_getCode → verify runtime bytecode → write deployment fact
```

Ordinary CREATE deployment reads the deployer's pending nonce, predicts the
resulting address, and rechecks the pending nonce after preflight before signing.
This detects transactions already in the node's mempool as well as mined nonce
changes. The successful receipt must report the predicted address before
runtime code verification or recording. Deployment is deliberately serial and nonce-boring (one tx, wait,
next): no parallel deployments, speculative nonces, or tx replacement. CREATE2
is disabled until a concrete factory protocol is implemented end-to-end.

Artifact runtime comparison masks compiler-declared immutable byte ranges;
that comparison alone does not prove constructor-bound authority, token,
controller or settlement values. Deployment profiles that rely on such
immutables must declare read-only getter checks in `bootstrapAssertions` and
retain their results in live verification. For a mutually bound controller
and settlement, precompute the ordinary CREATE addresses from the serialized
nonce sequence, use those values in constructor bindings, and assert both
deployed getters before the deployment is eligible for qualification. The
engine's nonce/address checks prevent silent address drift; they do not replace
those contract-specific binding assertions.

## Resolved vs deployment record

- `deployments/<env>.resolved.json` — the **frozen resolved deployment intent**
  (never mutated by execution).
- `deployments/<env>.deployment.json` — the **deployment record** (observed
  facts: addresses, txs, blocks, applied parameter values), linked by `specHash`.

A deployment fact stores the resolved parameter values applied at deploy time.
A later governance change never overwrites the original deployment fact.

## Consuming a prior stage output

A selected plan may mark a contract source as `stage-output`. Supply the
immutable producer receipts with `--stage-output-receipts <dir>` and the exact
producer source revision with `--source-revision <git-commit>`. The CLI checks
that this is the executing checkout's Git HEAD and refuses a dirty checkout.
The resolver uses the
receipt's committed address only to construct a candidate resolved spec; the
deployment CLI then verifies the receipt graph, plan/stage/output binding,
chain and bundle identities, successful creation receipt, receipt block hash,
historical runtime, and current runtime before any deployment transaction.
The consumed address is recorded as an external observation, while its
producer receipt and output roots are included in plan-execution evidence.

Receipt hashes establish integrity, not authenticity. A contract output is
usable only after the CLI's live checks pass. Auxiliary outputs without a
stage-specific semantic verifier may be retained only when declared and not
consumed by another stage. Unsupported or unverified predecessor outputs fail
closed. This path does not execute canonical root,
genesis sealing, configuration, or admitted-release stages.
