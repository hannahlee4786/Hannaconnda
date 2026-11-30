# Corporate Ladder: product requirements

This is the original product proposal. For shipped features, presentation links and remaining gaps, read [current implementation status](IMPLEMENTATION_STATUS.md) and the [public README](../README.md). Historical targets below are not completion claims.

> Implementation note: this document describes the planning-stage proposal and its historical baseline. See [current implementation status](IMPLEMENTATION_STATUS.md) for the playable first chapter and its concrete contracts. The full-game/AI proposal is not completion evidence.

Version 1.0, November 28, 2026. Proposed build specification for Scope's evolution competition. Working game title: **Corporate Ladder**. Repository: **Hannaconnda**. The team can rename the game without changing its mechanics.

This is the canonical product specification. [Contracts](CONTRACTS.md) define shared interfaces, [Game Design](GAME_DESIGN.md) defines the rules and content, and [Team Plan](TEAM_PLAN.md) assigns work. If these disagree, stop the affected change and resolve the discrepancy in one PR. New decisions should update every affected document.

## Contents

1. [The game](#1-the-game)
2. [Evidence and decisions](#2-evidence-and-decisions)
3. [Scope and success](#3-scope-and-success)
4. [Player experience](#4-player-experience)
5. [Requirements](#5-requirements)
6. [Architecture and data](#6-architecture-and-data)
7. [Agent evolution](#7-agent-evolution)
8. [Quality and operating limits](#8-quality-and-operating-limits)
9. [Cost and feasibility](#9-cost-and-feasibility)
10. [Delivery roadmap](#10-delivery-roadmap)
11. [Validation and traceability](#11-validation-and-traceability)
12. [Risks and decisions still needed](#12-risks-and-decisions-still-needed)
13. [Starting brief](#13-starting-brief)

## 1. The game

You arrive for your first day at a deeply unserious company. A manager wants to get the ball rolling. A coworker has been circling back since Tuesday. Somewhere upstairs, someone has mistaken a motivational poster for a business strategy.

Corporate Ladder is a single-player, choice-driven office comedy about reading the room. You start as a junior engineer and climb eight ranks to CEO by choosing language that fits the problem, the person, and the moment. Bad choices lead to awkward reactions, warnings, demotion, or firing. The joke has to survive failure: getting fired should produce a funny story and a clear way back in.

The audience is club members, competition judges, and people who enjoy short narrative games. The learning goal is familiarity with workplace idioms and social context. We haven't established educational effectiveness, and fictional coworkers aren't a model of every real workplace.

The central choice isn't always “which phrase sounds most corporate?” A plain response can be the best answer. “Let's circle back” fits a discussion that needs missing information, but sounds evasive when someone needs an urgent decision. Players should learn that distinction and enjoy seeing the office react.

### Evolution has two visible forms

- **Player evolution:** a growing phrasebook, more demanding situations, and a changing office show the player's progress from newcomer to executive.
- **Agent evolution:** an adaptive narrative director uses recent choices and rejected encounters to update its challenge plan and generation constraints. Its next encounter should respond to what it learned. Model weights aren't retrained during play.

The competition's exact interpretation of self-improvement is unverified. The team must confirm that memory and policy adaptation satisfy it before building beyond M1. If weight training is required, revise the competition scope rather than mislabeling prompt memory as training.

## 2. Evidence and decisions

### Repository baseline

Inspected November 28, 2026: public repository [hannahlee4786/Hannaconnda](https://github.com/hannahlee4786/Hannaconnda), default branch `main`, revision `7e0a713e6f3bbb1bcd97147a86495b56bcb7aee5`. It contained only a one-line README. No application, package configuration, tests, assets, license, or AGENTS.md was present. Every runtime path and script below is proposed until implemented. This planning package doesn't claim a playable build.

### Recommended choices

| Decision | Recommendation and reason | Alternatives and reversal trigger |
| --- | --- | --- |
| D1: platform | Desktop-first browser game, Next.js with TypeScript and React. DOM dialogue and CSS pixel scenes share one app with a server-side model proxy. [Route handlers](https://nextjs.org/docs/app/getting-started/route-handlers) support this boundary. | Phaser is a capable [2D browser framework](https://docs.phaser.io/phaser/getting-started/what-is-phaser), but free movement and collision aren't central here. Use it only if exploration becomes a deliberate requirement. |
| D2: narrative | Typed scenario blueprints, short recurring arcs, and generated encounter variants. Keep important outcomes authored and testable. | [ink](https://github.com/inkle/ink) is a credible narrative language. Adopt it if writers need larger branching scripts, after proving its save/runtime integration. Avoid maintaining two narrative engines for this release. |
| D3: presentation | Original pixel art with readable DOM text, scene hotspots, portraits, and an elevator between ranks. | A full tile map increases movement and asset work without improving the main decision loop. |
| D4: AI | Provider adapter, initially Gemini `gemini-3.5-flash-lite`, subject to a real M0 access/quality check. Its [model page](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) lists structured outputs and function calling. | A stronger model can replace it if blinded encounter review fails. Model name stays configuration, never a game rule. No provider access has been tested. |
| D5: grading | Authored choices and outcome keys, deterministic career rules, generated contexts checked against those keys. | An unconstrained model judge would make losses hard to explain. Free-text replies can wait. |
| D6: persistence | Local browser save, one slot, explicit reset. A separate local server ledger tracks AI reservations. No accounts. | Cloud saves and public hosting are later scope because they add identity, retention, abuse, and hosting work. |
| D7: variety | Two mini-games reuse the same content, choice, and grading contracts. | Add new mechanics only after playtests show these are working. |

Prior art informs the design without supplying assets or dialogue. [80 Days](https://www.inklestudios.com/80days/) demonstrates the appeal of authored choices and replayable routes. [Every day the same dream](https://www.molleindustria.org/everydaythesamedream/everydaythesamedream.html) is a reference for expressing office life through a compact game. Our proposed difference is contextual language play with a visible adaptive director. This is a design position, not a claim of market uniqueness. See [Research](RESEARCH.md) for the decision ledger and source limitations.

## 3. Scope and success

### Release boundaries

**M1, first playable slice:** title screen → first office → three junior encounters, one in Inbox Triage format → two-question promotion review → engineer office. Include one live generated encounter, local save, feedback, and a visible adaptation trace. Authored development fixtures may support independent work but don't satisfy the live-agent gate.

**M3, competition release:** all eight ranks, both mini-games, five recurring coworkers, consequences and recovery, CEO ending, phrasebook, accessible controls, live adaptation evidence, and a rehearsed demo. The target is a 20–35 minute successful first run, to be tuned through playtests. There is no supplied submission date, budget approval, rubric, or team skill inventory; milestone order is binding, calendar estimates aren't.

**Next release:** more office arcs, richer relationship branches, a vetted public deployment, and optional save export/import. **Optional:** free-text replies, avatar customization, additional mini-games, multiplayer, voice acting, and procedural maps. These aren't dependencies for the competition release.

### Proposed success targets

| Outcome | Target and measurement |
| --- | --- |
| Players understand the loop | At least 4 of 5 club playtesters complete their first encounter without verbal coaching. Record observation, not invented results. |
| The game is enjoyable | At least 4 of 5 say they'd voluntarily play another rank; collect one favorite and one tedious moment from each. This is a small usability sample, not a population estimate. |
| Failure feels fair | At least 4 of 5 can explain why one wrong answer failed after reading feedback. Rewrite disputed scenes. |
| Pacing stays varied | No more than three ordinary dialogue encounters in a row; one mini-game per rank attempt; no required waiting or grind outside the encounter loop. |
| Evolution is demonstrable | Two scripted learner histories at the same rank produce different justified plans. A replay demonstrates memory updates, scenario rejection/repair, and a later changed encounter. |
| The build is reliable | Clean install/build, full happy and failure paths, and a complete CEO route in the chosen release environment pass before demonstration. |

### Cut order

Cut extra NPC expressions, secondary music, extra room variations, then reduce Meeting Rescue to one authored branch per eligible rank. If still necessary, defer Meeting Rescue with an explicit scope update and retain Inbox Triage. Reduce content variants before reducing ranks. Preserve live AI, understandable scoring, consequences, save/recovery, one finished mini-game, and the ending. Don't call an eight-rank roadmap a finished game if only two ranks are playable.

## 4. Player experience

### The normal loop

1. Start or continue. A short introduction explains choice controls and that live mode sends fictional gameplay summaries to a model provider.
2. Pick a coworker or a meeting from the office's two available encounter cards. Each exposes its context and risk level, not its answer key. The director supplies eligible alternatives.
3. Read a short scene, observe the coworker's role and visible cue, and choose one of three replies.
4. See the reaction, a specific explanation, career score change, and a phrasebook entry. Continue deliberately; feedback never auto-dismisses.
5. Play a mini-game once during the rank attempt. Readiness unlocks a promotion review after the rank's required encounters.
6. Pass the review to ride the elevator upward. Warnings, demotion, and firing follow the exact rules in [Game Design](GAME_DESIGN.md).

The two encounter cards give players some agency over the next conversation. They don't create a branching open world. The selected NPC and recently set story flag can alter a later line or encounter variant. Core clues must remain visible even if an optional previous scene was skipped.

### Required screens and states

| Screen or state | Required behavior |
| --- | --- |
| Title `/` | New Game, Continue if a valid save exists, Settings, Credits. New Game confirms replacement when a save exists. |
| Office `/play` | Rank, readiness target, warnings, current NPC cards, phrasebook/settings controls. Completed reviews cannot replay for extra rank gains. |
| Conversation | Portrait, speaker, scene, cue, three keyboard-accessible choices. Submission locks until feedback. |
| Inbox Triage | Three fictional messages, one at a time, choose the reply that fits. Results appear after all three. |
| Meeting Rescue | Two connected decisions; the first changes the second scene. No branching beyond this bounded pair. |
| Feedback | Reaction, chosen phrase, fit/awkward/misfire label, useful explanation, score and warning effects, Continue, and Report confusing scene. |
| Promotion review | Review-specific framing and fixed number of unseen curated questions. Journal remains accessible. |
| Career outcome | Promotion, demotion, firing, or CEO celebration; explain what changed and present the next action. |
| Phrasebook | Discovered phrase meanings, one fit example and one misuse example, plus previously selected outcomes. |
| Settings | Audio off/on and volume, reduced motion, instant text, readable text mode, clear save with confirmation. |
| Generation pending | Working indicator with “Preparing your next meeting”; cancel to authored mode after timeout. No career penalty. |
| Generation unavailable | “Live director unavailable. Continue with authored encounters?” Clearly label mode; allow retry or authored continuation. |
| Save unavailable/corrupt | Explain that progress can't be restored or saved; allow a confirmed new run or temporary session. Never silently erase data. |

Small screens stack scene and controls. At 360 CSS pixels wide and at 200% zoom, choices remain readable and reachable. Use real buttons and document text, visible focus, keyboard play, and sound-independent feedback. Don't place essential text inside pixel artwork.

## 5. Requirements

All requirements below belong to the competition release. “Slice” identifies the minimum M1 form. IDs remain stable when scope changes. AC IDs in section 11 define observable checks. Each contributor packet supplies ordered implementation work and evidence expectations.

| ID | Player outcome and exact behavior | Failure/recovery and dependencies | Slice and owner |
| --- | --- | --- | --- |
| FR-01 | Start one local career at rank 1 with score 0, warnings 0, initial profile, and an unlocked tutorial. Continue restores the exact active scene or feedback. | Invalid save opens recovery, never overwrites automatically. Depends on contracts. | Yes; W08 with W02/W04. |
| FR-02 | Choose one of two eligible office encounters, then submit one of exactly three replies. Stable choice IDs survive display shuffling. A response advances only once. | Double clicks, invalid choice IDs, stale encounters, and late requests cannot apply outcomes. No time penalty. | Yes; W03/W04 with W02. |
| FR-03 | Climb eight ranks under the [career table](GAME_DESIGN.md#2-career-rules). Apply integer grades 0–2, warnings, readiness, and review rules identically in every mode. | Two warnings demote one rank or fire at rank 1. Invalid input leaves state unchanged and produces a recoverable error. | First two ranks; W02. |
| FR-04 | Meet five recurring coworkers with visible preferences and at least one later callback each. Audience and context affect the authored answer key. | No outcome may depend on undisclosed NPC preference, race, gender, or an encounter the player could skip. | Two NPCs; W05 with W03/W09. |
| FR-05 | Receive an immediate reaction, a specific explanation of the mismatch or fit, and a discoverable phrase entry after each result. | Reported confusing scenes are excluded from later live selection for the current run. Reporting doesn't reverse earned outcomes or train a shared model. | Yes; W03/W05/W08. |
| FR-06 | Play Inbox Triage: three messages and three choices per message, one career outcome. Same content/rule vocabulary as dialogue. | Reload restores unanswered message; partial mini-game never grants partial career points. | One packet; W07. |
| FR-07 | Play Meeting Rescue: two linked choices that change the second situation and end in one outcome. | First choice and branch persist. Replay/refresh cannot grant an extra career result. | After slice; W07 with W05. |
| FR-08 | Director selects a legal blueprint and challenge plan from rank, phrase mastery, recent history, and critique memory; creates and validates a new context. | Invalid, ambiguous, blocked, timed-out, or over-budget output stays out of play. Authored continuation is labeled and optional. | One live variant; W06 with W01/W05. |
| FR-09 | Persist local profile updates, director memory, encounter provenance and short planning reasons. Show an optional “Director notes” panel. | No chain-of-thought storage. Bounded reason codes and short factual summaries only. Rejected scenes don't lower player mastery. | Yes; W06/W08. |
| FR-10 | Make difficulty rise through rank bands, nearer distractors and stricter promotion gates, with bounded adaptation inside each band. | Struggling players receive clearer cues and targeted practice. Agent cannot raise review threshold or remove required clues. | Junior adaptation; W02/W06/W05. |
| FR-11 | Support authored and live modes with the same gameplay, distinct source labels, and a visible switch when live service fails. | Switching mode doesn't reset career state or simulate a successful model call. Provider retries are bounded. | Yes; W01/W04/W06. |
| FR-12 | Present original nostalgic pixel scenes, portraits, elevator transitions and optional sound without obstructing choice reading. | Missing assets use intentional placeholders during development, not broken images; placeholders are removed before M3. | One room, two portraits; W09/W04. |
| FR-13 | Support full keyboard play, readable text mode, reduced motion, audio controls, and responsive layouts. | No timer is required for success. Respect OS motion preference on first visit. Avoid color-only status and flashing. | Yes; W03/W04/W07/W09. |
| FR-14 | Save once per accepted action and transition. Preserve settings and phrasebook through firing; allow a fresh career with prior learning visible. | Storage refusal uses in-memory play with a warning. Schema/content mismatch asks for a new career while preserving compatible journal/settings. | Yes; W08. |
| FR-15 | Show a distinct CEO ending and a career recap with favorite phrases, setbacks and source mode counts. | Winning is terminal for career scoring. “New career” confirms replacement and preserves learning unless explicitly cleared. | After slice; W04/W08. |
| FR-16 | Ship a reproducible local release, automated contract/rule checks, real-provider evidence, credits and a short competition demo. | Missing provider access blocks live-agent acceptance, not independent authored development. No fabricated demo or user results. | Slice smoke first; W10/W01. |

## 6. Architecture and data

```mermaid
flowchart LR
  UI[Office, dialogue, mini-games] --> Core[Pure career reducer]
  Core --> Save[Local save and learner profile]
  Save --> Director[Bounded profile summary]
  Director --> API[Same-origin encounter route]
  API --> Planner[Director and curated blueprint tools]
  Planner --> Model[Provider adapter]
  Model --> Checks[Schema and semantic review]
  Checks --> UI
  API --> Ledger[Local server budget ledger]
```

### Proposed implementation layout

- `src/contracts/`: shared schema/types and reference fixtures.
- `src/core/`: pure reducer, scoring and rank configuration. No React, network, or storage imports.
- `src/ui/dialogue/`, `src/ui/office/`, `src/ui/minigames/`, `src/ui/journal/`: separate UI owners.
- `src/content/`: reviewed phrase, NPC, blueprint, authored encounter and mini-game data.
- `src/server/provider/`: credentials, provider SDK and request limits.
- `src/server/director/`: selection, generation, review, repair and trace logic.
- `src/persistence/`: local save boundary and migration guards.
- `public/art/`, `public/audio/`: licensed assets and manifest.
- `tests/`: owner-specific tests and integrated end-to-end flows.
- `data/`: ignored local runtime ledger, never committed.

One Next.js app is enough. The browser owns career state because this is a single-player game without leaderboards or prizes based on saved scores. Local tampering is possible and isn't a security boundary. The server validates every request independently to protect credentials, cost and content integrity. It never trusts a browser-provided price, provider URL, prompt, tool name, or token cap.

[Contracts](CONTRACTS.md) define IDs, state, schemas, function signatures, API semantics, idempotency and save versions. Don't independently invent these within feature branches. Choose and pin supported runtime/package versions at M0 after a clean smoke test, then commit the lockfile. This document doesn't prescribe an untested exact version combination.

### Data boundaries

No email, employer, account, real work messages or free-text workplace stories are required. A local optional player name is at most 20 visible characters and never sent to the provider. Live inputs contain only approved IDs, bounded counters and fictional gameplay context. Store at most 100 recent decision events, 12 director traces, eight critique codes, and 12 recent blueprint IDs. Phrase mastery, discovered phrase entries, seen blueprint IDs and review/mini-game selection histories may cover the finite content catalog. Keep four recent new-phrase focus booleans and a career-local ordinary focus counter for repeatable planning.

Clear Save deletes local career, journal, director memory and settings only after confirmation. A “new career” preserves journal/settings and resets career, recent history, warnings and director memory. Provider usage reservations are server operational records, separate from a player's save; retain aggregate ledger totals through the competition and document manual deletion after it. Keep no raw prompts or IP addresses in the default ledger.

## 7. Agent evolution

The agent's job is to deliver a fair next challenge that fits the player's current rank and recent mistakes. Its bounded tools are `getEligibleBlueprints`, `getPhraseCards`, `getRecentOutcomes`, `validateCandidate` and `recordCritique`. These operate on game data. There is no browsing, shell access, arbitrary code execution, or external messaging in the game agent.

At each new ordinary encounter, the application calculates the eligible band and a target skill. The model proposes one blueprint from that legal set and a new scene around its fixed choices and clues. A separate review call checks whether the intended choice is still best in the generated context. A failed candidate produces critique codes; the agent can revise once using that critique. Only an accepted candidate reaches the player. The generator may vary context, setup and reactions within the blueprint's limits, but cannot edit phrase text, grade keys, review rules or career state.

A deterministic scheduler ensures a mini-game once per attempt; promotion reviews and mini-game packets are curated. The director can choose among their eligible packets but cannot rewrite their answer keys. This keeps special modes independently buildable.

Player mastery uses the explicit update rule in [Game Design](GAME_DESIGN.md). The profile affects which misconception to practice. Critique memory affects how the generator avoids its own recurring defects. After a player report, the scene is excluded from this run and its blueprint gets a caution code; a report is evidence of confusion, not proof that the key is wrong.

“Evolution” must be observable: show a before/after profile, the changed target skill, the chosen blueprint, a short reason, and rejected/repaired candidate counts. [Agent Spec](AGENT_SPEC.md) defines the policy, limits, prompts and evaluation. Confirming changed behavior proves adaptation. Claiming better scenario quality requires the held-out human evaluation defined there.

## 8. Quality and operating limits

These are proposed acceptance targets, not measurements.

- After a choice, local feedback renders within 150 ms at the 95th percentile on the team's recorded demo laptop. Ordinary gameplay mustn't wait for a model call to grade an answer.
- Generate on the next-encounter screen; one active request per run. Return an accepted encounter or explicit unavailable state within 20 seconds. Each provider call has a five-second timeout and the whole generation transaction stops at 20 seconds, including repair. Cancelled/late results are ignored by encounter ID.
- Development default binds to localhost. The server must refuse live API operation on a public host unless a durable shared reservation store and abuse limits are configured and verified. Public deployment is next-release scope, not a hidden M3 dependency.
- Reserve the configured worst-case model spend before every call. Keep reservations after uncertain timeouts. Never exceed a configured session or event budget through automatic retries. Missing key or unwritable ledger disables live mode with an explanation.
- Use [WCAG 2.2 guidance](https://www.w3.org/WAI/WCAG22/quickref/) for keyboard operation, focus, contrast, reflow and target sizing. Proposed targets: 4.5:1 ordinary text contrast, 3:1 large text/UI boundaries where applicable, minimum 44 by 44 CSS pixel main controls. Manual keyboard/screen-reader review remains necessary.
- Escape generated text as text, prohibit raw model HTML/Markdown rendering, validate limits and approved IDs, and don't let generated dialogue supply instructions to tools.
- Review dependencies, fonts and art licenses before release. The repo had no license at baseline. Public visibility doesn't supply an open-source license; see [GitHub's licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository). The repository owner chooses the project license.

## 9. Cost and feasibility

Use a local browser and local Node server for the competition release. There is no hosting charge for running on the team's own laptop, but it still uses that hardware and internet. Model inference may be paid. A paid model account and a spend ceiling require a team decision; this plan doesn't authorize purchases.

As checked November 28, 2026, [Gemini's standard pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) lists $0.30 per million input tokens and $2.50 per million output tokens for the proposed model. Treat rates as changeable. The free tier is quota-limited and has different data-use terms; eligibility and live quota haven't been checked. Don't assume ten teammates have ten independent quotas: [limits apply per project](https://aistudio.google.com/docs/rate-limits).

**Planning envelope:** each model call allows at most 3,000 input tokens and 1,000 billable output tokens, including any reasoning tokens. Cost ceiling per call at those rates is `(3,000 × 0.30 + 1,000 × 2.50) / 1,000,000 = $0.0034`. One encounter transaction has at most four calls, so reserve up to $0.0136. There is no separate hidden reflection call. If provider accounting can't enforce that total output ceiling, M0 must revise the cap and reservation formula before live play.

At 30 generated encounters per career, a conservative four-call envelope is $0.408 per career. Fifty such careers cost at most $20.40 within this token envelope, excluding tax, changed prices and development evaluation. Typical two-call success would be half that, but actual usage must be measured. Proposed controls: $0.50 per browser run/session, $25 event budget, and a separate $5 evaluation budget. These are configuration defaults to approve, not approved spending. A player can still finish using labeled authored mode when a cap is reached. Tests use fixtures unless a maintainer explicitly enables paid real-provider checks.

[Vercel Hobby](https://vercel.com/docs/plans/hobby) is a possible later host, with included usage and limits. It isn't a promise of unlimited free AI or public deployment readiness. Public hosting needs shared budget storage, rate limiting, host-policy review and its own cost estimate. No paid hosting or database is needed for M1–M3.

## 10. Delivery roadmap

Effort ranges below are planning estimates in focused contributor-days, assuming teammates know basic Git and can use AI assistance. They aren't calendar promises and include feature-level verification. Ten people don't make all dependencies disappear.

| Milestone | Usable outcome | Dependencies | Effort assumption | Gate |
| --- | --- | --- | --- | --- |
| M0: contracts and feasibility | Pinned skeleton, example fixtures, reducer skeleton, real model round trip, legal-competition interpretation recorded | Repo access; one provider maintainer; competition rules | Roughly 2–4 total contributor-days across W01/W02/W05/W06/W10 | Shared fixtures pass; model returns a schema-valid candidate plus reviewer result within bounds; all ten owners agree to interfaces. |
| M1: first promotion | Play a junior attempt with Inbox Triage, review, elevator, save and one live adaptive encounter | M0 contracts and provider feasibility | Roughly 8–14 total contributor-days across the team | Fresh player reaches engineer; warning/firing path and reload pass; one observed playtest leads to a recorded fix. |
| M2: complete career | Eight ranks, five NPC arcs, both mini-games, phrasebook and CEO ending | M1 integration, reviewed content catalog | Roughly 12–22 total contributor-days | Automated winning/losing paths work; complete run playable; rank 7 is observably more demanding than rank 1. |
| M3: competition release | Polished assets, human playtests, evolution evaluation, reproducible local package and demo | M2, rules/rubric confirmation, license decision | Roughly 5–9 total contributor-days, with time protected for repairs | All acceptance checks have evidence; no critical defects; demo rehearsed on actual laptop/network. |

These totals cover the full release, not each person independently. If available time is shorter, apply the cut order and publish the revised scope before work diverges.

### Implementation packets

The [Team Plan](TEAM_PLAN.md) and [ten workstream packets](workstreams/README.md) are the execution roadmap. Each packet names paths, dependencies, ordered work, boundary contracts, tests, exit gates and handoff requirements. Deliver one thin M1 contribution from each role before expanding that role to M2. This prevents ten disconnected feature branches.

Critical path: W01/W02 contracts → W03 dialogue + W04 office + W05 junior content → W06 live director + W07 Inbox + W08 save → integrated M1 → M2 content and modes → W10 release verification. W09 can work on a style sheet and initial assets immediately after art dimensions are agreed. W10 begins fixtures and test plans at M0.

## 11. Validation and traceability

The checks below are planned. No game tests were runnable at the repository baseline. W01 must create the proposed scripts before teammates rely on command names: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run validate:content`, `npm run eval:agent`, and `npm run build`. CI runs offline checks; live evaluation is explicit and uses separate credentials/budget.

| Requirement | Milestone and implementation home | Acceptance check |
| --- | --- | --- |
| FR-01 | M1, W08/W02/W04 | AC-01: new game starts at rank 1; reload conversation and feedback; corrupt/future save prompts recovery without silent deletion. |
| FR-02 | M1, W03/W04 | AC-02: mouse and keyboard choices map to stable IDs; repeat/stale submission has zero extra effect; two encounter cards are eligible. |
| FR-03 | M1→M2, W02 | AC-03: every rank threshold, exact warning boundary, demotion at rank 2, firing at rank 1, and terminal CEO state pass reducer fixtures. |
| FR-04 | M1→M2, W05 | AC-04: five NPCs each have visible cues and a reachable callback; skipping optional scenes never makes a graded choice unknowable. |
| FR-05 | M1, W03/W05/W08 | AC-05: each choice reveals correct phrase/example and specific feedback; reported scene is excluded; earned grade stays unchanged. |
| FR-06 | M1, W07 | AC-06: all 27 Inbox grade combinations normalize correctly; only one career outcome; reload at each substep preserves progress. |
| FR-07 | M2, W07 | AC-07: all 9 Meeting grade pairs normalize correctly; both first-choice branches reach the intended second scene; no duplicate career commit. |
| FR-08 | M1→M3, W06/W01 | AC-08: real model generates a valid new context; injected bad IDs, mismatched cues, ambiguity and reviewer rejection never render as live success. |
| FR-09 | M1→M3, W06/W08 | AC-09: two same-rank histories change target plan; rejected candidate changes critique memory; reload preserves memory and short trace. |
| FR-10 | M1→M2, W02/W06/W05 | AC-10: weak/strong profiles stay in legal bands; rank 7→CEO needs seven regular outcomes and a perfect three-question review; no agent change can bypass it. |
| FR-11 | M1, W01/W04 | AC-11: missing key, 429, timeout, malformed JSON, budget exhaustion and offline recovery show correct mode and preserve career state. |
| FR-12 | M1→M3, W09/W04 | AC-12: title, office, feedback, mini-games and endings rendered on release laptop; assets have credits and no missing references. |
| FR-13 | M1→M3, UI owners/W10 | AC-13: complete rank with keyboard; screen reader finds speaker/choices/results; 360px and 200% zoom layouts work; mute and reduced motion persist. |
| FR-14 | M1→M2, W08 | AC-14: denied/full storage, old schema and content change handled; firing retains phrasebook/settings; explicit Clear Save removes them. |
| FR-15 | M2, W04/W08 | AC-15: deterministic CEO route ends once; recap matches committed events; restart behavior follows save contract. |
| FR-16 | M0→M3, W10/W01 | AC-16: clean-clone commands pass, real-provider results identified separately, five playtest observations recorded, demo and offline fallback rehearsed. |

Static checks and fixture-driven tests establish contracts and deterministic rules. Real-provider tests establish actual API access and observed model behavior. Rendered/manual tests establish usability on tested devices. None alone establishes fun or educational value. Keep evidence in `docs/verification/` once it exists, with date, commit, environment, expected result and observed result. Strip names and unrelated personal information from playtest notes.

## 12. Risks and decisions still needed

| Risk or open choice | Proposed default / mitigation | Owner and latest gate | Independent work |
| --- | --- | --- | --- |
| No known deadline or official rubric | Confirm submission date/timezone, rules for AI assets/reuse, judging criteria, and whether adaptive memory qualifies as evolution. Don't invent criteria. | W10, before M1 expansion | Contracts, content drafts, visual direction. |
| Generated scenes feel unfair | Fixed choices, required cue spans, reviewer rejection, confusing-scene report, human review. Model review is imperfect. | W06/W05, M1 and M3 | Authored play and reducer work. |
| Game feels like a quiz | Two encounter choices, character callbacks, two mini-games, short reactions, escalating situations, mandatory playtest fixes. | W03/W05/W07, M1 then M3 | Art and API work. |
| Provider quality/access fails | M0 live spike; configure stronger provider only after recording quality/cost tradeoff. Authored mode remains an honest development path. | W01/W06, M0 | All deterministic systems. |
| Team capacity/time unknown | Use ten role slots, claim explicitly, integrate thin slices early, apply cut order. | W10/team lead, kickoff | Every packet states a first slice. |
| Unapproved spending | No paid call until maintainer supplies authorized key and cap. Record account quota in private operational notes, never public secrets. | W01/team lead, first live call | Offline fixtures. |
| Overly broad art/narrative scope | Three room tiers reskinned across eight ranks; five NPCs; bounded data-driven branches. | W09/W05, M1 art/content gate | Core and save work. |
| Licensing unresolved | Owner selects project license; all assets need origin/license/credit. Don't copy reference-game art. | W10/repo owner, M3 distribution | Original drafts and placeholder development. |
| Local save loss | Graceful failure and honest local-only disclosure. Export/import can follow after the competition. | W08, M1 | Other features. |
| Public hosting becomes required | Treat as scope change: durable shared ledger, request/session abuse limits, hosting plan and cost gate. | W01/W10, before deployment | Local competition release. |

No actual rulebook or judge interviews were supplied. The proposed demo proof maps to the team's stated theme and AI requirement, not a verified competition scoring rubric. [QA and Demo](QA_AND_DEMO.md) contains the confirmation checklist and rehearsal.

## 13. Starting brief

Build a charming office comedy where the player learns to read the room and earns a career through explicit rules. Read this PRD, Contracts, Game Design, then the workstream you claim. Begin with M0 fixtures and a pinned app skeleton, and implement the first promotion before expanding content.

Keep career grading deterministic, agent changes observable, authored/live sources honest, secrets server-side, and content public-safe. Every PR should name its requirement IDs, show checks actually run, and give the next owner a concrete artifact. Stop at the boundary of the claimed packet; propose shared contract changes before implementing them.
