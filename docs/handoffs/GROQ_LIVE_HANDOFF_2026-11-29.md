# Corporate Ladder: Groq live continuation

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../README.md) for shipped behavior and presentation instructions.

Date: November 29, 2026. Actual repository: `/Users/mihirduvedi/Documents/Codex/2026-11-28/evolve-ai-agent-evolving-white-people/work/Hannaconnda`. Do not work in the unrelated sidebar `scope f26` folder.

## User intent and publication

The user selected Groq, authorized creating a key after signing in, asked for configuration and actual live testing, and explicitly asked to push completed work so teammates can review it. The director checkpoint was committed and pushed as `776f57c3771dfa5d548e7b460876a63386ceded9` on `codex/adaptive-ai-director`. The Groq follow-up belongs on that same branch. Do not merge main or deploy publicly without a new request. Main was `f9743ef701d6813eb1c318879fe692716c76360a` at the checkpoint.

This handoff accompanies the follow-up commit; use `git log -2 --oneline` and `git ls-remote origin refs/heads/codex/adaptive-ai-director refs/heads/main` for its exact final hash. Original untracked `work/`, `docs/handoffs/AI_AGENT_CONTINUATION_2026-11-29.md`, and `AI_AGENT_LAUNCH_PROMPT_2026-11-29.md` belong to the user and were not staged.

## Completed behavior

Authored play remains credential-free. Optional ordinary AI encounters use Groq to generate setup context and review the ungraded fixed replies. Every accepted payload freezes the reviewed question, choices, reactions, explanations and grades. The reducer stays authoritative. Preview careers are isolated; accepted generated encounters and feedback survive reload without regenerating or scoring twice.

The original checkpoint implemented v6 saves with validated published v1–v5 migration, per-phrase/context practice observations, bounded cooldown/exploration, finite critique and an inactive strategy comparison foundation. Those features do not establish educational efficacy or evaluated self-improvement. The original detailed [director handoff](AI_DIRECTOR_IMPLEMENTATION_HANDOFF_2026-11-29.md) and [behavior guide](../AI_DIRECTOR.md) retain architecture details.

Groq follow-up adds a fixed Chat Completions adapter, verified-Free configuration, pinned `openai/gpt-oss-120b`, strict JSON Schema, `include_reasoning:false`, bounded error handling, rate-limit cooldown, request-count limits, source provenance, finite schema repair, and checks against generated scenes answering for Jules. No automatic paid/provider fallback exists.

The strict transaction bound is two generations plus two reviews, five seconds per call and twenty seconds overall. Each request reserves four calls before contacting the provider. No transport retry or reservation refund. Fixed-size request/response limits, loopback/origin checks and fail-closed durable locking remain.

## Private local configuration

The console showed Free / $0 / Current Plan. A key named Corporate Ladder local dev expires **December 29, 2026**. It exists only in ignored `.env.local`, mode 0600. Never print, copy into chat, commit, or add it to any NEXT_PUBLIC variable. Teammates use their own key. `.director-local/` is also ignored and contains local ledger and raw verification artifacts.

Current nonsecret configuration: director enabled, provider groq, billing free, model openai/gpt-oss-120b, Free-plan confirmation true, total transaction cap12, rolling-day reserved-call cap48, maximumUSD0, paid authorization false, prices0. State directory is this checkout's `.director-local/groq-free` absolute path. The app cannot enforce Groq's external billing plan; keep the organization on Free. Zero local USD is not independent invoice proof.

The ledger contains five completed transactions and ten actual calls from implementation testing, conservatively reserving twenty potential calls. Do not delete/reset it to bypass limits. A 429 records Retry-After cooldown and stops. No pending transactions remained after final smoke. See [Groq operations](../GROQ.md).

## Verified evidence and limitations

The final real UI transaction used a fresh isolated Chromium context against the local production server at `http://127.0.0.1:3300/test/1`, no request interception. A live handoff scene loaded in two real calls / 1,523ms, preserved unanswered reload, awarded exactly one learning event and +2 readiness for the reviewed best reply, and preserved feedback reload. Mobile390×844 had no horizontal overflow or browser errors. Desktop/mobile screenshots were visually inspected.

[Live verification](../verification/GROQ_LIVE.md) and [sanitized JSON](../../outputs/groq-live-verification.json) include the exact evidence. Earlier real calls exposed a scripted-answer failure despite model-review acceptance; that led to the new answer-leak guard. Another strict-schema failure now gets only the existing bounded repair. These are meaningful failure cases, not successes to conceal. The final prose remains verbose. Broad human editorial/fairness/variety review and a live paired benchmark remain undone.

`npm run check` passed formatting, lint, typecheck, 90 unit tests and production build. Eight Groq unit cases use injected HTTP responses and do not claim live evidence. Offline evaluation remains48 injected transactions/112 calls/32 accepted, twelve paired ties, no human review, retain incumbent, activatedfalse. No strategy was promoted.

The full browser suite forces director off in its own server. It never consumes live quota. It passed all66 desktop/mobile cases in4.3minutes, including complete Senior-to-CEO journeys on both viewports. Never rebuild `.next` while any production server or browser suite is using it.

## Files to know

- `src/server/provider.ts`, `provider-error.ts`: Groq adapter and safe errors; OpenAI path separately paid-gated.
- `src/server/budget.ts`: configuration, durable reservations, rolling-day limits/cooldown.
- `src/server/director.ts`: bounded prompts/generation/review/repair.
- `src/director/contracts.ts`, `validation.ts`: Groq provenance and answer-leak check.
- `src/app/api/director/route.ts`: configured-provider dispatch.
- `src/ui/first-promotion/game.tsx`: truthful live/injected source label.
- `scripts/smoke-groq.mjs`: explicit real isolated browser smoke; requires `--live` and valid local config.
- `tests/unit/groq.test.ts`: deterministic adapter/configuration/limit/repair regression coverage.
- `playwright.config.ts`: regression server disables live director and does not reuse live servers.

## Continue productively

1. Review the pushed feature branch with teammates; preserve pixel art, authored scoring and established progression.
2. Play a small explicitly authorized set of isolated live encounters, assessing short unresolved setups, ambiguity, NPC voice and variation. Honor the remaining ledger allowance. Do not run a broad paid/live benchmark implicitly.
3. Collect independent human judgments before evaluating/promoting any strategy. The existing eval tool supports separate development/held-out phases with explicit live authorization. Never treat fixtures as live model evidence.
4. Before public deployment, add authentication and shared durable limits, review data handling and hosting, and obtain deployment authorization. The current provider route is intended for loopback local review.
5. Renew the local key before December29 if needed; restart the server after env changes.

Commands: `npm run check`; after the build, `npm run test:e2e -- --workers=4`; `npm run eval:agent`; `npm run eval:agent:review -- outputs/agent-offline-evaluation.json`. A deliberate live smoke against an already-running loopback server is `npm run smoke:groq -- --live --url=http://127.0.0.1:3300`. Do not re-run it just to inspect prior evidence.

The user's original dev server on port3200 was left untouched. The verified production demo was started on port3300. Check whether it is still running; use `/test/1` and enable Try AI situations. A server restart needs an intact production build. Private logs are under `/tmp/hannaconnda-groq-*`; report only sanitized diagnostics.
