# Handoff: Corporate Ladder planning package

> Implementation note: this document describes the planning-stage proposal and its historical baseline. See [current implementation status](../IMPLEMENTATION_STATUS.md) for the playable first chapter and its concrete contracts. The full-game/AI proposal is not completion evidence.

> Read the canonical documents before implementing. This is a public continuation brief for the Hannaconnda team; it contains no account credentials or private team context. Verify mutable repository state before starting.

## Continuation brief

The task was to turn Scope's corporate-language game idea into a public, implementation-ready planning package, divide it among roughly ten contributors, and publish it to [hannahlee4786/Hannaconnda](https://github.com/hannahlee4786/Hannaconnda). The competition theme is evolution and the project must use an AI agent. The game also needs to be fun at a feasible scope, with small mini-games rather than an oversized simulation.

The planning package defines a single-player browser comedy with eight ranks from junior engineer to CEO, three-choice contextual dialogue, meaningful setbacks, two lightweight mini-games, nostalgic pixel art and a bounded adaptive narrative director. This is a documentation delivery. It doesn't implement the game or establish model access, educational value or enjoyment.

Snapshot: November 28, 2026. Original baseline was `main` at `7e0a713e6f3bbb1bcd97147a86495b56bcb7aee5`, with only a one-line README. This handoff travels with the documentation commit; use `git log -1` and `git status --short --branch` to identify its current revision and any later work.

## What to Do Next

**Instruction to the next chat:** begin with the claimed workstream's M1 contribution after inspecting the repo and shared contracts. Don't ask the user to repeat the concept. If no role has been claimed, start with W01's M0 contracts/fixture skeleton; coordinate ownership with the team before editing overlapping files.

### Immediate next action

From a clone of the supplied repository, read README, `docs/PRD.md`, `docs/CONTRACTS.md`, `docs/GAME_DESIGN.md` and `docs/workstreams/W01-platform.md`. Inspect current files and git status. Create the typed app skeleton and shared reference fixtures using supported pinned versions. Expected outcome: a no-key authored boot and shared contracts that the other nine owners can consume.

### Already completed

- Public product requirements with 16 FR IDs and 16 acceptance checks.
- Separate feature inventory, exact career/mini-game rules, state/API/save contracts, adaptive-agent spec and pixel-art/audio brief.
- Ten bounded contributor packets, dependency/merge plan and AI starter instructions.
- Research ledger, planned quality/evolution checks, playtest gates and an honest competition demo plan.
- Documentation consistency, local-link, code-fence, example/rule and public-content checks performed for this delivery. These are document checks, not game test results.

### Remaining work

1. Confirm competition deadline/timezone, actual rubric, permitted reuse/AI assets, and whether memory/policy adaptation meets self-improvement rules.
2. Claim workstreams, pin runtime/dependencies and implement M0 schemas/fixtures.
3. With authorized credentials and caps, test one real model generation/review round trip and token accounting. Offline work proceeds independently.
4. Integrate M1 first promotion, Inbox, save, consequences and live encounter; observe one fresh player and repair a concrete issue.
5. Complete all ranks, content pools, Meeting Rescue, NPC arcs, ending and phrasebook.
6. Run automated, real-provider, rendered, accessibility and five-person fun/fairness checks; repair failures and rehearse the demo.

### Completion check

The planning task is complete when this package is available in the supplied repository and the remote revision is verified. The game is complete only when M3's acceptance/evidence gates pass. Don't confuse those boundaries.

### Blockers / decisions needed

No blocker prevents offline M0 development. Real-provider acceptance requires an authorized account/key and spending ceiling. Competition fit requires the actual rules. Public hosting, spending, deployment and competition submission are separate actions; this package doesn't authorize them. The repo owner still needs to choose a license before distribution under one.

## Project context and requirements

Players learn which idiom fits the situation and audience. The highest-sounding jargon isn't always the best response; plain language can win. Satire targets office habits. Character race/gender never determines competence or scoring. Keep public copy focused on corporate language and office humor.

Difficulty rises through closer distractors, more constraints and tougher reviews. Two small mini-games reuse the reply system: Inbox has three message choices; Meeting has two connected decisions. There is exactly one mini-game in the second regular-outcome slot of each attempt. The default office is hotspot/card-based, without free-roaming movement.

