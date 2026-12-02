# Handoff: Corporate Ladder AI Intern and Managed Team

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../../docs/README.md) for shipped behavior and presentation instructions.

> Generated from a prior conversation. This is a continuation point: treat the context as established, verify mutable state, and begin the immediate next action without asking the user to repeat the task. Read this document and `docs/AI_INTERN_TEAM.md` in full. The new feature is approved but NOT implemented.

## Continuation Brief

- **Original task:** build Corporate Ladder, a pixel office game where Jules learns workplace communication, completes minigames and climbs from Junior Engineer to CEO. The game has now launched publicly.
- **Desired outcome:** implement a persistent AI intern the player mentors, expanding into a small team the player manages as they become senior. Agents must make meaningful decisions and improve through feedback and verifiable transfer, beyond generating scenario prose or increasing difficulty.
- **Why it matters:** the user tested the live game and felt AI wasn't central enough. They specifically selected the intern/team direction from brainstorming.
- **Current phase:** feature brief and handoff prepared; a new chat is being created to perform the implementation.
- **Scope:** contracts, simulation, real model actions/tools, memory/reflection/evaluation, full rank progression, UI, persistence/migration, failure recovery, tests, live verification, documentation and final handoff.
- **Out of scope:** unrelated GitHub ownership/CI changes; payments/upgrades; arbitrary generated code execution; real external work actions; model weight training; claims of measured improvement unsupported by evidence.
- **Definition of done:** a player can assign actual simulated work to a persistent intern, review and coach it, see a lesson tested on an unfamiliar task, and later manage several agents with meaningful workload/dependency decisions; the old career and saves continue working. Relevant checks and rendered QA pass. Distinguish real Groq evidence from fixtures.
- **State snapshot:** November 29, 2026, America/Los_Angeles. Source baseline before documentation is main `6d8fdc1`. Refresh Git status and deployment before editing.

## What to Do Next

**Instruction to the next chat:** Begin immediately. The user explicitly requested a new chat and all relevant skills to fully implement this feature. Do not return only a plan or ask whether to start. Read the listed skills, establish the churn goal, refine the spec, then build and verify every layer.

### Immediate next action

1. Use absolute working directory `/Users/mihirduvedi/Documents/Codex/2026-11-28/evolve-ai-agent-evolving-white-people/work/Hannaconnda`. Run `git status --short`, `git log -3 --oneline`, read `AGENTS.md`, this handoff, `docs/AI_INTERN_TEAM.md`, and `src/contracts/first-promotion.ts`, `src/core/career.ts`, `src/core/priority-board.ts`, `src/persistence/save.ts`. Read `/Users/mihirduvedi/.agents/skills/churn/SKILL.md` and follow goal management. Expected result: a source-grounded execution plan and safe migration strategy, followed immediately by implementation.

### Already completed

- Public game launched at https://corporate-ladder-scope.vercel.app with seven playable chapters, CEO ending, three minigames, browser saves and optional Groq situations.
- Production shared atomic budgets, signed guest sessions, BotID, origin checks and privacy page implemented.
- Real public AI generation, reviewed reply scoring and reload persistence verified during this conversation.
- Last full launch release gates: 104 unit tests, 74 desktop/mobile browser tests, 18 focused browser checks, seven groups of real Redis tests, format/lint/types/build passed.
- The selected feature direction and proposed acceptance criteria are recorded in `docs/AI_INTERN_TEAM.md`. This is specification, not executable implementation.
- This handoff has an identical Downloads copy. The creation chat will include the full text in its initial prompt because the available thread API has no file-attachment parameter.

### Remaining work

- [ ] Apply churn, PRD and relevant UI skills; inspect current source and framework guides.
- [ ] Refine the feature brief into precise tasks, actions, progression, save schema, call limits and acceptance checks.
- [ ] Implement deterministic task execution/evaluation, bounded real agent decisions and evidence-linked memory.
- [ ] Integrate one complete live intern loop, then extend through multi-agent management and CEO retrospective.
- [ ] Migrate saves, preserve all existing activities, office behavior and promotion/demotion/retry rules.
- [ ] Implement strategy candidate evaluation on separate transfer/regression tasks, honest rejected candidates and rollback.
- [ ] Complete browser/mobile/keyboard/failure/reload QA and broad regressions; bounded real-provider smoke.
- [ ] Update feature/operations/privacy docs and leave a final comprehensive handoff and exact release evidence.

