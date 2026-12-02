/**
 * PRESENTATION COPY 01 - reading only; not part of the app build.
 * Original: src/ui/first-promotion/team-desk.tsx
 *
 * PURPOSE: Pip's playable screen: assignment, original report, token spending and job completion.
 * SHOW: train(); the Job report section; Choose Pip's next skill.
 * SAY: The player inspects failed checks and chooses training for the next job. The old report stays unchanged.
 *
 * This is a source snapshot with an introductory comment, not a runnable module.
 * Imports retain their original locations. Edit the original, then run:
 * npm run presentation:refresh
 */

"use client";
import { useEffect, useRef, useState } from "react";
import { nextKind } from "../../core/career.ts";
import { authoredProgram, execute } from "../../team/simulation.ts";
import { parseTask, taskFor } from "../../team/tasks.ts";
import {
  HABITS,
  actionLabel,
  delegationBrief,
  jobName,
  jobOutcome,
} from "../../team/desk.ts";
import {
  ATTRIBUTES,
  ATTRIBUTE_UPGRADES,
  attributeLevels,
  attributeResults,
  tokenBalance,
} from "../../team/attributes.ts";
import type { AttributeId, Brief } from "../../team/contracts.ts";
import { AgentCrew } from "./agent-crew.tsx";
import { checkCaption } from "../../team/presentation.ts";
import { gameStore, useGameStore } from "./store.ts";

const ATTRIBUTE_IDS: AttributeId[] = [
  "efficiency",
  "research",
  "communication",
  "accuracy",
  "delivery",
];

