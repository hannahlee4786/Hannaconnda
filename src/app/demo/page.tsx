import Link from "next/link";
import { DEMOS } from "../../content/demos";
import { RANKS } from "../../content/ranks";
export default function DemoHub() {
  return (
    <div className="game-shell demo-hub">
      <main id="main-content">
        <p className="section-label">Corporate Ladder</p>
        <h1>Take a look around.</h1>
        <p>
          Try an activity, jump to a later rank, or meet your AI intern. Each
          link starts a temporary career, so you can explore without changing
          your saved game.
        </p>
        <div className="inline-actions">
          <Link className="button primary" href="/">
            Play from the beginning
          </Link>
          <Link className="button" href="/play">
            Continue your career
          </Link>
        </div>
        <h2>Pick something to play</h2>
        <div className="demo-grid">
          {DEMOS.map((d) => (
            <article key={d.id}>
              <h3>{d.title}</h3>
              <p>{d.description}</p>
              <Link
                className="button"
                href={`/demo/${d.id}`}
                aria-label={`Open ${d.title}`}
              >
                Open{" "}
                {d.id === "ceo"
                  ? "the ending"
                  : d.id === "phrasebook"
                    ? "the phrasebook"
                    : "this demo"}{" "}
                →
              </Link>
            </article>
          ))}
        </div>
        <h2>Jump to a level</h2>
        <p>
          These start at the beginning of the chosen rank. Promotions and
          consequences work as they do in a normal career.
        </p>
        <ol className="demo-levels">
          {RANKS.map((r, i) => (
            <li key={r.title}>
              <Link href={`/test/${i + 1}`}>
                {r.title}
                {i === 7 ? " ending" : ""}
              </Link>
            </li>
          ))}
        </ol>
        <p className="demo-note">
          Ordinary conversations and minigames work without AI. Live jobs and AI
          situations use a shared allowance and can be unavailable. Opening a
          demo never makes an AI request.
        </p>
      </main>
    </div>
  );
}
