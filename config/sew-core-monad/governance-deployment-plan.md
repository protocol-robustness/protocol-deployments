# Fresh Monad governance deployment plan

Status: **preparation only; blocked on token allocation and authority decisions**.

This proposes a new Monad-native governance stack for the next Sew deployment.
The existing standalone profile is unchanged and remains non-executable; this
plan must be incorporated into a new profile before qualification. No Base
Sepolia address is reused. It does not authorize signing, deployment,
governance activation, or broadcast.

## Deployment graph

```text
SewToken (fixed-supply ERC20Votes)
        │ voting power
        ▼
GovGovernor ── proposer/canceller ──► TimelockController
                                           │
                                           └── Sew Core administration
```

Deploy new instances of `SewToken`, `GovGovernor`, and `TimelockController`
alongside the selected Sew Core/Full Appeal graph. Treat the new governance
contracts as a separate artifact release and bundle root; do not modify the
previously reviewed 0.3.4 bundle in place. The existing Monad 0.1.1 profile
does not contain the token or Governor artifacts and is not this deployment
profile.

## Source-derived starting parameters

| Setting | Starting value | Qualification |
| --- | ---: | --- |
| Token name / symbol | `Sew Token` / `SEW` | Current `SewToken` constructor defaults |
| Fixed initial supply | 1,000,000,000 SEW | Current deploy config; allocation and initial owner remain unresolved |
| Timelock minimum delay | 48 hours | Existing Sew governance default; confirm for this testnet profile |
| Executor | Open (`address(0)`) | Anyone can execute operations after their delay |
| Voting delay | 1 block | Existing default; confirm against Monad testnet behavior |
| Proposal threshold | 50,000 SEW | Existing deploy config |
| Absolute quorum | 4,000,000 SEW | Existing deploy config |
| Voting period | Time-based target, not copied block count | Recalculate after measuring Monad Testnet block cadence |

The previous `VOTING_PERIOD=45818` was documented as about one week at 13 seconds
per block. Copying it would not preserve that duration on Monad. Monad's current
documentation reports approximately 300 ms blocks on mainnet, but that is not
evidence for testnet cadence. Measure testnet blocks from two providers and
choose a block count for the intended voting duration before freezing the
Governor constructor arguments. [Monad current facts](https://monad.docsbot.app/ai/current-facts)

## Bootstrap and authority handoff

1. Resolve and pin the exact source commit, compiler settings, dependency
   closure, and artifacts for the three governance contracts and Sew graph.
2. Deploy a fresh Timelock with the approved temporary bootstrap admin and
   open executor. Grant the fresh Governor proposer and canceller roles; verify
   the minimum delay and role graph; remove temporary admin authority.
3. Deploy the fixed-supply token to the approved initial custody/allocation
   address. Record the full supply and every intended distribution before
   deployment; do not assume the deployer should own or delegate the full
   supply.
4. Deploy the Governor bound to this token and Timelock. Verify all constructor
   settings, token and Timelock getters, quorum, and role assignments.
5. Demonstrate delegated voting power, proposal threshold, quorum, vote,
   queue, delay, and execution of an actual Sew Core administrative action on a
   Monad Testnet rehearsal/fork.
6. Grant the Timelock the approved Sew Core roles, verify each role on-chain,
   and remove temporary deployer authority. Keep guardian/resolver capabilities
   separate from governance.

## Decisions required before freezing constructor inputs

- Approve initial token custodian and a supply allocation schedule. The current
  source mints the entire fixed supply to one constructor address; no
  post-deployment minting is possible.
- Approve the voting delegate and prove enough delegated balance to meet both
  threshold and quorum. The prior Base Sepolia concentration is not a Monad
  allocation precedent.
- Confirm 48-hour minimum Timelock delay, open execution, one-block voting
  delay, 50,000 SEW proposal threshold, and 4,000,000 SEW quorum.
- Choose the voting duration, then derive and freeze the Governor's block
  period from fresh Monad Testnet observations.
- Assign and approve temporary deployer, token custodian, guardian, resolver,
  and fee-recipient identities, with distinct roles where the approved policy
  requires separation.

## Acceptance gates

- New clean artifact export includes `SewToken`, `GovGovernor`,
  `TimelockController`, and the intended Sew contracts; independent rebuilds
  reproduce the new root.
- Constructor and authority configuration are bound into the deployment
  profile and checked by a fail-closed validator.
- Local and Monad-equivalent rehearsal proves token delegation and a complete
  Governor-to-Timelock-to-Sew action, including deployer-role removal.
- Two-provider live preflight refreshes chain ID, block cadence, code/runtime
  pins, signer identity, balances, and the gas-limit-based MON budget.
- Independent review accepts the exact new source revision and artifact root.
- Broadcast authorization is recorded separately after all prior gates pass.

Until these decisions and gates are complete, keep the candidate blocked and
non-executable.
