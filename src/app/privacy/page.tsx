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
          When you run a live team assignment or test a lesson, Groq receives
          the fictional task facts, your delegation choices and selected
          coaching instructions. We do not send your phrasebook or personal text
          to this feature. Team history and lessons stay in your browser; short
          completed AI results share the same two-day cache and usage limits as
          situations. Authored practice makes no AI request.
        </p>
        <h2>Optional AI situations</h2>
        <p>
          When you turn on AI situations, the game sends a limited snapshot of
          your fictional career and recent phrase practice to our server and
          Groq to prepare and review a new scene, with only small reference
          tweaks to authored replies when needed. That includes practice counts
          and the distinction behind a recent missed answer, so the next
          question can approach it differently. Authored play and minigames work
          without AI requests.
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
