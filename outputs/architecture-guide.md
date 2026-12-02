> Historical writing export. For current counts, behavior and presentation instructions, use the [documentation index](../docs/README.md).

# How Corporate Ladder works

[Try the live demo](https://corporate-ladder-scope.vercel.app/demo) or return to the
[project overview](../docs/../README.md).

Corporate Ladder is a browser game about reading the room at work. You play as
Jules, starting as a junior engineer and earning promotions through conversations,
inbox replies, meetings and planning decisions. Along the way, you mentor an AI
intern whose useful instructions can become tested, saved habits.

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
    Rules <--> Save[Browser storage: career, settings and habits]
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

The authored catalog contains **32 phrase cards and 137 reply items**. Replies,
grades and explanations are written in advance. Practice history helps select
future encounters, giving missed or overdue phrases more attention while leaving
room for unseen material. Optional AI situations change the fictional setup while
keeping the written replies and grade keys fixed.

Feature demos enter prepared, temporary careers through the same game rules.
They let judges try later activities without replacing a normal saved career.

## How the AI intern works

Pip, and later Ada and Ren, work on fictional office assignments. One bounded AI
controller directs the crew. The names represent persistent characters with roles
and specialties; they aren't separate models talking endlessly to one another.

1. **Give the job.** The server supplies task facts, the available crew and any
   saved instructions. The model chooses from six simulated actions: read a
   source, ask a question, do work, report, escalate or submit.
2. **Check the work.** The application validates the action plan and executes it
   in a simulation. Code checks source citations, owners, dependencies, deadlines
   and completion. The model doesn't award its own score.
3. **Teach a habit.** If a check fails, the player can test a relevant instruction,
   such as checking the source. The agent runs with and without that instruction
   on the original task, a different task and a regression case.
4. **Keep what helps.** A live comparison saves the instruction only when the
   different task improves and neither other score falls. Future jobs include
   accepted instructions. The notebook records the comparison and supports undo.
5. **File the handoff.** Jules corrects outstanding mistakes and finishes the
   activity for career points. Jules's repair is recorded separately from the
   agent's result and learning.

**Evolution here means changing the agent's tested instructions.** The model's
weights stay the same. A lesson can tie, fail or be rejected. The original handoff
score remains separate from fresh comparison runs, so a better replay isn't
mistaken for the score of the work you first received.

Scripted practice keeps this loop playable without live AI, but it can't save a
live habit. Agent actions stay inside the game's simulation; they don't send email
or change real workplace systems.

## Why the game looks and plays this way

![An office conversation in Corporate Ladder](../docs/presentation/images/desktop-office.png)

The pixel office makes career progression visible. Each promotion brings a new
room, while the recurring coworkers keep the setting familiar. Muted greens,
cream panels, square borders, pixel lettering and stepped button shadows carry
the office style into menus and minigames. The art is AI-assisted, with its source
and processing history recorded in the [credits](../docs/../CREDITS.md).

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

The latest gameplay audit passed 132 unit tests, 106 regression browser tests and
318 extended browser tests. The extended run covered all 822 authored reply
branches across desktop and mobile, all 14 board packets, and fresh careers from
Junior to CEO. See the [playthrough record](../docs/verification/PROJECT_PLAYTHROUGH.md)
and [GitHub check run](https://github.com/mihirduvedi/Hannaconnda/actions/runs/46527630351).
Real public AI verification has a [separate record](../docs/verification/PUBLIC_INTERN_RELEASE.md).
These checks establish behavior in the tested cases, rather than educational
outcomes or improvement on every possible AI-generated task.

## Where to look in the code

| Area                                   | Start here                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Career rules and scoring               | [`src/core/career.ts`](../docs/../src/core/career.ts)                                                        |
| Office movement and encounters         | [`src/core/world.ts`](../docs/../src/core/world.ts)                                                          |
| Written content and practice selection | [`src/content/`](../docs/../src/content/), [`src/director/practice.ts`](../docs/../src/director/practice.ts) |
| Intern tasks, actions and evaluation   | [`src/team/`](../docs/../src/team/)                                                                          |
| AI routes and provider access          | [`src/app/api/`](../docs/../src/app/api/), [`src/server/`](../docs/../src/server/)                           |
| Save validation and migrations         | [`src/persistence/`](../docs/../src/persistence/)                                                            |
| Interface and browser state            | [`src/ui/first-promotion/`](../docs/../src/ui/first-promotion/)                                              |

For a quick presentation, try [a conversation](https://corporate-ladder-scope.vercel.app/demo/conversation),
then [Pip's desk](https://corporate-ladder-scope.vercel.app/demo/intern), then
[Priority Board](https://corporate-ladder-scope.vercel.app/demo/priority-board).
[Development instructions](../docs/DEVELOPMENT.md) cover local setup and checks.