### Completion check

Meet every required behavior and build acceptance item in `docs/AI_INTERN_TEAM.md`. The whole feature includes later-rank team management; the single-intern slice is a milestone. No decorative fake agent, unconditional skill gain, fixed successful reflection or fixture mislabeled live.

### Blockers / decisions needed

None for local implementation. Routine names, task details and unlock timing can be chosen independently and marked as design decisions. Public provider quota is limited; verify it before real calls. Any new external authority, paid plan or ownership transfer requires a real user decision. Do not let the separate GitHub/Vercel integration problem block building this feature.

## Project / Task Context

### Background and domain context

Corporate Ladder is a Next.js/React TypeScript game with a pixel office, movable characters, conversations about workplace idioms, readiness points and warnings, promotion reviews and saved phrase learning. Jules advances through Junior Engineer (1), Engineer (2), Senior Engineer (3), Team Lead (4), Manager (5), Director (6), Vice President (7), and terminal CEO (8).

The three existing minigames are Inbox Triage, Meeting Rescue and Priority Board. Meeting Rescue has connected decisions. Priority Board has 14 authored packets across playable ranks and evaluates four-task orders against deadlines/dependencies. Normal conversations use reviewed reply choices and application-controlled grades; optional Groq rewrites contextual scenes but not the answer key.

### Requirements and acceptance criteria

Read the feature brief as the authoritative detailed scope. Key product sequence: do work yourself → teach an intern → delegate → manage a small team. AI must select typed actions and affect simulated outcomes. Teaching should cause persistent, evidence-linked policy/memory adaptation, and evaluation must show whether it transfers. The player reviews agent mistakes and is not silently punished before an advertised chance to intervene. Keep scenes short and UI understandable; do not substitute a chatbot dashboard for the office game.

### Scope, exclusions, and terminology

“Agent improvement” means demonstrable improvement of a versioned strategy/memory on relevant held-out tasks, not better player grades, extra difficulty, more text or retrained model weights. “Live” means a real provider response traveled through the actual feature path. A fixture is only test evidence. “Team” means a bounded persistent roster, not one API call per actor per world step.

### Conversation context and corrections

The user repeatedly authorized autonomous implementation, commits/pushes and the public launch, asked for shorter AI scenes, and prefers concrete finished work with few interruptions. They specifically said: “i like the ai intern, and we could even extend it to a team you manage as you get more senior,” then asked for the handoff, repo feature information, a new chat with the handoff and a prompt, and all relevant skills to implement it fully.

Other brainstorm options (negotiation meetings, dynamic NPC goals, a coach) are context, not independently approved scope. Include elements only when they support the intern/team loop. Do not turn the feature into six unrelated projects.

## Workstream Status & Roadmap

| Workstream                    | Status          | Evidence / remaining work                                                     |
| ----------------------------- | --------------- | ----------------------------------------------------------------------------- |
| Existing career and minigames | Shipped         | main baseline and full browser regression passed during launch.               |
| Public hosting and secure AI  | Shipped         | Public URL, real Groq scene and shared Redis result verified.                 |
| Existing director improvement | Foundation only | Finite candidate strategy and offline evaluator; no demonstrated improvement. |
| Intern/team feature brief     | Prepared        | `docs/AI_INTERN_TEAM.md`, proposed defaults and full acceptance.              |
| Intern/team runtime           | Not started     | All model/core/UI/persistence/evaluation integration remains.                 |
| GitHub auto-deployment        | Not configured  | Separate ownership/permission issue; no workflow edits made.                  |
| New implementation chat       | Requested       | Starting from this handoff; user expects execution.                           |

## Work Completed

### Chronological progress and outcomes

