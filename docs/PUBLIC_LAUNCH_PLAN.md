# Public launch execution plan

Active: implement shared reservations, signed guest sessions and bot-protected same-origin AI routes.

Then: verify atomic limits on the actual dedicated Upstash Free database; run unit/browser/build checks; configure Vercel Hobby and production-only secrets; deploy a preview for real browser AI verification; publish the complete game; verify public entry, AI, fallback, saved progress and minigames; record evidence and handoff.

Public launch is explicitly authorized by the maintainer. Do not purchase or upgrade plans. Preserve browser-local progress, existing grades and all minigames. Never expose server credentials. Local mode remains loopback-only with its existing filesystem ledger. Public mode requires exact HTTPS origin, Groq Free, shared Redis, a session secret, bot verification and bounded per-session/IP/global usage. No local or paid fallback on configuration failure.
