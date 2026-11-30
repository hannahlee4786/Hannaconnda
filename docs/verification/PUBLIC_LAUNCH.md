# Public launch verification

Local release gates: 104 unit tests; 74 desktop/mobile browser tests; 18 focused director and Priority Board browser tests; formatting, lint, type checking and production build. Seven groups of atomic reservations and durable-result checks passed against the dedicated Upstash Free database, using isolated temporary test namespaces and no provider calls.

Privacy was checked at 390px and 1280px without horizontal overflow or browser errors. Existing generated screenshots were restored; public-launch images are separate. Offline agent evaluation remains an offline result, not evidence of educational effectiveness.

Repairs found during preparation: preserve explicit JSON null in Redis results by storing the raw completed JSON; initialize browser BotID only away from loopback; require an explicit human and non-bot verdict on the public server. Public failures fail closed and preserve authored play.

Hosted verification is pending deployment. Production is restricted to Vercel Hobby, Groq Free and Upstash Free. The production Groq key expires December 29, 2026. GitHub automatic deployment requires the repository owner to grant Vercel access; authenticated CLI releases remain available.
