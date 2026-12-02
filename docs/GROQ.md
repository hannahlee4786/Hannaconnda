# Groq Free local setup

The director supports Groq through the fixed `https://api.groq.com/openai/v1/chat/completions` endpoint with strict JSON Schema and the pinned `openai/gpt-oss-120b` model. It generates fictional setup text and reviews it against fixed replies. The catalog, scoring and progression stay authoritative. See [director behavior](AI_DIRECTOR.md) and [real live evidence](verification/GROQ_LIVE.md).

## Start locally

1. Keep the Groq organization on **Free**. Create a limited-lifetime key in the Groq console.
2. Copy `.env.example` to ignored `.env.local`. Set `GROQ_API_KEY` privately, `DIRECTOR_ENABLED=true`, and `DIRECTOR_GROQ_FREE_PLAN_CONFIRMED=true` only after checking the organization billing page. Set `DIRECTOR_STATE_DIR` to an absolute private durable directory, such as this checkout's `.director-local/groq-free`.
3. Retain provider `groq`, billing mode `free`, model `openai/gpt-oss-120b`, transaction cap `12`, rolling-day request cap `48`, maximum USD `0`, and paid-spend authorization `false`.
4. Run `npm ci`, then `npm run dev -- --hostname 127.0.0.1 --port 3200`. Open `/test/1`, enable **Try AI situations**, and choose an ordinary coworker card. Accepted scenes display a **Live AI situation** source label. A rejected or unavailable request offers authored continuation.

Local developers need their own privately configured credentials to run live AI. Public game visitors do not need a key: the deployed routes use server credentials and shared limits. Keep local environment files private, check the actual key expiry in the provider console and restart the server after configuration changes.

## Limits and failure behavior

Each transaction reserves four calls before requesting anything, even when only two are used. The committed `.env.example` defaults to twelve total transactions and forty-eight reserved requests in a rolling twenty-four-hour period; private development limits may differ. Reservations are not refunded. This limits local usage without relying on a token-price estimate. Preserve the ledger; do not reset it to bypass a cap. Historical smoke runs consumed reservations; those are not a current usage balance.

A 429 stops the transaction, stores a bounded Retry-After cooldown, and never automatically retries. Provider schema rejection can use the existing single repair allowance; no transaction exceeds two generations and two reviews. Exact model, origin, schemas, response size and time bounds remain checked. Errors preserve only safe status/code diagnostics, not provider failed-generation or reasoning text. `include_reasoning:false` suppresses returned reasoning.

Groq Free requires an explicit verified-Free attestation; it refuses paid mode, another model or automatic provider fallback. **The application cannot enforce the organization's external billing plan.** Keep the account on Free: changing its billing externally invalidates the attestation. A zero-dollar local ledger is not independent proof of a provider invoice. The OpenAI path remains separately gated by explicit paid authorization and nonzero conservative price ceilings.

The local review mode remains loopback-only. The [public deployment path](PUBLIC_DEPLOYMENT.md) adds signed guest sessions, bot verification and shared atomic Redis limits; filesystem locks are not used on Vercel.

## Verification commands

Ordinary regression tests force the provider off and do not consume live quota:

```sh
npm run check
npm run test:e2e -- --workers=4
npm run eval:agent
npm run eval:agent:review -- outputs/agent-offline-evaluation.json
```

With an already-built production server on loopback, an explicitly requested real smoke test is:

```sh
npm run smoke:groq -- --live --url=http://127.0.0.1:3300
```

This consumes one bounded transaction in a fresh isolated Chromium context. It checks accepted provenance, unanswered reload, scoring once, feedback reload, mobile layout and browser errors. Reports and screenshots stay in ignored `.director-local/verification`; review and sanitize before publishing. Never rebuild `.next` while a production server/test suite is using it.

## Primary references

- [Structured outputs](https://console.groq.com/docs/structured-outputs)
- [Chat Completions API](https://console.groq.com/docs/api-reference)
- [GPT-OSS reasoning controls](https://console.groq.com/docs/reasoning)
- [Rate limits](https://console.groq.com/docs/rate-limits) — actual organization limits can vary.
