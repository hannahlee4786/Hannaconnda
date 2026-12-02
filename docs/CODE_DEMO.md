# Code walkthrough for judging

Open the [five annotated presentation copies](../presentation/README.md) to follow this walkthrough without hunting through source folders.

Show the playable outcome first, then follow one training purchase and one checked assignment. Keep the walkthrough to a few functions instead of scrolling through entire files.

| Order | File / function | What it demonstrates |
| --- | --- | --- |
| 1 | [`team-desk.tsx`](../src/ui/first-promotion/team-desk.tsx), `train()` and the job-report section | Player controls, training purchase dispatch and original check results |
| 2 | [`attributes.ts`](../src/team/attributes.ts), `attributePolicy()`, `attributeLessons()`, `attributeLevels()` | Wallet-derived levels, concrete instructions and unlocked routines |
| 3 | [`server/team.ts`](../src/server/team.ts), `directTeam()` assignment branch | Preparation call, execution receipts, then remaining work chosen from observations |
| 4 | [`simulation.ts`](../src/team/simulation.ts), `execute()` | Actual simulated action execution and independent source/owner/dependency/deadline/handoff checks |
| 5 | [`career.ts`](../src/core/career.ts), `team-upgrade` and reply branches | Balance and level-cap guards, frozen job profiles, token reward on a fully correct reply and exactly-once transitions |

## Show that upgrades change behavior

In `attributes.ts`, point to the Research instructions and source-access unlock. In `server/team.ts`, show how the frozen attributes enter the provider packet. In `simulation.ts`, show the `read` branch enforcing source access, the `report` branch using read-source evidence when Accuracy is at least 2, and the `work` branch calculating time from Efficiency. These demonstrate instruction changes and actual tool assistance, not a new model checkpoint.

The next job receives the upgraded profile. A completed job is not rescored under new attributes. Its original checks and replay remain evidence of what actually happened on that attempt.

## Follow-up questions

| Topic | Code |
| --- | --- |
| Adaptive practice | [`practice.ts`](../src/director/practice.ts), `practicePriority()`, `practiceOffers()`, `observeReply()`; [`adaptation.ts`](../src/director/adaptation.ts), `adaptationPlan()` |
| AI scene generation and review | [`server/director.ts`](../src/server/director.ts), plus [`reply-policy.ts`](../src/director/reply-policy.ts) |
| Public request protection | [`team route`](../src/app/api/team/route.ts), [`public-access.ts`](../src/server/public-access.ts), [`redis.ts`](../src/server/redis.ts) |
| Local save read/write/migration | [`save.ts`](../src/persistence/save.ts), `readSave()`, `writeSave()` and `SAVE_KEY`; [`current schema`](../src/contracts/first-promotion.ts) |
| Rank thresholds | [`ranks.ts`](../src/content/ranks.ts) |
| Authored content | [`catalog.ts`](../src/content/catalog.ts), its phrase/challenge imports and [`priority-board.ts`](../src/content/priority-board.ts) |
| Deterministic planning checks | [`core/priority-board.ts`](../src/core/priority-board.ts), `evaluatePlan()` |
| Demo isolation | [`core/demo.ts`](../src/core/demo.ts), `createDemo()` |
| Robot animations | [`agent-crew.tsx`](../src/ui/first-promotion/agent-crew.tsx), [`agent-bot.tsx`](../src/ui/first-promotion/agent-bot.tsx), [`team/presentation.ts`](../src/team/presentation.ts) |
| Regression evidence | [`team unit tests`](../tests/unit/team.test.ts), [`team browser tests`](../tests/e2e/team.spec.ts), [`scenario browser tests`](../tests/e2e/scenario-copy.spec.ts) |

Avoid opening private environment files, provider consoles or raw secret configuration. Explain the configuration names from `.env.example` if asked. The stable folder name `first-promotion` now contains the whole game's UI; it does not mean only the first chapter works.

Use the [study guide](PRESENTATION_STUDY_GUIDE.md) for explanations and [demo script](QA_AND_DEMO.md) for timing.
