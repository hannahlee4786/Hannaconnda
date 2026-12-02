# Working together

Start with the setup in [README.md](README.md). Use Node 24 and npm 11 so local checks match CI.

## Start a contribution

Keep `main` runnable. Create a small branch for each contribution:

```sh
git switch main
git pull --ff-only origin main
git switch -c codex/short-description
```

Agree with teammates on the files you own before editing. Coordinate changes to package configuration, the root layout, global CSS, and shared data shapes. Install dependencies with npm and include the resulting `package-lock.json` change. Do not commit generated build files, local environment files, or API keys.

Keep reusable UI near the feature that uses it; introduce shared components when there is a real shared need. The seven-rank career, CEO ending, minigames and optional AI features are implemented. Read `docs/IMPLEMENTATION_STATUS.md`, `docs/ADAPTIVE_QUESTIONS.md`, `docs/AI_INTERN_TEAM_RUNTIME.md` and the runtime schemas before changing shared contracts. Preserve frozen historical schemas and saved encounters.

## Before opening a pull request

```sh
npm run format
npm run check
git add <specific-files>
git commit -m "feat: describe the contribution"
git push -u origin HEAD
```

Open a pull request into `main`. Explain what changed, how you checked it, and any remaining work. Include a screenshot for visible changes. Add meaningful tests when introducing game logic or other behavior. Run `npm run test:e2e` after the production build for visible interaction or persistence changes; install Chromium once with `npx playwright install chromium`.

Ask a teammate to review, wait for **App checks**, and merge small working changes frequently. Update your branch from `main` before finishing integration. CI is configured, but required reviews/checks are not enforced until a repository administrator enables branch protection.

## Design status

Use `docs/README.md` to distinguish current guides from historical plans and dated verification. `docs/IMPLEMENTATION_STATUS.md` describes the delivered game; the original PRD, contracts proposal and workstream plans are design history. Confirm a proposal against the running app and source before treating it as current behavior.
