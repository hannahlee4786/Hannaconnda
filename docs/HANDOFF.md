# Current project entry points

Corporate Ladder is a deployed browser game. Start with the public
[README](../README.md), [demo shelf](https://corporate-ladder-scope.vercel.app/demo)
and [current status](IMPLEMENTATION_STATUS.md).

For development, use [DEVELOPMENT.md](DEVELOPMENT.md). The current runtime uses
`src/core/career.ts`, the catalog in `src/content/catalog.ts`, browser save envelope
v9, the optional director in `src/server/director.ts`, and the intern controller in
`src/server/team.ts`. The application is Next.js/React/TypeScript with Node 24 and
npm 11. Production follows main in `mihirduvedi/Hannaconnda`.

The [presentation study guide](PRESENTATION_STUDY_GUIDE.md) and [demo script](QA_AND_DEMO.md) gives a short route and an honest fallback.
[Public deployment operations](PUBLIC_DEPLOYMENT.md) cover credentials, existing
shared quotas and rollback. [Presentation update verification](verification/PRESENTATION_UPDATE.md)
records new content and direct demo checks. Never reset production quota state or
publish private configuration to make a demo work.

The original [planning handoff](history/PLANNING_HANDOFF_2026-11-28.md) is preserved.
Its instructions to create an app skeleton describe the old README-only baseline,
not work that still needs doing. Older per-feature handoffs retain the evidence
and limits of their own dated builds.
