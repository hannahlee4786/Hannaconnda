"use client";
import { useEffect, useState } from "react";
import type { Brief, Run } from "../../team/contracts.ts";
import { jobName, assignee } from "../../team/desk.ts";
import {
  actionCaption,
  actionActor,
  actionMotion,
  agentResult,
  type AgentMotion,
} from "../../team/presentation.ts";
import { rosterFor, type Task } from "../../team/tasks.ts";
import { AgentBot } from "./agent-bot.tsx";

export function AgentCrew({
  task,
  brief,
  run,
  busy,
  error,
  trained,
  reducedMotion,
  eventId,
}: {
  task: Task;
  brief: Brief;
  run?: Run | null;
  busy: boolean;
  error: boolean;
  trained: boolean;
  reducedMotion: boolean;
  eventId: number;
}) {
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!playing || !run || paused) return;
    const timer = window.setTimeout(() => {
      if (step + 1 < run.program.actions.length) setStep(step + 1);
      else {
        setPlaying(false);
        setStep(-1);
      }
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [playing, step, run, paused]);
  const action = run && step >= 0 ? run.program.actions[step] : null;
  const actor = action ? actionActor(brief, action) : null;
  const motionPaused = paused || reducedMotion;
  const team = rosterFor(task.rank);
  return (
    <section className="agent-crew-panel" aria-label="AI crew">
      <ul className="agent-crew" data-count={team.length}>
        {team.map((member) => {
          const assigned = task.jobs.filter(
            (job) => assignee(brief, job.id) === member.id,
          );
          const result = run ? agentResult(task, brief, run, member.id) : null;
          let motion: AgentMotion = "idle";
          let status = assigned.length
            ? assigned.map((job) => jobName(task, job.id)).join("; ")
            : "No work assigned";
          if (busy) {
            motion = member.id === "pip" ? "thinking" : "idle";
            status =
              member.id === "pip"
                ? "Waiting for the AI plan"
                : "Waiting for the plan";
          } else if (playing && run) {
            motion = actor === member.id ? actionMotion(run, step) : "idle";
            status =
              actor === member.id
                ? motion === "review"
                  ? "This step needs review"
                  : {
                      work: "Working",
                      read: "Checking a source",
                      plan: "Planning work",
                      clarify: "Confirming the request",
                      ask: "Confirming an owner",
                      escalate: "Raising a blocker",
                      report: "Writing the update",
                      handoff: "Preparing the handoff",
                      submit: "Submitting for review",
                    }[action!.kind]
                : "Waiting for a turn";
          } else if (trained && member.id === "pip") {
            motion = "upgraded";
            status = "Trained for the next job";
          } else if (result) {
            motion = result.motion;
            status = result.total
              ? `${result.passed}/${result.total} checks passed${result.motion === "review" ? "; needs review" : ""}`
              : "No work assigned";
          } else if (error && member.id === "pip") {
            motion = "review";
            status = "Plan unavailable; try again or use a guided example";
          }
          return (
            <li key={member.id} data-agent={member.id} data-motion={motion}>
              <AgentBot
                agent={member.id}
                motion={motion}
                reducedMotion={motionPaused}
                eventId={`${eventId}:${step}`}
              />
              <div>
                <strong>{member.name}</strong>
                <span className="agent-role">{member.role}</span>
                <p>{status}</p>
              </div>
            </li>
          );
        })}
      </ul>
      {busy && (
        <p className="agent-replay-note">
          Waiting for a complete plan. Recorded actions appear after the task
          returns.
        </p>
      )}
      {run && (
        <div className="agent-replay" aria-label="Recorded job replay">
          <p className="agent-replay-note">
            {playing
              ? `Recorded job replay, step ${step + 1} of ${run.program.actions.length}.`
              : "Replay the recorded actions to see who did what. This won’t rerun the AI or change the result."}
          </p>
          {playing && (
            <p className="agent-replay-action" aria-live="off">
              {rosterFor(7).find((m) => m.id === actor)?.name}:{" "}
              {actionCaption(task, run, step)}
            </p>
          )}
          <div className="inline-actions">
            {!playing ? (
              <button
                onClick={() => {
                  setStep(0);
                  setPlaying(true);
                  setPaused(false);
                }}
              >
                Watch job replay
              </button>
            ) : (
              <>
                <button onClick={() => setPaused(!paused)}>
                  {paused ? "Resume replay" : "Pause replay"}
                </button>
                <button
                  onClick={() => {
                    if (step + 1 < run.program.actions.length) {
                      setStep(step + 1);
                      setPaused(true);
                    } else {
                      setPlaying(false);
                      setStep(-1);
                    }
                  }}
                >
                  Next recorded action
                </button>
                <button
                  onClick={() => {
                    setPlaying(false);
                    setStep(-1);
                    setPaused(false);
                  }}
                >
                  Show final result
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
