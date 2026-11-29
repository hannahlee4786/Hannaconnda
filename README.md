# Hannaconnda

A corporate comedy game in the making. This repository currently contains a minimal **Next.js + React + TypeScript** starter and earlier game-design proposals.

The app has one placeholder page. Scoring, career progression, mini-games, art direction, AI behavior/provider, and persistence are still open decisions. No API key or database is needed.

## Run locally

Install **Node.js 24 LTS** (includes npm 11). If you use nvm, run `nvm install` and `nvm use` in the repository.

```sh
git clone https://github.com/hannahlee4786/Hannaconnda.git
cd Hannaconnda
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Edit `src/app/page.tsx` to change the home page. If port 3000 is busy, Next.js prints the available port it selected.

No environment setup is required. `.env.example` documents the starting state; future private values belong in the ignored `.env.local` file. Never put secrets in `NEXT_PUBLIC_` variables.

## Commands

| Command                | Purpose                                                |
| ---------------------- | ------------------------------------------------------ |
| `npm run dev`          | Local development with automatic reload.               |
| `npm run build`        | Create a production build.                             |
| `npm start`            | Serve the production build after building.             |
| `npm run lint`         | Check the Next.js/TypeScript lint rules.               |
| `npm run typecheck`    | Generate route types and check TypeScript.             |
| `npm run format`       | Format app/config files and root documentation.        |
| `npm run format:check` | Check formatting without writing files.                |
| `npm run check`        | Run formatting, lint, typecheck, and production build. |

There is no automated behavior-test suite yet because there is no game behavior. Add appropriate tests with the first functional features. CI runs `npm ci` and `npm run check` on pull requests and pushes to `main`, without credentials.

## Project layout

```text
src/app/                 Root layout, placeholder page, and global CSS
.github/workflows/ci.yml Automated app checks
CONTRIBUTING.md          Branch, review, and integration workflow
docs/                    Earlier game proposals and implementation notes
```

Use npm and commit `package-lock.json` when dependencies change. Dependencies are pinned; update them deliberately with the relevant checks.

`npm ci` currently prints peer-dependency warnings from some lint plugins. Next.js [documents support for ESLint 10 and these warnings](https://nextjs.org/docs/app/api-reference/config/eslint#setup-eslint); installation and the app checks still pass. No legacy-peer-dependency flag is needed.

## Build together

Read [CONTRIBUTING.md](CONTRIBUTING.md), branch from current `main`, and open small pull requests back into `main`. Agree on ownership before changing shared files. Everyone can build features independently once the necessary shared interfaces are agreed.

The initial scaffold does not select a game-state library, game engine, AI SDK, hosting service, or data model. Introduce them when an agreed feature needs them.

## Earlier planning proposals

These documents provide context, not a requirement to implement all proposed features. Their original README-only baseline and setup/status statements describe the planning stage; this README describes the runnable scaffold. Names, ranks, team size, competition assumptions, visual style, and provider choices remain subject to team agreement.

- [Product proposal](docs/PRD.md)
- [Feature inventory](docs/FEATURES.md)
- [Team/workstream proposals](docs/TEAM_PLAN.md)
- [Game-design proposal](docs/GAME_DESIGN.md)
- [Proposed shared contracts](docs/CONTRACTS.md)
- [AI director proposal](docs/AGENT_SPEC.md)
- [Visual design proposal](docs/DESIGN_BRIEF.md)
- [QA/demo proposal](docs/QA_AND_DEMO.md)
- [Research ledger](docs/RESEARCH.md)

The repository owner has not selected a project license. Record provenance and licensing when adding art, audio, fonts, or other third-party assets.
