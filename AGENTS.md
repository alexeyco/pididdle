# AGENTS.md

pididdle is a Pi coding agent package: a minimal UX on top of Pi. It changes how tool calls look, adds an `ask` tool and a context footer, and ships themes. It does not change how tools run.

## Layout

- `extensions/` — one Pi extension per file, each its own entry point (Pi discovers them by convention):
  - `tool-rows.ts` — a compact row around every tool, through `pi.registerToolRenderer`; tools from other extensions keep their own renderers for the expanded body.
  - `ask.ts` — the `ask` tool: questions with options, answered in the TUI.
  - `footer.ts` — the context footer.
- `lib/` — pure modules with no Pi in them, imported by extensions: `command-summary.ts`, what a shell command does on the call line.
- `themes/` — `pididdle-<accent>.json` and `pididdle-<accent>-dark.json`. The accent roles all read the `accent` variable.
- `cli.js` — `pididdle --version`; the package has no commands of its own.
- `__tests__/` — Vitest tests.
- `docs/` — behavior specification (`spec/`, WHEN/THEN scenarios), `constraints.md` with every exact value, `keys.md`, `glossary.md`, and `design.md`.

## Commands

- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — oxlint, warnings fail
- `npm test` — Vitest, single run
- `npm run test:watch`

Run typecheck, lint and test before handing work back. Tests run with a throwaway `HOME` (`vitest.config.ts`); never write to the real `~/.pi` in a test.

## Conventions

- TypeScript ESM, `.ts` import extensions, `strict` plus `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`.
- An extension file's interface is its default export alone. Helpers inside it are not exported for tests; a test asserts through the row, the footer, or the tool. What has an interface of its own and no Pi in it goes in `lib/`.
- Use Pi's public extension API only. Do not patch Pi's classes or reach into its components from extensions; `pi.registerToolRenderer` is the supported way to restyle tool rows.
- Rows render with `renderShell: "self"` so Pi draws no colored box around them. That makes the row responsible for the `outputPad` margin.
- Paint with the theme's named roles (`dim`, `borderMuted`, `toolDiffAdded`). The one derived color is a diff line's background: its diff color mixed 17% into the page, through `mixColors`, because Pi's `toolSuccessBg` and `toolErrorBg` are sized for a whole tool box and read as bricks behind one line.
- Keep what the model sees on every turn (tool names, descriptions, status text) short; UX is minimal by design.
- Public behavior changes get a line under `## [Unreleased]` in `CHANGELOG.md` and the matching scenario in `docs/spec/` updated. If a scenario and the implementation disagree, the implementation is wrong; fix it, then change the scenario only when the user asked for the behavior to change.
- Contributor workflow: see `CONTRIBUTING.md`.
