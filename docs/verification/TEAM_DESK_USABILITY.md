# Team desk usability and Git connection follow-up

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 29, 2026, America/Los_Angeles. This supplements the original
`AI_INTERN_TEAM.md` verification ledger. The feature remains on
`codex/ai-intern-team`; connecting Git did not merge it into main.

## User-reported issues and changes

| Report | Change | Verification |
| --- | --- | --- |
| Goal, controls and next steps unclear | Opening mission explains accurate/on-time work, mentoring and the 1–2-point reward. Plan → Review → Coach stays visible. Each setting and run/finish action has a plain-language description. Saved choices collapse into a summary with Change the plan. | Native Chrome walkthrough and desktop/mobile browser journeys |
| Live run fails generically | Reproduced Groq HTTP 400 `json_validate_failed` on the second call. Narrowed preparation to legal read/ask actions with empty fact arguments; clarified exact action fields and submit format. A schema-only repair is bounded to one per stage/four calls total. | Actual local HTTP success after repair: 200, two real calls, grounded citations, 12/12 checks; forced repair/exhaustion unit cases |
| Native dropdown and scrollbar clash | Replaced team selects with native keyboard-accessible radio choices styled as square pixel controls. Styled checkboxes and scrolling. First-job choices use two columns and stack on narrow screens. | No selects in Team desk, arrow-key choice checks, native Chrome rendering and mobile/readable tests |
| “1 reports” in VP | Capacity copy now says “Choose up to 1 report.” | All-rank browser check asserts singular copy at Manager/Director/VP |
| Priority Board right-hand cumulative range confusing | Removed right-hand “Minute X–Y” from every task card. Duration and deadline/dependency rules remain; internal timing/evaluation is unchanged. | Browser check confirms no range labels and four visible durations; native walkthrough and screenshots |
| Vercel repository link blocked after transfer | Verified admin rights and feature commit in `mihirduvedi/Hannaconnda`; updated local origin. User completed GitHub verification and explicitly approved adding only this repository to the existing app. Saved the selection and connected the existing Vercel project. | Git settings show Connected, and project API reports github/mihirduvedi/Hannaconnda with productionBranch main |

## Passed checks

- `npm run check`: 127 unit tests, formatting, lint, typecheck and production build passed. `/tmp/hannaconnda-followup-check-final.log`.
- Full browser regression: 90 passed in 4.4 minutes. `/tmp/hannaconnda-followup-e2e.log`.
- Following the last focus/layout refinement, Team desk and Priority Board: 24 passed in 10.3 seconds on the final build. `/tmp/hannaconnda-followup-e2e-focused.log`.
- Native Chrome walkthrough covered the mission, saving a plan, explicitly labeled practice, review/coach/finish controls, VP singular capacity and Priority Board duration-only cards.
- Final desktop/mobile screenshots under `images/team-followup/` were rendered and inspected. Coverage includes 1280×1000, 390×844 and readable 320×740. No physical mobile or assistive-technology certification is claimed.
- UI static heuristic: zero errors/warnings in the revised component.

The final check and 24-case suite include the stage-heading focus behavior and
radio arrow-key controls. The new error-copy test distinguishes unavailable,
invalid output, timeout and allowance failures without displaying raw errors.
The repair tests verify both a recovered third call and two repeated schema
rejections stopping with no fabricated work.

## Actual live evidence

`outputs/team-ui-followup-live.json` records the reproduced failure and subsequent
real POST to local `/api/team`. Before: first call HTTP 200, second HTTP 400 with
finite code `json_validate_failed`; result had no work product. After: HTTP 200,
source live, two calls, exact source IDs in both reports, and 12/12 objective checks.
No raw failed generation or hidden reasoning was stored.

This is a single request-reliability check, not a policy improvement comparison.
Review slots A/B were selected in the brief, but the returned program also cited
both source IDs correctly. The older captured live learning comparison remains
frozen and correctly rejected; no new claim of learned improvement was made.
The existing local ledger was retained and no quota was reset. The old local
allowance is 12 total transactions/48 potential calls per day; 11 were reserved
at final verification. A separate optional user question about raising only those
local limits remains pending; no change is made without the answer. Production
limits and the shared production namespace are unchanged.

## Vercel connection

- Repository: [mihirduvedi/Hannaconnda](https://github.com/mihirduvedi/Hannaconnda).
- Existing project: [corporate-ladder-scope Git settings](https://vercel.com/mihirduvedi-4064s-projects/corporate-ladder-scope/settings/git).
- Project ID: `prj_E1JG8vQAC0idDJ7CD2Ya0fzjAz88`.
- Verified production branch: `main`.
- The application retains its existing Production environment/secrets, Free services and quotas. No credentials were added to GitHub, no ownership or paid plan was changed by this run, and no main merge or manual production release was performed.
- The connected repository now controls branch/production deployment selection. The final response records whether the follow-up feature push produced a successful automatic preview; do not infer deployment readiness from connection alone.

## Final screenshot set

For both `desktop` and `mobile`:

- `instructions.png`: mission and sequence.
- `pixel-choices.png`: in-page choices with no native popup.
- `intern-review.png`: specific coaching and finish actions.
- `portfolio.png`: later-rank work review.
- `readable-320.png`: narrow readable layout.
- `board-without-ranges.png`: Priority Board cards retaining duration.

All paths start with `docs/verification/images/team-followup/`. Older launch and
feature-completion screenshots remain historical evidence rather than being
replaced by the current regression run.
