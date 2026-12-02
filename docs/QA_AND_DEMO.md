# Presentation and demo guide

Open [the demo shelf](https://corporate-ladder-scope.vercel.app/demo) before presenting. Each feature opens a temporary career; refreshing restarts it without changing normal progress. Opening a demo alone makes no AI call. The current game has 38 phrase cards and 167 authored questions.

Read the [study guide](PRESENTATION_STUDY_GUIDE.md) for technical explanations and [data storage](DATA_STORAGE.md) for local versus server data.

## A three-minute route

| Time | Open | Show or say |
| --- | --- | --- |
| 0:00–0:35 | [Conversation](https://corporate-ladder-scope.vercel.app/demo/conversation) | “You learn when office language fits the situation.” Choose a reply, then show the reaction and explanation. |
| 0:35–0:55 | [Phrasebook](https://corporate-ladder-scope.vercel.app/demo/phrasebook) | Show a meaning, fitting use and common mistake. The sample book unlocks all 38 cards. |
| 0:55–1:55 | [Pip](https://corporate-ladder-scope.vercel.app/demo/intern) | Run the guided example for a predictable scripted report, identify a failed check and spend a sample token on a relevant attribute. Explain that live AI uses the separate Send Pip to work action. |
| 1:55–2:25 | [Priority Board](https://corporate-ladder-scope.vercel.app/demo/priority-board) | Move a task and explain how duration, deadlines and prerequisites affect the plan. |
| 2:25–3:00 | [VP decision](https://corporate-ladder-scope.vercel.app/demo/portfolio), then [CEO](https://corporate-ladder-scope.vercel.app/demo/ceo) | Show a portfolio choice and how responsibility grows with rank; finish in the executive office. |

For a live-AI-focused judging session, use **Send Pip to work →** in the intern slot and allow extra time. Generation can fail or hit shared quotas. Do not promise a particular score. The guided path is labeled scripted and must be described that way.

The [Inbox](https://corporate-ladder-scope.vercel.app/demo/inbox), [Meeting](https://corporate-ladder-scope.vercel.app/demo/meeting), [AI situation](https://corporate-ladder-scope.vercel.app/demo/ai-situations) and [review](https://corporate-ladder-scope.vercel.app/demo/review) routes extend the walkthrough. The [level selector](https://corporate-ladder-scope.vercel.app/test) opens all eight rank settings.

## Explain Pip accurately

“Correct office answers earn training tokens. I give Pip a job, inspect the checks, then choose which skill to improve. The next job uses those instructions and work tools. The model plans the work; our code executes the simulated actions and checks the result.”

The five attributes are Efficiency, Research, Communication, Accuracy and Delivery. A new intern starts at zero. One token buys +1, capped at 3. The isolated demos include three labeled sample tokens. Live requests use provider text tokens and quota separately; game currency does not purchase API credit.

Training after a report applies to later jobs. Pip's original score stays unchanged; Jules's corrections are shown separately. **Watch job replay** replays validated operations rather than live model thoughts. Pip, Ada and Ren are characters managed by one bounded controller, not three separately running models.

The old Teach/star loop remains in legacy saved evidence. Do not make it the main current walkthrough. The [experienced-crew demo](https://corporate-ladder-scope.vercel.app/demo/experienced-intern) opens recorded live jobs and a historical accepted habit. Label these as recordings with prepared career progress, not a fresh live run.

## Rehearsal and honest claims

Use the actual presentation laptop and network. Confirm the browser can open the public page, the demo hub, an ordinary reply, a guided job, training and a board submission. Keep the guided path available when the provider is slow or unavailable. Avoid repeatedly consuming the shared live allowance before judging.

Explain that progress is local to this browser. A live request sends fictional game state to the server for validation, then a restricted projection to Groq. Redis holds limits and temporary results, not cloud careers. Provider credentials remain server-side.

Show the earlier [public result](verification/images/production-intern/live-lesson.jpg) only as a labeled recording from November 30, 2026. It is evidence for that prior habit-system build, not the current token UI or a new live result.

The project has no supplied judging rubric, independent measured learning outcomes or general model-improvement study. Do not claim fine-tuning, weight changes, guaranteed AI success, real email integration, three independent LLM agents or cloud-save synchronization. The owner still needs to check the actual competition's eligibility, licensing and AI-assisted-asset disclosure requirements. See [credits](../CREDITS.md) and [readiness record](verification/PRESENTATION_READINESS.md).
