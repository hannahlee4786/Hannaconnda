# Hannaconnda

A single-player corporate comedy. You're Jules, a junior engineer at Synergia Systems, trying to read the room, survive the inbox, and earn a better title.

**Seven authored ranks are playable, from Junior Engineer through Vice President, ending at CEO.** Walk to coworkers, choose replies that fit the situation, clear an inbox, rescue a meeting or put a Priority Board in order, and pass increasingly demanding promotion reviews. Two warnings demote you one rank; at Junior, they end the career. Your phrasebook and experience survive.

Each promotion changes the office while retaining the same pixel style. Explicit chapter continuation, directional full-body characters, saved plant watering, local save/resume, readable-text and reduced-motion settings remain. Meeting Rescue has two connected decisions; your first reply determines the second scene. CEO is a terminal ending. Authored play requires no API key or database. Optional AI situations now use a bounded director: Groq generates and reviews fictional setup text while the game preserves authored replies and scoring. Opting in sends a limited game snapshot to the configured provider. See [Groq setup](docs/GROQ.md) and [live verification](docs/verification/GROQ_LIVE.md). Evaluated self-improvement and educational effectiveness remain unproven.

Public game: [Play Corporate Ladder](https://corporate-ladder-scope.vercel.app). See [deployment operations](docs/PUBLIC_DEPLOYMENT.md) and [public launch verification](docs/verification/PUBLIC_LAUNCH.md).

## Next major feature

[AI intern and managed team](docs/AI_INTERN_TEAM.md) is implemented on the feature branch: give Pip a job, inspect the AI’s work, and teach a habit that must pass a live comparison before it is saved. Production still follows `main`.

## Run locally

Use **Node.js 24 LTS and npm 11**, matching Joyce's foundation. With nvm, run `nvm install` and `nvm use` in the repository.

```sh
git clone https://github.com/mihirduvedi/Hannaconnda.git
cd Hannaconnda
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). `/` is reception; `/play` opens the career. If the port is busy, use the URL Next.js prints. Keep private values in ignored local environment files if future features need them; never put a secret in `NEXT_PUBLIC_` variables.

Focus the room and use arrows/WASD to walk, or click/tap the floor to route around obstacles. E, Enter, Space or the nearby action button interacts; touch users also have step buttons. The conversation list is a nonspatial alternative. Coworkers come and go with chapter progress, and Mara’s review waits for a safe idle moment.

The browser saves after accepted actions. Invalid or incompatible saves aren't silently replaced. A temporary session leaves the existing browser save alone. Settings offers a confirmed **Clear save and phrasebook** action. There is no cloud sync.

## Commands

| Command                    | Purpose                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`              | Local development with automatic reload.                                             |
| `npm run build`            | Production build.                                                                    |
| `npm start`                | Serve the production build.                                                          |
| `npm run lint`             | Next.js/TypeScript lint checks.                                                      |
| `npm run typecheck`        | Generate route types and check TypeScript.                                           |
| `npm test`                 | Deterministic career, content and save tests with Node's test runner.                |
| `npm run validate:content` | Focused content shape/reference checks.                                              |
| `npm run test:e2e`         | Desktop/mobile Chromium flows against a production build. Run `npm run build` first. |
| `npm run format`           | Format app/config files and root docs. Earlier docs retain their formatting.         |
| `npm run check`            | Format check, lint, typecheck, unit tests and production build.                      |

For browser tests, install the test browser once:

```sh
npx playwright install chromium
npm run check
npm run test:e2e
```

CI also installs Linux browser dependencies and runs browser checks. `npm ci` can print the existing ESLint-plugin peer-range warnings; see [Next.js's ESLint guidance](https://nextjs.org/docs/app/api-reference/config/eslint). Don't add a legacy-peer-dependency flag to hide them.

## Where to work

| Path                               | Responsibility                                         |
| ---------------------------------- | ------------------------------------------------------ |
| `src/contracts/first-promotion.ts` | Runtime schemas and slice types.                       |
| `src/core/career.ts`               | Pure state machine, scoring, offers and choice order.  |
| `src/content/catalog.ts`           | Rank-aware catalog and shared ID lookup.               |
| `src/content/engineer.ts`          | Six Engineer scenes, Inbox and four curated reviews.   |
| `src/content/junior.ts`            | Thirteen written questions and twelve phrase cards.    |
| `src/persistence/save.ts`          | Validated browser save boundary.                       |
| `src/ui/first-promotion/`          | Playable UI, browser store and pixel-art office scene. |
| `src/app/`                         | Routes, layout and global styling.                     |
| `tests/unit/`, `tests/e2e/`        | Rules/recovery tests and visible browser journeys.     |

Read [implementation status](docs/IMPLEMENTATION_STATUS.md) for Joyce's push review, concrete contracts, integration seams and differences from the broader proposals. The [current handoff](docs/handoffs/ENGINEER_CHAPTER.md) has exact continuation steps. [Verification](docs/verification/ENGINEER.md) separates completed checks from human review still needed.

Sprite exports: `npm run assets:sprites` rebuilds the coarse, 16-color game atlases from the preserved masters. The office supports movement, solid furniture/people/walls, eligible NPC interactions and a scheduled review. [World interactions](docs/FUTURE_WORLD_INTERACTIONS.md) separates this implemented slice from future props and autonomous routines.

## Build together

Preserve the pinned stack, use npm and commit lockfile changes when dependencies change. Read [CONTRIBUTING.md](CONTRIBUTING.md), branch from current `main`, coordinate shared-file changes and open a reviewed PR. Game rules used in the first chapter remain adjustable through an explicit contract/test change. Don't implement every earlier proposal automatically.

## Broader proposals

The full-game documents are design proposals. Their original README-only baseline is historical; it doesn't describe the current source. They don't establish that an AI agent, eight-rank career, provider access or playtest results already exist.

- [Product proposal](docs/PRD.md) and [feature inventory](docs/FEATURES.md)
- [Team/workstream proposals](docs/TEAM_PLAN.md)
- [Game design](docs/GAME_DESIGN.md) and [full-game contract proposal](docs/CONTRACTS.md)
- [AI director proposal](docs/AGENT_SPEC.md)
- [Visual direction](docs/DESIGN_BRIEF.md), [QA/demo](docs/QA_AND_DEMO.md) and [research](docs/RESEARCH.md)

The repository owner still needs to choose a project license. Artwork and the locally bundled Pixelify Sans font are documented in [Credits](CREDITS.md). No remote art or font requests are made at runtime. Independent content review and club playtesting are still needed before making claims about fairness or fun.

Engineer implementation and evidence: [verification](docs/verification/ENGINEER.md), [design contract](docs/verification/ENGINEER_DESIGN.md). Saves stay in the same browser slot; validated published v1–v6 saves migrate read-only to envelope v7 with catalog `career-3`. Earlier Engineer verification records the historical two-chapter build.

## Office progression and next AI phase

Eight coordinated office designs progress from the shared floor to a glass executive suite. All seven working ranks now use their offices, and CEO concludes in the glass suite. Selected-image failures retain the original furnished room. Watering now plays its full 2.6-second cycle. See [office verification](docs/verification/OFFICE_PROGRESSION.md) and [evolving agent ideas](docs/art-direction/AI_EVOLUTION_IDEAS.md); optional live AI is implemented on this branch; see [director behavior](docs/AI_DIRECTOR.md).

Remaining career implementation: [rules, save migration and verification](docs/verification/LATER_CAREER.md). Authored content still needs independent team review for ambiguity and pacing.

## Test a specific level

Open `/test` for the level selector, or `/test/1` through `/test/8` for a direct start. These are clearly marked temporary careers: they never replace your saved progress. Authored previews restart on reload; an accepted AI encounter and its feedback remain stable within that temporary career. Returning to `/play` restores your saved career. `/test/8` previews the CEO ending.

## Priority Board

At an ordinary conversation slot, choose **Open Priority Board**. Arrange four tasks around the stated deadlines and dependencies, then submit the plan. All three constraints earns a Fit and +2 readiness; two earns Awkward and +1; zero or one adds a warning. The board counts as one activity. It does not add phrasebook practice.

There are two authored packets for each of the seven working ranks, alternating across ordinary slots and new attempts. Draft moves save in a normal career; you can cancel without scoring. Preview levels remain temporary and restart on reload. [Gameplay and implementation](docs/PRIORITY_BOARD.md), [verification](docs/verification/PRIORITY_BOARD.md).

## AI intern and managed team

Open Team desk and press **Give Pip the job**. Inspect the actual work, then use a **Teach** button to test one habit or **File handoff** to finish. Habits carry into later jobs only after a successful live comparison. Ada and Ren join as Jules advances; staffing is automatic. A labeled practice mode lets you play the full loop without AI requests. See [runtime guide](docs/AI_INTERN_TEAM_RUNTIME.md), [PRD](docs/AI_INTERN_TEAM_PRD.md) and [verification](docs/verification/TEAM_DESK_SIMPLIFIED.md).
