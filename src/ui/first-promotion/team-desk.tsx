"use client";
import { useEffect, useRef, useState } from "react";
import { nextKind } from "../../core/career.ts";
import { authoredProgram, execute } from "../../team/simulation.ts";
import { parseTask, taskFor } from "../../team/tasks.ts";
import {
  actionLabel,
  coachingOptions,
  delegationBrief,
  HABITS,
  workflowEvidence,
} from "../../team/desk.ts";
import type { Brief, LessonId } from "../../team/contracts.ts";
import { gameStore, useGameStore } from "./store.ts";

const TIPS: Record<
  LessonId,
  { name: string; tip: string; oops: string; learned: string }
> = {
  clarify: {
    name: "Ask",
    tip: "Ask what’s needed first",
    oops: "I rushed in without confirming what Robin needed.",
    learned: "I asked what Robin needed first.",
  },
  verify: {
    name: "Check",
    tip: "Check before you send",
    oops: "I sent that without checking first.",
    learned: "I checked before sending.",
  },
  dependencies: {
    name: "Plan",
    tip: "Make a plan first",
    oops: "I started without a good plan.",
    learned: "I followed my plan.",
  },
  capacity: {
    name: "Promise",
    tip: "Only promise what you can finish",
    oops: "I promised more than we could finish on time.",
    learned: "I kept our promises realistic.",
  },
  escalate: {
    name: "Speak up",
    tip: "Ask for help when you’re stuck",
    oops: "I didn’t handle a problem safely.",
    learned: "I asked for help when I got stuck.",
  },
  handoff: {
    name: "Update",
    tip: "Leave a clear update",
    oops: "I forgot to leave a clear update for Robin.",
    learned: "I left Robin a clear update.",
  },
};
const IDS = Object.keys(TIPS) as LessonId[];