Player evolution is reflected in learning, visual changes and career progress. Agent evolution means persistent memory and challenge-policy changes, with a measurable generation/review/repair loop. No in-session weight training is specified. Changed behavior proves adaptation; a held-out quality comparison is required before claiming improvement.

## Workstream status and roadmap

All runtime workstreams are unimplemented at the original baseline. Each has a separate packet in `docs/workstreams/`:

| Role | Scope | First deliverable |
| --- | --- | --- |
| W01 | Platform, contracts, provider and budget | Pinned skeleton, shared fixtures, safe transport. |
| W02 | Pure career engine | Junior outcomes, review, warning/firing rules. |
| W03 | Dialogue and feedback | Accessible three-choice loop. |
| W04 | Office shell and career scenes | Title-to-first-promotion route. |
| W05 | Narrative and catalog | Reviewed junior content and one Inbox packet. |
| W06 | Adaptive director | Legal offers and one real generated/reviewed scene. |
| W07 | Mini-games | Inbox with one aggregate outcome. |
| W08 | Save and phrasebook | Exact resume and initial journal. |
| W09 | Art, audio and visual system | One room and coherent slice assets. |
| W10 | Integration, QA and demo | Contract gates, integrated smoke and playtest. |

M0 resolves contracts and live feasibility. M1 integrates the first promotion. M2 completes the full career. M3 verifies and finishes it. No calendar deadline has been invented. Keep a small usable slice working while expanding.

## Work completed and artifacts

The README was expanded from its single heading. These documents were added:

- `docs/PRD.md`: canonical scope, requirements, architecture, cost envelope, roadmap, risk ownership and acceptance map.
- `docs/FEATURES.md`: feature priorities and later-scope gates.
- `docs/GAME_DESIGN.md`: rank table, grade/warning/review rules, mini-games, mastery, NPCs, 32-phrase seed catalog and content counts.
- `docs/CONTRACTS.md`: proposed runtime types, reducer actions, persistence, director memory, endpoint/error/deduplication and budget behavior.
- `docs/AGENT_SPEC.md`: selection, bounded tools, generation/review/repair and evaluation.
- `docs/DESIGN_BRIEF.md`: palette, pixel dimensions, UI states, asset inventory, accessibility and credits.
- `docs/TEAM_PLAN.md` and `docs/workstreams/README.md`: role boundaries and dependency gates.
- Ten `docs/workstreams/WNN-*.md` files: executable contributor packets.
- `docs/QA_AND_DEMO.md`: tests, playtest protocol, rule confirmation, demo and release gate.
- `docs/RESEARCH.md`: source/constraint ledger with access date and limitations.
- `docs/HANDOFF.md`: this continuation brief.

The full set has been edited for plain, readable public prose.

## Current state and organization

Only Markdown documentation was requested and produced in this delivery. No package manager configuration, application code, provider account, assets, game tests, deployment or submission was created. There were no unrelated dirty files in the freshly cloned baseline. Future agents must inspect for subsequent changes before relying on this snapshot.

Canonical product decisions live in PRD, exact balance in Game Design, and interface details in Contracts. Update all affected documents in one PR when changing a shared decision. Workstream owners own their named paths; W01 coordinates schemas, while W02/W05/W06 own the meaning of career/content/director fields.

No game services are running as part of this planning handoff. No runtime configuration is claimed verified. Commands named in the PRD are scripts to create, not currently runnable setup instructions.

## System design and interfaces

Proposed stack: one Next.js TypeScript app with React/DOM dialogue and CSS/pixel-art scenes. The pure reducer owns all career outcomes. Browser local storage owns a validated save. A same-origin server route retrieves reviewed blueprints, calls a provider adapter, reviews/repairs a generated context and returns a complete encounter. A separate ignored durable local ledger reserves model spend before calls.

Career records use revision guards and active session/item IDs. Three-choice grades are 0, 1 and 2. Two warnings cause a one-rank demotion or firing at rank 1. Reviews add one warning on aggregate failure, not per failed subquestion. Mini-game subitems update mastery; only the aggregate updates career readiness/warnings. Firing/new career preserves learned profile/discovered phrasebook/settings, resets recent career history and director memory. Clear Save erases all local learning after confirmation.

