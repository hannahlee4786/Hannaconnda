"use client";
import { authoredProgram, execute } from "../../team/simulation.ts";
import { nextKind } from "../../core/career.ts";
import { useEffect, useId, useRef, useState } from "react";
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
  const stage = !game?.team.active
    ? "plan"
    : game.team.active.run
      ? "review"
      : "saved";
  const previousStage = useRef(stage);
  useEffect(() => {
    if (previousStage.current !== stage) {
      previousStage.current = stage;
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>("[data-team-stage-heading]")
          ?.focus(),
      );
    }
  }, [stage]);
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
        <h2 tabIndex={-1} data-team-stage-heading>
          Handoff filed
        </h2>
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
  const failed = run?.checks.filter((c) => !c.met) ?? [];
  const teachable = (Object.keys(LESSONS) as LessonId[]).filter(
    (id) =>
      !game.team.lessons.includes(id) &&
      failed.some((c) => LESSONS[id].checks.some((k) => c.id.endsWith(k))),
  );
  const runButtons = (
    <div className="team-run-options">
      <div>
        <button
          className="primary"
          disabled={blocked || teamBusy}
          onClick={() => gameStore.teamRun("assignment")}
        >
          {run ? "Retry live assignment" : "Run live assignment"}
        </button>
        <p>
          Let the AI read the sources, ask questions, and do the work. Uses the
          limited live allowance.
        </p>
      </div>
      <div>
        <button
          disabled={blocked || teamBusy}
          onClick={() => gameStore.teamRun("assignment", true)}
        >
          Try practice (no AI)
        </button>
        <p>
          A scripted example using the same task checks. Makes no AI requests.
        </p>
      </div>
    </div>
  );
  return (
    <section className="team-desk" aria-label="Team desk">
      <div className="team-mission">
        <p className="section-label">
          {roster.length === 1
            ? "Mentor Pip"
            : `Manage ${roster.length} colleagues`}
        </p>
        <h2>{task.title}</h2>
        <p>
          <strong>Your goal:</strong>{" "}
          {roster.length === 1
            ? "Help Pip deliver accurate work on time, then teach one useful lesson from any mistake."
            : "Give the crew a workable plan, review their handoff, and coach a mistake."}
        </p>
        <p>
          Finishing counts as one career activity worth 1–2 readiness points.
          There is no real-time timer.
        </p>
      </div>
      <ol className="team-steps" aria-label="Assignment steps">
        <li aria-current={!a || !run ? "step" : undefined}>
          <b>1. Plan</b>
          <span>Choose how to delegate.</span>
        </li>
        <li aria-current={run && !a.evaluation ? "step" : undefined}>
          <b>2. Review</b>
          <span>Inspect the finished work.</span>
        </li>
        <li aria-current={a?.evaluation ? "step" : undefined}>
          <b>3. Coach</b>
          <span>Test a lesson, then finish.</span>
        </li>
      </ol>
      <details className="team-roster">
        <summary>Meet your {roster.length === 1 ? "intern" : "team"}</summary>
        <ul>
          {roster.map((member) => (
            <li key={member.id}>
              <strong>
                {member.name}, {member.role}
              </strong>
              <span>
                {member.voice} Faster at{" "}
                {member.strength === "coordination"
                  ? "dependent handoffs"
                  : member.strength}
                .
              </span>
            </li>
          ))}
        </ul>
      </details>
      {!a ? (
        <>
          <h3 tabIndex={-1} data-team-stage-heading>
            1. Make a plan
          </h3>
          <p>
            {task.brief} Tasks below share a simulated clock that starts at
            zero.
          </p>
          <fieldset className="team-plan" disabled={blocked}>
            <legend>The work to delegate</legend>
            {task.jobs.map((job) => (
              <article className="team-job" key={job.id}>
                <h4>
                  {job.id.toUpperCase()}. {job.title}
                </h4>
                <p>
                  <strong>Takes {job.minutes} minutes.</strong> Due by minute{" "}
                  {job.by}.
                  {job.depends && (
                    <> Start after task {job.depends.toUpperCase()}.</>
                  )}
                </p>
                <p className="footnote">
                  {job.ownerMissing
                    ? "The agent must confirm who owns this task before starting."
                    : "The owner is already confirmed."}
                </p>
                {roster.length > 1 ? (
                  <ChoiceGroup
                    label={`Assign ${job.id.toUpperCase()}`}
                    value={brief.owners[JOB_IDS.indexOf(job.id)]}
                    options={roster.map((m) => ({
                      value: m.id,
                      title: m.name,
                      hint:
                        m.strength === "coordination"
                          ? "Dependent handoffs"
                          : m.strength === "delivery"
                            ? "Delivery tasks"
                            : "Research tasks",
                    }))}
                    onChange={(value) => {
                      const owners = [...draft.owners];
                      owners[JOB_IDS.indexOf(job.id)] =
                        value as Brief["owners"][number];
                      update({ owners });
                    }}
                  />
                ) : (
                  <p className="team-assignee">
                    Assigned to Pip. You’ll choose a priority and how much help
                    to give.
                  </p>
                )}
              </article>
            ))}
            <ChoiceGroup
              label="First job"
              hint="Choose what to prioritize. The agent still needs to respect task dependencies."
              value={brief.order[0]}
              options={task.jobs.map((j) => ({
                value: j.id,
                title: `${j.id.toUpperCase()}. ${j.title}`,
              }))}
              onChange={(value) =>
                update({
                  order: [
                    value as Brief["order"][number],
                    ...draft.order.filter((id) => id !== value),
                  ],
                })
              }
            />
            <ChoiceGroup
              label="Autonomy"
              hint="Decide whether Jules will double-check selected reports before the handoff is graded."
              value={brief.autonomy}
              options={[
                {
                  value: "check-in",
                  title: "Check in with Jules",
                  hint: "Use the review slots below.",
                },
                {
                  value: "independent",
                  title: "Work independently",
                  hint: "No automatic corrections from Jules.",
                },
              ]}
              onChange={(value) =>
                update({
                  autonomy: value as Brief["autonomy"],
                  review: value === "independent" ? [] : draft.review,
                })
              }
            />
            {brief.autonomy === "check-in" && (
              <fieldset className="team-review-options">
                <legend>What should Jules double-check?</legend>
                <p>
                  Choose up to {task.reviewCapacity}{" "}
                  {task.reviewCapacity === 1 ? "report" : "reports"}. Each check
                  costs one simulated minute and can fix facts or an owner, but
                  cannot undo a missed deadline.
                </p>
                <div className="team-choice-options">
                  {task.jobs.map((job) => (
                    <label
                      key={job.id}
                      className="team-choice"
                      data-selected={brief.review.includes(job.id)}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Review ${job.id.toUpperCase()}`}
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
                      <span>Review {job.id.toUpperCase()}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {game.rank >= 7 && (
              <ChoiceGroup
                label="Protect this workstream"
                hint="The crew should finish this stream and raise an exception for the other one instead of promising everything."
                value={brief.priority}
                options={[
                  { value: "delivery", title: "Delivery" },
                  { value: "research", title: "Research" },
                ]}
                onChange={(value) =>
                  update({ priority: value as Brief["priority"] })
                }
              />
            )}
            {roster.length > 1 && (
              <p className="footnote">
                One colleague can only work on one task at a time. Different
                colleagues can work in parallel. A non-specialist takes one
                extra minute per task.
              </p>
            )}
          </fieldset>
          <div className="team-next">
            <button
              className="primary"
              disabled={blocked}
              onClick={() => gameStore.teamStart(draft)}
            >
              Save this brief
            </button>
            <p>
              Saves your choices. Next you’ll choose live AI or scripted
              practice; this button makes no AI request.
            </p>
          </div>
        </>
      ) : (
        <>
          {!run && (
            <>
              <h3 tabIndex={-1} data-team-stage-heading>
                1. Plan saved. Send it to the team.
              </h3>
              <p>
                Choose one mode below. Nothing is scored until you review the
                result.
              </p>
            </>
          )}
          <details className="team-saved-plan">
            <summary>Your saved plan</summary>
            <ul>
              {task.jobs.map((job) => (
                <li key={job.id}>
                  {job.id.toUpperCase()}. {job.title}:{" "}
                  {
                    roster.find(
                      (m) => m.id === brief.owners[JOB_IDS.indexOf(job.id)],
                    )?.name
                  }
                  ; {job.minutes} minutes, due by minute {job.by}
                  {job.depends ? `, after ${job.depends.toUpperCase()}` : ""}.
                </li>
              ))}
            </ul>
            <p>
              First priority: {brief.order[0].toUpperCase()}.{" "}
              {brief.autonomy === "check-in"
                ? `Jules checks ${brief.review.length ? brief.review.map((id) => id.toUpperCase()).join(", ") : "no reports"}.`
                : "The team works independently."}
            </p>
            {game.rank >= 7 && <p>Protecting {brief.priority}.</p>}
            {!run && (
              <button
                disabled={blocked || teamBusy}
                onClick={() => {
                  setDraft(structuredClone(brief));
                  dispatch({ type: "team-cancel" });
                }}
              >
                Change the plan
              </button>
            )}
          </details>
          {teamBusy ? (
            <div className="team-progress" role="status">
              <p>
                The team is working through the brief… No points have changed.
              </p>
              <button onClick={() => gameStore.cancelTeam()}>
                Cancel live preparation
              </button>
            </div>
          ) : (
            !run && runButtons
          )}
          {teamMessage && (
            <p className="team-status" role="status">
              {teamMessage}
            </p>
          )}
          {run && (
            <div className="team-result">
              <p className="source-label">
                {a.source === "live"
                  ? "Live Groq work"
                  : a.source === "fixture"
                    ? "Test fixture"
                    : "Scripted practice"}
              </p>
              <h3 tabIndex={-1} data-team-stage-heading>
                2. Review the handoff
              </h3>
              <p>
                <strong>
                  {run.score} of {run.total} checks passed.
                </strong>{" "}
                {failed.length
                  ? "Read what needs work, then choose a lesson or finish with corrections."
                  : "All checks passed. You can approve this handoff."}
              </p>
              {a.source !== "live" && (
                <p className="footnote">
                  This is a scripted example, not live AI work.
                </p>
              )}
              <ul className="team-checks">
                {failed.slice(0, 4).map((c) => (
                  <li key={c.id}>Needs work: {c.label}</li>
                ))}
              </ul>
              <details>
                <summary>
                  {failed.length > 4
                    ? `All ${run.total} checks (${failed.length} need work)`
                    : "All checks"}
                </summary>
                <ul>
                  {run.checks.map((c) => (
                    <li key={c.id}>
                      {c.met ? "Pass" : "Needs work"}: {c.label}
                    </li>
                  ))}
                </ul>
              </details>
              <details>
                <summary>What the agent actually did</summary>
                <ol>
                  {run.receipts.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ol>
              </details>
              <h3>3. Coach, then finish</h3>
              <p>
                Optional: teach one lesson about an observed mistake. Testing
                checks whether it helps on different work; the team only keeps
                it if the comparison improves.
              </p>
              {teachable.length > 0 && (
                <fieldset disabled={blocked || teamBusy || !!a.evaluation}>
                  <legend>Choose one lesson to teach</legend>
                  {teachable.map((id) => (
                    <label
                      className="team-choice"
                      data-selected={a.candidate === id}
                      key={id}
                    >
                      <input
                        type="radio"
                        name="lesson"
                        checked={a.candidate === id}
                        onChange={() =>
                          dispatch({ type: "team-coach", lesson: id })
                        }
                      />
                      <span>{LESSONS[id].title}</span>
                    </label>
                  ))}
                </fieldset>
              )}
              {a.candidate && (
                <p>
                  <strong>Candidate lesson:</strong>{" "}
                  {LESSONS[a.candidate].instruction} It isn’t a retained lesson
                  yet.
                </p>
              )}
              {a.candidate && !a.evaluation && (
                <div className="team-next">
                  <button
                    disabled={blocked || teamBusy}
                    onClick={() => gameStore.teamRun("evaluate")}
                  >
                    Test lesson on unfamiliar work
                  </button>
                  <p>
                    Uses live AI allowance. A tie or a worse result keeps the
                    current strategy. You can finish without testing.
                  </p>
                </div>
              )}
              {a.evaluation && (
                <p role="status">
                  {a.evaluation.reason} Open Team notebook for the
                  before-and-after scores.
                </p>
              )}
              {!teachable.length && !a.candidate && (
                <p>
                  No new lesson to test from this handoff. You can finish below.
                </p>
              )}
              <details>
                <summary>See Jules’s suggested corrections</summary>
                <p>
                  Scripted correction using your plan: {suggested!.score}/
                  {suggested!.total} checks. It can fix evidence or planning
                  errors, but workload and deadlines still apply.
                </p>
                <ol>
                  {suggested!.receipts.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ol>
              </details>
              <div className="team-finish">
                <div>
                  <button
                    className="primary"
                    disabled={blocked || teamBusy}
                    onClick={() =>
                      dispatch({ type: "team-accept", repair: true })
                    }
                  >
                    Finish with corrections (+
                    {suggested!.score === suggested!.total ? 2 : 1})
                  </button>
                  <p>
                    Jules applies the suggested corrections. This finishes the
                    activity; it doesn’t count as the AI learning.
                  </p>
                </div>
                <div>
                  <button
                    disabled={
                      blocked ||
                      teamBusy ||
                      run.score < Math.ceil(run.total / 2)
                    }
                    onClick={() =>
                      dispatch({ type: "team-accept", repair: false })
                    }
                  >
                    Approve as-is (+{run.score === run.total ? 2 : 1})
                  </button>
                  <p>
                    Accept the current handoff. At least half the checks must
                    pass.
                  </p>
                </div>
              </div>
              <details>
                <summary>Run this assignment again</summary>
                <p>
                  Replaces this draft with another attempt. No career points
                  change until you approve or finish.
                </p>
                {!teamBusy && runButtons}
              </details>
            </div>
          )}
          <div className="team-discard">
            <button
              disabled={blocked || teamBusy}
              onClick={() => dispatch({ type: "team-cancel" })}
            >
              Discard assignment without scoring
            </button>
            <p>
              Leave this assignment without points. Existing lessons stay saved.
            </p>
          </div>
        </>
      )}
      {notebook}
    </section>
  );
}
function ChoiceGroup({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  options: { value: string; title: string; hint?: string }[];
  onChange: (value: string) => void;
}) {
  const name = useId();
  return (
    <fieldset className="team-choice-group" aria-label={label}>
      <legend>{label}</legend>
      {hint && <p>{hint}</p>}
      <div className="team-choice-options">
        {options.map((option) => (
          <label
            className="team-choice"
            key={option.value}
            data-selected={value === option.value}
          >
            <input
              type="radio"
              name={name}
              aria-label={option.title}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>
              <strong>{option.title}</strong>
              {option.hint && <small>{option.hint}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
