# Public launch execution plan

> Historical launch record from November 29, 2026. Production now follows GitHub `main`; the repository connection is complete. See [current deployment operations](PUBLIC_DEPLOYMENT.md) and [current status](IMPLEMENTATION_STATUS.md). Deployment IDs and follow-up items below describe that earlier launch.

Completed: shared atomic reservations, signed guest sessions, bot verification, privacy disclosure, Vercel Hobby production configuration, dedicated Upstash Free database and separate Groq Free production key.

Launched: https://corporate-ladder-scope.vercel.app. Runtime source `03ea0d6`; deployment `dpl_CNGVfhuczYGEwzXjj9ypFYzChsYG`. Full release checks and real hosted AI/scoring/reload verification passed. See [verification](verification/PUBLIC_LAUNCH.md) and [operations](PUBLIC_DEPLOYMENT.md).

Follow-up: renew the Groq production key before December 29, 2026. The repository owner can grant the Vercel GitHub app repository access to enable automatic deployments; CLI deployment works now. Keep the existing quota namespace and consumed reservations. Never reset budgets to bypass limits. No paid plans were enabled.
