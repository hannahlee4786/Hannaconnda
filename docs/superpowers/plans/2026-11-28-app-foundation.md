# App Foundation Implementation Plan

> Historical planning or handoff record. Statements about current state and next steps apply to that earlier build. Use the [current documentation index](../../README.md) for shipped behavior and presentation instructions.

> **For agentic workers:** Use superpowers:executing-plans to implement this small scaffold inline, then obtain a whole-change review.

**Goal:** Give teammates a runnable Next.js app and a branch/PR workflow without deciding game features.

**Architecture:** One App Router page, one root layout, and plain global CSS. No game state, API, provider, authentication, or persistence layer.

**Tech Stack:** Next.js, React, TypeScript, ESLint, Prettier, npm, Node 24, GitHub Actions.

**Spec:** The user's approved scaffold proposal in this conversation: TypeScript, basic styling, placeholder home page, install/run instructions, environment example, formatting/lint/build checks, and a runnable main branch. Earlier game design documents remain proposals.

## Global constraints

- Keep feature choices open; require no key, paid service, or database to run.
- Preserve existing planning documents; identify their proposal status in README.
- Use the existing clean clone and a temporary `codex/app-foundation` branch.
- Push the verified foundation to GitHub as authorized by the user.

## Review focus

- Fresh checkout: `npm ci` and documented commands work.
- Missing environment: the page works without an environment file.
- Small screens and zoom: content remains readable without horizontal overflow.
- Shared branch changes: fetch before publishing and never force-push.
- Generated files and secrets: ignore them; commit the lockfile and safe environment example.

## Task 1: Runnable foundation

- [x] Create package/config files and install compatible pinned dependencies.
- [x] Add the root layout, neutral placeholder page, and responsive CSS.
- [x] Add format, lint, typecheck, build scripts and a GitHub Actions workflow.
- [x] Replace the stale README setup/status with accurate commands and add contribution guidance.
- [x] Verify a clean dependency install, all checks, and a real HTTP response from the production app. No behavior tests are needed for a static placeholder.

## Task 2: Review and publish

- [x] Obtain an independent code review and address material findings.
- [x] Inspect the exact staged files, commit, and fast-forward main only if remote history has not diverged.
- [ ] Push to the requested repository and verify the remote commit. Publication and remote CI status are reported in the delivery message.

## Local verification

- Clean `npm ci` succeeded, with zero audit vulnerabilities. The known ESLint plugin peer-range warnings are documented in README and the official Next.js ESLint documentation.
- `npm run check` passed after the clean install: formatting, lint, route type generation, TypeScript and production build.
- Production server returned HTTP 200 and the expected heading, copy and document language. Browser inspection confirmed the rendered placeholder.
- Independent code review found no material issues.
- No game features, credentials, paid services, deployment, or branch-protection changes were added.
