# Handoff: Corporate Ladder Priority Board

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

> Generated from a prior conversation. Treat this as established context, verify mutable runtime/Git state, and begin the immediate next action without asking the user to repeat the task.

## Continuation Brief

- **Original task:** After completing and pushing the Groq director, the user requested the next major feature, suggesting more minigames or variety, and explicitly invoked `$churn`.
- **Desired outcome:** A substantial, complete local gameplay addition integrated into the actual career, with persistence, authoritative scoring, accessible UI, regression coverage and evidence.
- **Why it matters:** The original activities rely on picking written replies. Priority Board introduces planning work: arrange four requests around explicit deadlines and dependencies, then inspect consequences.
- **Current phase:** Feature implemented; final verification results are recorded below and in `docs/verification/PRIORITY_BOARD.md`.
- **Scope:** Fourteen authored packets (two per working rank), draft reordering/cancel, atomic submission, existing readiness/warning/progression rules, v7 saves and v1–v6 migration, UI and tests.
- **Out of scope:** New AI calls, public deployment, strategy activation, changes to authored answers/grades, world art/geometry, rank thresholds or external services.
- **Definition of done:** All entry points wired, saved drafts/feedback valid, single scoring, failure paths protected, full checks/regression pass, rendered evidence inspected, maintenance docs/copy export/handoff complete.
- **State snapshot:** November 29,2026, America/Los_Angeles. The Priority Board changes are local and uncommitted. The previous Groq checkpoint is pushed.

## What to Do Next

**Instruction to the next chat:** Read this once, inspect the actual repo status and final verification record, then begin the first actionable item. Do not reimplement the board or consume live Groq quota to inspect it.

### Immediate next action

1. Play the completed feature at `http://127.0.0.1:3300/test/1` (verify server first) using **Open Priority Board**. Temporary previews reset on reload; use a fresh isolated `/play` context to test durable drafts.
2. Have teammates review the fourteen authored packets for clarity, pacing and difficulty. If the user asks to publish these new changes, review the diff and secret boundary, commit only the feature files and push the existing `codex/adaptive-ai-director` branch. Do not stage original untracked files or local secrets.

### Already completed

- Groq Free integration and actual live UI smoke, pushed as `83a3f8dda56c247df12bf7dc711598159eca3b67`.
- Priority Board data, evaluator, reducer, durable draft/save migration, UI, focused tests, documentation, copy export and rendered layout pass.
- Production demo restarted with the new board on port3300. Original user dev server port3200 was not stopped.

### Remaining work

- No required implementation work is knowingly omitted after the recorded verification.
- Independent team playtesting remains a product-validation step.
- Commit/push/public deployment are separate actions; no new release action was performed for this feature.

### Completion check

Use the exact verification ledger below. A successful fixture benchmark is not live AI quality evidence, and a working local server is not a public deployment.

### Blockers / decisions needed

None for local use. New publication requires user authorization for that scope; do not infer it solely from `$churn`.

## Project / Task Context

### Background and domain context

Corporate Ladder (repository Hannaconnda) is a single-player office comedy. Jules progresses from Junior Engineer through Vice President to a terminal CEO ending. Office conversations, Inbox Triage, Meeting Rescue and promotion reviews use authored grades. Two warnings fire Junior or demote a higher rank once. Browser-local learning and phrasebook survive new careers; there is no cloud sync.

An optional bounded AI director generates setup context and separately reviews fixed, ungraded replies. The app keeps reviewed choices, reactions, explanations and scoring immutable. Groq was selected explicitly after the user signed in; the user authorized creating/configuring the key. Main was not changed. The current new minigame is authored and does not use the director.

### Requirements and acceptance criteria

Open from any ordinary activity slot at ranks 1–7, with four tasks, three visible constraints and sequential minute ranges. Move tasks with native buttons; save every accepted move. Cancel without points or observations. Submit once, evaluate constraints, update exactly one ordinary outcome and show Met/Missed reasons. Support normal save reload, stale revision/ID protection, cross-tab conflict, second-warning consequences, review unlock and insufficient-readiness retries. Maintain the old activity schedule and permit multiple valid orders.

### Scope, exclusions, and terminology

A **packet** is one versioned authored planning problem. A **plan** is its ordered task list plus a pre-activity snapshot. “Minute” is elapsed fictional task time, not a wall-clock timer. Readiness is unchanged career currency. A board result is not a phrase observation or evidence of language proficiency.

### Conversation context and corrections

