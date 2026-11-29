# Research and decision ledger

Access date: November 28, 2026. Sources below were opened and read during planning. Technical feasibility is based on documentation, not an installed build or a live API experiment. Team constraints come from the project brief. No interviews, playtest results or competition rules were supplied.

## 1. Findings that affect the build

| Question | Primary source | Finding | Limitation and implication |
| --- | --- | --- | --- |
| What already exists? | [Hannaconnda](https://github.com/hannahlee4786/Hannaconnda), clone at `7e0a713` | README-only public repo. | No stack to preserve. Runtime proposals need M0 verification. |
| How much narrative tooling is necessary? | [ink repository](https://github.com/inkle/ink) | Purpose-built interactive narrative language with an established runtime/tool ecosystem. | Tool existence doesn't settle our integration cost. Use typed blueprints for this small loop; revisit ink for larger story trees. |
| Can authored choices carry a game? | [80 Days, creator page](https://www.inklestudios.com/80days/) | A narrative adventure built around choices and routes. | Reference for choice framing, not evidence our game is fun. Borrow no text or assets. |
| Can office atmosphere work at small scope? | [Every day the same dream, creator page](https://www.molleindustria.org/everydaythesamedream/everydaythesamedream.html) | A compact workplace game with a clear thematic focus. | Different mechanics and purpose. Supports a small environmental vocabulary, not our AI claims. |
| Do we need a game engine? | [Phaser overview](https://docs.phaser.io/phaser/getting-started/what-is-phaser) | 2D browser game framework with JS/TS and Canvas/WebGL rendering. | Useful if movement becomes central. DOM scenes are a project design choice to reduce work and keep text accessible. |
| Can one web app proxy a model? | [Next.js route handlers](https://nextjs.org/docs/app/getting-started/route-handlers) | Server route handlers use web Request/Response APIs. | Doesn't verify our chosen SDK/runtime versions. Pin and smoke-test them at M0. |
| Is there a suitable initial model? | [Gemini 3.5 Flash-Lite model page](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) | Lists stable model identifier and structured-output/function-call support. | Account access, latency and narrative quality remain untested. Adapter plus M0 live check. |
| Does JSON structure guarantee a fair scene? | [Gemini structured outputs](https://aistudio.google.com/docs/structured-output) | Application validation is still needed for semantically incorrect values. | Schema validation alone can't establish best-choice correctness. Add fixed keys, semantic review and human evaluation. |
| What is the model cost envelope? | [Gemini pricing](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite) | Standard text rates listed at $0.30/M input and $2.50/M output; free/paid data-use terms differ. | Prices and account terms can change. No credit eligibility or billing approval established. Use token reservations and fictional data only. |
| Can the team rely on free quota? | [Gemini rate limits](https://aistudio.google.com/docs/rate-limits) | Quotas depend on project/model/tier. | Actual quota unknown. One key per teammate doesn't imply independent capacity. Record account capability privately at M0. |
| Where should credentials live? | [Gemini API keys](https://aistudio.google.com/docs/api-key) | Production browser code mustn't expose API keys; server proxy is the supported boundary. | Our local app still needs a safe environment file and ignored ledger. Don't commit values. |
| Is local save sufficient? | [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) | Browser-origin persistent storage; availability/persistence can vary by user settings and context. | Catch failures and invalid data; disclose no cross-device sync. Local data isn't authoritative for competitive scores. |
| What accessible behavior should guide UI? | [W3C WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/) | Keyboard, focus, contrast, reflow and target-size criteria are relevant. | This plan isn't a compliance audit. Test the actual game and document tested environments. |
| Can hosting be assumed free? | [Vercel Hobby](https://vercel.com/docs/plans/hobby) | A free plan has included usage and limits. | Not a model-inference budget or proof of team eligibility. Defer hosting until abuse/store/cost checks are designed. |
| Does public mean open-source licensed? | [GitHub licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) | An explicit license grants reuse permissions. | Repo had no license. Owner must decide; asset licenses are separate. |

## 2. Constraint ledger

**User requirements:** roughly ten contributors; single-player; choice-driven office narrative; junior-to-CEO progression; correct language depends on scenario and person; meaningful mistakes and recovery; nostalgic pixel style; evolution theme; an adaptive AI agent; genuinely fun play with feasible mini-games; public-facing repo docs; separate executable scopes; natural writing; push documentation to the supplied repo.

**Design decisions:** eight ranks, three-choice questions, fixed grades, one mini-game per attempt, two lightweight mini-game formats, three room bases, five NPC arcs, local-first release, provider adapter, memory/policy adaptation with explicit evaluation.

**Assumptions:** modern desktop browsers are acceptable; local laptop demonstration is acceptable; team can run Node and Git; an authorized model account will be available; exact competition dates can be confirmed at kickoff. These assumptions are reversible before their dependent milestone.

**Unknowns:** actual deadline/timezone, rubric, permitted reuse and AI-asset disclosure, definition of self-improvement, model quota/access, spending approval, team skill distribution, license choice, public-hosting requirement. Each has an owner and resolution gate in PRD section 12.

## 3. Feasibility conclusions

The expensive uncertainty is fair live generation, so test it at M0 with the same immutable choices the game will use. A simple app cannot eliminate semantic ambiguity by asking a model for JSON. Keep authored content available and make its source visible.

A choose-your-own-adventure doesn't require a free-roaming simulation. Reusing one reply renderer across conversations, email and a two-beat meeting leaves enough effort for writing, reactions and playtesting. That's the scope recommendation, not a guarantee of enjoyment.

In-session adaptation is implementable with explicit estimates and short critique memory. Whether it satisfies the competition's interpretation of evolution must be confirmed. Whether it improves scenario quality must be measured. Neither follows from an architecture diagram.

## 4. Research handoff

Before implementation, W01 verifies supported package/runtime versions, the proposed model's access and token accounting. W10 obtains the actual competition rules and replaces the unverified judging assumptions. W06/W05 test generated context fairness. Revisit a source when a package, provider, price or hosting plan changes; don't copy this date forward without checking it.
