"use client";
import { gameStore, useGameStore } from "./store.ts";
import { focusPhrase } from "../../director/practice.ts";
import { offers } from "../../core/career.ts";
import { PHRASE_BY_ID } from "../../content/catalog.ts";
import { adaptationPlan } from "../../director/adaptation.ts";

export function DirectorControls() {
  const snapshot = useGameStore();
  const { game, blocked, directing, directorMessage, directorOffer } = snapshot;
  if (!game) return null;
  const first = offers(game)[0],
    target = first ? focusPhrase(first) : null;
  const rows = game.learning.phrases.filter((p) => p.phraseId === target);
  const plan = first ? adaptationPlan(game, first) : null;
  return (
    <aside className="director-controls" aria-label="Situation source">
      <label className="director-toggle">
        <input
          type="checkbox"
          checked={game.director.mode === "ai"}
          disabled={blocked || directing}
          onChange={(e) =>
            gameStore.dispatch({
              type: "director-mode",
              mode: e.target.checked ? "ai" : "authored",
              careerId: game.id,
              expectedRevision: game.revision,
            })
          }
        />{" "}
        Try AI situations
      </label>
      <p className="footnote">
        {game.director.mode === "ai"
          ? "AI adapts the situation to your rank and practice history. The authored corporate-lingo replies stay intact."
          : "You're playing authored situations. Higher ranks bring closer choices, and missed concepts get more practice."}
      </p>
      <p className="footnote">
        AI situations share a limited fictional game snapshot with Groq. Your
        saved progress stays in this browser.
      </p>
      {directing && (
        <div role="status">
          <p>Preparing and checking your situation…</p>
          <button onClick={() => gameStore.cancelDirector()}>
            Cancel preparation
          </button>
        </div>
      )}
      {!directing && directorMessage && (
        <div role="status">
          <p>{directorMessage}</p>
          {directorOffer && (
            <button
              className="primary"
              disabled={blocked}
              onClick={() => gameStore.authoredContinuation()}
            >
              Use authored scene
            </button>
          )}
        </div>
      )}
      <details className="director-notes">
        <summary>Practice notes</summary>
        <p>
          {target
            ? `Next target: ${PHRASE_BY_ID[target].text}. ${rows.length ? "Selected using your phrase practice history." : "No recorded practice for this phrase yet."}`
            : first
              ? `Next target: ${first.topic}. Selected using your question practice history.`
              : "The next activity uses authored content."}
        </p>
        {plan && (
          <p>
            {game.director.mode !== "ai"
              ? "Authored questions keep this rank's challenge while missed concepts get more practice."
              : plan.mode === "revisit"
                ? "This concept needs another look. AI will try a different setting and make the key facts concrete."
                : plan.mode === "transfer"
                  ? "You've used this concept well more than once. AI will test it in a subtler situation with the same corporate lingo."
                  : "Your next question follows this rank's challenge."}{" "}
            {plan.challenge}
          </p>
        )}
        <p>
          {game.learning.clock} graded replies recorded. Recent phrases get a
          break before another practice scene, when another target is available.
        </p>
        {game.director.traces.length > 0 ? (
          <ul>
            {game.director.traces.slice(-3).map((t) => (
              <li key={t.requestId}>
                {t.status === "accepted"
                  ? "Situation accepted"
                  : "AI unavailable"}
                ; {t.calls} provider calls, {t.elapsedMs} ms.{" "}
                {t.codes.length
                  ? `Checks: ${t.codes.join(", ")}.`
                  : "No checks rejected the candidate."}
              </li>
            ))}
          </ul>
        ) : (
          <p>No AI requests recorded in this career.</p>
        )}
        {game.director.proposals.map((proposal) => (
          <p key={proposal.id}>
            A context-writing change is proposed after {proposal.count} failed
            checks. It hasn’t been activated; comparison and review are still
            required.
          </p>
        ))}
        <p>
          Missed concepts return after a short break. Successful concepts get
          more space. Live question framing also adapts to your recent results;
          it can still get a question wrong, so rejected questions never count
          against you.
        </p>
      </details>
    </aside>
  );
}
