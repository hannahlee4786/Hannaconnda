import Link from "next/link";
export const metadata = { title: "Privacy | Corporate Ladder" };
export default function Privacy() {
  return (
    <main className="privacy-page">
      <section className="story-panel">
        <h1>Privacy and saved progress</h1>
        <p>
          Your career, phrasebook and settings stay in this browser. There’s no
          account or cloud save. Clearing browser storage removes that progress.
        </p>
        <h2>Optional live team work</h2>
        <p>
          When you run a live team assignment, your current fictional game state
          is sent to our server to validate the request. The server sends Groq
          only the task, delegation choices, training levels, selected
          instructions and simulated work receipts. Your phrasebook, save ID and
          guest identifiers are not included in that provider request. Your
          saved team history stays in this browser; completed AI results use a
          two-day server cache. Guided examples make no AI request.
        </p>
        <h2>Optional AI situations</h2>
        <p>
          When you request an AI situation, your current fictional game state is
          sent to our server for validation. The server sends Groq selected
          context, including your rank, target phrase, practice counts and the
          distinction behind a recent missed answer. Groq prepares and reviews a
          new scene, with only small reference tweaks to authored replies when
          needed. Authored play and minigames work without AI requests.
        </p>
        <p>
          AI requests use a signed guest cookie that expires after one day. We
          keep hashed guest and IP identifiers to limit usage. Recent quota
          records and generated-result caches expire after two days;
          session-creation counters expire after one hour. An aggregate usage
          count remains until the launch quota is retired. These records live in
          Upstash.
        </p>
        <p>
          Vercel hosts the game and provides bot protection. Hosting and AI
          providers may process request metadata under their own policies.
        </p>
        <p>
          <a href="https://vercel.com/legal/privacy-policy">
            Vercel privacy policy
          </a>
          {" / "}
          <a href="https://groq.com/privacy-policy/">Groq privacy policy</a>
          {" / "}
          <a href="https://upstash.com/trust/privacy.pdf">
            Upstash privacy policy
          </a>
        </p>
        <Link href="/">Back to reception</Link>
      </section>
    </main>
  );
}