The user typed “Grok” earlier but confirmed the Groq service through sign-in and key creation. Groq is the implemented provider. The prior push instruction was executed for the director/Groq work. This new request asks for gameplay work, not a new release. The user prefers action and complete verification without unnecessary clarification; implementation was autonomous, not a coding lesson.

## Workstream Status & Roadmap

| Workstream | Status | Completed | Remaining | Verification |
| --- | --- | --- | --- | --- |
| Existing director/Groq | Pushed checkpoint | Live adapter, private key, actual UI smoke | Broad quality/educational evaluation | Historical Groq record |
| Planning content | Implemented | Fourteen rank-specific packets; feasible constraint grades | Team editorial playtest | All 24 permutations per packet |
| Core progression | Implemented | Guarded start/move/cancel/submit/continue | None required | Reducer/save tests |
| Save compatibility | Implemented | Frozen v6, v7 nullable board, read-only migration | None required | Published v1–v6 fixtures |
| UI | Implemented | Responsive ordered list, controls, timeline, debrief/focus | Physical-device/screen-reader review optional | Focused browser and rendered evidence |
| Release | Not performed | Local review artifacts | User-authorized publication if requested | Git status/checkpoint |

## Work Completed

### Chronological progress and outcomes

The baseline passed 90 unit tests. Existing contracts and reducer scheduling were inspected before choosing an optional planning activity. A scheduled replacement would have changed established career loops, so the board instead consumes an ordinary slot when chosen. The first implementation stored a strict nullable plan and used the same `finishRegular` progression helper as conversations. Migration was versioned to7 rather than loosening v6. The UI uses existing paper/green/pixel styles, no new assets or dependencies.

Content began with an urgent first task and a dependency chain. The second packet per rank has a wider initial deadline and an additional delivery deadline, allowing multiple valid plans. This was checked over all 24 permutations. Packet selection was corrected to skip the scheduled minigame slot, so Junior's two ordinary positions alternate packets rather than repeating one.

Keyboard reordering moves focus to the task heading because an edge move button becomes disabled. Submission focuses the result so the player does not land above a long board. Existing save tests were updated only for the intended v7 field/version; their score/shape protection remains. The former future-version 7 test now uses8.

### Files, components, and artifacts changed

New source: `src/content/priority-board.ts`, `src/core/priority-board.ts`, `src/contracts/career-v6.ts`, `src/ui/first-promotion/priority-board.tsx`.

Modified runtime: `src/contracts/first-promotion.ts`, `src/core/career.ts`, `src/persistence/save.ts`, `src/ui/first-promotion/game.tsx`, `src/app/globals.css`.

New tests/fixtures: `tests/unit/priority-board.test.ts`, `tests/e2e/priority-board.spec.ts`, `tests/fixtures/published-groq-v6.json`. Updated helpers/version expectations: `tests/unit/helpers.ts`, `director-save.test.ts`, `engineer.test.ts`, `later-career.test.ts`, `tests/fixtures/README.md`.

Docs/artifacts: `README.md`, `docs/AI_DIRECTOR.md`, `docs/PRIORITY_BOARD.md`, `docs/PRIORITY_BOARD_PLAN.md`, `docs/verification/PRIORITY_BOARD.md`, this handoff, `docs/verification/images/priority-board/*`, `outputs/priority-board-ui-audit.json`. The copy exporter now includes the board and its authored packets; `scripts/export-game-copy.mjs` and `outputs/game-copy.md` changed. Offline AI evaluation was refreshed in `outputs/agent-offline-evaluation.json` without network access.

## Current State

### Work in progress

None. Full regression passed all74 cases; the final verification ledger is complete. The implementation remains an uncommitted local diff against the Groq checkpoint. Do not claim these changes are visible to teammates on GitHub yet.

### Repository, runtime, and external-system state

Authoritative checkout: `/Users/mihirduvedi/Documents/Codex/2026-11-28/evolve-ai-agent-evolving-white-people/work/Hannaconnda`. The desktop sidebar cwd `/Users/mihirduvedi/Documents/ChatGPT/scope f26` is unrelated. Branch `codex/adaptive-ai-director`; HEAD at start was `83a3f8dda56c247df12bf7dc711598159eca3b67`. Main remained `f9743ef701d6813eb1c318879fe692716c76360a` after the previous push. Refresh remote state if publishing.

Production3300 serves the completed build. Original3200 dev server was left alone. Browser regression owns3100 and explicitly disables director calls. Never rebuild `.next` while these production servers/tests are using it; stop only task-owned servers before rebuilding.

