# Corporate Ladder

You're Jules, the new engineer at Synergia Systems. Read the room, survive the inbox, and work your way to the office with the good view. Knowing when to say “circle back” matters more than knowing what it means.

**[Play the live game](https://corporate-ladder-scope.vercel.app)**

**[Try every feature](https://corporate-ladder-scope.vercel.app/demo)**

**[Jump to a level](https://corporate-ladder-scope.vercel.app/test)**

[How it works: design, architecture and tech stack](docs/ARCHITECTURE.md)

[Five files to show judges](presentation/README.md) · [Presentation study guide](docs/PRESENTATION_STUDY_GUIDE.md) · [Demo script](docs/QA_AND_DEMO.md) · [Documentation index](docs/README.md) · [Where data is stored](docs/DATA_STORAGE.md)

**Adaptive scenarios:** [Adaptive questions](docs/ADAPTIVE_QUESTIONS.md) adds rank-aware
scene generation and checked reply touch-ups, outcome-based reframing, 30 authored challenges and
six advanced phrase cards.

No account or download needed. Your career saves in your browser. Feature demos and level previews use temporary careers, so you can try the later game without changing your progress.

![Jules in the office, choosing a reply in a new phrase scenario](docs/presentation/images/desktop-office.png)

## What you can play

Seven working ranks lead from Junior Engineer to Vice President, followed by a CEO ending. Each promotion changes your office and raises the stakes. A vague answer that was merely awkward on the first floor can become a promise your whole team has to keep.

- **Office conversations:** choose among three replies, see the reaction, and learn why the answer fit or missed the point.
- **38 phrase cards:** discover meanings, useful examples, and ways each phrase can backfire. The current catalog has 167 authored questions across seven working ranks.
- **Inbox Triage:** answer three messages without losing track of who needs what.
- **Meeting Rescue:** make two connected decisions. Your first answer changes the next situation.
- **Priority Board:** put four jobs in order while respecting deadlines and dependencies.
- **An AI intern you can train:** give Pip work, inspect the checks, and spend tokens on five skills. Ada and Ren join as you advance.
- **Optional AI situations:** request a fresh fictional setup for a conversation, with authored answer keys and feedback. Only small, checked reference edits to replies are allowed.
- **A walkable pixel office:** talk to coworkers, find your inbox, and water the plant. It has fewer opinions than the rest of the floor.

Readable text, reduced motion, keyboard controls, save recovery, and a phrasebook are built in. The game has no timed questions or sound.

## Try a feature directly

These links open the actual activity. You don't have to earn a promotion or finish another minigame first. Reloading restarts the demo.

| Try it                                                                                   | What opens                                                                  |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [Office conversation](https://corporate-ladder-scope.vercel.app/demo/conversation)       | A new phrase scenario with three playable replies                           |
| [Inbox Triage](https://corporate-ladder-scope.vercel.app/demo/inbox)                     | The first message in a three-message packet                                 |
| [Meeting Rescue](https://corporate-ladder-scope.vercel.app/demo/meeting)                 | The opening decision of a branching meeting                                 |
| [Priority Board](https://corporate-ladder-scope.vercel.app/demo/priority-board)          | Four tasks ready to reorder                                                 |
| [AI intern](https://corporate-ladder-scope.vercel.app/demo/intern)                       | Pip's desk, with live AI and no-AI practice                                 |
| [Experienced AI crew](https://corporate-ladder-scope.vercel.app/demo/experienced-intern) | A prepared Manager career with three recorded live jobs and one saved habit |
| [AI crew](https://corporate-ladder-scope.vercel.app/demo/team)                           | A job for Pip, Ada and Ren                                                  |
| [VP portfolio decision](https://corporate-ladder-scope.vercel.app/demo/portfolio)        | A choice about which workstream the crew should protect                     |
| [All 38 phrase cards](https://corporate-ladder-scope.vercel.app/demo/phrasebook)         | A sample phrasebook with every card unlocked                                |
| [AI situations](https://corporate-ladder-scope.vercel.app/demo/ai-situations)            | AI mode switched on; choose a conversation to request a scene               |
| [Final promotion review](https://corporate-ladder-scope.vercel.app/demo/review)          | A prepared VP career with the review ready to answer                        |
| [CEO ending](https://corporate-ladder-scope.vercel.app/demo/ceo)                         | The executive office and terminal ending                                    |

Opening a demo makes no AI request. Live AI is optional and shares a limited allowance. If it's unavailable, ordinary conversations and minigames still work, and the intern offers clearly labeled scripted practice.

## Jump to any level

| Level | Start here                                                          |
| ----- | ------------------------------------------------------------------- |
| 1     | [Junior Engineer](https://corporate-ladder-scope.vercel.app/test/1) |
| 2     | [Engineer](https://corporate-ladder-scope.vercel.app/test/2)        |
| 3     | [Senior Engineer](https://corporate-ladder-scope.vercel.app/test/3) |
| 4     | [Team Lead](https://corporate-ladder-scope.vercel.app/test/4)       |
| 5     | [Manager](https://corporate-ladder-scope.vercel.app/test/5)         |
| 6     | [Director](https://corporate-ladder-scope.vercel.app/test/6)        |
| 7     | [Vice President](https://corporate-ladder-scope.vercel.app/test/7)  |
| 8     | [CEO ending](https://corporate-ladder-scope.vercel.app/test/8)      |

A level link starts a temporary career at that rank. The CEO link opens the ending; there isn't another playable chapter above it. [Return to your saved career](https://corporate-ladder-scope.vercel.app/play) when you're done exploring.

## How to play

Click or tap the floor to walk. On a keyboard, focus the room and use **WASD** or the **arrow keys**, then press **E** to interact. You can also use the conversation list beside the room. Number keys **1–3** choose a reply.

A **Fit** earns two readiness points. An **Awkward** answer earns one. A **Misfire** adds a warning. Two warnings demote you one rank; at Junior, they end that career. Your phrasebook and practice history survive a fresh start.

Complete the required activities, then pass the promotion review. Inbox Triage and Meeting Rescue each count as one activity when their whole packet is finished. There's no time limit, so read the situation before picking the reply that sounds most impressive.

![The AI intern's desk, ready for a job](docs/presentation/images/desktop-intern.png)

## Where the AI fits

[See an experienced crew](https://corporate-ladder-scope.vercel.app/demo/experienced-intern):
start as Manager with three recorded live AI jobs and the saved habit “Check the source.”
The notebook opens immediately. Career progress is prepared for the demo, and opening
it makes no AI request.

Pip has five attributes: **Efficiency, Research, Communication, Accuracy, and
Delivery**. Each fully correct office reply earns one training token.
After a job, inspect what went well and what needs work, then spend tokens on the
weak areas. One token buys +1 level, up to level 3. These are game points.

Training applies to the next job. Research expands source access, Efficiency
improves planning and speed, Accuracy adds citation checking, Delivery adds
handoff support, and Communication improves clarification and escalation. An
upgrade does not rewrite an old result or guarantee a perfect next attempt.

Pip is the worker; you're the mentor. Invest in the areas Pip struggled with,
then see how its next job goes. Job reports use actual simulated work checks.

Levels improve the agent's instructions and work aids. Earlier learned habits
carry over into starting levels. The model's weights do not change.

**More** holds the job evidence and training profile used for that attempt.
Upgrading costs game currency and makes no AI request.

**Finish job** completes one activity. Jules can correct outstanding mistakes;
those repairs don't count as Pip's improvement and earn no training tokens.
**Try a guided example** is visible beside the live action. It is scripted and makes no AI requests or training tokens. Real careers spend earned tokens; isolated feature demos include three clearly labeled sample tokens.

Pip is the antenna bot, Ada the terminal, and Ren the capsule. Their animations
follow task state. While a live plan is pending, Pip thinks and the team waits.
**Watch job replay** shows recorded, validated actions with the assigned agent
animating. It supports pause, stepping, and reduced motion, and never changes
points or calls AI.

<details>
<summary>Verified training flow in this branch</summary>

In the local production browser, an untrained live assignment returned 10/17 checks.
After Research level 2 and Efficiency level 1, a different live assignment returned
15/17, including 2/2 checked sources. The original report stayed unchanged. These
are two fictional game assignments, not a controlled claim about general model
improvement. The intervening inbox replies awarded tokens through normal gameplay.

[Demo instructions and verification](docs/verification/PIP_TRAINING.md).

</details>

## A short presentation route

Start with [one conversation](https://corporate-ladder-scope.vercel.app/demo/conversation), show [Pip's desk](https://corporate-ladder-scope.vercel.app/demo/intern), and try [Priority Board](https://corporate-ladder-scope.vercel.app/demo/priority-board). Finish with [the VP decision](https://corporate-ladder-scope.vercel.app/demo/portfolio) or [the CEO office](https://corporate-ladder-scope.vercel.app/demo/ceo). The [demo hub](https://corporate-ladder-scope.vercel.app/demo) keeps all of those links together.

## Run it locally

Use **Node.js 24** and **npm 11**.

```sh
git clone https://github.com/mihirduvedi/Hannaconnda.git
cd Hannaconnda
npm ci
npm run dev
```

Open the local URL printed in your terminal. Written conversations, minigames and intern practice work without provider credentials. [Development instructions](docs/DEVELOPMENT.md) cover tests, the code layout, and optional live AI setup.

## Project notes

Built with Next.js, React and TypeScript, with Groq for optional AI requests, Upstash for shared public usage limits, and Vercel for hosting. Progress stays in browser storage; there's no account system or cloud save.

[Current implementation status](docs/IMPLEMENTATION_STATUS.md), [presentation guide](docs/QA_AND_DEMO.md), [deployment operations](docs/PUBLIC_DEPLOYMENT.md), and [art and font credits](CREDITS.md) are in the repository. Earlier design documents are preserved as planning history. Independent content review and playtesting remain open; the game doesn't claim proven educational results. The repository owner has not yet selected a project license.
