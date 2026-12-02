# W10: Integration, QA and competition release

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

A reproducible game with evidence for its rules, fun, live agent and demo.

Requirements/checks: FR-16 and cross-release acceptance for FR-01–FR-15; AC-01–AC-16.

## Ownership boundary

tests/e2e/, docs/verification/, release/demo documentation and CI test integration with W01. Feature owners keep their own tests and fixes.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

Start at M0, not at feature freeze. Read QA and Demo. Obtain actual competition dates/rules/rubric and confirm adaptation counts as self-improvement. No assumption authorizes spending, deployment or submission.

## Ordered implementation

1. Turn PRD AC rows into tracked cases and fixtures. Agree merge gates and evidence format with each owner. Record actual rules without private correspondence.
2. Wire offline CI with W01 and add clean-clone setup smoke. Protect the first-promotion route as later branches merge.
3. Exercise full winning, demotion, firing/restart, partial reload, offline/unavailable and budget exhaustion paths. Use labeled test saves for late-rank access.
4. Run M1 observation and five-person M2/M3 playtests. Keep anonymous notes and prioritize boring/unfair moments with the responsible owner.
5. Pair with W06/W05 on blind agent quality/evolution evaluation. Record what changed and whether quality improved; do not upgrade adaptation into an unsupported training claim.
6. Run accessibility/device/render checks, package a release candidate, reconcile credits/license decisions and rehearse live and outage demos on the actual laptop/network.

## First slice and full scope

M1 establishes an integrated first-promotion gate and one playtest-driven repair. M2 verifies the full career. M3 produces the release evidence and rehearsed demo. Actual competition submission needs its own authorization.

## Validation and evidence

Run the implemented clean-install/type/lint/content/unit/build/e2e scripts. Keep real-provider checks separate. Verify all AC rows, five playtest observations, actual screenshot coverage and full-career completion. Record exact failures with reproduction; assign repairs to owners.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

Every required feature has evidence or an explicit scoped cut; no critical defect remains; a new teammate can run the game; live versus prepared demo elements are labeled.

## Handoff and next dependency

Give the team a release commit reference, setup/demo commands, sanitized verification ledger, known limitations and next actions. Avoid becoming the only person who tests features.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W10 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.