### Last known behavior and verification boundary

The actual production UI has been exercised in fresh Chromium contexts. Drafts and feedback reload in `/play`; preview routes deliberately restart. No user's real save/profile was used. All new scoring is deterministic local behavior. Independent human fun/fairness review remains; Chromium emulation is not physical-device or screen-reader verification.

## Work Organization

### Repository and directory map

The game uses Next16.4.6, React19.3.1, TypeScript5.9.3, Zod4.6.7, Node24 and npm11. Read `AGENTS.md` and installed `node_modules/next/dist/docs/` guides before framework edits. Core state transitions are pure; the browser store persists validated snapshots; provider modules stay server-only.

### Source-of-truth files and generated outputs

The new content module owns durations and constraints. The evaluator owns scoring. The career reducer owns mutations. `validGame` checks relationships beyond Zod shape. `career-v6.ts` preserves the released pre-board shape. Runtime schema is in `first-promotion.ts`. Copy export, screenshots, JSON audits and evaluation reports are evidence/derived outputs rather than authoritative rules.

### Change ownership and dirty-worktree notes

At start only `work/`, `docs/handoffs/AI_AGENT_CONTINUATION_2026-11-29.md`, and `AI_AGENT_LAUNCH_PROMPT_2026-11-29.md` were untracked. Preserve them. Existing browser tests regenerate tracked director/later-career screenshots; restore only those generated files to HEAD after tests to avoid unrelated churn. Keep the new `images/priority-board` evidence. `.env.local` and `.director-local` remain ignored and must never be staged.

## System Design & Interfaces

### Architecture and data/control flow

Office entry dispatches `board-start` at an ordinary slot. The reducer chooses a packet for rank/attempt/ordinary position, deterministically orders tasks and stores `{id,boardId,before,order}`. `before` records attempt/completed/readiness/warnings. `board-move` swaps adjacent task IDs, guarded by career/revision/plan identity. Cancellation clears the plan and returns to office. Submission evaluates task finish times and dependency order, calls existing `finishRegular`, increments exactly one Fits/Awkward/Misfires total and enters `plan-feedback`. Continue clears the board or opens Junior's exit state, preserving the existing retry/demotion semantics.

### Contracts, schemas, and invariants

Envelope 7 adds required nullable `board` and phases `planning`/`plan-feedback`; old active conversation sessions remain unchanged. Plan order is exactly one each of a,b,c,d. Packet rank must match source rank; the saved pre-activity snapshot must select that packet and an ordinary slot. Feedback grade/result/readiness/completed/warnings/rank/attempt/review schedule are recomputed from constraints and snapshot. A board cannot coexist with an active conversation. The64,000-character bound and original save key remain. Migration reads validate v6 then add only `board:null`, without writing.

Grade is2 for all 3 constraints,1 for 2,0 for 0–1. Each task runs to completion before the next. Finishing exactly at deadline passes. Planning itself is untimed. No per-phrase observations, discoveries, skill estimates or AI requests occur.

### Safety, security, and privacy boundaries

All board work is local. Groq key remains only in ignored `.env.local` mode0600; never print it, put it in chat, copy it into a report, or expose it through NEXT_PUBLIC variables. Existing Free-plan key expires December 29,2026. Keep the organization Free; the app cannot enforce its external billing plan. Prior live smoke consumed5 completed transactions/10 actual calls/20 reserved potential calls. New board tests make no live calls. Do not reset the ledger to bypass limits.

## Decisions & Rationale

### Chosen decisions

Optional ordinary-slot activity adds variety without silently replacing authored minigames or changing review thresholds. Four tasks/three constraints allow compact but meaningful ordering and transparent partial credit. Native up/down controls work with touch and keyboard without drag. Saved draft snapshots support exact debrief and semantic restore validation after demotion. Planning changes career outcomes but does not invent language-learning evidence. Existing art and tokens are reused to retain the game's visual identity.

### Rejected, deferred, or failed approaches

No arbitrary AI task generation, timer, drag-only UI, standalone unintegrated demo, new dependency or user-profile manipulation. No new “improvement” claims from fixtures. An initial v5→v6 migration accidentally included the new field before strict v6 validation; it was corrected so only the v6→v7 step adds it, and all legacy tests pass. A future-version test required the intentional7→8 update. Focus and packet-alternation defects were fixed and tested.

## Implementation Details

### Important code and configuration

