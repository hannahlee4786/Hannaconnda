"use client";
import { authoredProgram, execute } from "../../team/simulation.ts";
import { nextKind } from "../../core/career.ts";
import { useState } from "react";
import { gameStore, useGameStore } from "./store.ts";
import {
  defaultBrief,
  JOB_IDS,
  LESSONS,
  parseTask,
  rosterFor,
  taskFor,
} from "../../team/tasks.ts";
import type { Brief, LessonId } from "../../team/contracts.ts";
export function TeamDesk() {
  const { game, blocked, teamBusy, teamMessage } = useGameStore();
  const [draft, setDraft] = useState<Brief>(() =>
    defaultBrief(game?.rank ?? 1),
  );
  if (!game) return null;
  const a = game.team.active;
  const task = a
    ? parseTask(a.taskId)!
    : taskFor(game.rank, game.team.finished);
  const brief = a?.brief ?? draft;
  const roster = rosterFor(game.rank);
  const dispatch = (
    payload: Parameters<typeof gameStore.dispatch>[0] extends infer A
      ? A extends { careerId: string; expectedRevision: number }
        ? Omit<A, "careerId" | "expectedRevision">
        : never
      : never,
  ) =>
    gameStore.dispatch({
      ...payload,
      careerId: game.id,
      expectedRevision: game.revision,
    } as Parameters<typeof gameStore.dispatch>[0]);
  const update = (patch: Partial<Brief>) => setDraft({ ...draft, ...patch });
  const notebook = (
    <details className="team-notebook">
      <summary>Team notebook</summary>
      <p>
        Strategy v{game.team.version}. {game.team.finished} completed
        assignments. New careers start a new team.
      </p>
      <p>
        {game.team.lessons.length
          ? game.team.lessons.map((id) => LESSONS[id].title).join("; ")
          : "No tested lessons retained yet."}
      </p>
      {game.team.memories.map((m) => (
        <p key={m.lesson}>
          <strong>{LESSONS[m.lesson].title}</strong> came from {m.taskId} (
          {m.observedSource}); observed checks: {m.failures.join(", ")}.
          Retained after live comparison {m.evaluationId}, v{m.version}.
        </p>
      ))}
      {game.team.evaluations.map((e) => (
        <article key={e.id}>
          <h3>{LESSONS[e.lesson].title}</h3>
          <p>
            {e.source} comparison, v{e.parent} → v{e.version}. {e.reason}
          </p>
          <p>Evidence: {e.evidenceId}</p>
          <ul>
            {e.cases.map((c) => (
              <li key={c.id}>
                {c.split}: {c.before} → {c.after} of {c.total} ({c.id})
              </li>
            ))}
          </ul>
        </article>
      ))}
      <ul>
        {game.team.history.map((h) => (
          <li key={h.id}>
            {parseTask(h.taskId)?.title}: {h.score}/{h.total} checks, {h.source}
            {h.repaired ? ", repaired by Jules" : ""}, strategy v{h.version}.
          </li>
        ))}
      </ul>
      <p>
        These small comparisons test instructions on fictional tasks. They do
        not train the model or prove broad improvement.
      </p>
      {!a &&
        game.rank < 8 &&
        game.team.lessons.join() !== game.team.previous.join() && (
          <button
            disabled={blocked}
            onClick={() => dispatch({ type: "team-rollback" })}
          >
            Restore previous strategy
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
            ? `${game.team.finished} assignments reviewed together. Here is what the team actually kept.`
            : "No team assignments recorded in this career."}
        </p>
        {notebook}
      </section>
    );
  if (!a && nextKind(game) !== "ordinary")
    return (
      <section className="team-desk">
        <h2>Handoff filed</h2>
        <p>
          The team is ready for your next ordinary activity. Finish the
          scheduled inbox, meeting or review first.
        </p>
        {notebook}
      </section>
    );
  const run = a?.run;
  const suggested = run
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
    : null;
  return (
    <section className="team-desk" aria-label="Team desk">
      <p className="section-label">
        {roster.length === 1
          ? "Mentor an intern"
          : `Manage ${roster.length} colleagues`}
      </p>
      <h2>{task.title}</h2>
      <p>{task.brief}</p>
      <ul className="team-roster">
        {roster.map((member) => (
          <li key={member.id}>
            <strong>
              {member.name}, {member.role}
            </strong>
            <span>
              {member.voice} Faster at {member.strength}.
            </span>
          </li>
        ))}
      </ul>
      <p className="footnote">
        Fictional work only. Review before points change. One assignment counts
        as one activity. Live work shares the limited Free AI allowance with
        situations.
      </p>
      {!run && (
        <>
          <fieldset disabled={!!a || blocked || teamBusy}>
            <legend>Delegate the work</legend>
            {task.jobs.map((job) => (
              <div className="team-job" key={job.id}>
                <div>
                  <strong>
                    {job.id.toUpperCase()}. {job.title}
                  </strong>
                  <p>
                    {job.minutes} min, due by minute {job.by}
                    {job.depends
                      ? `; after ${job.depends.toUpperCase()}`
                      : ""}. {job.stream}.{" "}
                    {job.ownerMissing
                      ? "Confirm the owner before work."
                      : "Owner supplied."}
                  </p>
                </div>
                <label>
                  Assign {job.id.toUpperCase()}
                  <select
                    aria-label={`Assign ${job.id.toUpperCase()}`}
                    value={brief.owners[JOB_IDS.indexOf(job.id)]}
                    onChange={(e) => {
                      const owners = [...draft.owners];
                      owners[JOB_IDS.indexOf(job.id)] = e.target
                        .value as Brief["owners"][number];
                      update({ owners });
                    }}
                  >
                    {roster.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="team-review">
                  <input
                    type="checkbox"
                    checked={brief.review.includes(job.id)}
                    onChange={(e) =>
                      update({
                        review: e.target.checked
                          ? [...draft.review, job.id].slice(
                              -task.reviewCapacity,
                            )
                          : draft.review.filter((id) => id !== job.id),
                      })
                    }
                  />
                  Review {job.id.toUpperCase()}
                </label>
              </div>
            ))}
            <p>
              Jules can review {task.reviewCapacity} reports. Review can correct
              facts or an owner, but cannot undo a missed deadline.
              Non-specialists take one extra minute per job.
            </p>
            <label>
              First job
              <select
                aria-label="First job"
                value={brief.order[0]}
                onChange={(e) =>
                  update({
                    order: [
                      e.target.value as Brief["order"][number],
                      ...draft.order.filter((id) => id !== e.target.value),
                    ],
                  })
                }
              >
                {task.jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.id.toUpperCase()}. {j.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Autonomy
              <select
                aria-label="Autonomy"
                value={brief.autonomy}
                onChange={(e) =>
                  update({ autonomy: e.target.value as Brief["autonomy"] })
                }
              >
                <option value="check-in">Check in with Jules</option>
                <option value="independent">Work independently</option>
              </select>
            </label>
            {game.rank >= 7 && (
              <label>
                Protect this workstream
                <select
                  aria-label="Protect this workstream"
                  value={brief.priority}
                  onChange={(e) =>
                    update({ priority: e.target.value as Brief["priority"] })
                  }
                >
                  <option value="delivery">Delivery</option>
                  <option value="research">Research</option>
                </select>
              </label>
            )}
          </fieldset>
          {!a && (
            <button
              className="primary"
              disabled={blocked}
              onClick={() => gameStore.teamStart(draft)}
            >
              Save this brief
            </button>
          )}
        </>
      )}
      {a && !teamBusy && (
        <div className="actions">
          <button
            className="primary"
            disabled={blocked}
            onClick={() => gameStore.teamRun("assignment")}
          >
            {run ? "Retry live assignment" : "Run live assignment"}
          </button>
          <button
            disabled={blocked}
            onClick={() => gameStore.teamRun("assignment", true)}
          >
            Use authored practice
          </button>
        </div>
      )}
      {teamBusy && (
        <div role="status">
          <p>Working through the brief… No points have changed.</p>
          <button onClick={() => gameStore.cancelTeam()}>
            Cancel live preparation
          </button>
        </div>
      )}
      {teamMessage && <p role="status">{teamMessage}</p>}
      {run && (
        <div className="team-result">
          <p className="source-label">
            {a.source === "live"
              ? "Live Groq work"
              : a.source === "fixture"
                ? "Test fixture"
                : "Authored practice"}
          </p>
          <h3>Review the handoff</h3>
          <p>
            {run.score} of {run.total} checks met.{" "}
            {a.source !== "live" &&
              "This is scripted practice, not live agent evidence."}
          </p>
          <details>
            <summary>What happened</summary>
            <ol>
              {run.receipts.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
          </details>
          <ul className="team-checks">
            {run.checks
              .filter((c) => !c.met)
              .map((c) => (
                <li key={c.id}>Needs work: {c.label}</li>
              ))}
          </ul>
          <details>
            <summary>All checks</summary>
            <ul>
              {run.checks.map((c) => (
                <li key={c.id}>
                  {c.met ? "Pass" : "Needs work"}: {c.label}
                </li>
              ))}
            </ul>
          </details>
          <details>
            <summary>Suggested repair from Jules</summary>
            <p>
              Authored correction using your brief: {suggested!.score}/
              {suggested!.total} checks. Capacity and deadlines still apply.
              Change the delegation by discarding this brief if needed.
            </p>
            <ol>
              {suggested!.receipts.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
          </details>
          <fieldset disabled={blocked || teamBusy || !!a.evaluation}>
            <legend>Coach one specific mistake</legend>
            {(Object.keys(LESSONS) as LessonId[])
              .filter(
                (id) =>
                  !game.team.lessons.includes(id) &&
                  run.checks.some(
                    (c) =>
                      !c.met &&
                      LESSONS[id].checks.some((k) => c.id.endsWith(k)),
                  ),
              )
              .map((id) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="lesson"
                    checked={a.candidate === id}
                    onChange={() =>
                      dispatch({ type: "team-coach", lesson: id })
                    }
                  />
                  {LESSONS[id].title}
                </label>
              ))}
            {!run.checks.some((c) => !c.met) && (
              <p>No observed mistake to coach on this assignment.</p>
            )}
          </fieldset>
          {a.candidate && (
            <p>
              <strong>Candidate lesson:</strong>{" "}
              {LESSONS[a.candidate].instruction} Linked to this handoff; it
              stays a candidate until tested.
            </p>
          )}
          {a.candidate && !a.evaluation && (
            <button
              disabled={blocked || teamBusy}
              onClick={() => gameStore.teamRun("evaluate")}
            >
              Test lesson on unfamiliar work
            </button>
          )}
          {a.evaluation && (
            <p role="status">
              {a.evaluation.reason} See the team notebook for paired scores.
            </p>
          )}
          <div className="actions">
            <button
              className="primary"
              disabled={blocked || teamBusy}
              onClick={() => dispatch({ type: "team-accept", repair: true })}
            >
              Apply suggested repair (+
              {suggested!.score === suggested!.total ? 2 : 1})
            </button>
            <button
              disabled={
                blocked || teamBusy || run.score < Math.ceil(run.total / 2)
              }
              onClick={() => dispatch({ type: "team-accept", repair: false })}
            >
              Accept current work (+{run.score === run.total ? 2 : 1})
            </button>
          </div>
          <p className="footnote">
            Repair credits Jules’s review. It does not improve the agent’s
            measured score.
          </p>
        </div>
      )}
      {a && (
        <button
          disabled={blocked || teamBusy}
          onClick={() => dispatch({ type: "team-cancel" })}
        >
          Discard assignment without scoring
        </button>
      )}
      {notebook}
    </section>
  );
}
