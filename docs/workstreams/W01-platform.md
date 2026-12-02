# W01: Platform, contracts and provider

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

A runnable typed app with shared schemas and a safe, bounded provider connection.

Requirements/checks: FR-08, FR-11, FR-16; AC-08, AC-11, AC-16.

## Ownership boundary

Root package/config/lockfile, src/contracts/, src/server/provider/, src/server/budget/, src/app/api/encounter/route.ts, and their focused tests.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

No code prerequisites. Agree schema semantics with W02/W05/W06 and partial-session fields with W07/W08 before merging. A maintainer must supply an authorized key and spending cap for live checks. All offline work can proceed without it.

## Ordered implementation

1. Pin a supported Node/package combination after a clean Next.js TypeScript boot. Record runtime and exact local setup commands. Keep app page composition with W04.
2. Implement Contracts schemas, typed fixtures and boundary validators. Put semantic rule changes through the relevant owner; the platform role is not authority to change career balance.
3. Create the proposed offline scripts and CI hooks with W10. Keep live evaluation opt-in. Add environment-name examples with no values and ignore local environment/ledger files.
4. Implement the provider adapter with structured schema transport, total token limits, cancellation, fixed public errors and authoritative usage reporting. Test the actual selected SDK method rather than copying a stale example.
5. Implement serialized durable reservations and request deduplication. Fail live mode closed on ledger failure, missing credentials, exhausted cap or unsupported public-host configuration.
6. Wire the encounter route to W06 through an injected director function. During development, mark a fixture director as a fixture; remove it from the live path before M1 acceptance.

## First slice and full scope

For M1, deliver a clean boot in authored mode, one real schema-constrained generate/review transaction, and the integrated encounter endpoint. M2/M3 add complete negative cases, clean-clone setup and release hardening. Public hosting is outside this packet.

## Validation and evidence

Test missing key, invalid request, ID conflicts, duplicate in-flight request, provider 429, cancellation, timeout, malformed output, ledger write failure and budget boundary. Verify a provider call cannot happen before reservation and keys do not appear in the browser bundle. Run one authorized real call; record provider/model/token accounting separately from mocks.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

Shared fixtures compile in every consumer; offline build/checks pass; real-provider evidence exists or the exact access blocker is recorded. No key is committed. W06 can call the adapter and W10 can reproduce setup.

## Handoff and next dependency

Give W02/W05/W06 the schema and transport fixtures first, then W04 a no-key authored boot. Do not take over generation policy or UI composition.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W01 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.
