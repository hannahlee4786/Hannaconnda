import Link from "next/link";
import { RANKS } from "../../content/ranks";
export default function TestLevels() {
  return (
    <div className="game-shell">
      <main>
        <h1>Choose a level to test</h1>
        <p>
          <Link href="/demo">
            Try minigames, the AI intern and other features directly →
          </Link>
        </p>
        <p>
          Each link opens a temporary career. Your saved progress stays where
          you left it.
        </p>
        <ol className="encounter-list">
          {RANKS.map((rank, i) => (
            <li key={rank.title}>
              <Link className="button" href={`/test/${i + 1}`}>
                {rank.title}
                {i === 7 ? " ending" : ""}
              </Link>
            </li>
          ))}
        </ol>
        <p>
          <Link href="/play">Return to your saved career</Link>
        </p>
      </main>
    </div>
  );
}