const REPORTS: Record<AttributeId, { good: string; bad: string }> = {
  efficiency: {
    good: "Kept a workable order and schedule.",
    bad: "Planning or timing needed work.",
  },
  accuracy: {
    good: "Matched the facts to checked sources.",
    bad: "Some facts or owners weren’t verified.",
  },
  research: {
    good: "Checked every source.",
    bad: "Not all sources were checked.",
  },
  delivery: {
    good: "Passed the handoff checks.",
    bad: "The final update was incomplete.",
  },
  communication: {
    good: "Confirmed the request and handled updates.",
    bad: "The request or a problem needed a clearer update.",
  },
};
export function TeamDesk({
  onClose,
  demo = false,
  experiencedDemo = false,
}: {
  onClose?: () => void;
  demo?: boolean;
  experiencedDemo?: boolean;
}) {
  const { game, blocked, teamBusy, teamMessage, directing, settings } =
    useGameStore();
  const [notebookOpen, setNotebookOpen] = useState(experiencedDemo);
  const [priority, setPriority] = useState<Brief["priority"]>("delivery");
  const [filed, setFiled] = useState<number | null>(null);
  const [trained, setTrained] = useState<AttributeId | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const trainingTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (trainingTimer.current !== null)
        window.clearTimeout(trainingTimer.current);
    },
    [],
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const active = game?.team.active,
    run = active?.run;
  const stage =
    filed !== null ? "filed" : teamBusy ? "busy" : run ? "result" : "ready";
  useEffect(() => {
    if (stage !== "ready") heading.current?.focus();
  }, [stage]);
  if (!game) return null;
  const task = active
    ? parseTask(active.taskId)!
    : taskFor(game.rank, game.team.finished);
  const brief = active?.brief ?? delegationBrief(task, priority);
  const levels = attributeLevels(game.team),
    tokens = tokenBalance(game.team);
  const disabled = blocked || teamBusy || directing;
  const totalLevels = ATTRIBUTE_IDS.reduce((sum, id) => sum + levels[id], 0);
  const canTrain =
    !disabled &&
    game.phase === "office" &&
    game.rank < 8 &&
    (!active || (!!run && !active.requestId));
  const last = game.team.history.at(-1);
  const performance = run ? attributeResults(run) : (last?.performance ?? []);
  const positive = performance.filter(
    (p) => p.total > 0 && p.passed === p.total,
  );
  const negative = performance.filter((p) => p.total > 0 && p.passed < p.total);
  const needsWork = new Set(negative.map((p) => p.id));
  const beforeLevels = run?.attributes ?? last?.attributes;
  const practice = run
    ? active?.source === "authored"
    : last?.source === "authored";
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
  const resting =
    game.phase !== "office" ||
    game.rank === 8 ||
    (!active && nextKind(game) !== "ordinary");
  const start = (scripted = false) => {
    setTrained(null);
    setCelebrating(false);
    return active
      ? gameStore.teamRun("assignment", scripted)
      : gameStore.teamDelegate(brief, scripted);
  };
  const finish = () => {
    if (
      gameStore.dispatch({
        type: "team-accept",
        repair: repaired,
        careerId: game.id,
        expectedRevision: game.revision,
      })
    ) {
      setTrained(null);
      setFiled(reward);
    }
  };
  const train = (id: AttributeId) => {
    if (gameStore.teamUpgrade(id)) {
      setTrained(id);
      setCelebrating(true);
      if (trainingTimer.current !== null)
        window.clearTimeout(trainingTimer.current);
      trainingTimer.current = window.setTimeout(
        () => setCelebrating(false),
        1600,
      );
    }
  };
  let title = game.team.finished
    ? "Ready for another job?"
    : "Ready for a job?";
  let speech = game.team.finished
    ? "I’m ready to try the next task with my current training. Review the result, then choose what I should learn next."
    : "I’m the new agent intern. Send me a task, review my work, then choose what I should learn next.";
  if (resting) {
    title = game.rank === 8 ? "We made it!" : "Your turn!";
    speech =
      game.rank === 8
        ? `We finished ${game.team.finished} jobs together.`
        : game.phase !== "office"
          ? "Finish your current activity first. I’ll be here when you get back."
          : "Answer office questions to earn training tokens. I’ll be here when you get back.";
  }
  if (filed !== null) {
    title = "Job finished!";
    speech = `+${filed} readiness for the reviewed job. Answer office questions to earn tokens for my next one.`;
  }
  if (teamMessage && !teamBusy && !run) {
    title = "Let’s try another way.";
    speech =
      "The live plan didn’t come through. Your points are safe. Try again or use a guided example of the same task.";
  }
  if (teamBusy) {
    title = "Thinking it through…";
    speech =
      "I’m putting together a plan with my current training. You’ll see the actions and checks when it returns.";
  } else if (run && filed === null) {
    title = negative.length ? "Here’s how I did!" : "Nice, a clean job!";
    speech = negative.length
      ? "I got some things right and some things wrong. Train a weak spot for next time."
      : "Everything passed this time. You can save your tokens for a tougher job.";
  }
  const notebook = (
    <details
      className="team-notebook"
      open={notebookOpen}
      onToggle={(event) => setNotebookOpen(event.currentTarget.open)}
    >
      <summary>
        Agent notebook ({game.team.lessons.length} saved{" "}
        {game.team.lessons.length === 1 ? "habit" : "habits"})
      </summary>
      <p>
        Version {game.team.version}. {game.team.finished}{" "}
        {game.team.finished === 1 ? "job" : "jobs"} filed in this career.
      </p>
      <p>
        {game.team.lessons.length
          ? "These instructions are included in future live jobs:"
          : "No habits saved yet. A lesson has to help on a different live job before it stays."}
      </p>
      <ul>
        {game.team.lessons.map((id) => (
          <li key={id}>
            <strong>{HABITS[id].title}.</strong> {HABITS[id].why}
          </li>
        ))}
      </ul>
      {game.team.evaluations.map((e) => (
        <article key={e.id}>
          <h4>{HABITS[e.lesson].title}</h4>
          <p>
            {e.source === "live"
              ? "Live test"
              : e.source === "authored"
                ? "Scripted demonstration"
                : "Test fixture"}
            :{" "}
            {e.accepted && e.source === "live"
              ? "habit saved"
              : "no habit saved"}
            .
          </p>
          <ul>
            {e.cases.map((c, i) => (
              <li key={c.id}>
                {["Same job (rerun)", "New job", "Another test job"][i]}:{" "}
                {c.before} → {c.after} of {c.total} checks.
              </li>
            ))}
          </ul>
        </article>
      ))}
      <details>
        <summary>Job history and evidence</summary>
        {game.team.history.map((h) => (
          <p key={h.id}>
            {parseTask(h.taskId)?.title}: {h.score}/{h.total},{" "}
            {h.source === "authored" ? "scripted" : h.source}
            {h.repaired ? ", corrected by Jules" : ""}, version {h.version}.
          </p>
        ))}
        {game.team.memories.map((m) => (
          <p key={m.lesson}>
            {HABITS[m.lesson].title}: observed on {m.taskId} ({m.observedSource}
            ); checks {m.failures.join(", ")}; saved after live test{" "}
            {m.evaluationId}.
          </p>
        ))}
        <p>
          Testing changes the agent’s saved instructions. It doesn’t retrain the
          model. These are small fictional office tests.
        </p>
      </details>
      {!active &&
        game.rank < 8 &&
        game.team.lessons.join() !== game.team.previous.join() && (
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
            Undo last saved habit
          </button>
        )}
    </details>
  );
  return (
    <section
      className="team-desk pip-game pip-training"
      aria-label="Pip’s desk"
    >
      <header className="pip-top">
        <div>
          <p className="section-label">Synergia personnel / Agent intern</p>
          <h2>
            Pip<span className="pip-experience">Training {totalLevels}/15</span>
          </h2>
        </div>
        <span className="pip-wallet" role="status" aria-label="Training tokens">
          <span aria-hidden="true">◆</span> {tokens}{" "}
          <small>training {tokens === 1 ? "token" : "tokens"}</small>
        </span>
      </header>
      <div
        className="pip-scene"
        data-busy={teamBusy}
        data-happy={!!trained || filed !== null}
      >
        <div className="pip-speech">
          <h3 ref={heading} tabIndex={-1}>
            {title}
          </h3>
          <p>{speech}</p>
        </div>
      </div>
      <AgentCrew
        key={active?.id ?? "desk"}
        task={task}
        brief={brief}
        run={run}
        busy={teamBusy}
        error={!!teamMessage}
        trained={celebrating}
        reducedMotion={settings.reducedMotion}
        eventId={game.team.version}
      />
      {experiencedDemo && notebook}
      {!run && filed === null && !resting && (
        <section className="pip-assignment" aria-label="Pip’s assignment">
          <p className="section-label">Assignment {game.team.finished + 1}</p>
          <h3>{task.title}</h3>
          <p>{task.brief}</p>
          <p className="pip-task-list">
            Work items:{" "}
            {task.jobs.map((job) => jobName(task, job.id)).join(", ")}
          </p>
        </section>
      )}
      {!teamBusy && performance.length > 0 && (
        <section className="pip-report" aria-label="Job report">
          <h3>
            {run ? "This job" : "Last job"}
            {practice ? " — guided example" : ""}
          </h3>
          {run && (
            <div className="pip-handoff">
              <p>
                <strong>
                  {run.score}/{run.total} checks passed
                </strong>{" "}
                before Jules’s review
              </p>
              <ul>
                {task.jobs.map((job) => (
                  <li key={job.id}>
                    <strong>{jobName(task, job.id)}</strong>
                    <span>{jobOutcome(task, run, job.id)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="pip-report-columns">
            <div>
              <h4>✓ Went well</h4>
              {positive.length ? (
                <ul>
                  {positive.map((p) => (
                    <li key={p.id}>{REPORTS[p.id].good}</li>
                  ))}
                </ul>
              ) : run?.checks.some((check) => check.met) ? (
                <ul>
                  {run.checks
                    .filter((check) => check.met)
                    .slice(0, 3)
                    .map((check) => (
                      <li key={check.id}>{checkCaption(check)}</li>
                    ))}
                </ul>
              ) : (
                <p>
                  {performance.some((p) => p.id === "delivery" && p.passed > 0)
                    ? "Sent the work for review."
                    : "A first attempt. We’ll build from here."}
                </p>
              )}
            </div>
            <div>
              <h4>↗ Work on</h4>
              {negative.length ? (
                <ul>
                  {negative.map((p) => (
                    <li key={p.id}>
                      <strong>{ATTRIBUTES[p.id].name}:</strong>{" "}
                      {REPORTS[p.id].bad}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No missed checks this time.</p>
              )}
            </div>
          </div>
        </section>
      )}
      {run && repaired && filed === null && (
        <p className="pip-review-note">
          Finishing adds {reward} readiness after Jules corrects the missed
          checks. Pip’s report stays as it was; upgrades apply to the next job.
        </p>
      )}
      {teamMessage && !teamBusy && (
        <p className="pip-error" role="status">
          {teamMessage}
        </p>
      )}
      <div className="pip-actions">
        {teamBusy ? (
          <button onClick={() => gameStore.cancelTeam()}>Stop</button>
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
              {game.phase === "office"
                ? "Back to office →"
                : "Back to activity →"}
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
            {demo && (
              <>
                <button
                  className="primary"
                  disabled={disabled}
                  onClick={() => start(true)}
                >
                  Try a guided example
                </button>
                <p className="pip-mode">
                  Scripted task. No AI request or free allowance needed.
                </p>
              </>
            )}
            <button
              className={demo ? undefined : "primary"}
              disabled={disabled}
              onClick={() => start()}
            >
              Send Pip to work →
            </button>
            <p className="pip-mode">
              Live AI chooses Pip’s actions. Training helps; mistakes can still
              happen.
            </p>
            {!demo && (
              <button disabled={disabled} onClick={() => start(true)}>
                Try a guided example
              </button>
            )}
          </>
        ) : (
          <button className="primary" disabled={disabled} onClick={finish}>
            Finish job (+{reward})
          </button>
        )}
      </div>
      <section className="pip-attribute-panel" aria-label="Pip’s attributes">
        <h3>Choose Pip’s next skill</h3>
        <p className="pip-training-hint">
          {tokens > 0
            ? "Spend 1 token for +1 level in any skill. You choose what Pip needs for the next job."
            : "Each fully correct office answer earns 1 training token. Upgrades apply to the next job."}
        </p>
        <ul className="pip-attributes">
          {ATTRIBUTE_IDS.map((id) => {
            const result = performance.find((p) => p.id === id);
            const upgraded = beforeLevels && levels[id] > beforeLevels[id];
            return (
              <li
                key={id}
                data-needs-work={needsWork.has(id)}
                data-upgraded={upgraded || false}
              >
                <div className="pip-attribute-name">
                  <strong>{ATTRIBUTES[id].name}</strong>
                  <span className="pip-next-skill">
                    {levels[id] < 3
                      ? `Next: ${ATTRIBUTE_UPGRADES[id][levels[id]]}`
                      : "Fully trained. Keep an eye on the next job."}
                  </span>
                  {result && result.total > 0 && (
                    <small data-weak={needsWork.has(id)}>
                      {upgraded
                        ? "Upgraded for next job"
                        : `${result.passed}/${result.total} ${id === "research" ? "sources" : "checks"}${needsWork.has(id) ? " — Needs work" : ""}`}
                    </small>
                  )}
                </div>
                <span
                  className="pip-level"
                  aria-label={`${ATTRIBUTES[id].name} level ${levels[id]} of 3`}
                >
                  {[1, 2, 3].map((n) => (
                    <i key={n} data-filled={n <= levels[id]} />
                  ))}
                  <b>{levels[id]}/3</b>
                </span>
                <button
                  disabled={!canTrain || tokens < 1 || levels[id] >= 3}
                  title={
                    levels[id] >= 3
                      ? "Fully trained"
                      : !canTrain
                        ? "Finish or discard the current job before training"
                        : tokens < 1
                          ? "Answer office questions correctly to earn training tokens"
                          : ATTRIBUTE_UPGRADES[id][levels[id]]
                  }
                  aria-label={`Train ${ATTRIBUTES[id].name} for 1 token`}
                  onClick={() => train(id)}
                >
                  {levels[id] >= 3 ? "Max" : "+1 ◆"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {!canTrain && !teamBusy && active && !run && (
        <p className="pip-training-hint">
          This job’s skills are already set. Finish or discard it before
          training Pip.
        </p>
      )}
      {trained && (
        <p className="pip-unlocked" role="status">
          {ATTRIBUTES[trained].name} +1! I’ll use that training on my next job.
        </p>
      )}
      {active?.source === "authored" && (
        <p className="pip-mode">Guided job, scripted with no AI request</p>
      )}
      {active?.source === "fixture" && <p className="pip-mode">Test example</p>}
      {!experiencedDemo &&
        (game.team.lessons.length > 0 || game.team.evaluations.length > 0) &&
        notebook}
      <details className="pip-more">
        <summary>More</summary>
        <p>
          Training tokens are game points earned from correct replies. They buy
          better checklists and work aids, not guaranteed perfect answers or
          model retraining.
        </p>
        <details>
          <summary>What each attribute does</summary>
          <ul>
            {ATTRIBUTE_IDS.map((id) => (
              <li key={id}>
                <strong>{ATTRIBUTES[id].name}:</strong> {ATTRIBUTES[id].helps}
              </li>
            ))}
          </ul>
          <p>
            Efficiency adds planning, then faster tools. Research checks one
            source at level 1, all sources at level 2, and reduces question time
            at level 3. Accuracy adds citation checks; Delivery adds handoff
            templates; Communication adds clarification and escalation.
          </p>
        </details>
        {run && (
          <details>
            <summary>What happened on this job?</summary>
            <p>
              {run.score}/{run.total} checks passed before any corrections.{" "}
              {repaired
                ? "Jules corrects remaining mistakes when you finish; those repairs do not count as Pip improving."
                : ""}
            </p>
            <ol>
              {run.program.actions.map((_, i) => (
                <li key={i}>{actionLabel(task, run, i)}</li>
              ))}
            </ol>
            <ul>
              {run.checks.map((c) => (
                <li key={c.id}>
                  {c.met ? "✓" : "—"} {checkCaption(c)}
                </li>
              ))}
            </ul>
            <ul>
              {run.receipts.map((receipt, i) => (
                <li key={i}>
                  {receipt.replace(
                    "beginner source-checking skill is locked. Teach Check the source to unlock it.",
                    "source checking is locked. Train Research to level 1 to check a source.",
                  )}
                </li>
              ))}
            </ul>
          </details>
        )}
        {run?.attributes && (
          <details>
            <summary>Training used for this job</summary>
            <ul>
              {ATTRIBUTE_IDS.map((id) => (
                <li key={id}>
                  {ATTRIBUTES[id].name}: {run.attributes![id]}/3
                </li>
              ))}
            </ul>
          </details>
        )}
        <details>
          <summary>Recent jobs</summary>
          <ol>
            {game.team.history.map((h) => (
              <li key={h.id}>
                {parseTask(h.taskId)?.title}: {h.score}/{h.total}
                {h.source === "live"
                  ? " live"
                  : h.source === "authored"
                    ? " scripted"
                    : " test"}
                {h.repaired ? " — corrected by Jules" : ""}
              </li>
            ))}
          </ol>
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
      </details>
    </section>
  );
}
