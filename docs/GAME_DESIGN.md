# Game design and content guide

> This is a historical design proposal. The full career and optional AI features are now live. See [current implementation status](IMPLEMENTATION_STATUS.md) and [development instructions](DEVELOPMENT.md) for shipped behavior and runtime contracts. Historical targets below are not a completion checklist.

This document defines the proposed rules for Corporate Ladder. Read it with the [PRD](PRD.md) and [Contracts](CONTRACTS.md). Numbers are initial balance settings to test, not measured difficulty.

## 1. What should make it fun

The office should remember you. A coworker you told to “hold their horses” might arrive at the next meeting with a tiny toy horse. A manager can congratulate you for taking ownership of a spreadsheet that nobody can open. The player should want to see the next reaction, even after choosing badly.

Every scene needs a small situation, an observable cue, three plausible replies, and a payoff. Early distractors can be ridiculous. Later choices should all sound professionally plausible, with context deciding which one works. Don't make every good answer the longest or most polite option. Shuffle display order with a saved seed.

Give players two encounter cards to choose from. A card reveals the coworker and topic, such as “Mara needs a launch update” or “Dev has a meeting about the meeting.” It doesn't show the phrase being tested. A rank attempt includes one mini-game and the required number of career outcomes. Avoid filler tasks, walking between conversations, and mandatory timers.

Recurring story flags create callbacks, not sprawling branches. Each NPC has one small three-beat arc across the career: introduction, complication, payoff. Authored callbacks may use `lastPhraseId` or one of the approved flags, but clues needed for grading must appear in the current scene.

## 2. Career rules

Ranks are a comic career ladder, not a statement about real engineering promotion paths.

| Rank | Title | Regular outcomes per attempt N | Readiness needed T, out of 2N | Review questions Q | Review points needed R | Challenge band |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Junior Engineer | 3 | 4 / 6 | 2 | 3 / 4 | 1 |
| 2 | Engineer | 4 | 6 / 8 | 2 | 3 / 4 | 1–2 |
| 3 | Senior Engineer | 4 | 7 / 8 | 2 | 4 / 4 | 2 |
| 4 | Team Lead | 5 | 8 / 10 | 2 | 4 / 4 | 2–3 |
| 5 | Manager | 5 | 9 / 10 | 3 | 5 / 6 | 3 |
| 6 | Director | 6 | 10 / 12 | 3 | 5 / 6 | 3–4 |
| 7 | Vice President | 7 | 13 / 14 | 3 | 6 / 6 | 4 |
| 8 | CEO | Terminal ending | Not applicable | None | None | None |

An **ordinary encounter** has one graded reply. A **mini-game packet** has several replies but produces one regular outcome. The table counts regular outcomes, not individual button presses. Reviews are separate and never add readiness points.

### Grades and warnings

- **2, Fit:** the response addresses the need and suits the audience.
- **1, Awkward:** understandable but incomplete, evasive, or poorly timed.
- **0, Misfire:** misses the situation, contradicts the need, or insults/threatens the listener.

For a regular outcome, add its grade to readiness and increment the completed-outcome count. Grade 0 also adds one warning. At two warnings, immediately demote one rank; at rank 1, fire the player. Resolve that consequence before considering readiness or review eligibility.

Promotion and demotion both start a new attempt with readiness 0, completed outcomes 0, warnings 0, no pending encounter, and a new attempt ID. Demotion cannot go below rank 1. A mini-game or review that was in progress is discarded on a career transition. Phrasebook, mastery, settings and historical recap data survive.

If N outcomes finish with readiness below T and fewer than two warnings, the player stays at the same rank and starts another attempt. Reset readiness/completed count and mini-game schedule, preserve warnings, show targeted practice advice, and select new packets. There is no arbitrary cooldown or forced replay of the same encounter.

If N outcomes finish with readiness at least T, unlock the promotion review. Freeze readiness and present Q unseen curated questions. Sum their grades. If the total is at least R, advance one rank, ending the game at rank 8. Otherwise add **one** warning for the failed review and start another attempt at the same rank, or demote/fire if the warning count reaches two. Individual review question misfires don't separately add warnings.

A single wrong ordinary answer never fires a new player. At rank 7, six Fits and one Awkward reach readiness 13, but promotion still requires three Fits in the final review. The agent cannot change N, T, Q or R.

### Example traces