The director uses four skills, rank-bounded difficulty, a fixed blueprint catalog and short critique codes. The model may write context/reactions but cannot change choices, answer keys, grade thresholds or career state. It gets at most two candidate generations and two reviews within 20 seconds. Unavailable live generation offers an explicit labeled authored continuation, without penalty or simulated live success.

Secrets stay server-side. Only fictional bounded gameplay summaries go to the provider. The local release is single-player without authoritative competitive scores; browser save tampering isn't defended as a prize boundary. Public live hosting requires new durable shared budget/abuse infrastructure and is deferred.

## Decisions and rationale

Choose browser DOM UI over a full movement engine because decisions, reactions and mini-games carry the play. Choose fixed answer keys over model grading because losses must be explainable. Choose two reusable mini-game formats over many bespoke systems because time is limited. Choose five recurring NPCs and three room bases to allow writing/art polish across eight ranks. Choose local-first delivery to avoid unnecessary accounts and hosting dependencies.

Gemini `gemini-3.5-flash-lite` is the proposed configurable initial model based on official documented capabilities, not a tested account. Structured output doesn't guarantee semantic fairness. Provider replacement must preserve contracts and be evaluated for quality, latency and cost.

No implementation approach failed in this delivery because implementation wasn't attempted. Some reference URLs were inaccessible through the initial retrieval route; accessible official creator/repository pages were used instead. They aren't blockers.

## Implementation details for resuming

Start from an actual repo clone, inspect existing instructions and status, and follow the owned packet. Proposed root scripts are `dev`, `build`, `typecheck`, `lint`, `test`, `test:e2e`, `validate:content` and `eval:agent`. W01 creates and verifies them. `eval:agent` must default offline; live calls require explicit authorized configuration.

Environment names only: `GEMINI_API_KEY`, `AI_MODEL`, `LIVE_AI_ENABLED`, `AI_SESSION_CAP_USD`, `AI_EVENT_CAP_USD`, `AI_EVAL_CAP_USD`, `AI_LEDGER_PATH`. Don't invent or publish values. The proposed token envelope is 3,000 input and 1,000 total billable output tokens per call, with provider accounting verified at M0. Four calls reserve at most $0.0136 at the researched rate; costs and pricing need rechecking if the model changes.

## Verification ledger

**Document checks:** relative file/anchor links, balanced code fences, valid JSON response example, 16 requirement/acceptance mappings, ten packet links, rank thresholds/example traces, mini-game normalization enumeration, full-file review and scan for private paths/secret patterns. The delivery message states the exact observed totals and remote publication result.

**Not run:** npm install/build/lint/unit/e2e checks, browser rendering, accessibility testing, provider requests, quality/evolution experiments or playtests. There was no application to run. Planned test commands/results mustn't be presented as completed.

**Manual QA remaining:** all game behavior, content-review decisions, visual assets, fun/fairness and competition-laptop rehearsal. Rulebook, license, budget/account and hosting decisions remain as listed above.

## Constraints, risks and gotchas

Content ambiguity and boring quiz-like repetition are the largest product risks. Fix clues, reactions, callbacks and pacing based on observation. The mini-game scope is deliberately bounded. Scope cuts must be recorded explicitly; don't quietly drop ranks or live AI.

A local save is device/browser-specific and can fail. A free API tier isn't guaranteed capacity. A public repository doesn't imply a software or asset license. Memory adaptation isn't weight training, and a model reviewer isn't ground truth. These distinctions must remain accurate in docs and judging claims.

## References and working style

Use `docs/RESEARCH.md` for opened primary sources and limitations. The supplied repository is the only project source link; the original brief included corporate idioms, CEO progression, ten contributors, a retro style and the evolution/agent requirement. No private project documents or official rulebook were available.

Keep writing concrete, playful in dialogue and plain in engineering docs. Preserve user ambition while keeping feature boundaries buildable. Use short progress updates, finish authorized work, and distinguish proposed behavior from verified results. The original request authorized publishing this planning package to the supplied repo; it didn't request building the game or sending team messages.
