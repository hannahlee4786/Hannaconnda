# Learn Corporate Ladder for a presentation

Current implementation, December 1, 2026. This guide explains the shipped game. The [demo script](QA_AND_DEMO.md) is the shorter on-stage version; [code walkthrough](CODE_DEMO.md) identifies the functions to show judges; [architecture](ARCHITECTURE.md) and [data storage](DATA_STORAGE.md) provide more implementation detail.

## 1. Explain the project in one sentence

**Corporate Ladder is a browser game where you practice workplace judgment, earn promotions, and learn to supervise an AI intern by reviewing its work and choosing how to train it.**

You play Jules at the fictional Synergia Systems. The repository is named Hannaconnda; Corporate Ladder is the game's public name. Pip is the intern character, not the name of the whole application.

The central idea is contextual judgment. Knowing an idiom's definition is different from knowing whether it fits the audience, timing and responsibility in a particular situation. As Jules advances, personal communication decisions grow into delegation and management decisions.

Treat this as the product's intent. No controlled study has established that playing improves real workplace performance.

## 2. Understand the two player loops

The career loop is: **read a situation → choose a reply or solve an activity → see feedback → build readiness → pass a review → reach a higher rank**.

The intern loop is: **answer office questions correctly → earn game tokens → give Pip a job → inspect actual checks → choose an attribute to train → try a later job**.

These loops connect: doing your own work well earns resources for mentoring the intern. Pip's errors give the player a reason to choose one upgrade over another.

Ranks are Junior Engineer, Engineer, Senior Engineer, Team Lead, Manager, Director and Vice President. CEO is the ending, not an eighth working chapter. The office changes with rank, making advancement visible.

A Fit is grade 2 and earns two readiness points; Awkward is grade 1 and earns one; a Misfire is grade 0 and adds a warning. Two warnings demote a higher-rank player; at Junior they end that career. Required activities and review thresholds increase with rank. For example, Junior requires three activities and four readiness points to reach a two-question review, where at least three of four points are needed.

Readiness points and training tokens are different. Every fully correct office reply earns one training token, even inside a multi-question activity; readiness for an inbox or meeting is computed once from the combined activity result. Partial replies do not earn training tokens.

## 3. Know each feature

The current content catalog contains **38 phrase cards and 167 authored questions**. Each question has three graded replies, reactions and explanations. A card's context clue is visible; the intended best answer should follow from the situation, rather than simply containing the fanciest idiom.

The phrasebook records discovered expressions and explains meaning, a fitting use and a common mistake. The phrasebook demo unlocks all cards only in its temporary sample career.

Inbox Triage asks for three message replies, then converts the combined result into one activity. Meeting Rescue has two decisions; the opening answer selects the second situation. Priority Board asks the player to order four tasks against explicit deadlines and prerequisites. There are 14 board packets, two per working rank, checked against constraints rather than a single hard-coded winning order.

The office supports clicking/tapping to move, keyboard arrows/WASD, E to interact and an alternative scenario list. Number keys 1–3 choose replies. Four coworkers recur: Robin, Dev, Jo and Mara. There is plant watering, collision, coworker arrival/leaving, rank-specific rooms and a CEO ending.

Readable-text and reduced-motion settings, keyboard controls, local saves and explicit recovery are implemented. The game is silent and questions are untimed.

## 4. Understand the stack by responsibility

| Technology | What it does here | Plain explanation |
| --- | --- | --- |
| Next.js 16.4.6 | Pages, App Router, builds and server API routes | Serves the game and its AI endpoints in one application |
| React 19.3.1 | Interactive screens and components | Updates what the player sees when state changes |
| TypeScript 5.9 | Shared state, action and result definitions | Catches many mismatched values during development |
| Zod 4 | Validates runtime saves, requests and AI output | Checks real incoming data, which TypeScript alone cannot guarantee |
| CSS and local art | Pixel office, panels, sprites, robot animation and responsive layout | Implements the visual system without a separate game engine |
| Groq | Runs optional language-model inference | Produces scene context or structured agent plans |
| `openai/gpt-oss-120b` | Pinned model in the Groq Free path | The model identifier; hosting is Groq, not a claim that these requests use OpenAI's paid API |
| Browser `localStorage` | Durable local career and settings | Saves progress on this browser/device |
| Upstash Redis REST | Shared usage limits, request identity and temporary results | Coordinates the public AI service across server instances |
| Vercel | Hosts pages and server routes; deploys main | Makes the app public |
| GitHub Actions | Runs automated checks after changes | Verifies builds and tests in CI |
| Node 24 / npm 11 | Development/build runtime and packages | Runs commands and manages installed dependencies |
| Node test runner / Playwright | Unit and browser tests | Checks rules and actual desktop/mobile interactions |
| ESLint / Prettier | Code checks and formatting | Keeps code consistent and catches certain mistakes |

