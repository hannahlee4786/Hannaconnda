# Public AI intern release

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 30, 2026, America/Los_Angeles. User explicitly approved pushing to main
and bringing up the public Vercel deployment.

## Git and deployment

- Repository: https://github.com/mihirduvedi/Hannaconnda.
- Runtime release commit: `cf6b0ee1a866be430a2c667f2ce8448f7db2e377`.
- `origin/main` was an ancestor of the feature head; normal fast-forward push
  succeeded without force or conflicts. The local working branch and user’s
  port-3200 development server were left intact.
- The Git integration automatically created a Production deployment from main:
  `dpl_AThFFwR4tpM9h7q8vTK4GeQfRxsh`, READY.
- Vercel’s deployment API confirmed the exact runtime commit and canonical alias
  `corporate-ladder-scope.vercel.app`. Unauthenticated HTTP GET returned 200.
- Public URL: https://corporate-ladder-scope.vercel.app.
- Release documentation and screenshots are committed after verification; that
  subsequent main push contains documentation only and retains the same runtime.

## Actual hosted browser verification

Used the normal in-app browser at the canonical public domain, not localhost,
an injected fixture, a CLI provider smoke, or a Vercel authentication bypass.
The isolated `/test/1` career protected the user’s normal browser career save.
No secrets, quotas, protection settings, provider plan or billing settings changed.

1. Public page opened without Vercel sign-in. New Team desk controls were visible.
2. **Give Pip the job** completed with source **Live AI attempt**. The actual
   handoff scored 10/12; both report citations failed their source checks.
3. **Teach: Check the source** completed as a live lesson test. Before/after:

   | Case | Without lesson | With lesson |
   | --- | --- | --- |
   | Same job (rerun) | 8/12 | 12/12 |
   | New job | 8/12 | 12/12 |
   | Another test job | 8/12 | 8/12 |

   The rule passed: transfer improved with no loss elsewhere. UI showed **Habit
   saved. Hello, v1.** and one saved habit. The first handoff remained separately
   labeled 10/12; its score was not replaced by the rerun.
4. **File handoff (+2)** showed Handoff filed, 2 readiness points, 1/3 activities,
   zero warnings, and the retained habit. No career score changed during the
   assignment or lesson comparison before filing.

This is one real accepted comparison on three small fictional cases, subject to
model variability. It does not establish broad improvement, educational efficacy
or model training. Previous tied/rejected live captures remain unchanged. The
browser screenshot `images/production-intern/live-lesson.jpg` records this hosted
comparison. Routine automated tests do not call the provider.

## Access checks

Public `/api/team` rejected a foreign-origin POST and a same-origin request without
a signed guest session. These checks occur before provider reservation. The actual
browser requests used the existing session/BotID path successfully. No production
protection was disabled to make verification pass.

## Validation carried into release

The runtime changes had passed 129 unit tests, the 94-case full browser regression,
22 final focused Team desk cases, format/lint/types/build, plus the latest label
build and 22 browser checks. Current public verification adds actual hosted AI,
secure request admission, lesson scoring/retention and handoff completion. The
release documentation-only follow-up does not alter application code.
