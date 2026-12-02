# Experienced intern demo

> Dated verification record. Counts, interface labels and live-provider observations below apply to the build tested here. Use [current status](../IMPLEMENTATION_STATUS.md) and [presentation readiness](PRESENTATION_READINESS.md) for the current release.

November 30, 2026. The user requested a link to a more senior career with an AI
intern who has completed several jobs and already learned something.

`/demo/experienced-intern` starts at Manager with Pip, Ada and Ren, three completed
live assignments, and the accepted “Check the source” habit. The notebook opens
at the top of the desk. It shows the comparison, original scores, job history and
undo. The player can give the crew another job with the saved habit included.
Opening or reloading the demo makes no provider request and never writes over the
normal career. Reloading restores the recorded starting point.

## Where the progress comes from

- The original public Junior assignment and accepted lesson were recovered from
  the existing durable result cache. Scores and comparison were preserved, not
  re-created with scripted successful programs. The original handoff is 10/12;
  the paired comparison is 8→12, 8→12 and 8→8, as previously documented in
  [the public release](PUBLIC_INTERN_RELEASE.md).
- That accepted instruction was carried into two new real Groq Free assignments,
  at Engineer and Senior Engineer. They scored 12/12 and 11/12. Each used two
  provider calls through the actual orchestrator, executor, reducer and existing
  production shared budget. These two jobs are operator verification, rather
  than hosted browser/BotID verification.
- A third new assignment was denied by the existing allowance before any provider
  call. It isn't counted as completed. Limits, namespace and consumed usage were
  retained. No paid fallback was used.
- Correct authored choices advance the prepared career through the real reducer
  to Manager. The demo notice says that this career progression is prepared.
  This isn't a claim that a human played that career or that three independent
  live lessons succeeded. One habit was accepted, then used on two later jobs.

The sanitized results are in [EXPERIENCED_INTERN_RUNS.json](EXPERIENCED_INTERN_RUNS.json).
The runtime snapshot is [experienced-intern.json](../../src/content/experienced-intern.json).
Neither contains credentials, session cookies, IP digests or provider authorization.

## Checks

Unit checks validate the restored game, save round trip, three live history rows,
policy versions, retained comparison provenance and independent snapshot copies.
Desktop/mobile browser checks cover the Manager label, visible saved habit,
expanded notebook, all three history entries, undo, reload reset, normal-save
preservation and zero AI requests on entry. Runtime validation and production
build checks run before publication.

Pre-publication results: `npm run check` passed (132 unit tests, format, lint,
types and build). All 12 focused desktop/mobile demo tests passed in 7.2 seconds.
Native browser review confirmed Manager, three jobs, the saved habit and scores.
