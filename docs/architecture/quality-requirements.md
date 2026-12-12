# 10. Quality Requirements

Each scenario names its measurement. All of them run inside `npm run check`; the
test suite is 37 Vitest tests in two files.

## Q1 — Rows match the contract

`__tests__/extensions.test.ts` renders rows with a stand-in theme: "tool rows
wrap every tool: built-ins with the row's own body, the rest around their
author's renderers", "shows an edit's diff on a tint of each change's color and
counts the changes in those colors", "keeps one unchanged line around each
change in a collapsed edit diff", "hides the output until the row is expanded,
then shows all of it", "puts a failed call's reason on the status line and shows
the output once expanded", "replaces the partial body once the final result
arrives, whatever Pi hands back as the last component", and "hands an author its
own previous component back, never the row's container".

## Q2 — Themes are valid and focused

`__tests__/themes.test.ts` runs Pi's own `validateThemeJson` over every file
("validates every theme against Pi's schema"), checks "a light and a dark theme
per accent", and that the accent roles derive from one variable so a theme can
be retinted in one place.

## Q3 — The footer is exact

"footer shows the model, the thinking level, and a context bar that fills with
use" is asserted at two widths with a real theme and stripped sequences.

## Q4 — The tarball is the source

`npm pack --dry-run` runs in CI; the `files` list in `package.json` is the
package.

## Q5 — Types and lint are clean

`tsc --noEmit` and `oxlint --deny-warnings` run before the tests in
`npm run check` and in CI on Node 22.

## Documentation Quality

Markdown is checked by Prettier at 80 columns and the specification format by
`scripts/spec-check.mjs`; both run in `npm run check` and in CI.
