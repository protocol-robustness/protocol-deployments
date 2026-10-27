# Monad host deployment broker: audit and keyless scaffold

## Current status

The host launcher at `/home/user/sandbox/codex` does not meet the proposed secret boundary:

- It binds the host's whole `/run` read-only. That still exposes Unix sockets; read-only mount flags do not prevent connecting to D-Bus or Secret Service sockets.
- It sets `DBUS_SESSION_BUS_ADDRESS` to the host session bus and passes `XDG_RUNTIME_DIR` into the sandbox.
- It bind-mounts `$HOME/.local/share` read-write. On this host, that broad path can include keyring state.
- It does not use `--clearenv`, so its environment is not an explicit allowlist. It currently sets selected values, but that alone is not proof that all other host variables are discarded.
- It has no narrowly mounted deployment-broker socket.

The launcher is outside this repository's writable workspace, so it was audited but not modified. Do not use the current launcher as the security boundary for a signer.

## Keyless policy module

`src/broker/monad-policy.ts` is an unprivileged policy-checking scaffold. It has no envsec, keyring, D-Bus, RPC, Unix socket, signing, or broadcasting code. It checks exact transaction requests against a host-controlled allowlist, restricts the chain to Monad Testnet (10143), requires zero value, enforces per-transaction and aggregate gas ceilings, and requires exact out-of-band approval for successor requests.

This is not a signing broker and a passing result is not approval to sign. A broker must additionally persist and enforce nonce/replay state, verify the current chain state and sender, reject stale policy, enforce fee ceilings, and atomically claim each allowlist entry before signing/broadcasting. Successor approvals must be tied to a human-controlled approval channel and expire. The deployment allowlist must pin the exact initcode hash (including constructor arguments) for each transaction; operator entries must pin exact calldata and destination.

## Host deployment requirements

1. Install a fixed broker executable under a host-controlled path and account. The agent must not be able to modify the executable, its policy, or its configuration.
2. Give the broker access only to its dedicated signing identity. Do not inject a multi-secret context. Prefer a dedicated single-key context; stronger separation requires a separate OS identity or isolated signer because envsec contexts are labels, not OS access-control boundaries.
3. Never invoke envsec retrieval/injection commands in the agent sandbox. The agent submits unsigned transaction fields and a policy/profile identifier through a narrow Unix socket. The broker alone validates, signs, broadcasts, and records the result.
4. Broker policy must enforce chain ID 10143, approved role, exact approved bytecode/calldata, zero value, nonce, destination, fee ceiling, per-transaction gas, aggregate gas budget, and replay protection. Reject arbitrary commands and arbitrary signing payloads.
5. The broker must record request/policy digest, role, signer address, transaction hash, receipt, created address, deployed bytecode hash, and result. Never record key material.
6. The bwrap launcher must use an explicit environment allowlist (`--clearenv` plus required `--setenv` values), stop exposing the host D-Bus and Secret Service sockets, and stop broad mounts of host keyring locations. Expose only the broker socket path. Do not assume a read-only bind of a socket prevents connections.

## Required bwrap changes (host-side)

Before using a broker, update `/home/user/sandbox/codex` to:

- remove the generic `/run` and host runtime-directory exposure;
- remove `DBUS_SESSION_BUS_ADDRESS` and host `XDG_RUNTIME_DIR` from the sandbox;
- remove the broad `$HOME/.local/share` bind and any other keyring/Secret Service mounts;
- add `--clearenv`, then set only the documented non-secret runtime variables;
- bind only the broker's dedicated socket directory into the sandbox, with filesystem ownership/mode controlled by the host.

The broker itself must enforce policy on every request. Socket filesystem permissions are an access gate, not a transaction authorization policy.

## Deployment status

No host broker is installed or configured by this change. The Monad runtime file currently names a `private-key-env` signer; that path is incompatible with this broker-only design and must not be used for a live deployment. The Monad candidate remains blocked until the host launcher is hardened, a reviewed broker is installed, broker policy and role addresses are approved, and the existing deployment gates are cleared.