The full new evaluator/schema and board component are included in the appendix. The full rank-specific content remains in the checkout at the path listed above. The reducer's five board action branches are near `reduceCareer`; save checks are at the beginning of `validGame`, and migration is directly before current SaveSchema parsing.

No provider/env/package changes are required by this feature. The existing Groq configuration remains private and unchanged. Browser regression forces director off and refuses to reuse live servers.

### Environment and exact commands

```sh
cd '/Users/mihirduvedi/Documents/Codex/2026-11-28/evolve-ai-agent-evolving-white-people/work/Hannaconnda'
npm run check
npm run test:e2e -- tests/e2e/priority-board.spec.ts --workers=4
npm run test:e2e -- --workers=4
node scripts/export-game-copy.mjs
npm run eval:agent
npm run eval:agent:review -- outputs/agent-offline-evaluation.json
npm run start -- --hostname 127.0.0.1 --port 3300
```

Stop task-owned production servers before a new build; do not run these blindly against a build already in use. The live Groq smoke command is separate and should not be run merely for board QA.

## Verification Ledger

### Passed checks and evidence

- Baseline 90/90 units, `/tmp/hannaconnda-board-baseline.log`.
- `npm run check`: formatting, lint, TypeScript,97/97 unit tests and production build, `/tmp/hannaconnda-board-check.log`.
- Focused desktop/mobile browser suite 8/8, `/tmp/hannaconnda-board-focused-e2e.log`.
- All 24 permutations of all 14 packets, allgrades feasible; multiple valid Fits accepted by second packet per rank.
- Draft/reload, atomic grade, feedback/reload, cancel, zero provider calls, keyboard focus, all seven preview ranks preserving real save, demotion/reload/continue,320px readable/reduced-motion layout and storage-conflict disabling.
- Supplemental production layout at 320/390/768/1280/1600px; no horizontal overflow, four cards, new buttons>=44px. Board body text enlarged 200% at 320px retained width; forced-colors/reduced-motion focus check passed. `outputs/priority-board-ui-audit.json`.
- Desktop draft and mobile Fit screenshot visually inspected; baseline captured. New evidence is under `docs/verification/images/priority-board/`.
- Offline evaluation48 injected transactions/112 calls/32 accepted, twelve paired ties, retain incumbent, activatedfalse. No network.
- New component UI static heuristic zero findings; exact secret-byte scan clean in changed deliverables and `.next/static`.

### Failed checks and resolutions

First lint found an unused test import; removed. Initial future-version 7 expectation changed to8 because7 is current. No remaining known in-scope defect after the final ledger. A first baseline screenshot script expected Clock in on `/test/1`, which auto-starts; it was corrected to wait for encounter cards and produced the baseline capture.

### Not run / manual QA still required

Independent human content review, fun/difficulty testing, physical devices and screen readers. No fresh live Groq test was needed because this is an offline minigame; existing injected director UI/API regressions still run. No public deployment or model strategy promotion.

## Constraints, Risks & Gotchas

Packet IDs/content/durations are save contracts; use new versioned IDs when changing meaning. Preview reload deliberately resets instead of testing persistence. Multiple valid orders must remain accepted. A failed four-task plan adds one warning, never one per missed task. Submitted plans are immutable. Board results must not fabricate phrase-learning events. No cross-tab bypass or invalid-save silent reset. Preserve original unrelated untracked files. Do not weaken old save contracts to accommodate new fields.

## Documents & Artifacts Produced

Current behavior: `docs/PRIORITY_BOARD.md`. Verification and defect ledger: `docs/verification/PRIORITY_BOARD.md`. Plan: `docs/PRIORITY_BOARD_PLAN.md`. Copy: `outputs/game-copy.md`. Audit: `outputs/priority-board-ui-audit.json`. Screenshots: `docs/verification/images/priority-board/`. This handoff has a verified identical Downloads copy when finalized.

## Attachments & References

No new user upload. The user explicitly supplied `/Users/mihirduvedi/.agents/skills/churn/SKILL.md`. Churn, handoff, UI implementation/QA and humanize skills were applied. Installed Next client-component directive guidance and the repo visual brief were read. Historical handoffs `AI_DIRECTOR_IMPLEMENTATION_HANDOFF_2026-11-29.md` and `GROQ_LIVE_HANDOFF_2026-11-29.md` explain earlier architecture; current Priority Board docs supersede their save-version assumptions, while their live evidence remains historical.

## Output & Working Style

### Deliverable and output expectations