1. Earlier main `6982918` delivered Priority Board and shorter AI scenes (60–85 words target; 100-word max including literal cue).
2. Runtime launch commit `03ea0d6` added public access controls, Upstash reservations, BotID and privacy disclosures. Unit tests caught malformed bot verdicts; real Redis testing caught JSON null loss. Both fixed.
3. A complete Vercel production deployment was created without its canonical alias, tested with real Chrome and Groq, then promoted. A second real situation on the public origin was accepted. Choosing Fit awarded two points and one activity; reload retained that exact result.
4. Documentation/evidence commit `6d8fdc1` recorded public launch and evidence. Runtime deployment still represents `03ea0d6`; later documentation does not require a runtime redeploy.
5. User explored automatic deployment options. No GitHub Actions, token creation, account transfer or Vercel connection was performed.
6. User requested deeper agents; the intern with progressive team management was selected. Current chat adds the feature brief, this handoff, README pointer and continuation prompt. No gameplay code for the intern has been written.

### Files, components, and artifacts changed

Current handoff work: `docs/AI_INTERN_TEAM.md`; `work/handoffs/AI_INTERN_TEAM_IMPLEMENTATION_2026-11-29.md`; `work/handoffs/AI_INTERN_TEAM_START_PROMPT_2026-11-29.md`; README feature pointer. The final response/new chat records the resulting documentation commit if committed. Refresh status rather than assuming these are uncommitted.

## Current State

### Work in progress

Only documentation and handoff preparation. No intern schemas, actions, memory, tasks, UI or tests exist yet. Do not conflate existing director strategy modules with completed intern functionality.

### Repository, runtime, and external-system state

- Authoritative repo: `/Users/mihirduvedi/Documents/Codex/2026-11-28/evolve-ai-agent-evolving-white-people/work/Hannaconnda`.
- Git remote: https://github.com/hannahlee4786/Hannaconnda.git; last inspected branch main and clean before these docs.
- Sidebar project `/Users/mihirduvedi/Documents/ChatGPT/scope f26` is unrelated. The new chat may be associated with it because it is the available saved project. Every command must explicitly use the real repo above.
- Existing user dev server PID 57071 listens on 127.0.0.1:3200; leave it untouched. Prior task QA servers on 3100/3300 were finished/stopped, but verify before using ports.
- Live URL: https://corporate-ladder-scope.vercel.app.
- Vercel project `corporate-ladder-scope`, ID `prj_E1JG8vQAC0idDJ7CD2Ya0fzjAz88`; team `team_3p5ypOMgXmvVIGikIHj1TlJL`, slug `mihirduvedi-4064s-projects`, Hobby.
- Production deployment `dpl_CNGVfhuczYGEwzXjj9ypFYzChsYG`, runtime commit `03ea0d6`, Node24, iad1. Generated URL `https://corporate-ladder-scope-gvv97d8dp-mihirduvedi-4064s-projects.vercel.app` is Vercel-auth protected. Canonical URL is publicly available.
- Public HTTP reception/play/privacy/test7 returned 200 in this conversation. Cross-origin AI 403; guestless same-origin AI 401; nonverified session mint 403.
- Dedicated Upstash Free DB `corporate-ladder-production`, N. Virginia, eviction off; no paid services enabled.
- Two production AI reservations/accepted results were verified immediately after launch (two provider calls each); this count can increase with playtesting and must be refreshed.

### Last known behavior and verification boundary

All current live gameplay remains the previous version. No feature completion claim is appropriate until the new build is implemented and tested. Existing offline evaluation result: 48 fixture transactions, 112 injected calls, 32 accepted, held-out comparison 12 ties, retained incumbent, activated false. This proves harness behavior, not self-improvement or educational efficacy.

## Work Organization

### Repository and directory map

- `src/contracts/first-promotion.ts`: strict Zod game/save contracts.
- `src/core/career.ts`: pure career transitions and scoring authority.
- `src/core/world.ts`: actors, movement, office reconciliation.
- `src/core/priority-board.ts`: deterministic plan and deadline checks.
- `src/content/{ranks,catalog,later-career,priority-board,offices}.ts`: authored source of truth.
- `src/persistence/save.ts`: current/legacy save admission, migration, bounded writes.
- `src/ui/first-promotion/{store,game,office-world,priority-board,director-controls}.tsx` (store is `.ts`): real UI and request lifecycle.
- `src/director/{contracts,practice,strategy,validation,text}.ts`: generated scene contracts, player practice scheduling, finite strategy reflection.
- `src/server/{director,provider,budget,redis,public-access,bot-check}.ts`: existing live integration and controls.
- `src/app/api/director/route.ts`, `session/route.ts`: guarded public endpoints.
- `tests/unit`, `tests/e2e`, `tests/fixtures`, `tests/agent-eval`: checks and released save fixtures.
- `docs/verification`, `outputs`: evidence, not alternative source code.
- `work/`: historical artifacts/handoffs; preserve unrelated tracked/untracked work.