- Rank 1 grades `2, 1, 1` reach readiness 4 with zero warnings. Review `2, 1` promotes to rank 2.
- Rank 1 grades `0, 2, 0` fire immediately on the third outcome. No review is offered despite reaching the attempt length.
- Rank 2 grades `0, 2, 2, 2` reach readiness 6 with one warning. Review `1, 1` fails, adds the second warning, and demotes to rank 1.
- Rank 3 grades `1, 2, 2, 1` reach readiness 6, below target 7. Begin another rank 3 attempt with zero warnings and fresh encounters.
- While review is pending or feedback is displayed, a repeated submit cannot apply a second result.

### Recovery after firing

Show a short exit interview and the phrases learned. “Try another company” begins a new rank 1 career with a new career ID, preserving phrasebook/mastery/settings. Reset recent encounter history, director critique memory, run recap counters and career warnings. A player can also return to title. “Clear Save” is a different confirmed action that erases learning too.

## 3. Mini-games

Both mini-games use three-choice questions and the existing grading/feedback components. Their variety comes from presentation and a small change in task, so they don't need separate physics, inventory, drag-and-drop, or timing systems.

### Inbox Triage

An email client contains three short fictional messages. Choose one of three reply chips for each message. The messages test different needs, for example asking for a decision, deferring until data arrives, and taking responsibility for a missed task. Reveal a short reply animation and show a combined debrief after message three.

Each item has grade 0–2. Sum S from 0–6 and convert once: S ≤ 2 gives career grade 0; S of 3–4 gives grade 1; S ≥ 5 gives grade 2. Each item updates phrase mastery, but only the aggregate updates readiness/warnings. No per-item career penalty. Save after each selection. No required timer. A cosmetic inbox notification can animate without changing scores.

M1 needs one packet. M2 needs two reviewed packets per challenge band, eight total. Each packet has three messages and nine authored replies. Eligible at every rank. Use an unseen packet first; after exhausting a band's packets, rotate in fixed seeded order without immediate repeat.

### Meeting Rescue

A meeting starts to unravel. Make an opening reply, then respond to the consequence. Example: the team is proposing a new tracking tool. You can propose reusing the existing one, ask what problem it solves, or dismiss the presenter. The second beat acknowledges the exact first reply before asking you to address the remaining issue.

Each first choice has one second-beat node, so the structure has one opening and three possible follow-ups. No deeper branch. Each beat scores 0–2. Sum S from 0–4: S ≤ 1 gives career grade 0; S of 2–3 gives grade 1; S = 4 gives grade 2. Update mastery per reply; commit one career outcome after beat two. Every branch must remain finishable, even after a misfire.

M2 needs one packet per band 2–4, three total. Eligible starting at rank 3. No timer. A meeting clock is decorative and pauses with the game.

### Scheduling

Exactly one mini-game replaces the second regular outcome of every attempt. Ranks 1–2 always use Inbox Triage. At ranks 3–7, odd attempt numbers use Meeting Rescue and even attempt numbers use Inbox Triage. An attempt number is local to the current rank and resets to 1 on promotion or demotion. All other regular outcomes are ordinary dialogue. A review never contains a mini-game. This bounds implementation and prevents the director from forgetting variety.

## 4. Difficulty and mastery

| Band | Situation design | Example distinction |
| --- | --- | --- |
| 1 | One clear need, explicit cue, clearly different reply intents | Starting work versus postponing it. |
| 2 | Similar meanings, visible audience preference | Offering a useful caution versus dismissing a teammate. |
| 3 | Two constraints, less direct cue, stakeholder consequences | Reusing a tool while acknowledging a real gap. |
| 4 | Conflicting priorities and diplomatic phrasing, still one defensible best reply | Discussing uncertainty without dodging an executive decision. |

Use four skill IDs: `meaning`, `timing`, `audience`, `accountability`. Every reply item has exactly one primary skill and one phrase ID for mastery. A plain-language choice can have a null phrase ID; it still updates its skill. Begin each skill/phrase estimate with alpha=1, beta=1. For grade g, set alpha += g/2 and beta += 1-g/2. Estimated mastery is alpha/(alpha+beta). These are heuristic game estimates, not calibrated assessments of a person's ability.

