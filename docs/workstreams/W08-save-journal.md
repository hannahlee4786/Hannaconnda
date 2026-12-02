# W08: Local save, phrasebook and recap data

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

Progress survives interruption, and players can revisit what they learned.

Requirements/checks: FR-01, FR-05, FR-09, FR-14, FR-15; AC-01, AC-05, AC-09, AC-14, AC-15.

## Ownership boundary

src/persistence/, src/ui/journal/, save/recovery tests and recap presentation selectors. W02 owns the actual counters and mutations.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

W01 SaveV1 schema, W02 state/events, W05 phrase catalog and W06 memory shape. Work with W04 on initialization and recovery controls.

## Ordered implementation

1. Implement validated read/write/clear with explicit missing/invalid/unsupported/unavailable results. Use one storage key and no provider secrets.
2. Hook persistence after every accepted action. Distinguish active played content from loading: restore active questions, but return interrupted generation to office with retry notice.
3. Implement corruption/future-version/content-mismatch recovery without silent overwrite. Provide persistent save-failure notices and in-memory continuation.
4. Build the discovered phrasebook with meaning, fit/misuse example and bounded reply history. Include empty state and long phrase wrapping.
5. Preserve profile/discovered learning/settings through new careers, reset career-specific history/memory, and implement confirmed Clear Save. Pause for another-tab writes rather than merging.
6. Present recap selectors using full-career counters, not just the last 100 items. Show live/authored session counts truthfully.

## First slice and full scope

M1 restores ordinary/Inbox/review feedback and supports a basic phrasebook. M2 includes all session kinds, director memory and ending recap. M3 checks browser settings/storage failures. Cloud sync and export/import are next-release work.

## Validation and evidence

Inject corrupt JSON, future schema, catalog mismatch, storage denial/quota error and cross-tab changes. Reload after every mini-game/review substep and final feedback. Verify new career versus Clear Save retention and no regeneration on reload.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

The integrated app resumes without re-awarding points, shows honest storage errors, preserves learning after firing, and displays correct whole-career recap totals.

## Handoff and next dependency

Give W04 recovery UI states, W06 memory persistence evidence and W07 partial-session fixtures. Shared state shape changes require W01/W02 review.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W08 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.