### Source-of-truth files and generated outputs

Runtime source and schemas govern behavior. Old `AGENT_SPEC.md` proposals are superseded by implemented contracts and `docs/AI_DIRECTOR.md`. The new feature brief supersedes the brainstorm for approved scope but explicitly labels defaults as proposals. Do not rewrite working code merely to match historical plans.

### Change ownership and dirty-worktree notes

Tree was clean at `6d8fdc1` before this handoff work. Current docs belong to this task; preserve everything else. Browser regression regenerates tracked images; restore only changes conclusively produced by your run, not all dirty images indiscriminately. No active second code-writing agent is expected. Do not spawn subagents unless applicable instructions/user explicitly authorize them.

## System Design & Interfaces

### Architecture and data/control flow

Current flow: UI store → same-origin session endpoint → signed guest/BotID → director endpoint → legal snapshot validation → durable reservation → bounded generation/review → durable completion → client reducer admission → saved encounter → committed reply → score and learning.

New flow should compose with that foundation:

```text
Player assignment + supplied task facts + agent policy/memory
  → bounded typed model action
  → application validates and executes simulated tools
  → concrete work product and objective checks
  → player review/coaching
  → versioned candidate lesson/strategy
  → independent transfer/regression evaluation
  → retain incumbent OR accept revision with evidence
```

### Contracts, schemas, and invariants

- Released save envelope v7, browser key `corporate-ladder:first-promotion:v1`, 64,000-character save bound. Inspect exact types before extending; retain migration compatibility and cross-tab protection.
- `career.ts` owns readiness, activity counts, warnings, review eligibility, promotions/demotions and ending. Commit each new activity outcome once using stable identities and preconditions.
- `/test/1` through `/test/8` are temporary isolated careers; reload resets a test level and must not affect `/play` save.
- `BoardPlanSchema` records boardId, attempt/completed/readiness/warnings snapshot and a permutation of four task IDs. `evaluatePlan(board, order)` computes timing, constraints met and grade 0/1/2. Reuse its discipline; do not rely on the language model to award success.
- New agent memory must be separate from `LearningSchema` player phrase/skill evidence. Define coherent limits and migration behavior for roster, tasks, candidate versions and evidence.
- Client saves are not adversarially trustworthy; do not claim tamper-proof assessment.

### Safety, security, and privacy boundaries

Public routes require exact canonical or trusted own VERCEL_URL origin/host, HTTPS, signed HttpOnly guest and BotID. Shared identifiers are HMAC digests; no raw IP storage. Local mode is loopback-only and may use filesystem reservations. Public mode refuses local/paid/provider fallback. Generated actions can manipulate only simulated task state; no arbitrary network/code or real-world email.

## Decisions & Rationale

### Chosen decisions

- Intern/team is the approved next major feature, not another scenario expansion.
- Preserve the existing visual language and career. New management interactions should be short, tangible and integrated.
- Strategy/memory adaptation is feasible without weight training. Require real task evidence and transfer checks, including rejected changes.
- Full rank progression includes management; one working intern task alone is insufficient.
- Reuse existing provider/storage controls and stay Free. Budget whole decisions, not individual model personas.

### Rejected, deferred, or failed approaches

- Merely increasing difficulty or generating prose no longer meets the user's goal.
- Scripted permanent improvement or an LLM declaring itself better is not evidence.
- Existing director reflection can propose a fixed prompt variant after failures but stays inactive; do not describe it as deployed self-improvement.
- Redis Lua cjson decode/reencode lost explicit null in completed responses. Fixed by storing raw completed JSON string; preserve that.
- Initializing BotID on localhost production builds broke local browser tests because hosted challenge routing was absent. Client initialization now skips loopback, while the public server always independently checks bots.
- Accepting `!isBot` alone could accept malformed verification replies. `validHumanVerdict` requires explicit isHuman true and isBot false.

## Implementation Details

### Important code and configuration

No new runtime code exists for this feature. A relevant existing evaluator contract is:

