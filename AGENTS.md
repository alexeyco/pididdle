# AGENTS.md

pididdle is a Pi coding agent package: a minimal UX on top of Pi. It changes how
tool calls look, adds an `ask` tool and a context footer, and ships themes. It
does not change how tools run.

## Layout

- `extensions/` — one Pi extension per file, each its own entry point (Pi
  discovers them by convention):
  - `tool-rows.ts` — a compact row around every tool, through
    `pi.registerToolRenderer`; tools from other extensions keep their own
    renderers for the expanded body.
  - `ask.ts` — the `ask` tool: questions with options, answered in the TUI.
  - `footer.ts` — the context footer.
- `lib/` — pure modules with no Pi in them, imported by extensions:
  `command-summary.ts`, what a shell command does on the call line.
- `themes/` — `pididdle-<accent>.json` and `pididdle-<accent>-dark.json`. The
  accent roles all read the `accent` variable.
- `cli.js` — `pididdle --version`; the package has no commands of its own.
- `__tests__/` — Vitest tests.
- `docs/` — behavior specification (`spec/`, WHEN/THEN scenarios, each file's
  Global Constraints), `keys.md`, `glossary.md`, and `architecture/` with
  `adr/`.

## Commands

- `npm run check` — typecheck, lint, test, Markdown formatting, and the
  specification format, what CI runs. One command, one exit status.
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — oxlint, warnings fail
- `npm test` — Vitest, single run
- `npm run test:watch`
- `npm run format` — rewrite every Markdown file with Prettier
- `npm run format:check` — verify Markdown formatting without changing files
- `npm run spec:check` — verify the specification format

Run `npm run check` after every change and before handing work back; its green
run is the evidence that the change works. Tests run with a throwaway `HOME`
(`vitest.config.ts`); never write to the real `~/.pi` in a test.

## Live check

Tests render with stand-in themes and never see Pi's real render order. Five
bugs this package shipped with were caught only in a real Pi session, never by a
test. After a change to an extension, load it in one: open a tab with a real
terminal (`rex run -- pi --no-session`, or `pi -e extensions/<file>.ts` to load
one file), drive it with `rex send` and `rex send-key`, and read the screen with
`rex capture`. Wait on the pane (`rex wait <block> --for 30s`) rather than
sleeping, and on a narrow pane too (`com.superlogical.terminal.resize` to 80
columns): long status lines and the footer only show their wrapping there. The
[architecture constraints](docs/architecture/constraints.md) list the mechanics
that were established this way and must not regress.

## Conventions

- TypeScript ESM, `.ts` import extensions, `strict` plus
  `exactOptionalPropertyTypes` and `noUncheckedIndexedAccess`.
- An extension file's interface is its default export alone. Helpers inside it
  are not exported for tests; a test asserts through the row, the footer, or the
  tool. What has an interface of its own and no Pi in it goes in `lib/`.
- Use Pi's public extension API only. Do not patch Pi's classes or reach into
  its components from extensions; `pi.registerToolRenderer` is the supported way
  to restyle tool rows.
- Rows render with `renderShell: "self"` so Pi draws no colored box around them.
  That makes the row responsible for the `outputPad` margin.
- Paint with the theme's named roles (`dim`, `borderMuted`, `toolDiffAdded`).
  The one derived color is a diff line's background: its diff color mixed 17%
  into the page, through `mixColors`, because Pi's `toolSuccessBg` and
  `toolErrorBg` are sized for a whole tool box and read as bricks behind one
  line.
- Keep what the model sees on every turn (tool names, descriptions, status text)
  short; UX is minimal by design.
- Public behavior changes get a line under `## [Unreleased]` in `CHANGELOG.md`
  and the matching scenario in `docs/spec/` updated. If a scenario and the
  implementation disagree, the implementation is wrong; fix it, then change the
  scenario only when the user asked for the behavior to change.
- Contributor workflow: see `CONTRIBUTING.md`.