There is no account system, SQL career database, Redux dependency, separate Express backend, Phaser/Unity engine or required agent orchestration framework. The browser store uses React's `useSyncExternalStore` around the game's own state store. Core rules are plain TypeScript.

## 5. Follow one ordinary answer through the code

A reply button sends an action containing the career identity, expected revision, session/question identity and selected choice. The central reducer checks that the action is legal for that state. It looks up the authored choice grade, updates readiness/learning/rewards as appropriate and returns a new state. React renders it and the browser saves accepted state.

Think of a state machine as a list of legal stages and transitions: office, question, feedback, planning, review results, promotion and so on. A reducer is a function that takes the existing state and an action and returns either the next valid state or a rejection.

This matters because a double click, stale browser tab or late AI response must not award points twice or overwrite newer progress. Career IDs, revisions and active-request checks help reject those cases. These are consistency protections for this single-player game, not a claim of tamper-proof competitive scoring: browser saves are on the user's own device.

Start with `src/core/career.ts`, `src/contracts/first-promotion.ts`, `src/ui/first-promotion/store.ts` and `src/persistence/save.ts`.

## 6. Explain adaptive practice without overselling it

There are four tracked communication skills: meaning, timing, audience and accountability. These describe Jules's practice; they are different from Pip's five attributes.

Question and phrase observations record correct, partial and incorrect answers. Scheduling favors missed or overdue material, gives recent successes breathing room and leaves room for unseen content. Rank selects the legal content pool and baseline challenge. Recorded misconceptions help choose a different framing after a miss; repeated success can request a subtler transfer setting.

The estimates use simple alpha/beta counters and scheduling heuristics. Starting with alpha=1 and beta=1, an answer with grade g adds g/2 to alpha and 1−g/2 to beta. The ratio alpha/(alpha+beta) is a game estimate, not a calibrated psychological assessment. There is no trained reinforcement-learning policy or cross-player learning system.

These personalization calculations run locally and require no model call. See `src/director/practice.ts` and `src/director/adaptation.ts`.

## 7. Separate the two AI features

**AI situations:** the player opts in and selects a scenario. The server asks the model to create context and a factual cue around an authored question. Normally this takes one generation call and one independent review call. A bounded repair can bring the total to four calls. Code validates the structure, required facts and small reference edits, and the reviewer checks that the authored best reply remains defensible. Grades and feedback are authored. Unsafe reply changes are rejected or ignored.

Example: a concept missed in a handoff can return in another concrete setting. The AI changes the framing, while the game retains control of what is being tested and how it is graded. A generation failure does not count as the player getting an answer wrong.

**Pip assignments:** the model chooses simulated actions for a fictional job. It does not merely write a flattering report about how well it worked. The executor produces receipts and checks whether the chosen operations actually satisfy the task.

The AI is optional. Authored conversations, minigames and guided intern examples remain playable without provider credentials. Public visitors do not supply their own API keys; server-side credentials and shared allowances support live requests.

## 8. Explain what makes Pip an agent

Pip receives a goal and a limited action vocabulary. It can choose permitted source reads, questions, planning, work, reports, escalation, handoff and submission. The allowed actions depend on the job and training.

A normal live assignment has two model stages. First, the model chooses preparation operations such as reading or asking. The application executes them and returns receipts. Then the model chooses the remaining work using those observations. The final program is executed and checked in the simulation.

This is a bounded plan/act/observe workflow. The tools operate on fictional task data; they do not browse the web, send real email or change real company systems. Zod validates the output format, and the executor enforces task rules. Formatting checks alone cannot prove semantic correctness, so task checks inspect facts and outcomes as well.

One controller plans for the named crew. Pip specializes in delivery, Ada is an analyst with research strength and Ren is a coordinator. Ada joins at Team Lead and Ren at Manager. At VP, the player chooses a portfolio priority. The three characters are not three separately running models conversing indefinitely.

## 9. Understand training and evaluation

| Pip attribute | What an upgrade changes |
| --- | --- |
| Efficiency | Planning guidance, prerequisite handling, capacity and simulated work speed |
| Research | Access to source information: none at 0, one at 1, all at 2; cheaper owner confirmation at 3 |
| Communication | Confirmation and blocker-escalation routines |
| Accuracy | Source-ID guidance and citation-checking assistance grounded in read sources |
| Delivery | Handoff guidance, receipt-based templates and a submission checklist |

A fresh intern starts at zero in all five fields. One earned token buys one level; each caps at 3. Demos include labeled sample currency. Game tokens have no monetary value and are separate from the model's text tokens or API quota.

The executor checks sources, owners, dependency order, per-agent clocks, deadlines, capacity, blockers, handoffs and submission. Its check outcomes drive the attribute report. The player can see which checks passed and choose an upgrade based on the failed work.

A job snapshots its attribute profile. Training after its report affects subsequent jobs, not that original report. Upgrades change both instructions and simulated tools, so a better result should not be described as evidence that a prompt alone improved the general model.

