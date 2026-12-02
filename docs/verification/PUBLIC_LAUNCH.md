# Public launch verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

Local release gates: 104 unit tests; 74 desktop/mobile browser tests; 18 focused director and Priority Board browser tests; formatting, lint, type checking and production build. Seven groups of atomic reservations and durable-result checks passed against the dedicated Upstash Free database, using isolated temporary test namespaces and no provider calls.

Privacy was checked at 390px and 1280px without horizontal overflow or browser errors. Existing generated screenshots were restored; public-launch images are separate. Offline agent evaluation remains an offline result, not evidence of educational effectiveness.

Repairs found during preparation: preserve explicit JSON null in Redis results by storing the raw completed JSON; initialize browser BotID only away from loopback; require an explicit human and non-bot verdict on the public server. Public failures fail closed and preserve authored play.

Public launch completed at https://corporate-ladder-scope.vercel.app. Deployment `dpl_CNGVfhuczYGEwzXjj9ypFYzChsYG` serves runtime source commit `03ea0d6` on Vercel Node 24 in iad1. It was built without assigning the public alias, verified in normal Chrome, then promoted.

Two real Groq situations were accepted (one on the generated production URL and one on the canonical origin), each requiring two provider calls: generation and review. The shared ledger retained two reservations and their completed results. On the canonical origin, a Fit awarded exactly two readiness points and one activity; reloading retained the scene, score and phrasebook entry. Priority Board opened with its constraints and working ordering controls on the hosted build. The complete minigame/career paths are covered by the 74 local browser tests.

Unauthenticated HTTP clients received 200 for reception, play, privacy and the final test chapter. Cross-origin generation returned 403, same-origin generation without a signed guest returned 401, and session creation without browser verification returned 403. These negative checks consumed no provider calls. Generated deployment URLs retain Vercel authentication protection; the canonical public production URL works without signing in.

Evidence: `outputs/public-hosted-http.json`, `outputs/public-ai-verification.json`, and `images/public-launch/public-ai-fit.png`. Production is restricted to Vercel Hobby, Groq Free and Upstash Free. The production Groq key expires December 29, 2026. GitHub automatic deployment requires the repository owner to grant Vercel access; authenticated CLI releases remain available.
