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
→ read chain id → read signer nonce → construct unsigned tx
→ estimate/determine gas → sign → persist signed intent → eth_sendRawTransaction
→ wait receipt → verify success → eth_getCode → verify runtime bytecode → write deployment fact
```

Deployment is deliberately serial and nonce-boring (one tx, wait, next). Before
broadcast, the deployment record stores the signed transaction hash, exact
signed bytes, and preparation block. Resume checks receipt and pending
transaction visibility by hash. If the attempt is absent, it rebroadcasts only
the same bytes. If another transaction used that nonce, the engine searches
pending transactions and up to 10,000 blocks from the preparation point. It
accepts a replacement only when sender, chain, target, calldata, and value
match the saved call; otherwise it fails closed. Bootstrap actions use the
same rule and re-run their guarded calldata checks before resume. The engine
does not choose or create fee replacements automatically. Signed bytes are replayable public
transaction data, not a private key, but deployment records should still be
access-controlled. CREATE2 remains disabled until a concrete factory protocol
is implemented end-to-end.

### Operator-selected replacement fees

An unresolved deployment or bootstrap attempt can be resumed with the exact
saved bytes by omitting fee overrides. To request one fixed EIP-1559 replacement,
provide both fee fields, for example:

```sh
npm run deploy -- base-sepolia --plan <plan.json> --resume \
  --max-fee <max-fee-per-gas-wei> --priority-fee <priority-fee-per-gas-wei>
```

The replacement keeps the saved sender, chain, nonce, target, calldata, value,
and gas limit. Both fee fields must be strictly greater than the saved attempt;
the max fee must cover the priority fee. Its signed bytes and `replaces` hash
are durably recorded before broadcast, while prior signed attempts remain in
the deployment record's `attempts` history. If a matching replacement is
already observed, resume without overrides first to verify it. If the RPC
reports the selected pair as underpriced, the operator must review the journal
and explicitly select a new pair. A selected fee pair does not guarantee
inclusion or finality.

Confirmed deployment and bootstrap receipts are checked against the current
canonical block hash on resume. A missing or changed block invalidates the
resume; it does not imply rollback of any included on-chain effects.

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
