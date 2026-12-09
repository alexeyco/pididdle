# AGENTS.md

pididdle is a Pi coding agent package: a harness on top of Pi with a minimal UX.

## Layout

- `index.ts` — package entry point; Pi loads it through `pi.extensions` in `package.json`.
- `command.ts` — `/pididdle` slash command.
- `types.ts` — public types.
- `cli.js` — `pididdle` binary (placeholder).
- `__tests__/` — Vitest tests.

## Commands

- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — oxlint, warnings fail
- `npm test` — Vitest, single run
- `npm run test:watch`

Run typecheck, lint and test before handing work back. Tests run with a throwaway `HOME` (`vitest.config.ts`); never write to the real `~/.pi` in a test.

## Conventions

- TypeScript ESM, `.ts` import extensions, `strict` plus `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`.
- Keep what the model sees on every turn (tool names, descriptions, status text) short; UX is minimal by design.
- Public behavior changes get a line under `## [Unreleased]` in `CHANGELOG.md`.
- Contributor workflow: see `CONTRIBUTING.md`.
