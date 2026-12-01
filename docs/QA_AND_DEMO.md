# Presentation and demo guide

The public game is [here](https://corporate-ladder-scope.vercel.app).
Keep [the demo shelf](https://corporate-ladder-scope.vercel.app/demo) open before
presenting. Every feature link starts a temporary career and leaves the normal
save alone. You can refresh to restart that activity.

## A three-minute route

| Time | Open | Show or say |
| --- | --- | --- |
| 0:00–0:35 | [Conversation](https://corporate-ladder-scope.vercel.app/demo/conversation) | “You’re learning when office language fits.” Choose a reply and show the reaction. |
| 0:35–0:55 | [Phrasebook](https://corporate-ladder-scope.vercel.app/demo/phrasebook) | Show a meaning, useful example and misuse. This sample book has all 32 cards unlocked. |
| 0:55–1:55 | [Intern](https://corporate-ladder-scope.vercel.app/demo/intern) | Give Pip a job. The AI chooses tools; the game checks the result. Teach a habit if a matching mistake appears. |
| 1:55–2:25 | [Priority Board](https://corporate-ladder-scope.vercel.app/demo/priority-board) | Move a job and explain why the order changes whether the plan works. |
| 2:25–3:00 | [VP decision](https://corporate-ladder-scope.vercel.app/demo/portfolio), then [CEO](https://corporate-ladder-scope.vercel.app/demo/ceo) | Show responsibility growing with rank and finish in the executive office. |

For a longer presentation, add [Inbox Triage](https://corporate-ladder-scope.vercel.app/demo/inbox)
or [Meeting Rescue](https://corporate-ladder-scope.vercel.app/demo/meeting).
[The final promotion review](https://corporate-ladder-scope.vercel.app/demo/review)
starts ready to answer. All [level links](https://corporate-ladder-scope.vercel.app/test)
remain available too.

To skip straight to a crew with history, open the
[experienced intern demo](https://corporate-ladder-scope.vercel.app/demo/experienced-intern).
It starts at Manager with three recorded live jobs, one accepted source-checking
habit and an open notebook. The career progression is prepared; the live results
and comparison are recordings, not newly generated work. Reloading restores that
starting point.

## Explain the AI plainly

“Pip does the work. I spot a mistake and teach a habit. The game compares fresh
attempts with and without that instruction. If it helps on a new job without
hurting the other scores, the agent keeps it for future jobs.”

The original handoff score is shown separately from the comparison. “Same job
(rerun)” is a fresh attempt, not a relabeling of the initial score. Retaining a
habit changes saved instructions; it doesn't retrain model weights. The crew is
controlled by one bounded AI program with named colleagues and specialties.

The optional situation generator is separate. It writes a new fictional setup
for a conversation, while the replies, correct-answer checks and career rules
stay under application control.

## Rehearse the live and fallback paths

- Use the actual presentation laptop, browser and network for one rehearsal.
- Avoid repeatedly testing live jobs before going on stage. The public service
  shares rate limits and has a per-guest allowance; page reloads don't reset them.
- A good first handoff may leave nothing to teach. A lesson can tie or fail. Show
  that result rather than implying success was guaranteed.
- If AI is unavailable, choose **Try without live AI** and **Play a practice job
  (no AI)**. Say that its actions and comparison are scripted.
- Keep the [recorded public result](verification/images/production-intern/live-lesson.jpg)
  available as a screenshot of a prior run, labeled November 30, 2026. It isn't
  a video or a substitute for a successful live request.
- Confirm the actual rubric accepts instruction-memory evolution and check its
  rules on generated assets. No official competition rubric has been supplied.

## Evidence and remaining review

The release and update checks are linked from [implementation status](IMPLEMENTATION_STATUS.md).
Automated tests, a live provider result, and an independent playtest establish
different things. Don't claim five playtesters, measured learning gains, or broad
model improvement without those observations.

The [original QA plan](history/QA_AND_DEMO_ORIGINAL_PLAN.md) remains in history.
Its planned gates are not a record that every gate has passed.