```ts
// src/core/priority-board.ts, existing implemented function
export function evaluatePlan(board: PriorityBoard, order: readonly string[]) {
  // Validate four unique legal IDs; compute cumulative start/end times.
  // Check each before/deadline constraint using task data.
  // Return timeline, checks, number met and catalog-defined grade 0 | 1 | 2.
}
```

This is a symbol-level sketch, not replacement source. Read actual implementation (about 75 lines). Extend through dedicated strict contracts, pure execution helpers and a bounded server orchestrator; proposed module names in the feature brief are not existing files.

Environment: Node >=24 <25, npm >=11 <12, Next16.4.6, React19.3.1, Zod4.6.7, TypeScript5.9.3, Playwright1.65.1, BotID1.5.13. `AGENTS.md` requires reading relevant installed guides in `node_modules/next/dist/docs` before framework edits.

Production config: Groq `openai/gpt-oss-120b`, Free attested, shared namespace `corporate-ladder-launch-v1`, lifetime 1000 transactions, daily 400 potential calls (four reserved per transaction), zero-dollar spending configuration. Existing per-guest6/day, per-IP12/day, global2/minute; mint10/IP/hour. No refunds or resets. Public key expiry December29,2026. Actual provider caps can still make AI unavailable.

Secrets exist only in ignored `.env.local`, ignored 0600 `.director-local/launch-secrets.json`, Vercel server environment and the authenticated local CLI config. The JSON contains production provider/store/session credentials. Never print it, copy into handoffs, commit it or dump full API env responses. The existing dev key is separate from production. CLI executable was `/Users/mihirduvedi/.npm/_npx/67eb4586ca667318/node_modules/.bin/vercel`; verify it still exists.

### Environment and exact commands

Run in the absolute repo directory:

```sh
git status --short
npm run check
npm run test:e2e -- --workers=4
npm run eval:agent
```

`check` = prettier check, ESLint, Next typegen/tsc, unit tests, production build. E2E uses a dedicated server and forces local/director-off env to avoid real quota consumption. Do not rebuild `.next` while another production test server is reading it. New intern evaluation commands do not exist yet; add and document them.

Use a fresh branch prefixed `codex/` for this implementation if appropriate. Existing release pattern is `vercel deploy --prod --skip-domain`, verify prepared deployment in real Chrome, then `vercel promote <url> --yes`. Do not deploy an incomplete feature or enable paid services.

## Verification Ledger

### Passed checks and evidence

Prior launch, not rerun as part of handoff-only changes:

- `npm run check`: 104 unit tests, zero fail, formatting/lint/types/build passed. Log `/tmp/hannaconnda-launch-final-check.log` may remain.
- Full E2E: 74 passed in about4.3min, `/tmp/hannaconnda-launch-e2e.log`.
- Focused director/Priority Board browser suite: 18 passed.
- Real Redis verification: seven groups passed, `outputs/shared-store-verification.json`.
- Privacy rendered at390/1280, no overflow/errors; `outputs/public-privacy-ui.json`.
- Actual public two accepted Groq generation+review transactions; `outputs/public-ai-verification.json`.
- Public/negative HTTP evidence: `outputs/public-hosted-http.json`.
- Screenshots: `docs/verification/images/public-launch/public-ai-fit.png`, `hosted-ai-fit.png`, `privacy-390.png`, `privacy-1280.png`.
- Source/browser asset byte scan found no private credential values at launch.

### Failed checks and resolutions

Redis null preservation, local BotID initialization and malformed bot verdict handling were fixed before launch. No known pending launch regression was left. GitHub connection failure is a permissions/ownership issue, not a failed game deployment.

### Not run / manual QA still required

Every intern/team test and real agent improvement evaluation remains to be implemented and run. Do not reuse scene-evaluation counts as intern evidence. This handoff's documents should be checked for formatting, paths, internal references, credential leaks and identical Downloads copy; the dispatching chat records completion.

## Constraints, Risks & Gotchas

