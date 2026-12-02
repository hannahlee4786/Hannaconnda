# W07: Inbox Triage and Meeting Rescue

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Status: unclaimed planning packet. Proposed paths below don't exist at the README-only baseline. Claim this workstream before editing shared files. Read [PRD](../PRD.md), [Contracts](../CONTRACTS.md), [Game Design](../GAME_DESIGN.md), [Team Plan](../TEAM_PLAN.md), then this packet. Use the current repo as evidence if implementation has started since planning.

## Outcome and requirements

Two small, polished activity formats that make the office feel like a game.

Requirements/checks: FR-06, FR-07, FR-13, FR-14; AC-06, AC-07, AC-13, AC-14.

## Ownership boundary

src/ui/minigames/, packet controllers/selectors and mini-game interaction tests. Packet content belongs to W05 and normalization to W02.

Do not independently edit another owner's subsystem to bypass its interface. Propose a contract change with affected owners when needed.

## Entry conditions

W01 MiniPacket/ActiveSession schema, W02 item/aggregate behavior, W03 reusable reply renderer, W05 packet data and W08 persistence. No provider dependency.

## Ordered implementation

1. Build Inbox presentation: three messages, one reply choice per message, clear progress and a combined result. Use shared stable IDs and actions.
2. Persist selected items through the application state, not private component state. Resume at the exact pending item after reload.
3. Integrate the single aggregate career result from W02. Subitems may update mastery but must never each increment readiness or warnings.
4. Build Meeting presentation using one opening and three follow-up nodes. Each first choice selects a reachable second beat; all paths finish in two replies.
5. Add keyboard/touch controls, readable layout and untimed pause-friendly interaction. Reuse feedback and settings rather than building separate versions.
6. Verify scheduling with W02/W04: second regular outcome, one packet per attempt, correct rank/attempt format, curated review questions only.

## First slice and full scope

M1 includes one finished Inbox packet. M2 adds Meeting and all packet variants. M3 improves pacing and clarity from playtests. No drag-and-drop engine, rhythm gameplay or required countdown.

## Validation and evidence

Test all 27 Inbox grade triples and 9 Meeting grade pairs against the specified aggregate grades, each branch, early reload, duplicate final submit, warning once and keyboard-only completion. Play one packet with an uninvolved teammate and record a pacing fix.

Commands in the PRD are proposed until W01 creates them. Run the relevant implemented checks and state exact commands/results. Retain synthetic/fixture, real-service, rendered and human evidence as separate categories. Never say a check passed when it wasn't run.

## Exit gate

Both modes are reachable on schedule, fun to understand, reload-safe and commit exactly one career outcome per packet. No hidden timing penalty.

## Handoff and next dependency

Give W02/W08 substep/reload evidence, W05 branch copy needs and W10 screenshots plus a clear test route. Keep content changes in W05-reviewed files.

At handoff, list changed files, FR/AC IDs, checks run, results, limitations and the next owner/action. Rebase against current contracts, resolve integration issues and confirm the M1 path still works before calling the packet complete.

## Starter instruction for an AI coding partner

Implement W07 in this repository using this packet and its linked canonical docs. Inspect AGENTS.md, git status, package configuration and current modules first. Preserve unrelated changes. Begin with the smallest listed M1 contribution, use shared fixtures for unavailable dependencies, and identify them honestly. Don't change scoring/contracts outside the required owner review. Integrate the feature, run proportional checks, and hand off concrete files and verification. Do not spend money, deploy or submit without applicable authorization.