export function TeamDesk({ onClose }: { onClose?: () => void }) {
  const { game, blocked, teamBusy, teamMessage } = useGameStore();
  const [priority, setPriority] = useState<Brief["priority"]>("delivery");
  const [filed, setFiled] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const active = game?.team.active;
  const run = active?.run;
  const evaluation = active?.evaluation;
  const stage =
    filed !== null
      ? "filed"
      : teamBusy
        ? "busy"
        : evaluation
          ? "lesson"
          : run
            ? "result"
            : "ready";
  useEffect(() => {
    if (stage !== "ready") heading.current?.focus();
  }, [stage]);
  if (!game) return null;
  const task = active
    ? parseTask(active.taskId)!
    : taskFor(game.rank, game.team.finished);
  const brief = active?.brief ?? delegationBrief(task, priority);
  const disabled = blocked || teamBusy;
  const practice = active?.source === "authored";
  const lesson = run ? coachingOptions(run, game.team.lessons)[0] : undefined;
  const saved = evaluation?.accepted && evaluation.source === "live";
  const repaired = !!run?.checks.some((c) => !c.met);
  const corrected =
    run && repaired
      ? execute(
          task,
          brief,
          authoredProgram(task, brief, [
            "verify",
            "dependencies",
            "capacity",
            "escalate",
          ]),
        )
      : run;
  const reward = corrected?.score === corrected?.total ? 2 : 1;
  const resting = game.rank === 8 || (!active && nextKind(game) !== "ordinary");
  const applied = run?.workflow
    ? workflowEvidence(task, run).filter(
        (s) => s.status === "Learned rule used",
      )
    : [];
  const start = (scripted = false) =>
    active
      ? gameStore.teamRun("assignment", scripted)
      : gameStore.teamDelegate(brief, scripted);
  const finish = () => {
    if (
      gameStore.dispatch({
        type: "team-accept",
        repair: repaired,
        careerId: game.id,
        expectedRevision: game.revision,
      })
    )
      setFiled(reward);
  };
  let title = "Let’s try a little job!";
  let speech = "Robin needs an update. Can you help me get it right?";
  if (resting) {
    title = game.rank === 8 ? "Look how far we’ve come!" : "Your turn!";
    speech =
      game.rank === 8
        ? `We finished ${game.team.finished} jobs together.`
        : "Finish your next office activity. I’ll be here when you get back.";
  }
  if (filed !== null) {
    title = "Nice teamwork!";
    speech = `+${filed} readiness. I’ll bring my saved habits to the next job.`;
  }
  if (teamBusy) {
    title = run ? "Trying your tip…" : "On it!";
    speech = run
      ? "Let me try another job with your advice."
      : "I’m working on Robin’s update…";
  } else if (evaluation) {
    title = saved
      ? "New habit!"
      : practice
        ? "Practice complete!"
        : "Not quite yet…";
    speech = saved
      ? TIPS[evaluation.lesson].learned
      : practice
        ? "That was a guided example. Play with real Pip to save a habit."
        : "Your tip didn’t stick in the test yet. Let’s keep practicing.";
  } else if (run && filed === null) {
    title = lesson
      ? applied.length
        ? "Getting better!"
        : "Oops. Can you help?"
      : "Job done!";
    speech = lesson
      ? `${applied.length ? TIPS[applied[0].id].learned + " " : ""}${TIPS[lesson].oops}`
      : "I finished this job. No new lesson needed this time.";
  }
  const finishButton = run && !teamBusy && filed === null && (
    <button
      className={evaluation || !lesson ? "primary" : ""}
      disabled={disabled}
      onClick={finish}
    >
      Finish job (+{reward})
    </button>
  );
  return (
    <section className="team-desk pip-game" aria-label="Pip’s desk">
      <header className="pip-top">
        <div>
          <p className="section-label">Your work buddy</p>
          <h2>Pip</h2>
        </div>
        <span className="pip-count">
          {game.team.lessons.length}/{IDS.length} habits
        </span>
      </header>
      <div
        className="pip-scene"
        data-busy={teamBusy}
        data-happy={!!saved || filed !== null}
      >
        <div
          className="pip-character"
          role="img"
          aria-label={
            teamBusy
              ? "Pip working"
              : saved
                ? "Pip celebrating"
                : "Pip, your little office buddy"
          }
        >
          <div className="pip-hair" />
          <div className="pip-head">
            <i />
            <i />
            <b />
          </div>
          <div className="pip-shirt">
            <span />
          </div>
          <div className="pip-shoes" />
        </div>
        <div className="pip-speech">
          <h3 ref={heading} tabIndex={-1}>
            {title}
          </h3>
          <p>{speech}</p>
        </div>
        {saved && filed === null && (
          <span className="pip-star" aria-hidden="true">
            ★
          </span>
        )}
      </div>
      {run &&
        filed === null &&
        !teamBusy &&
        !evaluation &&
        applied.length > 0 && (
          <p className="pip-remembered" aria-label="What Pip remembered">
            Remembered: {applied.map((s) => TIPS[s.id].name).join(" · ")}{" "}
            <span aria-hidden="true">★</span>
          </p>
        )}
      {saved && filed === null && (
        <p className="pip-unlocked" role="status">
          ★ {TIPS[evaluation!.lesson].name} unlocked! I’ll use it next time.
        </p>
      )}
      <div className="pip-actions">
        {teamBusy ? (
          <button disabled={blocked} onClick={() => gameStore.cancelTeam()}>
            Stop
          </button>
        ) : filed !== null || resting ? (
          <>
            {filed !== null &&
              nextKind(game) === "ordinary" &&
              game.rank < 8 && (
                <button className="primary" onClick={() => setFiled(null)}>
                  Next job →
                </button>
              )}
            <button className="primary" onClick={onClose}>
              Back to office →
            </button>
          </>
        ) : !run ? (
          <>
            {game.rank >= 7 && (
              <fieldset className="pip-priority">
                <legend>Which update matters most?</legend>
                {(["delivery", "research"] as const).map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      name="priority"
                      value={value}
                      checked={brief.priority === value}
                      disabled={disabled || !!active}
                      onChange={() => setPriority(value)}
                    />
                    {value === "delivery" ? "Delivery" : "Research"}
                  </label>
                ))}
              </fieldset>
            )}
            <button
              className="primary"
              disabled={disabled}
              onClick={() => start()}
            >
              Send Pip to work →
            </button>
            <p className="pip-mode">Uses live AI</p>
          </>
        ) : (
          <>
            {!evaluation && lesson && (
              <button
                className="primary pip-teach"
                disabled={disabled}
                onClick={() => gameStore.teamTeach(lesson, practice)}
              >
                Teach: {TIPS[lesson].tip}
              </button>
            )}
            {finishButton}
          </>
        )}
      </div>
      {teamMessage && !evaluation && !teamBusy && (
        <p className="pip-error" role="status">
          {teamMessage}
        </p>
      )}
      {practice && (
        <p className="pip-mode">
          Guided example · no live AI · habits aren’t saved
        </p>
      )}
      {active?.source === "fixture" && <p className="pip-mode">Test example</p>}
      <ul className="pip-habits" aria-label="Pip’s habits">
        {IDS.map((id) => (
          <li
            key={id}
            data-learned={game.team.lessons.includes(id)}
            aria-label={`${TIPS[id].name}: ${game.team.lessons.includes(id) ? "learned" : "not learned"}`}
          >
            <span aria-hidden="true">
              {game.team.lessons.includes(id) ? "★" : "☆"}
            </span>
            {TIPS[id].name}
          </li>
        ))}
      </ul>
      <details className="pip-more">
        <summary>More</summary>
        {!teamBusy && !run && !resting && filed === null && (
          <div className="pip-option">
            <p>
              Want to try a guided example? It is scripted and won’t save live
              habits.
            </p>
            <button disabled={disabled} onClick={() => start(true)}>
              Try a guided example
            </button>
          </div>
        )}
        {!teamBusy &&
          run &&
          !evaluation &&
          coachingOptions(run, game.team.lessons).length > 1 && (
            <details>
              <summary>Choose a different lesson</summary>
              {coachingOptions(run, game.team.lessons)
                .slice(1)
                .map((id) => (
                  <button
                    key={id}
                    disabled={disabled}
                    onClick={() => gameStore.teamTeach(id, practice)}
                  >
                    Teach: {TIPS[id].tip}
                  </button>
                ))}
            </details>
          )}
        {run && (
          <details>
            <summary>What happened on this job?</summary>
            <p>
              {run.score}/{run.total} checks passed before any corrections.
            </p>
            <ol>
              {run.program.actions.map((_, i) => (
                <li key={i}>{actionLabel(task, run, i)}</li>
              ))}
            </ol>
            <ul>
              {run.checks.map((c) => (
                <li key={c.id}>
                  {c.met ? "✓" : "—"} {c.label}
                </li>
              ))}
            </ul>
            <p>
              {repaired
                ? "Finishing lets Jules correct the remaining mistakes. Those corrections do not count as Pip learning."
                : "Finishing signs off on Pip’s work."}
            </p>
          </details>
        )}
        {evaluation && (
          <details>
            <summary>How was the lesson tested?</summary>
            <p>
              {evaluation.source === "live"
                ? "Live AI"
                : evaluation.source === "authored"
                  ? "Scripted example"
                  : "Test fixture"}
              . The rule needs to help on a different job without lower scores
              for that skill in the other tests.
            </p>
            <ul>
              {evaluation.cases.map((c, i) => (
                <li key={c.id}>
                  {["Same job, fresh try", "Different job", "Another test"][i]}:{" "}
                  {c.before}/{c.total} → {c.after}/{c.total}
                </li>
              ))}
            </ul>
          </details>
        )}
        <details>
          <summary>Saved habits and recent jobs</summary>
          <ul>
            {game.team.lessons.map((id) => (
              <li key={id}>
                {HABITS[id].title}: {HABITS[id].why}
              </li>
            ))}
          </ul>
          {!game.team.lessons.length && <p>No habits saved yet.</p>}
          <ol>
            {game.team.history.map((h) => (
              <li key={h.id}>
                {parseTask(h.taskId)?.title}: {h.score}/{h.total}{" "}
                {h.source === "live"
                  ? "live"
                  : h.source === "authored"
                    ? "scripted"
                    : "test"}
                {h.repaired ? " · corrected by Jules" : ""}
              </li>
            ))}
          </ol>
          <p>
            Saved habits guide future jobs. Teaching unlocks game routines and
            instructions; it doesn’t retrain the model.
          </p>
        </details>
        {active && !teamBusy && filed === null && (
          <button
            disabled={disabled}
            onClick={() =>
              gameStore.dispatch({
                type: "team-cancel",
                careerId: game.id,
                expectedRevision: game.revision,
              })
            }
          >
            Discard this job
          </button>
        )}
        {!active && game.team.lessons.join() !== game.team.previous.join() && (
          <button
            disabled={disabled}
            onClick={() =>
              gameStore.dispatch({
                type: "team-rollback",
                careerId: game.id,
                expectedRevision: game.revision,
              })
            }
          >
            Undo last learned habit
          </button>
        )}
      </details>
    </section>
  );
}
