"use client";
import { useEffect, useRef, useState } from "react";
import { nextKind } from "../../core/career.ts";
import { authoredProgram, execute } from "../../team/simulation.ts";
import { parseTask, taskFor } from "../../team/tasks.ts";
import { actionLabel, delegationBrief } from "../../team/desk.ts";
import {
  ATTRIBUTES,
  ATTRIBUTE_IDS,
  attributeLevels,
  attributeResults,
  tokenBalance,
} from "../../team/attributes.ts";
import type { AttributeId, Brief } from "../../team/contracts.ts";
import { gameStore, useGameStore } from "./store.ts";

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
export function TeamDesk({ onClose }: { onClose?: () => void }) {
  const { game, blocked, teamBusy, teamMessage } = useGameStore();
  const [priority, setPriority] = useState<Brief["priority"]>("delivery");
  const [filed, setFiled] = useState<number | null>(null);
  const [trained, setTrained] = useState<AttributeId | null>(null);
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
  const disabled = blocked || teamBusy;
  const canTrain =
    !disabled && game.rank < 8 && (!active || (!!run && !active.requestId));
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
  const resting = game.rank === 8 || (!active && nextKind(game) !== "ordinary");
  const start = (scripted = false) => {
    setTrained(null);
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
    if (gameStore.teamUpgrade(id)) setTrained(id);
  };
  let title = "Ready for a job?";
  let speech =
    "Send me to help Robin. Then use your training tokens on anything I got wrong.";
  if (resting) {
    title = game.rank === 8 ? "We made it!" : "Your turn!";
    speech =
      game.rank === 8
        ? `We finished ${game.team.finished} jobs together.`
        : "Answer office questions to earn training tokens. I’ll be here when you get back.";
  }
  if (filed !== null) {
    title = "Job finished!";
    speech = `+${filed} readiness. Your training will help on my next job.`;
  }
  if (teamBusy) {
    title = "On it!";
    speech = "Let me try Robin’s update with my current training.";
  } else if (run && filed === null) {
    title = negative.length ? "Here’s how I did!" : "Nice, a clean job!";
    speech = negative.length
      ? "I got some things right and some things wrong. Train a weak spot for next time."
      : "Everything passed this time. You can save your tokens for a tougher job.";
  }
  return (
    <section
      className="team-desk pip-game pip-training"
      aria-label="Pip’s desk"
    >
      <header className="pip-top">
        <div>
          <p className="section-label">Your work buddy</p>
          <h2>Pip</h2>
        </div>
        <span className="pip-wallet" role="status" aria-label="Training tokens">
          ◆ {tokens} <small>training {tokens === 1 ? "token" : "tokens"}</small>
        </span>
      </header>
      <div
        className="pip-scene"
        data-busy={teamBusy}
        data-happy={!!trained || filed !== null}
      >
        <div
          className="pip-character"
          role="img"
          aria-label={teamBusy ? "Pip working" : "Pip, your office buddy"}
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
      </div>
      {!teamBusy && performance.length > 0 && (
        <section className="pip-report" aria-label="Job report">
          <h3>
            {run ? "This job" : "Last job"}
            {practice ? " · guided example" : ""}
          </h3>
          <div className="pip-report-columns">
            <div>
              <h4>✓ Went well</h4>
              {positive.length ? (
                <ul>
                  {positive.slice(0, 2).map((p) => (
                    <li key={p.id}>{REPORTS[p.id].good}</li>
                  ))}
                </ul>
              ) : (
                <p>
                  {(
                    run
                      ? run.checks.some((c) => c.id === "submitted" && c.met)
                      : performance.some(
                          (p) => p.id === "delivery" && p.passed > 0,
                        )
                  )
                    ? "Sent the work for review."
                    : "A first attempt. We’ll build from here."}
                </p>
              )}
            </div>
            <div>
              <h4>↗ Work on</h4>
              {negative.length ? (
                <ul>
                  {negative.slice(0, 2).map((p) => (
                    <li key={p.id}>{REPORTS[p.id].bad}</li>
                  ))}
                </ul>
              ) : (
                <p>No missed checks this time.</p>
              )}
            </div>
          </div>
        </section>
      )}
      <section className="pip-attribute-panel" aria-label="Pip’s attributes">
        <h3>Train Pip</h3>
        <p className="pip-training-hint">
          {tokens > 0
            ? "Spend 1 token for +1 level. Upgrades help on the next job."
            : "Each fully correct office answer earns 1 training token."}
        </p>
        <ul className="pip-attributes">
          {ATTRIBUTE_IDS.map((id) => {
            const result = performance.find((p) => p.id === id);
            const upgraded = beforeLevels && levels[id] > beforeLevels[id];
            return (
              <li key={id}>
                <div className="pip-attribute-name">
                  <strong>{ATTRIBUTES[id].name}</strong>
                  {result && result.total > 0 && (
                    <small data-weak={needsWork.has(id)}>
                      {upgraded
                        ? "Upgraded for next job"
                        : `${result.passed}/${result.total} ${id === "research" ? "sources" : "checks"}${needsWork.has(id) ? " · Needs work" : ""}`}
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
                  title={ATTRIBUTES[id].helps}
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
      {trained && (
        <p className="pip-unlocked" role="status">
          {ATTRIBUTES[trained].name} +1! I’ll use that training on my next job.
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
          <button className="primary" disabled={disabled} onClick={finish}>
            Finish job (+{reward})
          </button>
        )}
      </div>
      {teamMessage && !teamBusy && (
        <p className="pip-error" role="status">
          {teamMessage}
        </p>
      )}
      {active?.source === "authored" && (
        <p className="pip-mode">Guided job · scripted, no AI request</p>
      )}
      {active?.source === "fixture" && <p className="pip-mode">Test example</p>}
      <details className="pip-more">
        <summary>More</summary>
        <p>
          Training tokens are game points earned from correct replies. They buy
          better checklists and work aids, not guaranteed perfect answers or
          model retraining.
        </p>
        {!teamBusy && !run && !resting && filed === null && (
          <button disabled={disabled} onClick={() => start(true)}>
            Try a guided example
          </button>
        )}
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
                  {c.met ? "✓" : "—"} {c.label}
                </li>
              ))}
            </ul>
            <ul>
              {run.receipts.map((receipt, i) => (
                <li key={i}>{receipt}</li>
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
                {h.repaired ? " · corrected by Jules" : ""}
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
