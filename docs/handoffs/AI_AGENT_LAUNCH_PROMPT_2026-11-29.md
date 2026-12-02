Use [$prompt](/Users/mihirduvedi/.agents/skills/prompt/SKILL.md) and [$churn](/Users/mihirduvedi/.agents/skills/churn/SKILL.md) now. Read both skills, enhance this implementation request internally, and execute it immediately. This is an implementation request, not a request for another plan. Also use the humanize skill for all new game text and the handoff skill when ending the run.

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Build the next phase of Corporate Ladder: a real bounded AI director that creates varied, unique office situations within the reviewed game guardrails and schedules more practice for phrases the player gets wrong. Start by inspecting the actual repository below, create a codex/ feature branch from current main, establish the churn implementation goal and carry the feature through schemas/migrations, core policy, server provider integration, UI, durable memory, tests, failure handling and documentation. Preserve deterministic scoring, curated reviews/mini-games, the approved art and all fixes. Start with the ordinary-encounter vertical slice, then expand the adaptive practice loop. Implement a measured strategy-reflection foundation only after that works; distinguish adaptation from proven agent self-improvement.

Treat the handoff below as the source of current state and acceptance criteria. The earlier game work has already been approved and pushed to main. New AI work must remain on its feature branch for review. Provider access and paid-call permission are unverified; inspect safely and finish all independent implementation/test work if actual live calls need credentials or budget. Do not invent live evidence or stop at scaffolding. Begin now without asking me to restate the task.

IMPORTANT WORKSPACE: the saved project may open at /Users/mihirduvedi/Documents/ChatGPT/scope f26. The app repository is /Users/mihirduvedi/Documents/Codex/2026-11-28/evolve-ai-agent-evolving-white-people/work/Hannaconnda. Use that absolute working directory for every app command. Do not modify the unrelated sidebar checkout. Preserve untracked work/.

The complete handoff is pasted below and is also available at docs/handoffs/AI_AGENT_CONTINUATION_2026-11-29.md in the actual app repository.

---

# Handoff: Corporate Ladder adaptive AI director

Snapshot: November 29, 2026, America/Los_Angeles. This document is the authoritative continuation queue for the AI phase. The user explicitly requested a new chat containing this handoff and a prompt invoking `$prompt` and `$churn`, then immediate implementation there.

## What to Do Next

**Instruction to the next chat:** Begin the first actionable item immediately. The user has authorized starting the AI implementation; do not ask what to work on. Use the prompt and churn skills, and humanize for all player-facing text. Follow repository instructions. Keep productive work moving if live credentials or a spending decision are unavailable.