Count each skill in the last 12 item replies. If any skill has fewer than three such items, choose the lowest-estimated skill among those; otherwise choose the lowest across all four. Break equal estimates by the stable skill order above. Use the highest legal rank band only when that skill estimate is at least 0.70 with at least four observations; otherwise use the lowest legal band. With one legal band, retain the band and vary clue explicitness within approved blueprint options. Never hide a required clue to make a scene harder.

At most one in five ordinary encounters can focus on a new phrase when the last five item grades average below 1.0; prioritize familiar phrases with clearer context. Otherwise alternate familiar and new phrases when eligible content exists. A shortage returns the next reviewed compatible blueprint and records `catalog_limited`. User-selected encounter cards can choose between two skills when the catalog permits, but both must stay in the legal band. [Agent Spec](AGENT_SPEC.md) defines the selection tie-breaks and trace.

## 5. Cast and narrative boundaries

The player is a newcomer at **Synergia Systems**, a fictional company. The default protagonist is Jules, with a warm, slightly overwhelmed voice. Use an original small portrait; optional local name editing doesn't change mechanics. No avatar editor is required.

| NPC ID | Role and personality | Visible cue example | Recurring arc |
| --- | --- | --- | --- |
| `mara` | Engineering manager, impatient with vague updates | “I need a decision before lunch.” | A simple status report becomes a launch decision, then a board update. |
| `dev` | Friendly engineer who loves unnecessary process | “I made a spreadsheet for the spreadsheet.” | A tiny tool project becomes a department ritual; player can gently simplify it. |
| `jo` | Operations partner, literal and practical | “Tell me what happens next.” | An office move, a launch snag, and a payoff about who actually kept things running. |
| `pat` | Senior executive with an alarming number of metaphors | “Which of these goals should win?” | A vague north star becomes a concrete tradeoff and a final executive handoff. |
| `robin` | Peer who becomes a trusted colleague | “Can you back me up without throwing anyone under the bus?” | First-day ally, difficult cross-team moment, CEO ending callback. |

Design a varied cast. Humor targets office habits, empty process, and bad metaphors. Race and gender don't determine personality, competence, phrase preferences, access, or outcomes. Public copy calls the mechanic corporate lingo, idioms, or office humor. Threat-like phrases can appear as deliberately poor choices with clear feedback, never as advice for real workplace conduct.

Approved story flags: `met_robin`, `helped_dev_simplify`, `owned_launch_mistake`, `asked_for_clear_goal`, `supported_robin`. A blueprint may set at most one flag when a named choice is committed. Flags are booleans; absence means false. They affect callbacks and recap copy, never career thresholds or hidden answer keys. Keep one alternate callback line plus the default line per flag.

## 6. Phrase catalog and writing rules

A phrase card contains ID, exact text, plain meaning, skill tags, first eligible band, a fit example, a misuse example, and a tone note. Phrase text is immutable within a content version. Expand contractions only when the actual line calls for it.

Seed catalog, 32 phrase cards:

