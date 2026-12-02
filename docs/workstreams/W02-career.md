# W02: Career engine and progression

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

One deterministic career engine that every game mode uses.

Requirements/checks: FR-01, FR-02, FR-03, FR-10, FR-14, FR-15; AC-01, AC-02, AC-03, AC-10, AC-14, AC-15.

## Ownership boundary

src/core/, rank configuration, core fixtures and tests. Coordinate shared schema edits with W01.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

W01 schemas/fixtures and Game Design career table. No provider or artwork required. Agree event shape with W03/W07/W08.

## Ordered implementation

1. Implement createCareer and the pure reducer with explicit phases, revision guards, stable action IDs and no I/O imports.
2. Implement ordinary grades, warning precedence, insufficient-readiness retry, reviews, promotion/demotion/firing and terminal CEO state exactly as Game Design specifies.
3. Implement getNextSessionKind and one mini-game in the second regular slot. Normalize Inbox and Meeting aggregate grades centrally. Per-item mastery and one aggregate career commit are separate operations.
4. Freeze active content and display order, reject duplicate/stale input, and expose CareerResult for UI. Final feedback can display fromRank even after rank has changed.
5. Update mastery, flags, recent item history and recap counters atomically with each accepted reply. Keep totals correct after the 100-event history trims.
6. Export selectors for readiness, current question, review eligibility and next action. UI owners should not copy the rank table into components.

## First slice and full scope

M1 covers rank 1 through engineer, Inbox, review and firing. Implement the complete table/data-driven logic early where cheap; M2 proves all seven promotion boundaries, demotion and win. No relationship scores or new currency.

## Validation and evidence

Enumerate or property-test grade sequences around every readiness/warning boundary. Test exact Game Design traces, both mini normalization tables, failed-review warning once, partial sessions, reset, stale submissions and terminal states. Reject invalid transitions without changing state.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

One reducer passes all career fixtures and is used by integrated dialogue and Inbox. W04 can show promotion/firing from its result without regrading anything.

## Handoff and next dependency

Provide fresh, feedback, review, demotion, firing and CEO fixtures plus expected transitions to W03/W04/W07/W08. Keep balance edits in the canonical table and tests together.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W02 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.