**Immediate next action:** Work in `/Users/mihirduvedi/Documents/Codex/2026-11-28/evolve-ai-agent-evolving-white-people/work/Hannaconnda` (NOT the sidebar's `scope f26` checkout). Run `git status --short` and inspect `AGENTS.md`, `src/core/career.ts`, `src/contracts/first-promotion.ts`, `src/ui/first-promotion/store.ts`, `docs/AGENT_SPEC.md`, and `docs/art-direction/AI_EVOLUTION_IDEAS.md`. Create a `codex/` feature branch from the verified main revision before implementation. Read the installed Next.js guides before writing framework code. Establish a churn goal for the AI implementation in this new chat.

**Already completed:** All authored career chapters and approved art are on remote main, verified by `git ls-remote origin refs/heads/main`: `f9743ef701d6813eb1c318879fe692716c76360a`. Includes commits `5712432` (career + humanize), `f7f7de4` (live NPC retry targeting + isolated level links), `f9743ef` (all-room furniture collisions + clear retry notice). Local branch was switched to main and fast-forwarded before pushing. No AI generation exists yet.

**Remaining work, in dependency order:**

1. Map current code against the older proposed agent spec; reconcile its assumptions with the actual seven-rank implementation. Preserve current stable behavior and frozen migrations.
2. Implement durable per-phrase learning observations and a bounded adaptive practice selector. Missed/partial phrases get more later practice, with intervening content, cooldown, exploration and reduced priority after success. Different histories and fresh careers produce varied legal sequences.
3. Integrate an actual server-side AI director transaction into ordinary encounters: plan target/skill/NPC/blueprint, retrieve reviewed phrase definitions, generate a new fictional office situation, validate and independently review it, bounded repair/rejection, freeze the accepted encounter, then grade it through application rules. Keep curated Inbox, Meeting Rescue and promotion reviews authored initially.
4. Add provider configuration, timeout/cancellation and cost/call controls, honest live/authored/unavailable UI, and safe authored continuation. No browser secrets. Use a deterministic injectable provider for automated tests; do not represent fixtures/templates as live AI.
5. Persist memory once per committed event and pending accepted payloads across reload. Include finite critique memory and concise evidence traces. A missed answer is learner evidence, not automatically a generation failure.
6. Connect bounded coworker callbacks if supported by verified history. Implement the first measurable strategy-reflection/evaluation slice after the ordinary encounter loop is sound. Distinguish player adaptation from director improvement; do not silently rewrite code or grading.
7. Test the whole path, failure cases, historical saves and desktop/mobile UI. Produce honest verification evidence and a new handoff. Do not stop at a design document or isolated helpers.

**Completion check:** The player can play accepted generated ordinary encounters through the real UI with reload-safe text/answer keys, committed phrase mistakes demonstrably influence later practice under tested cooldown/exploration rules, different histories/plays show measured variation, rejected/failed generation never penalizes a player, baseline career flows remain valid, and checks/docs/config are complete. Live verification requires actual configured access; if unavailable, finish all independently testable integration and clearly identify the one remaining live verification dependency. Do not claim educational gains or agent self-improvement from fixtures alone.

**Blockers / decisions needed:** No blocker to inspecting and implementing. Provider availability, credentials, spending authorization and exact competition definition of “evolving” have not been verified. Discover existing config safely without printing secrets. Do not buy access or assume paid-call approval. Ask only for a concrete remaining dependency after independent implementation. The user's approval to push this completed batch to main does not authorize publishing the new AI work.

## Continuation Brief

Corporate Ladder is a pixel-art office game teaching workplace idioms and communication judgment. Jules advances from Junior through Engineer, Senior Engineer, Team Lead, Manager, Director and Vice President to a CEO ending. Four coworkers have authored voices: Dev, Robin, Mara and Jo. Decisions test meaning, timing, audience and accountability. The user wants the evolving AI to become the project's core: genuinely different situations, personalized repetition of weak phrases, persistent learning, and eventually an agent that improves its scenario craft using evaluated feedback.

The user explicitly approved the completed game changes and requested pushing them to main; that is done. This next phase starts after that approval. Prior proposals are references, not implemented facts or blanket permission for spending, data collection or deployment.

## Project Context and Evolving Requirements

Offices get nicer with promotion while retaining one pixel-art style: more windows, modern furniture, better views, paintings, cushions, phones, chairs, blinds, accents and lamps. User liked the bottle detail. Prior art defects (sky-facing door, malformed Director side table, hollow bookshelf/window mullions through shelving) were fixed in the approved art. Keep this art stable while adding AI.

The plant E interaction, rendering fallback and sprite alignment were fixed before the career work. On same-rank retries, arriving NPCs now approach the player's current position rather than a previous attempt's position. Furniture collision now includes the widest furniture in every approved office for both Jules and NPCs. A retry clearly says “Passed over for promotion,” explains the cause and labels the attempt. Preserve these fixes.

The user asked for natural in-game writing using `/Users/mihirduvedi/.agents/skills/humanize/SKILL.md`. Keep idioms accurate, NPC voices distinct, clue/rubric fairness intact, and jokes understated. Avoid generic corporate chatbot dialogue. Preserve good existing wording rather than mechanically rewriting everything.

## Workstream Status and Roadmap

| Workstream | Current state | Next work |
| --- | --- | --- |
| Approved art and plant interaction | Published and verified | Regression coverage only |
| Full authored career | Published, seven working ranks and CEO ending | Preserve scoring and reviewed content |
| Humanized copy | Published, exported copy inventory | Apply to new copy |
| NPC retries, test links, collisions, retry notice | Published and verified | Preserve during AI integration |
| Phrase-specific adaptive practice | Not implemented | Durable events + bounded target policy |
| Live narrative director | Proposed only | Real server transaction + UI + persistence |
| Evaluated self-improvement | Proposed only | Versioned strategy experiments after core loop |

## Work Completed and Current State

Main and origin/main were verified at `f9743ef701d6813eb1c318879fe692716c76360a`, repository `https://github.com/hannahlee4786/Hannaconnda.git`. No new AI branch exists yet. The only dirty/untracked path at release was `work/`, containing user-owned watering-hand work and diagnostic/archive scratch. Preserve it; never stage or delete it wholesale.

Local dev server was running at `http://127.0.0.1:3200/play`, log `/tmp/hannaconnda-dev-3200.log`. Check it before starting a duplicate. Preserve the user's real save. Production test server uses port 3100 and is managed by Playwright. Do not rebuild `.next` underneath a running production test suite; run build and browser suite sequentially.

Testing selector: `http://127.0.0.1:3200/test`. `/test/1` Junior, `/test/2` Engineer, `/test/3` Senior, `/test/4` Team Lead, `/test/5` Manager, `/test/6` Director, `/test/7` VP, `/test/8` CEO ending. These create isolated in-memory careers, reload fresh, and never replace the real `/play` save. Keep this isolation intact for AI test/demo paths.

## Work Organization

All commands below run in the actual Hannaconnda directory above. Node >=24 <25, npm >=11 <12; installed Next 16.4.6, React 19.3.1, Zod 4.6.7, TypeScript 5.9.3, Playwright 1.65.1. Inspect current package files if changed.

- `src/core/career.ts`: authoritative reducer, legal transitions, offers, current question, scoring, session flow and retries. Actions carry career ID and expected revision; stale/duplicate actions must not score twice.
- `src/contracts/first-promotion.ts`: strict current Zod game/session/save contracts. Current answers reference catalog question/choice IDs; generated pending payloads therefore require deliberate schema and validation work, not inserting arbitrary IDs into current arrays.
- `src/content/catalog.ts`, `junior.ts`, `engineer.ts`, `later-career.ts`: reviewed current content. Later-career adds 85 items and seven phrases; nineteen phrase cards total.
- `src/content/ranks.ts`: thresholds, seven working ranks and terminal eighth.
- `src/content/feedback-copy.ts`: current-only explanation refinements; immutable older content remains for migration validation.
- `src/core/world.ts`: 320x180 logical room coordinates, movement, BFS routing, actor state, actual interaction points, shared furniture SOLIDS, legacyWalkable and position reconciliation.
- `src/persistence/save.ts`: save reads/writes, semantic validation and migration chain. `legacy.ts`, `engineer-v4.ts`, legacy contracts and `catalog-v4.ts` freeze older semantics.
- `src/ui/first-promotion/store.ts`: external client store, persistence, settings, cross-tab conflict handling and temporary preview mode.
- `game.tsx`, `office-world.tsx`, `office-art.tsx` in the same UI folder: real player entry points and room rendering.
- `src/core/preview.ts`, `src/app/test/`: isolated level testing.
- `docs/AGENT_SPEC.md`, `PRD.md`, `GAME_DESIGN.md`, `CONTRACTS.md`: earlier design and proposal context. Actual code and the user's newer requirements take precedence over stale assumptions.
- `docs/art-direction/AI_EVOLUTION_IDEAS.md`: detailed agreed direction for phrase practice, diversity, memory and evaluated strategy evolution; explicitly labels unimplemented behavior.

## System Design and Interfaces

Current flow: authored offer -> validated reducer action -> catalog-backed pending session -> reply -> deterministic grade/readiness/warning update -> persistent save -> continuation/review/promotion. New AI must join this flow through an accepted immutable encounter contract, not bypass it.

Save envelope is version 5, content `career-3`, browser key `corporate-ladder:first-promotion:v1`. Historical v1-v4 migrations and `tests/fixtures/published-engineer-v4.json` are real compatibility obligations. Reads must not write. Invalid/future saves remain untouched behind explicit recovery controls. Design a proper new migration if the schema changes; preserve unanswered and graded pending sessions exactly.

Rank rules (outcomes/readiness/review questions/required review points): Junior 3/4/2/3; Engineer 4/6/2/3; Senior 4/7/2/4; Team Lead 5/8/2/4; Manager 5/9/3/5; Director 6/10/3/5; VP 7/13/3/6; CEO terminal. Two warnings demote one rank, or fire at Junior. Same-rank retries increment attempt and retain warnings; promotions/demotions reset local attempt. Meeting Rescue has two linked choices and a single aggregate result; odd later-rank attempts use Meeting, even ones use Inbox. Do not alter these to make adaptation appear effective.

Existing learning stores discovered phrases and four beta-style skill estimates. Per-phrase/context history needs explicit design. Generated failures are not player observations. Update learning once per committed reply, including selected phrase context where real evidence exists; plain language choices must not invent phrase usage.

## Decisions and Rationale

The initial agent is one bounded adaptive director, not an expensive autonomous model per NPC. It selects the target first, retrieves legal reviewed phrase meaning/rank constraints, then creates a genuinely new fictional situation. It may vary setup, stakes, speaker, audience and decision context while preserving the tested concept. Merely substituting synonyms is insufficient.

Start with reviewed phrase IDs and ordinary encounters. Keep choices/grades/explanations from a reviewed blueprint for the first safe vertical slice as proposed by AGENT_SPEC; make scenario context genuinely new and relevant. If changing reply wording later, it needs a separately validated rubric contract, not model-assigned career points. Authored mini-games/reviews remain stable.

Practice selection combines weakness, uncertainty, due revisits and exploration. A miss increases priority without immediately hammering the same phrase; later successes reduce it and introduce transfer contexts. Partial credit remains meaningful. Use career-specific randomness and recent-scene fingerprints to measure duplicates. Do not promise globally unique content or call untested heuristic weights scientifically proven.

A live transaction must have bounded generation/review attempts, server validation, timeout/cancellation and a spend/call cap. AGENT_SPEC proposes two generations/two reviews, 20-second overall deadline, five seconds per call; reconcile with actual provider behavior and configuration rather than blindly increasing budgets. Reviewer should choose the best answer without seeing intended grades; app compares it to the reviewed answer afterward. Agreement still does not prove fairness.

Freeze accepted text, choices, grades, phrase IDs, provenance and strategy version before display. Refresh cannot change an answer key. Honest authored fallback/continuation must remain available without calling it generated AI. Unknown IDs, prompt injection, ambiguity, missing cue, contradictory context, invalid JSON, cancellations and stale responses must never mutate player outcomes.

Personalization is separate from self-improvement. Store finite failure codes and reusable strategy versions. Later, propose bounded strategy/config changes, compare candidate vs incumbent on external frozen development and held-out cases under equal budgets, and promote only through an explicit gate with rollback. The proposer cannot rewrite tests, scoring, evaluator or cost limits. No claim of weight training, educational efficacy or measured improvement without evidence. A tiny favorable synthetic example is not proof.

## Implementation Details and Verification Ledger

Release commands: `npm run check` passed formatting, ESLint, TypeScript, **60 unit tests**, and production build (13 routes). Browser suite `npm run test:e2e -- --workers=4`: **54/56 passed** initially; two keyboard fixtures still expected obsolete x=96 at the widened lounge edge. After changing only that fixture's start/expected x to 104, both desktop/mobile cases passed on the unchanged production build. Thus all 56 cases verified; do not claim one clean 56/56 invocation. Both complete Senior-to-CEO journeys passed. No new release source changed afterward.

Logs: `/tmp/hannaconnda-all-level-boundaries-check.log`, `/tmp/hannaconnda-furniture-e2e.log`, `/tmp/hannaconnda-furniture-keyboard.log`. The latter records `2 passed`. UI screenshots inspected: desktop passed-over notice and mobile VP route, plus the eight-layout collision overlay. Automated checks do not establish live AI behavior; none exists yet.

Suggested new evidence: exact-once phrase event updates; historical and pending-save migrations; histories with different weaknesses -> different legal selection distributions; delayed revisits with cooldown/exploration; repeated success reduces priority; new career diversity/recent duplicate rejection; accepted payload stable on reload; two cards and selected NPC remain coherent; invalid provider/reviewer/timeout/cancel/429/budget exhaustion/stale response -> no score changes; no browser secret; full career regression; desktop/mobile live/authored/loading/error flow. Use fixed synthetic histories honestly labeled, and report live calls separately from injected-provider tests.

## Constraints, Risks and Gotchas

Do not stage or delete untracked `work/`. Do not reset the user's browser save for a demo. Preserve test-mode storage isolation and cross-tab conflict handling. Keep shared collisions and legacy-save relocation: old geometry validation first, relocate only newly blocked positions, strict new validation afterward. Scoring corruption remains rejected.

Read relevant `node_modules/next/dist/docs/` guides before framework changes as AGENTS.md requires. Provider/API details are changing: use the applicable official documentation skill and primary sources when researching integration. Do not expose API keys in output, browser bundles or committed files. No new deployment/main push is authorized for AI implementation. Do not add unrelated dashboards, rivals, a company simulator, automatic code rewriting or weight training to the initial feature.

## Documents and Artifacts Produced

This handoff is `docs/handoffs/AI_AGENT_CONTINUATION_2026-11-29.md`, with an identical copy in the user's Downloads folder. The launch prompt is alongside it as `AI_AGENT_LAUNCH_PROMPT_2026-11-29.md`. These are continuation artifacts created after the main push; do not assume they are committed. Earlier detailed implementation history remains in `docs/handoffs/LATER_CAREER.md`; its old statements saying the career work has not reached main are superseded by this handoff's verified publication state.

Verification docs: `docs/verification/LATER_CAREER.md`, `NPC_RETRY_AND_TEST_LINKS.md`, `FURNITURE_AND_RETRY.md`. Evidence images: `docs/verification/images/later-career/`. Copy inventories: `outputs/game-copy.md`, `outputs/later-career-copy.md`; refresh with `node scripts/export-game-copy.mjs` after new in-game copy changes and format output.

## Output and Working Style

The user prefers action, completed connected behavior and brief updates over repeated permission questions. Give meaningful progress updates at least roughly once per minute. Explain what works, what was checked and any real limitation clearly. Use humanize for new text. Preserve same-game pixel art. No generic praise, false intelligence meters, fabricated measurements or hidden paid-call assumptions. Churn means persist through implementation, integration, testing, repair and documentation, with an eventual comprehensive handoff; it does not expand authority. The user explicitly requested a new chat, so starting it with this context and immediate execution is authorized.