| ID | Phrase | Meaning / caution |
| --- | --- | --- |
| `ball_rolling` | Let's get the ball rolling. | Begin work; evasive if the request was to fix a specific blocker. |
| `circle_back` | Let's circle back. | Return later; needs a reason and a next step. |
| `thin_ice` | You're on thin ice, pal. | A warning; usually hostile from a peer. |
| `wrong_tree` | You're barking up the wrong tree. | Looking in the wrong place; can dismiss a valid concern. |
| `nice_guy` | No more Mr. Nice Guy. | Threatening a tougher stance; generally a social misfire. |
| `devils_advocate` | I hate to play the devil's advocate, but… | Test a position; follow with a concrete concern. |
| `dead_horse` | Not to beat a dead horse… | Revisiting a settled point; can be insensitive or tedious. |
| `load_guy` | Get a load of this guy. | Ridicule; poor professional response. |
| `ducks` | Get your ducks in a row. | Organize prerequisites before acting. |
| `chickens` | Don't count your chickens before they hatch. | Don't assume an uncertain result. |
| `news_flash` | News flash, buddy. | Sarcastic correction; usually condescending. |
| `pete` | For Pete's sake! | Frustration; not a plan or explanation. |
| `crying` | For cryin' out loud! | Frustration; can make a tense exchange worse. |
| `louise` | Jeez Louise! | Comic exasperation; audience matters. |
| `plate` | Step up to the plate. | Take responsibility; avoid shifting blame. |
| `horses` | Hold your horses. | Slow down; needs a justified reason. |
| `road` | Hit the road, dude. | Leave; dismissive at work. |
| `rodeo` | This ain't my first rodeo. | Experience; sounds defensive when evidence is needed. |
| `scooch` | Just gonna scooch right past ya! | Friendly physical-space phrase; useless in a strategy debate. |
| `oughta` | Why, I oughta… | Comic implied threat; a deliberate bad option. |
| `listen_pal` | Listen here, pal. | Confrontational opening. |
| `wheel` | Let's not reinvent the wheel. | Reuse a sound solution; don't ignore a genuine new need. |
| `north_star` | This is our north star. | A guiding objective; must name a useful objective. |
| `water` | We're dead in the water. | Blocked; explain what would unblock work. |
| `drop_ball` | I dropped the ball. | Own a mistake; follow with a repair. |
| `growing_pains` | We're having growing pains. | Scaling friction; can excuse a preventable problem. |
| `touch_base` | Let's touch base. | Brief coordination; specify what about. |
| `low_fruit` | Let's start with the low-hanging fruit. | Start with easy gains; may miss urgent priorities. |
| `bandwidth` | I don't have the bandwidth. | Capacity limit; be clear about what can move. |
| `take_offline` | Let's take this offline. | Move a side discussion; can suppress an important objection. |
| `move_needle` | Will this move the needle? | Ask about meaningful impact; identify the actual measure. |
| `boil_ocean` | Let's not boil the ocean. | Narrow scope; don't use it to dismiss essential work. |

Some phrases are best used as distractors, not “advanced” language. The journal should say when a phrase tends to sound hostile. A phrase's longer or more obscure wording doesn't make it higher level.

### Three specimen scenes

**Junior, getting started.** Dev says, “We have the requirements and everyone's here. What should we do first?” Cue: no missing approvals or blockers. Choices: “Let's get the ball rolling” (2), “Let's circle back after we've started” (1, unnecessary delay language), “Hold your horses, this ain't my first rodeo” (0, dismissive). Reaction to Fit: “Great. I'll stop scheduling kickoff meetings for the kickoff.” Primary skill: meaning.

**Manager, uncertainty.** Jo says, “The pilot went well, but the client hasn't approved expansion. Can we announce the full rollout?” Choices: “Let's not count our chickens before they hatch. Get approval first” (2), “Let's get our ducks in a row by drafting an announcement, but don't send it yet” (1, useful preparation without answering the approval question directly), “News flash, buddy, it's already a success” (0). Primary skill: timing. Reviewers must confirm the partial answer remains meaningfully weaker; if they disagree, rewrite it.

**VP, competing goals.** Pat says, “We can launch Friday with a known reporting gap, or delay a week to meet the accuracy commitment we gave the client. Which goal should guide us?” Choices: “Our north star is that accuracy commitment. Delay, tell the client why, and give a firm date” (2), “Let's take this offline and see what people think” (1, defers the decision without a plan), “Let's not reinvent the wheel; launch as usual” (0, ignores the actual tradeoff). Primary skill: accountability.

These are design examples, not a complete reviewed production catalog. Transfer them into typed fixtures during M0 and have two teammates independently grade them before inclusion.

## 7. Content production targets

For M1: six reviewed ordinary blueprints in band 1, four separate review questions, one Inbox packet, two NPC portraits and one room. Every blueprint includes one authored fallback scene.

For M2: 12 ordinary blueprints per band, 48 total; eight review questions per band, 32 total; eight Inbox packets; three Meeting packets; 32 phrase cards; five NPC arcs with at least one payoff each. Review questions must use a separate pool from practice. Within a review sample without replacement. Across reviews exhaust unseen items before seeded rotation. The smallest pool still supports the longest review.

An ordinary blueprint has three fixed choices with one grade 2, one grade 1, and one grade 0. Mini-game and review items follow the same grading distribution. Each blueprint declares NPCs, bands, primary skill, phrase IDs, required facts, visible cue constraints, forbidden context changes, reactions per choice and optional callback flag. A generated variant must keep these semantics intact.

Two content reviewers independently choose the best reply. Disagreement blocks the scene until revised. Add enough specificity to make one option clearly strongest, but allow the partial reply to sound like something a real person might say. Every feedback line should identify what the response did in this situation. “That was unprofessional” alone isn't useful feedback.
