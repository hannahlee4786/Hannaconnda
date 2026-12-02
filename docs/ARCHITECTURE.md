# How Corporate Ladder works

Current architecture, December 1, 2026. See the [study guide](PRESENTATION_STUDY_GUIDE.md) for a presentation walkthrough and [data storage](DATA_STORAGE.md) for what stays local and what reaches the server.

[Try the live demo](https://corporate-ladder-scope.vercel.app/demo) or return to the
[project overview](../README.md).

Corporate Ladder is a browser game about reading the room at work. You play as
Jules, starting as a junior engineer and earning promotions through conversations,
inbox replies, meetings and planning decisions. Along the way, you mentor an AI
intern whose five skills can be improved with earned training tokens.

The project has three main parts: a playable interface, a set of game rules, and
an optional AI service. The rules decide what happens. The AI supplies fictional
situations or chooses actions for the intern.

## The architecture at a glance

```mermaid
flowchart TD
    Player[Player] --> UI[React interface: office, activities and team desk]
    UI --> Rules[TypeScript game rules and state transitions]
    Content[Authored scenarios, phrase cards and task facts] --> Rules
    Rules --> UI
    Rules <--> Save[Browser storage: career, settings and training]
    UI --> API[Next.js server routes: optional AI requests]
    API <--> Groq[Groq: scene generation and agent action plans]
    API <--> Redis[Upstash Redis: shared limits and completed requests]
    API --> Checks[Validate output and check simulated actions]
    Checks --> Rules
```

**Most play stays in the browser.** Conversations, minigames, scoring and saved
progress work without a model request. Next.js serves the app and provides the
server routes used when a player deliberately chooses live AI. Vercel hosts both
parts in one deployment.

## The tech stack

| Technology                             | Its job in this project                                                    |
| -------------------------------------- | -------------------------------------------------------------------------- |
| Next.js 16 and React 19                | Pages, interactive game screens and server API routes                      |
| TypeScript                             | Shared definitions for career state, activities, agent actions and results |
| CSS, local pixel art and Pixelify Sans | The office, animated sprites, panels and responsive layouts                |
| Zod                                    | Runtime validation of saves, requests and structured model output          |
| Groq, using `openai/gpt-oss-120b`      | Optional live scene generation and intern action planning                  |
| Upstash Redis over its REST API        | Shared AI usage reservations, cooldowns and completed-request caching      |
| Browser `localStorage`                 | The player's career, phrase history, settings and agent notebook           |
| Vercel and GitHub Actions              | Hosting, deployment from `main`, and automated release checks              |
| Node's test runner and Playwright      | Rule tests and desktop/mobile browser playthroughs                         |

There's no account system or cloud career database. Redis supports the public AI
service; it isn't where players' careers live. The current live intern uses the
Groq Free configuration, with no paid-provider fallback.

## What happens when you play

A button press becomes a game action, such as choosing a reply or filing a handoff.
A central transition function checks whether that action is allowed in the current
state, then returns the next state. React renders the result and the browser saves
accepted progress.

That shared path handles readiness points, warnings, promotions and completed
activities. It also prevents a repeated finish action from awarding points twice.
Saves are validated when loaded, and older supported versions are migrated.
Conflicting tabs and unreadable saves get an explicit recovery choice.

The authored catalog contains **38 phrase cards and 167 questions**. Replies,
grades and explanations are written in advance. Practice history helps select
future encounters, giving missed or overdue phrases more attention while leaving
room for unseen material. Optional AI situations adapt fictional context from rank and practice history. Authored grade keys and feedback stay fixed; only small, checked reference edits to reply wording are permitted.

Feature demos enter prepared, temporary careers through the same game rules.
They let judges try later activities without replacing a normal saved career.

## How the AI intern works

Pip, and later Ada and Ren, work on fictional office assignments. One bounded AI
controller directs the crew. The names represent persistent characters with roles
and specialties; they aren't separate models talking endlessly to one another.

1. **Give the job.** The server supplies a fictional task, automatically prepared staffing and the frozen training profile. A preparation call selects permitted source reads and questions. The executor returns receipts, and a second model step chooses the remaining plan and work.
2. **Check the work.** Strict schemas admit bounded operations. The simulation checks sources, owners, dependencies, per-agent time, deadlines, blockers, handoffs and submission. The model does not grade itself.
3. **Review and train.** Each fully correct office reply earns one token. The player reviews the original failed checks and spends tokens on Efficiency, Research, Communication, Accuracy or Delivery, up to level 3. Training changes instructions and simulated tools for the next job, not old reports or model weights.
4. **Finish the activity.** Jules can repair outstanding work before filing. Career readiness is committed once; those repairs are separate from Pip's original performance and do not earn training tokens.

Pip starts alone; Ada joins at Team Lead and Ren at Manager. A single bounded controller plans for this named crew. Their animations replay recorded validated actions rather than claiming to display live model internals.

The earlier tested-habit comparison system remains readable in old saves and the recorded experienced-crew demo. It is not the main current training interaction. Scripted guided examples require no AI and cannot be represented as live work. Agent operations stay inside the fictional simulation; they do not send real email or change workplace systems.

## Why the game looks and plays this way

![An office conversation in Corporate Ladder](presentation/images/desktop-office.png)

The pixel office makes career progression visible. Each promotion brings a new
room, while the recurring coworkers keep the setting familiar. Muted greens,
cream panels, square borders, pixel lettering and stepped button shadows carry
the office style into menus and minigames. The art is AI-assisted, with its source
and processing history recorded in the [credits](../CREDITS.md).

The interaction centers on short decisions followed by a reaction and an
explanation. Inbox packets test several requests together, meetings make the first
answer affect the next decision, and Priority Board makes dependencies concrete.
The intern shifts the player's role from choosing an answer to inspecting work
and deciding what to teach.

Keyboard controls, readable text, reduced motion and layouts for smaller screens
support the same activities. Questions are untimed. The game is currently silent.

## Reliability and the public demo

Live requests pass through same-origin checks, signed guest sessions, BotID and
shared usage limits before reaching the provider. Provider credentials stay on the
server. Structured responses are validated, and late or duplicate results are
checked against the active request. Failures offer retry or labeled practice
without silently awarding points or saving a habit.

The latest completed check on the preceding copy release (`bf69b60`) passed 161 unit tests and 114 desktop/mobile browser tests in [GitHub Actions](https://github.com/mihirduvedi/Hannaconnda/actions/runs/46775762421). This presentation audit has its own [verification record](verification/PRESENTATION_READINESS.md). The older [full playthrough](verification/PROJECT_PLAYTHROUGH.md) covers its dated 137-question catalog; it must not be presented as exhaustive coverage of the newer catalog. Real public AI observations are recorded separately in [Pip verification](verification/PIP_TRAINING.md) and [public release evidence](verification/PUBLIC_INTERN_RELEASE.md).

Automated tests and individual fictional jobs establish behavior in those cases, not educational effectiveness or general model improvement.

## Where to look in the code

| Area                                   | Start here                                                                                   |
| -------------------------------------- | -------------------------------------------------------------------------------------------- |
| Career rules and scoring               | [`src/core/career.ts`](../src/core/career.ts)                                                |
| Office movement and encounters         | [`src/core/world.ts`](../src/core/world.ts)                                                  |
| Written content and practice selection | [`src/content/`](../src/content/), [`src/director/practice.ts`](../src/director/practice.ts) |
| Intern tasks, actions and evaluation   | [`src/team/`](../src/team/)                                                                  |
| AI routes and provider access          | [`src/app/api/`](../src/app/api/), [`src/server/`](../src/server/)                           |
| Save validation and migrations         | [`src/persistence/`](../src/persistence/)                                                    |
| Interface and browser state            | [`src/ui/first-promotion/`](../src/ui/first-promotion/)                                      |

For a quick presentation, try [a conversation](https://corporate-ladder-scope.vercel.app/demo/conversation),
then [Pip's desk](https://corporate-ladder-scope.vercel.app/demo/intern), then
[Priority Board](https://corporate-ladder-scope.vercel.app/demo/priority-board).
[Development instructions](DEVELOPMENT.md) cover local setup and checks.
