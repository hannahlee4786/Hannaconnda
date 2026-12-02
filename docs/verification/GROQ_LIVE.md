# Groq live verification

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 29, 2026. Follow-up to the pushed director checkpoint `776f57c3771dfa5d548e7b460876a63386ceded9`, on `codex/adaptive-ai-director`. Main is not changed by this work.

## Real account and local configuration

The user authorized creating and installing a key after signing into Groq. The console showed **Free / $0 / Current Plan**. A key named **Corporate Ladder local dev**, expiring December 29, 2026, was created and saved only in ignored `.env.local` with permissions 0600. No upgrade or purchase was made. The account's Free status is externally controlled; see [operations and limitations](../GROQ.md).

The configured endpoint/model are Groq Chat Completions / `openai/gpt-oss-120b`, strict JSON Schema, low reasoning effort and `include_reasoning:false`. Paid spending is disabled. Durable local limits are twelve transactions, forty-eight reserved calls per rolling day, and zero configured USD. Exact secret-byte scanning found no match in `.next/static`. Neither credential nor raw provider reasoning/error payload is included in these artifacts.

## Actual game path

The final live smoke used a fresh, isolated Chromium context against the production build at `http://127.0.0.1:3300`, without intercepting `/api/director` or using the user's browser save. The [sanitized report](../../outputs/groq-live-verification.json) records:

| Observation | Result |
| --- | --- |
| Provider / model | Groq / `openai/gpt-oss-120b` |
| Accepted blueprint | `handoff` |
| Actual generate + review calls | 2 |
| Transaction elapsed time | 1,523 ms in this single smoke |
| Reported parsed usage | 1,592 input / 329 output tokens |
| Trace rejection codes | None |
| Pending encounter reload | Exact encounter preserved |
| Reviewed best reply | Exactly one learning event and +2 readiness |
| Feedback reload | No repeat scoring or learning |
| Browser errors | None |
| Mobile viewport | 390 × 844; no horizontal overflow |

Both the [desktop accepted scene](images/groq-live/groq-live-desktop.png) and [mobile feedback](images/groq-live/groq-live-mobile-feedback.png) were visually inspected. Text and controls remain readable, with the longer live context increasing vertical scrolling. The source label correctly says **Live AI situation / reviewed replies**.

This is local production-server evidence, not a public deployment. One successful scene does not measure acceptance rate, latency distribution, diverse scene quality, fairness, learning effectiveness or agent improvement. The prose is still verbose and needs team editorial review.

## Problems found during real calls

Four preliminary transactions preceded the final UI smoke. They consumed eight calls: one failed on cue fidelity/provider schema, one was accepted by the model reviewer but **failed manual QA** because it scripted Jules's response, another failed strict output schema, and the fourth accepted an unresolved setup after one bounded schema repair.

The scripted-answer failure led to explicit unresolved-setup instructions, a finite `answer_leak` rejection code, local checks for quoted fixed replies/scripted player actions, and a reviewer instruction to reject premature resolution. These checks are deliberately bounded heuristics, not proof that every semantic answer leak is detected. Groq `json_validate_failed` errors now use the existing one-repair allowance without retaining the failed-generation body. Model-specific reasoning controls were corrected to `include_reasoning:false`.

The final ledger contains **five completed transactions, ten actual calls, twenty conservatively reserved potential calls, zero pending transactions and zero configured USD reserved**. Some failed-call token usage is unknown; it must not be reported as zero. The organization was on Free during testing.

## Deterministic checks

`npm run check` passed formatting, lint, TypeScript, **90/90 unit tests**, and production build. Eight Groq-specific cases cover explicit Free configuration, pinned endpoint/model, strict transport, refusal/truncation/tool-call failures, safe diagnostics, 429 cooldown with no retry, rolling-day/global caps, provenance, answer leaks, and finite schema repair.

`npm run eval:agent` reran **48 injected transactions / 112 fixture calls / 32 accepted**. The paired synthetic result remains twelve ties, no human review, `retain_incumbent`, `activated:false`. This test makes no network calls and proves no model improvement. The offline report is separate from the real Groq smoke above.

Browser regression explicitly forces `DIRECTOR_ENABLED=false` in its own server and refuses reuse of a running live server, preventing accidental real calls. Provider-specific unit tests inject HTTP responses; browser director fixtures remain clearly labeled as injected.

The full desktop/mobile Chromium production regression passed **66/66 tests (4.3 minutes)**, including complete Senior-to-CEO journeys on both viewports. Logs: `/tmp/hannaconnda-groq-e2e.log`. Final documentation formatting and lint also passed.
