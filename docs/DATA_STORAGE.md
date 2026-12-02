# Where the project's data lives

The normal career is saved in the player's browser. The public AI service also uses server-side infrastructure. Those are separate storage responsibilities.

| Location | What it holds | What it does not do |
| --- | --- | --- |
| Browser `localStorage` | Career state: rank, readiness, warnings, active activity, phrase discovery, bounded learning history, Pip's wallet/attributes, bounded job records, legacy habits and settings | No login, account synchronization or automatic backup to another device |
| GitHub repository and deployed app | Source, authored questions and answer keys, phrase cards, fictional task facts, styles, local art, robot code, bundled font and labeled recorded-demo fixture | No normal player-career database |
| Vercel server | Runs validation and AI routes; uses server-only provider/session/Redis secrets and processes incoming requests | The app does not maintain a durable full-career save database here |
| Upstash Redis | Shared AI reservations, rolling limits, hashed guest/IP identifiers, cooldown state and completed AI result caches | Not the player's canonical career or phrasebook store |
| Groq | Receives selected fictional context/instructions for model inference and returns structured results | Not where the app saves or reloads careers |
| Local developer filesystem | Ignored environment configuration and private loopback AI budget/cache ledger when using local mode | Not the public Vercel shared limiter |

## Browser save details

The key is `corporate-ladder:first-promotion:v1`. That stable key is a lookup name; the current data envelope is **v9**, with supported v1–v8 migration. The `v1` in the key does not mean the current save format is version 1.

Storage belongs to an origin (scheme, hostname and port), browser profile and device. The production domain, localhost and separate preview domains have different storage. Another device or browser does not receive your career. Private browsing may discard it. Clearing site data removes it. Reading a career does not require an account or a server round trip.

The app saves accepted state, not an unlimited raw interaction log. Histories are bounded by their schemas. Unsupported/corrupt saves are preserved until explicit recovery. Conflicting tabs are guarded with career identity and revision checks.

Feature demos and level previews use temporary in-memory careers and settings. Reload restarts them; they do not overwrite normal progress. The experienced-crew demo restores a bundled, labeled recording of prior fictional live work with prepared career progression.

## What leaves the browser during live AI

**The distinction between storage and transmission matters.** Although the durable career save is local, a live request sends the current fictional game-state snapshot to the Vercel route so it can validate the request, phase, rank, active task and request identity. The server does not forward that complete snapshot to Groq.

For an AI situation, the provider receives selected rank/phrase context, practice counts, recent outcome distinctions and the authored question material needed for generation/review. For an intern assignment, the provider receives the task, staffing brief, training profile, selected instructions and simulated receipts. The team projection excludes the phrasebook, save ID, raw player feedback, cookies, IP identifiers and hidden grading keys.

Authored conversations, the three minigames, training purchases and guided intern examples make no model request. Normal page loads still contact the hosting service for the app and its assets. Opening a feature demo alone makes no model call.

## Server retention and guest identity

The app's signed HTTP-only guest cookie expires after one day. It supports rate limiting; it is not a cloud-save account.

Redis request/result entries expire after two days. Recent usage keys also receive two-day expirations while their rolling counts use a 24-hour window. Session-creation counters expire after one hour. The aggregate namespace usage counter remains until that launch quota is retired. Reloading the page does not reset these limits.

The application does not control all retention or metadata processing inside Vercel, Groq or Upstash. See the [public privacy page](https://corporate-ladder-scope.vercel.app/privacy) and each provider's linked policies. Do not claim that “nothing ever leaves the browser” or that provider retention is zero.

## What this means for a presentation

“Your progress is saved on this device. When you choose live AI, our server validates the game state and sends only the fields needed for the model task. Redis coordinates shared AI limits and temporary results; it does not synchronize your career.”

Source authorities: `src/persistence/save.ts`, `src/contracts/first-promotion.ts`, `src/ui/first-promotion/store.ts`, `src/server/public-access.ts`, `src/server/redis.ts`, `src/server/director.ts` and `src/server/team.ts`. Never show `.env.local` or server secrets during a code walkthrough.