The user wants completed work and concise meaningful updates, not a plan-only response or repeated permission questions. Report the actual observable behavior and limits; keep synthetic/local/live/deployed evidence distinct. Preserve the game's understated office voice and approved names/scoring terms. Humanize new UI copy and export it for review. Finish with a concise result and clickable handoff/demo links.

### Collaboration and approval boundaries

Codex edits autonomously; this is not a teaching flow. No subagents were spawned. New consequential external changes are not implied by the churn invocation. Commit/push/deploy only within explicit user authorization. Prior completed push authorization was fulfilled for the Groq checkpoint; no new push was performed here.

## Appendix: Current evaluator and draft schema

```ts
import { z } from "zod";
import {
  BOARD_BY_ID,
  PRIORITY_BOARDS,
  type PriorityBoard,
} from "../content/priority-board.ts";
import type { GameState } from "../contracts/first-promotion.ts";

export const BoardPlanSchema = z.strictObject({
  id: z.string().min(1).max(100),
  boardId: z.string().refine((id) => !!BOARD_BY_ID[id]),
  before: z.strictObject({
    attempt: z.number().int().min(1),
    completed: z.number().int().min(0).max(6),
    readiness: z.number().int().min(0).max(12),
    warnings: z.union([z.literal(0), z.literal(1)]),
  }),
  order: z
    .array(z.enum(["a", "b", "c", "d"]))
    .length(4)
    .refine((ids) => new Set(ids).size === 4),
});
export type BoardPlan = z.infer<typeof BoardPlanSchema>;
export function boardFor(
  game: Pick<GameState, "rank" | "attempt" | "completed">,
): PriorityBoard {
  const options = PRIORITY_BOARDS.filter((b) => b.rank === game.rank);
  return options[
    (game.attempt + Math.max(0, game.completed - 1) - 1) % options.length
  ];
}
export function evaluatePlan(board: PriorityBoard, order: readonly string[]) {
  if (
    order.length !== 4 ||
    new Set(order).size !== 4 ||
    order.some((id) => !board.tasks.some((t) => t.id === id))
  )
    throw new Error("Invalid task order");
  let elapsed = 0;
  const timeline = order.map((id) => {
    const task = board.tasks.find((t) => t.id === id)!;
    const start = elapsed;
    elapsed += task.minutes;
    return { ...task, start, end: elapsed };
  });
  const checks = board.rules.map((rule) => ({
    rule,
    met:
      rule.kind === "before"
        ? order.indexOf(rule.first) < order.indexOf(rule.second)
        : timeline.find((t) => t.id === rule.task)!.end <= rule.by,
  }));
  const met = checks.filter((c) => c.met).length;
  return {
    timeline,
    checks,
    met,
    grade: (met === checks.length ? 2 : met === 2 ? 1 : 0) as 0 | 1 | 2,
  };
}
export function ruleText(
  board: PriorityBoard,
  rule: PriorityBoard["rules"][number],
): string {
  const title = (id: string) => board.tasks.find((t) => t.id === id)!.title;
  return rule.kind === "before"
    ? `“${title(rule.first)}” before “${title(rule.second)}”.`
    : `Finish “${title(rule.task)}” by minute ${rule.by}.`;
}
```

## Appendix: Current board UI

