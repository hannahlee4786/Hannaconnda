# Hannaconnda

**Corporate Ladder** is a working title for a single-player office comedy from Scope. Start as a junior engineer, learn to read the room, and talk your way to CEO. A perfectly good idiom can still be a terrible thing to say to your manager.

The game is planned as a nostalgic pixel adventure with three-choice conversations, recurring coworkers, promotions, demotions, and two small mini-games. An adaptive AI director changes its encounters in response to your choices and its own critique memory.

**Current status:** planning package. There is no playable application yet. The stack, systems and file paths described in the docs are proposed build decisions. Start with the first-promotion slice before expanding to the full eight-rank career.

## Start here

| Document | What it's for |
| --- | --- |
| [Product requirements](docs/PRD.md) | Canonical scope, requirements, architecture, risks and acceptance criteria. |
| [Feature list](docs/FEATURES.md) | What's in the first slice, full release and later ideas. |
| [Team plan](docs/TEAM_PLAN.md) | Ten contributor roles, file boundaries, dependencies and merge gates. |
| [Workstream packets](docs/workstreams/README.md) | Separate implementation briefs to give each teammate or AI coding partner. |
| [Game design](docs/GAME_DESIGN.md) | Career rules, two mini-games, characters, phrase catalog and content targets. |
| [Shared contracts](docs/CONTRACTS.md) | State, data, actions, API behavior and save semantics. |
| [Agent specification](docs/AGENT_SPEC.md) | Adaptation, generation/review/repair, memory, evaluation and honest AI claims. |
| [Design brief](docs/DESIGN_BRIEF.md) | Pixel style, screens, assets, audio and accessibility. |
| [QA and competition demo](docs/QA_AND_DEMO.md) | Tests, fun/playtest gates, rule confirmation and rehearsal. |
| [Research ledger](docs/RESEARCH.md) | Sources, decisions, assumptions and what still needs verification. |
| [Planning handoff](docs/HANDOFF.md) | Current state and a concrete continuation queue. |

## Pick up work

Read the PRD, Contracts and Game Design, then claim one [workstream](docs/TEAM_PLAN.md). Each packet includes an AI starter instruction, owned paths, first-slice tasks, integration dependencies, tests and an exit gate. Coordinate shared contract changes before implementing both sides differently.

The first milestone is a runnable skeleton with shared fixtures and a real provider feasibility check. The first playable milestone is one junior attempt, Inbox Triage, a promotion review, a save, and an elevator ride to engineer. Every role contributes to that same slice.

## What evolution means here

Players learn more language and navigate tougher situations. The director updates its challenge plan and generation constraints from gameplay and critique. This is memory and policy adaptation; the planned game doesn't retrain model weights during play. Whether it improves encounter quality will be tested, and whether it meets the competition's definition must be confirmed from the actual rules.

## Development and credits

Setup commands will be added with the app skeleton. Don't assume package scripts already exist because they're named in the plan. Don't commit API keys, local saves, private team information or runtime ledgers. The repository owner still needs to choose a project license, and every art/audio/font asset needs its own provenance and credits before release.
