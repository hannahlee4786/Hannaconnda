# Five files for the presentation

These are annotated copies of real source files, numbered in demo order. Open them directly in your editor. Each starts with **PURPOSE**, **SHOW** and **SAY** comments. Use editor search to jump to the named functions; there is no need to explain every line.

| Order | Open                                                           | Point to demonstrate                                                                      |
| ----- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1     | [Pip's screen](01-pip-screen.tsx)                              | The visible assignment/report/training loop and the `train()` button handler              |
| 2     | [Pip's training](02-pip-training.ts)                           | How attribute levels become instructions, unlocked routines and concrete upgrade benefits |
| 3     | [Pip's AI controller](03-pip-ai-controller.ts)                 | Model preparation, actual receipts and the remaining-work call                            |
| 4     | [Pip's tools and evaluation](04-pip-tools-and-evaluation.ts)   | How reads/work/reports execute and how the game checks them independently                 |
| 5     | [Gameplay and token rewards](05-gameplay-and-token-rewards.ts) | Correct replies earn tokens; purchases check balance/caps; new jobs freeze their training |

## A short walkthrough

Start with the playable [intern demo](https://corporate-ladder-scope.vercel.app/demo/intern). Show a guided report and buy an upgrade with the labeled sample tokens. Explain that the guided example is scripted; the separate live action requests AI.

Open file 1 to connect the UI to the training handler, file 2 for the upgrade policy, file 3 for the model's bounded workflow and file 4 for independent evaluation. Finish with file 5 to show how ordinary gameplay earns the currency. Give files 3 and 4 the most time.

All five files keep the original implementation beneath the introductory comment. They include legacy compatibility branches: focus on current attribute training and the assignment branch, rather than the earlier lesson-comparison flow.

## Keeping these copies current

```sh
npm run presentation:refresh
npm run presentation:check
```

Refresh replaces these five copies from `src/`. Edit the originals when changing the game. The copies retain original import paths for reading, so they are excluded from the app's TypeScript, ESLint and formatting inputs. Their contents are checked separately against the originals during `npm run check`.

For the fuller explanation, use the [study guide](../docs/PRESENTATION_STUDY_GUIDE.md), [code map](../docs/CODE_DEMO.md) and [data storage guide](../docs/DATA_STORAGE.md). Never open private environment files during a public demo.