```tsx
import { useRef, useState } from "react";
import { BOARD_BY_ID } from "../../content/priority-board.ts";
import { evaluatePlan, ruleText } from "../../core/priority-board.ts";
import type { GameState } from "../../contracts/first-promotion.ts";
import type { ActionPayload } from "../../core/career.ts";
import { rankInfo } from "../../content/ranks.ts";

export function PriorityBoardPanel({
  game,
  dispatch,
  blocked,
}: {
  game: GameState;
  dispatch: (action: ActionPayload) => void;
  blocked: boolean;
}) {
  const [announcement, setAnnouncement] = useState("");
  const taskRefs = useRef<Record<string, HTMLHeadingElement | null>>({});
  const plan = game.board!;
  const board = BOARD_BY_ID[plan.boardId];
  const result = evaluatePlan(board, plan.order);
  const submitted = game.phase !== "planning";
  const move = (id: string, direction: "up" | "down") => {
    const title = board.tasks.find((t) => t.id === id)!.title;
    const position =
      plan.order.indexOf(id as "a") + (direction === "up" ? 0 : 2);
    dispatch({ type: "board-move", planId: plan.id, taskId: id, direction });
    setAnnouncement(`${title} moved to position ${position} of 4.`);
    requestAnimationFrame(() => taskRefs.current[id]?.focus());
  };
  return (
    <div className="priority-board">
      <p className="lead">{board.brief}</p>
      <div className="board-brief">
        <p className="section-label">The constraints</p>
        <ul>
          {board.rules.map((rule, i) => (
            <li key={i}>{ruleText(board, rule)}</li>
          ))}
        </ul>
        <p>
          One task at a time. The clock starts at minute 0 when the work begins.
          There’s no timer while you plan.
        </p>
      </div>
      {!submitted && (
        <p id="board-instructions">
          Move the tasks into order, then submit your plan. Meet all 3
          constraints for a Fit (+2 readiness), 2 for Awkward (+1), or 0–1 for a
          Misfire (one warning).
        </p>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      <ol
        className="board-tasks"
        aria-label={submitted ? "Submitted plan" : "Your task order"}
        aria-describedby={submitted ? undefined : "board-instructions"}
      >
        {result.timeline.map((task, index) => (
          <li key={task.id} data-task-id={task.id}>
            <div className="board-task-top">
              <span
                className="board-position"
                aria-label={`Position ${index + 1}`}
              >
                {index + 1}
              </span>
              <span className="board-time">
                Minute {task.start}–{task.end}
              </span>
            </div>
            <h2
              tabIndex={-1}
              ref={(el) => {
                taskRefs.current[task.id] = el;
              }}
            >
              {task.title}
            </h2>
            <p>{task.detail}</p>
            <div className="board-task-bottom">
              <span>{task.minutes} minutes</span>
              {!submitted && (
                <div className="board-movers">
                  <button
                    disabled={blocked || index === 0}
                    aria-label={`Move ${task.title} up`}
                    onClick={() => move(task.id, "up")}
                  >
                    Move up ↑
                  </button>
                  <button
                    disabled={blocked || index === 3}
                    aria-label={`Move ${task.title} down`}
                    onClick={() => move(task.id, "down")}
                  >
                    Move down ↓
                  </button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
      {submitted ? (
        <div className={`feedback grade-${result.grade}`}>
          <h2 tabIndex={-1}>
            Plan result:{" "}
            {(["Misfire", "Awkward", "Fit"] as const)[result.grade]}
          </h2>
          <p>
            {result.met} of 3 constraints met.{" "}
            {result.grade === 0
              ? "One warning."
              : `+${result.grade} readiness.`}{" "}
            This counts as one activity.
          </p>
          <ul className="board-checks">
            {result.checks.map(({ rule, met }, i) => (
              <li key={i}>
                <strong>
                  {met ? "Met" : "Missed"}: {ruleText(board, rule)}
                </strong>
                <p>{rule.reason}</p>
              </li>
            ))}
          </ul>
          {game.result === "demoted" && (
            <p className="result-note">
              That’s the second warning. You’re back at{" "}
              {rankInfo(game.rank).title} with a fresh attempt. Your phrasebook
              stays with you.
            </p>
          )}
          {game.result === "fired" && (
            <p className="result-note">
              That’s the second warning. Your exit interview is next.
            </p>
          )}
          {game.result === "retry" && (
            <p className="result-note">
              Not enough readiness for promotion this round. Start a fresh
              attempt at the same rank.
            </p>
          )}
          {game.result === "review-ready" && (
            <p className="result-note">
              Review unlocked. Mara would like a word.
            </p>
          )}
          <button
            className="primary"
            disabled={blocked}
            onClick={() =>
              dispatch({ type: "board-continue", planId: plan.id })
            }
          >
            {game.result === "fired"
              ? "Attend exit interview"
              : game.result === "retry"
                ? "Start another attempt"
                : "Continue"}{" "}
            →
          </button>
        </div>
      ) : (
        <div className="board-submit">
          <p className="footnote">
            Submitting scores this plan once. You can’t change it afterward.
            This activity practices planning; it doesn’t add phrasebook
            practice.
          </p>
          <div className="actions">
            <button
              className="primary"
              disabled={blocked}
              onClick={() =>
                dispatch({ type: "board-submit", planId: plan.id })
              }
            >
              Submit plan →
            </button>
            <button
              disabled={blocked}
              onClick={() =>
                dispatch({ type: "board-cancel", planId: plan.id })
              }
            >
              Cancel plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
```

Final closeout: the complete regression passed, old test-generated director/later-career images were restored to HEAD, the feature diff passed whitespace checking, and the new board evidence was retained. The local demo returned HTTP200. Main and the pushed feature branch were not mutated by this Priority Board run.
