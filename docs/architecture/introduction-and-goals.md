# 1. Introduction and Goals

Pididdle is a package for the Pi coding agent: it redraws every tool call as one
readable row, adds an `ask` tool through which the agent questions the user
inside the TUI, draws a footer with the model, the thinking level, and the
context usage, and ships ten accent themes. Three extension files under
`extensions/`, each a Pi extension factory and its own entry point, carry the
behavior; `lib/` holds what has an interface of its own and no Pi in it
(`extensions/`, `lib/`, `themes/`).

## Goals

- One row per tool call — a call line, a status line, and a body that opens on
  demand, for every tool Pi runs, not only the built-ins.
- Ask the user without leaving the TUI — a list and an input drawn through Pi's
  own UI, with a result the model can read.
- Keep the footer honest — the footer reads the model, the thinking level, and
  the context usage on every render and caches nothing.
- Themes that change one thing — every accent keeps text, semantics, syntax,
  tool, diff, and thinking colors identical; only the accent group moves.
- Live inside Pi's public extension API only — no patching, no configuration
  file, no state outside a session.

## Quality Goals

| Quality                      | Concrete target, measurable                                                         | Scenario in §10 |
| ---------------------------- | ----------------------------------------------------------------------------------- | --------------- |
| Rows match the contract      | Every row line and body state asserted by tests that render with a stand-in theme   | Q1              |
| Themes are valid and focused | Every file passes Pi's `validateThemeJson`; accent roles read the `accent` variable | Q2              |
| Footer is exact              | The footer line asserted at two widths with a real theme                            | Q3              |
| The tarball is the source    | `npm pack --dry-run` in CI; the `files` list is the package                         | Q4              |
| Types and lint are clean     | `tsc --noEmit` and `oxlint --deny-warnings` in `npm run check`                      | Q5              |

## Stakeholders

- **Users** — who read tool output in Pi and want it compact and colored.
- **The agent** — Pi's model, which calls `ask` and reads its result.
- **Pi** — the host whose extension API, theme schema, and TUI the package lives
  inside.
- **Maintainers** — who keep the package working across Pi releases.
