# Development

The public introduction and playable links are in [README](../README.md).
Use Node 24 and npm 11, as pinned by `.nvmrc` and `package.json`.

```sh
npm ci
npm run dev
```

The development server normally uses port 3000. If that port is busy, use the URL
printed in the terminal. The existing local review server may use port 3200.

## Checks

```sh
npm run check
npx playwright install chromium
npm run test:e2e
npm run test:project -- --workers=4
npm run validate:content
npm run docs:check
npm run presentation:refresh
npm run presentation:check
```

`check` runs formatting, ESLint, TypeScript, unit tests, tracked documentation links/current catalog counts and a production build.
The extended `test:project` suite checks every authored reply branch, all board
packets and two fresh Junior-to-CEO careers. See the
[playthrough record](verification/PROJECT_PLAYTHROUGH.md) for coverage.
Browser tests use port 3100 and force live AI off. Don't build `.next` while the
production browser suite is using it. Live provider checks are separate, explicit
operations; they don't belong in routine tests.

## Source map

| Path | Responsibility |
| --- | --- |
| `src/core/career.ts` | Career transitions and exactly-once scoring |
| `src/core/world.ts` | Movement, collision, cast and office scheduling |
| `src/core/demo.ts` | Valid temporary starting states for direct feature demos |
| `src/content/catalog.ts` | Current question and phrase index |
| `src/content/phrase-expansion.ts` | Thirteen added phrase cards and their twenty-six situations |
| `src/content/advanced-lingo.ts`, `src/content/challenges.ts` | Advanced phrases and authored rank challenges |
| `src/director/adaptation.ts` | Rank, outcome and misconception-based scene framing |
| `src/content/demos.ts` | Public demo IDs, titles and explanations |
| `src/team/` | Agent tools, tasks, five-attribute training, checks and legacy habits |
| `src/server/` | Provider access, sessions, bot checks and shared quotas |
| `src/persistence/` | Browser save admission and historical migrations |
| `src/ui/first-promotion/` | Actual game, office, board and intern interfaces |
| `src/app/demo/` | Public feature shelf and direct demo routes |
| `tests/unit/`, `tests/e2e/` | Rule, failure, save and browser checks |

## Content changes

Keep historical question IDs, choices and grade keys stable. New phrases need a
meaning, a fitting use, a misuse example, and playable questions that actually use
them. Every question needs a visible clue, three distinct grades, a reaction and
an explanation. The added deck extends the current catalog without rewriting old
IDs or changing the browser storage key. Frozen historical schemas stay frozen.

A phrase card alone doesn't make practice less repetitive. Add its questions to
rank pools, exercise phrase discovery, and check the provider can still validate
new scene contexts against the fixed choices.

## Demos and saves

`/demo` lists feature demos. `/demo/[feature]` uses real reducer transitions and
opens an isolated temporary career. The phrasebook demo unlocks all cards only in
that sample career. AI demos wait for a player action before making a request.
`/test/1`–`/test/8` start at the chosen rank. `/play` restores normal saved progress.

Normal careers save after accepted actions. Unsupported or corrupt saves are
preserved until the player chooses recovery. Demo settings also stay temporary;
returning to normal play restores the saved career and settings.

## Optional live AI

Use ignored local environment files. Never put credentials in `NEXT_PUBLIC_`
variables, screenshots, fixtures or Git. Authored play needs no key. See
[Groq setup](GROQ.md), [intern runtime](AI_INTERN_TEAM_RUNTIME.md) and
[public deployment](PUBLIC_DEPLOYMENT.md). Public live AI requires the existing
signed-guest, BotID and shared-budget paths. Don't reset the quota namespace or
substitute a filesystem ledger on a public host.

Production follows `main`. Keep the prior deployment available for rollback and
preserve the v9 reader and supported v1–v8 migrations. A provider timeout or rate limit must offer an honest
fallback without changing points or pretending a live call succeeded.
