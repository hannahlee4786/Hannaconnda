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

Keep reusable UI near the feature that uses it; introduce shared components when there is a real shared need. The first-promotion slice has explicit scoring, state and save interfaces; read `docs/IMPLEMENTATION_STATUS.md` and the runtime schemas before changing them. The full-game and AI interfaces remain proposals. Agree on shared changes with affected teammates before expanding the slice.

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

Documents under `docs/` are earlier design proposals. Their full rank ladder, additional mini-games, provider choices and team assignments remain proposals. The authored first chapter uses the proposed junior rules and pixel-office direction; current behavior and its boundaries are recorded in `docs/IMPLEMENTATION_STATUS.md`. A contributor claiming a feature should confirm its scope with the team rather than implementing every proposal by default.