- Keep provider scenes brief (currently max100words). Agent reports and coaching should also be concise.
- The user values a playable management loop, not a research dashboard or long reflection text. Put provenance in an optional notebook.
- Preserve existing real gameplay; never replace it with mocks to make screenshots attractive.
- A feedback field can contain untrusted instructions; constrain memory updates and do not let it change tools/rules/budgets.
- Live Free quota is a product constraint. Do not consume calls in unbounded background simulations or create fake successes when it runs out.
- Existing deployment supports manual CLI release. Automatic GitHub deployment is NOT connected.
- Repo is public under Hannah's personal account. Current user has push/triage/pull, not admin/maintain. GitHub repository secret listing was empty. Personal repos have one owner; collaborators cannot connect another person's personal repo to Vercel.
- Earlier suggestions about inviting Hannah were corrected: Vercel Hobby cannot add managing team members. Alternatives discussed: GitHub Actions+deployment secret, transfer repo to user, or shared organization for public repo. None chosen/performed. No need to solve this before the intern feature.
- Do not share account logins, transfer ownership, add tokens or purchase upgrades without specific authority. Existing launch/commit/push authorization does not authorize those changes.

## Documents & Artifacts Produced

- `docs/AI_INTERN_TEAM.md`: canonical approved direction plus proposed detailed behavior and acceptance.
- `work/handoffs/AI_INTERN_TEAM_IMPLEMENTATION_2026-11-29.md`: this complete continuation context; newest handoff for the feature.
- `work/handoffs/AI_INTERN_TEAM_START_PROMPT_2026-11-29.md`: prompt used to launch the implementation chat.
- Identical handoff copy in `/Users/mihirduvedi/Downloads/AI_INTERN_TEAM_IMPLEMENTATION_2026-11-29.md` unless a collision required a numbered filename (dispatching chat will report actual path).
- Existing `docs/AI_DIRECTOR.md`, `docs/PRIORITY_BOARD.md`, `docs/PUBLIC_DEPLOYMENT.md`, `docs/verification/PUBLIC_LAUNCH.md`: implementation/operations and verified boundaries; read as relevant.

## Attachments & References

The user explicitly supplied `/Users/mihirduvedi/.agents/skills/handoff/SKILL.md` and asked all relevant skills be applied. The new chat prompt includes this full handoff so it doesn't need earlier chat access. The repository feature brief is available locally.

Relevant skill paths:

- `/Users/mihirduvedi/.agents/skills/churn/SKILL.md`: sustained build and persistent goal; read current goal before creating.
- `/Users/mihirduvedi/.codex/skills/prd/SKILL.md`: refine implementation-ready requirements, research and staged execution; planning is a prerequisite, not final delivery.
- `/Users/mihirduvedi/.agents/skills/ui-art-direction/SKILL.md`: extend existing pixel-office direction, not wholesale redesign.
- `/Users/mihirduvedi/.agents/skills/ui-implementation/SKILL.md`: actual responsive accessible UI with working contracts.
- `/Users/mihirduvedi/.agents/skills/ui-qa/SKILL.md`: rendered desktop/mobile/keyboard/behavior inspection and repair.
- `/Users/mihirduvedi/.agents/skills/handoff/SKILL.md`: end-of-run comprehensive artifact and identical Downloads copy.

Read a skill before applying it and announce use as required. Select other capabilities only when materially useful. No requirement to use duplicate skill aliases, image generation, document rendering or OpenAI-specific docs for a Groq feature.

Research inspiration (not evidence of our implementation): [Generative Agents](https://arxiv.org/abs/2304.03442), [Reflexion](https://arxiv.org/abs/2303.11366), [TextGrad](https://arxiv.org/abs/2406.07496). Refresh primary-source details for consequential technical choices.

## Output & Working Style

### Deliverable and output expectations

User prefers action, coherent complete work, candid evidence and concise updates roughly each minute. They dislike repeated permission questions and stopping after proposing a plan. Use reasonable defaults for reversible design details and continue. Main game copy should feel natural and short. Preserve the established art and verify rendered output, not source alone. Final response should lead with actual outcome, link evidence/handoff, summarize checks and identify precise remaining blockers.

### Collaboration and approval boundaries

This is autonomous product implementation, not guided coursework; assistant edits and runs checks. No teaching/checkpoint cadence applies. The user explicitly asked for the new chat; start the implementation there. The originating chat should stop editing after dispatch to avoid races. Respect real security/user handoffs and do not treat elapsed time as approval. No subagent delegation unless explicit user/skill/repository instructions authorize it. The new user prompt invokes the relevant skills as requested, including churn and its goal workflow.
