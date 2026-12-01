"use client";
import { useEffect, useRef, useState } from "react";
import { authoredProgram, execute } from "../../team/simulation.ts";
import { nextKind } from "../../core/career.ts";
import { gameStore, useGameStore } from "./store.ts";
import { parseTask, rosterFor, taskFor } from "../../team/tasks.ts";
import {
  actionLabel,
  assignee,
  coachingOptions,
  delegationBrief,
  HABITS,
  jobName,
  jobOutcome,
} from "../../team/desk.ts";
import type { Brief } from "../../team/contracts.ts";

export function TeamDesk({
  experiencedDemo = false,
}: {
  experiencedDemo?: boolean;
}) {
  const [notebookOpen, setNotebookOpen] = useState(experiencedDemo);
  const { game, blocked, teamBusy, teamMessage } = useGameStore();
  const [priority, setPriority] = useState<Brief["priority"]>("delivery");
  const [filed, setFiled] = useState<number | null>(null);
  const a = game?.team.active;
  const stage =
    filed !== null
      ? "filed"
      : a?.evaluation
        ? "tested"
        : a?.run
          ? "result"
          : "job";
  const previousStage = useRef(stage);
  useEffect(() => {
    if (previousStage.current !== stage) {
      previousStage.current = stage;
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(`[data-team-stage-heading="${stage}"]`)
          ?.focus(),
      );
    }
  }, [stage]);
  if (!game) return null;
  const task = a
    ? parseTask(a.taskId)!
    : taskFor(game.rank, game.team.finished);
  const roster = rosterFor(game.rank);
  const solo = roster.length === 1;
  const who = solo ? "Pip" : "the crew";
  const subject = solo ? "Pip" : "The crew";
  const brief = a?.brief ?? delegationBrief(task, priority);
  const run = a?.run;
  const failed = run?.checks.filter((c) => !c.met) ?? [];
  const teachable = run ? coachingOptions(run, game.team.lessons) : [];
  const practice = a?.source === "authored";
  const evaluation = a?.evaluation;
  const kept = evaluation?.accepted && evaluation.source === "live";
  const repair = failed.length > 0;
  const corrected =
    run && repair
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
  const disabled = blocked || teamBusy;
  const dispatch = (
    payload:
      | { type: "team-cancel" | "team-rollback" }
      | { type: "team-accept"; repair: boolean },
  ) =>
    gameStore.dispatch({
      ...payload,
      careerId: game.id,
      expectedRevision: game.revision,
    });
  const start = (authored = false) =>
    a
      ? gameStore.teamRun("assignment", authored)
      : gameStore.teamDelegate(brief, authored);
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
      {!a &&
        game.rank < 8 &&
        game.team.lessons.join() !== game.team.previous.join() && (
          <button
            disabled={disabled}
            onClick={() => dispatch({ type: "team-rollback" })}
          >
            Undo last saved habit
          </button>
        )}
    </details>
  );
  if (game.rank === 8)
    return (
      <section className="team-desk">
        <h2>The crew you brought along</h2>
        <p>
          {game.team.finished
            ? `${game.team.finished} jobs filed together.`
            : "No team assignments recorded in this career."}
        </p>
        {notebook}
      </section>
    );
  if (filed !== null || (!a && nextKind(game) !== "ordinary"))
    return (
      <section className="team-desk">
        <p className="section-label">Back to the floor</p>
        <h2 tabIndex={-1} data-team-stage-heading="filed">
          Handoff filed
        </h2>
        <p>
          {filed !== null
            ? `+${filed} readiness. That counts as one career activity.`
            : "Finish your scheduled inbox, meeting or review before the next job."}
        </p>
        <p>
          {game.team.lessons.length
            ? `${subject} will carry the saved habits into the next job.`
            : "The next job is another chance to find a habit worth keeping."}
        </p>
        {filed !== null && nextKind(game) === "ordinary" && (
          <button onClick={() => setFiled(null)}>See the next job</button>
        )}
        <p className="footnote">Close this desk to return to the office.</p>
        {notebook}
      </section>
    );
  return (
    <section className="team-desk team-apprentice" aria-label="Team desk">
      <header className="team-agent-header">
        <div className="team-agent-badge" aria-hidden="true">
          {solo ? "P" : roster.length}
        </div>
        <div>
          <p className="section-label">
            {solo ? "Your AI intern" : "Your AI crew"}
          </p>
          <h2>
            {solo
              ? "Pip learns on the job."
              : "A bigger desk. The same habits."}
          </h2>
          <p>
            {game.team.lessons.length} saved{" "}
            {game.team.lessons.length === 1 ? "habit" : "habits"}{" "}
            <span className="team-version">v{game.team.version}</span>
          </p>
        </div>
      </header>
      {experiencedDemo && notebook}
      {!run && !teamBusy && (
        <p className="team-intro">
          The AI does the office work. You catch a mistake, teach a habit, and
          test whether it helps on the next job.
        </p>
      )}
      {!run && (
        <>
          <section className="team-job-ticket" aria-label="Job to delegate">
            <p className="section-label">Job {game.team.finished + 1}</p>
            <h3 tabIndex={-1} data-team-stage-heading="job">
              {task.title}
            </h3>
            <p>
              {game.rank >= 7
                ? "The board wants two updates, but the crew can’t promise both. Choose which workstream to protect."
                : game.rank >= 4
                  ? "The morning update needs delivery and research. Your crew can share the work while you handle the floor."
                  : "Robin needs a reliable update for the morning meeting. Give Pip the packet to check and hand off."}
            </p>
            {game.rank >= 7 && !a && (
              <fieldset className="team-priority">
                <legend>Which promise should the crew keep?</legend>
                {(["delivery", "research"] as const).map((value) => (
                  <label
                    className="team-choice"
                    data-selected={priority === value}
                    key={value}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={value}
                      checked={priority === value}
                      disabled={disabled}
                      onChange={() => setPriority(value)}
                    />
                    <span>
                      {value === "delivery"
                        ? "Protect delivery"
                        : "Protect research"}
                    </span>
                  </label>
                ))}
                <p className="footnote">
                  The other stream needs an honest exception, not a missed
                  promise.
                </p>
              </fieldset>
            )}
            {a && game.rank >= 7 && <p>Protecting {brief.priority}.</p>}
          </section>
          {!teamBusy && (
            <div className="team-next">
              <button
                className="primary"
                disabled={disabled}
                onClick={() => start()}
              >{`Give ${who} the job`}</button>
              <p>
                Uses live AI. Only this fictional job and saved habits go to
                Groq.
              </p>
              <p className="footnote">
                One activity worth 1–2 readiness points. No real-time timer.
              </p>
              <details>
                <summary>Try without live AI</summary>
                <p>
                  Watch a scripted attempt and try coaching. Practice doesn’t
                  add habits to the live agent.
                </p>
                <button disabled={disabled} onClick={() => start(true)}>
                  Play a practice job (no AI)
                </button>
              </details>
            </div>
          )}
          <details>
            <summary>Job details and crew</summary>
            <ul className="team-ticket-jobs">
              {task.jobs.map((job) => (
                <li key={job.id}>
                  <strong>{jobName(task, job.id)}</strong>
                  <span>
                    {roster.find((m) => m.id === assignee(brief, job.id))?.name}
                    {job.depends
                      ? `, after ${jobName(task, job.depends).toLowerCase()}`
                      : ""}
                  </span>
                </li>
              ))}
            </ul>

            <p>
              The clock below is simulated. The AI handles the order; you don’t
              need to schedule each task.
            </p>
            <ul>
              {task.jobs.map((job) => (
                <li key={job.id}>
                  {jobName(task, job.id)}: {job.minutes} minutes before
                  specialty adjustments, due by minute {job.by}.
                </li>
              ))}
            </ul>
            <ul>
              {roster.map((m) => (
                <li key={m.id}>
                  <strong>
                    {m.name}, {m.role}.
                  </strong>{" "}
                  {m.voice}
                </li>
              ))}
            </ul>
            <p>
              No automatic source corrections are applied to new jobs. You’ll
              see the agent’s own attempt.
            </p>
            {a && (
              <p>
                This job uses its saved staffing plan, including any review
                choices made before the redesign.
              </p>
            )}
          </details>
        </>
      )}
      {run && (
        <>
          <div className="team-attempt-label">
            {a.source === "live"
              ? "Live AI attempt"
              : a.source === "fixture"
                ? "Test fixture"
                : "Scripted practice — no live AI"}
          </div>
          <section className="team-handoff" aria-label="Agent handoff">
            <p className="section-label">{task.title}</p>
            <h3 tabIndex={-1} data-team-stage-heading="result">
              {failed.length
                ? `${subject} has a habit to work on.`
                : "A clean handoff."}
            </h3>
            <p className="team-action-receipt">
              The agent chose{" "}
              {run.program.actions.filter((op) => op.kind === "read").length}{" "}
              source reads,{" "}
              {run.program.actions.filter((op) => op.kind === "ask").length}{" "}
              questions and{" "}
              {
                run.program.actions.filter((op) => op.kind === "escalate")
                  .length
              }{" "}
              exceptions.
            </p>
            <ul className="team-work-results">
              {task.jobs.map((job) => {
                const ok = !run.checks.some(
                  (c) => c.id.startsWith(job.id + ":") && !c.met,
                );
                return (
                  <li key={job.id} data-ok={ok}>
                    <strong>{jobName(task, job.id)}</strong>
                    <span>{ok ? "PASS" : "NEEDS WORK"}</span>
                    <p>{jobOutcome(task, run, job.id)}</p>
                  </li>
                );
              })}
            </ul>
            <details>
              <summary>
                Watch the agent’s moves ({run.program.actions.length})
              </summary>
              <ol className="team-moves">
                {run.program.actions.map((_, i) => (
                  <li key={i}>{actionLabel(task, run, i)}</li>
                ))}
              </ol>
            </details>
            <details>
              <summary>
                Scorecard and source receipts ({run.score}/{run.total})
              </summary>
              <ul>
                {run.checks.map((c) => (
                  <li key={c.id}>
                    {c.met ? "Pass" : "Needs work"}: {c.label}
                  </li>
                ))}
              </ul>
              <ol>
                {run.receipts.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ol>
            </details>
          </section>
          {!evaluation && (
            <section className="team-coaching" aria-label="Coach the agent">
              <h3>
                {teachable.length
                  ? "What should stick next time?"
                  : "Nothing new to teach from this job."}
              </h3>
              <p>
                {teachable.length
                  ? `Choose one habit to test. ${subject} will try three jobs with and without it. It stays only if a different live job improves and the other scores hold.`
                  : "You can file this handoff and try another job."}
              </p>
              {practice && teachable.length > 0 && (
                <p className="footnote">
                  Practice shows a scripted comparison. It won’t change the live
                  agent’s habits.
                </p>
              )}
              <div className="team-habit-options">
                {teachable.map((id) => (
                  <button
                    key={id}
                    disabled={disabled}
                    onClick={() => gameStore.teamTeach(id, practice)}
                  >
                    <strong>
                      {a.candidate === id ? "Retry: " : "Teach: "}
                      {HABITS[id].title}
                    </strong>
                    <span>{HABITS[id].why}</span>
                  </button>
                ))}
              </div>
              {teachable.length > 0 && !practice && (
                <p className="footnote">
                  Each test uses live AI allowance. You can also file the job
                  without teaching.
                </p>
              )}
            </section>
          )}
          {evaluation && (
            <section
              className="team-evolution"
              aria-label="Lesson test result"
              role="status"
            >
              <p className="section-label">
                {evaluation.source === "live"
                  ? "Live lesson test"
                  : evaluation.source === "authored"
                    ? "Practice lesson test"
                    : "Fixture lesson test"}
              </p>
              <h3 tabIndex={-1} data-team-stage-heading="tested">
                {kept
                  ? `Habit saved. Hello, v${game.team.version}.`
                  : evaluation.source === "authored"
                    ? "Practice finished. No live habit saved."
                    : "That habit didn’t earn its place yet."}
              </h3>
              <p>
                <strong>{HABITS[evaluation.lesson].title}.</strong>{" "}
                {kept
                  ? `${subject} will use this instruction on future jobs.`
                  : evaluation.source === "authored"
                    ? "This was a scripted demonstration. A live comparison is needed to save a habit."
                    : "The test needs a gain on different work with no lower scores elsewhere. The saved habits stay as they were."}
              </p>
              <p>
                Your first handoff:{" "}
                <strong>
                  {run.score}/{run.total} checks passed.
                </strong>{" "}
                The test below uses fresh attempts, so its scores can differ
                from that first handoff.
              </p>
              <table>
                <caption>Fresh attempts with and without the lesson</caption>
                <thead>
                  <tr>
                    <th scope="col">Job</th>
                    <th scope="col">Without lesson</th>
                    <th scope="col">With lesson</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluation.cases.map((c, i) => (
                    <tr key={c.id}>
                      <th scope="row">
                        {["Same job (rerun)", "New job", "Another test job"][i]}
                      </th>
                      <td>
                        {c.before}/{c.total}
                      </td>
                      <td>
                        {c.after}/{c.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
          {!teamBusy && (
            <div className="team-next team-file">
              <button
                className="primary"
                disabled={disabled}
                onClick={() => {
                  if (dispatch({ type: "team-accept", repair }))
                    setFiled(reward);
                }}
              >
                File handoff (+{reward})
              </button>
              <p>
                {repair
                  ? "Jules corrects the remaining mistakes and files the job."
                  : "Jules signs off on the finished job."}{" "}
                {evaluation
                  ? "Your lesson test is recorded separately."
                  : "You can teach a habit first, or finish here."}
              </p>
            </div>
          )}
        </>
      )}
      {teamBusy && (
        <div className="team-progress" role="status">
          <strong>
            {run
              ? "Testing the habit on three jobs…"
              : `${subject} is reading and doing the work…`}
          </strong>
          <p>
            {run
              ? "Comparing the current instructions with your lesson. No habit has been saved yet."
              : "The AI is choosing its own moves. Your score hasn’t changed."}
          </p>
          <button onClick={() => gameStore.cancelTeam()}>
            Stop and keep my progress
          </button>
        </div>
      )}
      {teamMessage && !evaluation && (
        <p className="team-status" role="status">
          {teamMessage}
        </p>
      )}
      {a && (
        <details className="team-discard">
          <summary>Leave this job</summary>
          <p>Discard the unfinished job without points. Saved habits stay.</p>
          <button
            disabled={disabled}
            onClick={() => dispatch({ type: "team-cancel" })}
          >
            Discard job
          </button>
        </details>
      )}
      {!experiencedDemo && notebook}
    </section>
  );
}