**Finish job** records one career activity. Jules may fix outstanding mistakes; those repairs remain separate from Pip's original performance and do not earn training tokens. Replay animates recorded validated actions. A thinking pose while waiting does not expose live model reasoning.

The earlier paired-comparison habit system tested an instruction on development, transfer and regression cases. Its code/history remains for compatibility, and the experienced demo includes recorded evidence. Current gameplay uses attribute training. Neither system fine-tunes model weights.

## 10. Know where the data goes

The browser stores the normal career, settings, bounded learning history, Pip's wallet and job records. It uses a stable localStorage key ending in `v1`, but the current envelope is v9. Older supported saves migrate; the lookup key stays stable.

Storage is per origin, browser profile and device. Another laptop, browser, localhost port or preview domain has separate progress. There is no automatic account sync. Clearing site storage removes the career. Temporary demos don't overwrite it.

For live AI, the browser sends a fictional game-state snapshot to Vercel for validation. The server forwards selected task or learning fields to Groq, not the complete save. Redis keeps shared limits, hashed identifiers and short-lived completed AI results. It is not a cloud career database. App credentials live in server environment variables, never in browser code.

The guest cookie lasts one day; recent request/results and usage keys have two-day expirations; session counters last one hour; the aggregate launch counter persists until retired. Provider metadata/retention follows provider policies. Do not claim that nothing ever leaves the device. See [data storage](DATA_STORAGE.md).

## 11. Explain reliability and design choices

Keeping career rules deterministic makes outcomes testable and consistent. Optional AI supplies variation and action plans while the game retains grading authority. Client-local saves remove account setup. Shared Redis reservations avoid each server instance having its own conflicting quota counter. Exact-origin checks, signed guests and BotID help protect public inference access.

Failures can still occur. Limits, timeouts, cancellation and stale responses have explicit handling. A rejected scene offers authored continuation. A failed assignment offers a labeled guided example. Reloading should preserve an accepted question rather than generating a different one halfway through.

The pixel-office aesthetic uses bundled Pixelify Sans, cream and sage panels, square controls and local art. Character and room art is AI-assisted and credited. Pip, Ada and Ren are original vector robot silhouettes with task-linked motion and reduced-motion support. Do not describe every asset as hand drawn.

## 12. Be precise about evidence

The prior copy release passed 161 unit tests and 114 desktop/mobile browser tests in [CI](https://github.com/mihirduvedi/Hannaconnda/actions/runs/46775762421). This audit's results are recorded in [presentation readiness](verification/PRESENTATION_READINESS.md). An automated fixture test is different from a real provider call; a historical real-provider result is different from a fresh live run on stage.

The extended project suite walks every authored reply branch on desktop and mobile, checks boards and plays fresh careers to CEO. The older 318-test report covered 137 questions; its 822 reply branches are historical, not the current total. For 167 questions, three choices on two viewports give 1,002 reply branches if the current full scenario suite completes.

No study establishes educational efficacy, no supplied competition rubric has been checked, and general model improvement is not proven. A distribution license has not been selected by the owner. These are concrete boundaries, not unfinished core gameplay.

## 13. Rehearse likely judging questions

| Question | Answer to understand, not recite mechanically |
| --- | --- |
| What problem does it address? | Practicing office communication and supervision through short decisions with visible consequences. |
| Why use AI? | To vary situations from learning history and let an intern choose work actions that the player can inspect. |
| How do you prevent AI from deciding every answer is right? | The application owns authored answer keys and deterministic task checks. |
| What does training change? | Saved instructions, source access and simulated work aids for the next task; no model weights. |
| How is this different from a chatbot? | It has a career state machine, structured activities, simulated tools, receipts, evaluation and consequences. |
| Are there three models? | One controller plans for three named crew members. |
| Where is the database? | Careers are local; Redis supports AI quotas and temporary results. |
| Does it need an API key? | Public visitors need none; local live development needs privately configured server credentials. |
| What if the AI fails? | Use authored play or labeled scripted practice; failures don't silently award points. |
| Did you build the model? | The app uses a hosted model; the project work is the game, orchestration, simulation, evaluation, persistence and interface. |
| Is it production-grade or proven to teach? | It is a deployed, tested demo with stated limits, not a proven educational intervention or enterprise workplace agent. |

## 14. A short opening you can adapt

“Corporate Ladder is a game about reading the room at work. You start as a junior engineer, make communication and planning decisions, and earn promotions. Correct answers also earn tokens to train Pip, your AI intern. Pip chooses actions for simulated office jobs, and our code checks sources, deadlines and handoffs. You inspect the mistakes and decide what to improve for the next job. We built it with Next.js, React and TypeScript, with Groq for optional AI and browser-local progress.”

Open [the demo hub](https://corporate-ladder-scope.vercel.app/demo) and follow the [three-minute route](QA_AND_DEMO.md). Keep the guided example available, label recordings accurately, and explain the feature you can actually show.
