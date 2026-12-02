# Public deployment

Corporate Ladder is deployed on Vercel with an account-free browser save and optional Groq scenes. Public AI requests require bot verification, an HTTP-only signed guest session, exact allowed origins and shared atomic reservations in Upstash Redis. Local review mode remains loopback-only and uses its private filesystem ledger.

## Public environment

Configure server-only Production variables in the Vercel project. Never prefix secrets with `NEXT_PUBLIC_` or commit environment files.

| Variable | Production value / purpose |
| --- | --- |
| `DIRECTOR_ENABLED` | `true` |
| `DIRECTOR_PROVIDER` | `groq` |
| `DIRECTOR_BILLING_MODE` | `free` |
| `DIRECTOR_MODEL` | `openai/gpt-oss-120b` |
| `DIRECTOR_GROQ_FREE_PLAN_CONFIRMED` | `true`, only while the organization is verified Free |
| `GROQ_API_KEY` | Dedicated production key |
| `DIRECTOR_STORE` | `upstash` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Dedicated Free database REST connection |
| `DIRECTOR_QUOTA_NAMESPACE` | Stable versioned launch namespace; never reset it to bypass usage |
| `DIRECTOR_SESSION_SECRET` | Cryptographically random server secret, at least 32 characters |
| `DIRECTOR_PUBLIC_ORIGIN` | Exact canonical HTTPS origin, without a path |
| `DIRECTOR_MAX_TRANSACTIONS` | `10000` total reserved transactions for this namespace |
| `DIRECTOR_MAX_DAILY_REQUESTS` | `1000` potential calls reserved in a rolling 24 hours |
| `DIRECTOR_MAX_USD` | `0` |
| `DIRECTOR_SPEND_AUTHORIZED` | `false` |
| `DIRECTOR_INPUT_USD_PER_MILLION`, `DIRECTOR_OUTPUT_USD_PER_MILLION` | `0` |

Vercel supplies `VERCEL=1` and its exact `VERCEL_URL`. That deployment's own HTTPS URL is also accepted so the prepared deployment can be verified before assigning the canonical domain. Arbitrary subdomains and arbitrary preview URLs are not allowed. Preview environments without configured secrets fail closed to authored continuation. Do not expose production secrets to untrusted preview code.

The public application refuses the filesystem ledger, another provider or paid fallback. Keep the Groq organization on Free; zero-dollar application configuration cannot enforce an external account's billing plan. Provider rate limits may still return unavailable; the authored path remains playable.

## Shared limits

`src/server/redis.ts` sends one Lua `EVAL` for atomic admission and reservation, using Redis server time. Every transaction reserves four potential calls, with no refunds. Checks include lifetime count, rolling-day allowance, **250 transactions per guest/day**, **250 per IP/day**, and **seven transactions globally per minute**. A provider429 stores a global cooldown. Pending/conflicting requests are denied; identical completed requests are cached for the signed guest without new provider calls.

Guest cookies expire after one day, use the `__Host-` prefix, Secure, HttpOnly, SameSite=Strict and Path=/. Session creation is bot-checked and capped at ten new sessions per IP/hour. AI generation independently rechecks bot status and the signed cookie. There is no bot-check bypass on the public server. Localhost builds omit the client challenge because they use the separately guarded local route.

Raw IPs and raw guest IDs are not stored in Redis: identifiers are keyed HMAC digests. Recent reservations and result caches have two-day expiry; mint counters expire after one hour. The lifetime total remains. Cached results preserve their original serialized JSON to retain explicit null fields. Do not enable eviction on the quota database or delete/reset production quota keys. If shared storage, bot verification, signing configuration or result persistence fails, return authored continuation without scoring a generated encounter.

## Build and launch

Use Node24 and npm11. `vercel.json` selects Next.js, `npm ci`, `npm run build`, and `iad1`, matching the database's N. Virginia region. `.vercelignore` excludes credentials, private local state, historical work, docs, tests, outputs and local builds from the deployment upload. These files remain in Git where appropriate.

Run `npm run check` and `npm run test:e2e -- --workers=4` before release. The browser suite forces local mode and director-off configuration so it cannot consume production quota. Never rebuild `.next` while a production server or suite is using it.

After linking the authorized project and configuring environment variables, use `vercel deploy --prod --skip-domain` to prepare the full production deployment before launch. Verify the prepared URL with a normal browser, including live AI. Assign the production alias only after the deployed checks pass. Retain the previous deployment for rollback; do not reset the shared quota namespace during rollback.

On November 29, 2026, the transferred repository `mihirduvedi/Hannaconnda` was connected to the existing `corporate-ladder-scope` project after the user verified GitHub access and approved adding this repository to the existing Vercel app. Vercel’s project API and Git settings both confirm the connection, with production branch `main`. The local origin now points to the transferred repository. The prior GitHub app permission blocker is resolved. Feature-branch pushes use preview deployments; production follows main. CLI deployment remains available and must preserve the same production quota namespace. Linking did not merge the intern feature or replace the existing production deployment.

## Operations and verification

- Authored play, Inbox Triage, Meeting Rescue and Priority Board continue without AI requests.
- Opt-in AI shares a limited fictional snapshot with Groq. `/privacy` explains browser progress, signed guests, quota records and providers.
- A production Groq key must be renewed before its expiry; rotate the server variable and redeploy without changing quota state.
- `scripts/verify-shared-store.mjs --live` uses disposable unique `verify-*` namespaces to exercise the real store without provider calls, then removes only those test keys. Supply REST credentials through the server environment or an ignored credential file.
- Real public browser smoke is distinct from injected unit/browser fixtures. An accepted scene must show Live AI, preserve scoring and reload, and leave normal authored and minigame paths usable.
- Check unauthenticated generation, foreign-origin requests and bot requests fail before provider access. Do not disable protection just to make automated production tests pass.

Primary references: [BotID setup](https://vercel.com/docs/botid/get-started), [Upstash REST](https://upstash.com/docs/redis/features/restapi), [Vercel request headers](https://vercel.com/docs/headers/request-headers), [environment variables](https://vercel.com/docs/environment-variables).

## November 30 intern release

The approved intern feature was fast-forwarded into `main` at `cf6b0ee` and
automatically deployed to Production. Vercel deployment
`dpl_AThFFwR4tpM9h7q8vTK4GeQfRxsh` reached READY and owns the public
[corporate-ladder-scope.vercel.app](https://corporate-ladder-scope.vercel.app) alias.
Native public-browser verification completed a real AI assignment, a live lesson
comparison, habit retention and one scored handoff. Access protection, production
credentials and the existing shared quota namespace were retained. Full evidence:
[`verification/PUBLIC_INTERN_RELEASE.md`](verification/PUBLIC_INTERN_RELEASE.md).

The demo allowance reserves at most 1,000 provider calls per rolling day (250 four-call transactions), with seven transactions per minute (at most 28 calls). This matches the published Free request ceilings for the pinned model; provider token limits and organization-specific limits may stop requests earlier. Provider cooldowns and the existing namespace/usage records remain intact. No paid fallback is enabled.
