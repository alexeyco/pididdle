# Keep Pi-free logic in lib and test with stand-ins

## Context

The extensions need Pi's `Theme`, `Text`, `Input`, and `Container` to render,
and Pi's `Theme` opens a color for the rest of the line and pads every line to
the width. Tests that compare painted text must see roles and widths, not escape
sequences.

## Decision

What has an interface of its own and no Pi in it lives in `lib/` — today the
command summary. Tests render rows with a stand-in theme whose colors are their
own names, so an assertion reads the roles a line uses; anything that measures
width — the footer, the diff tint — is tested with a real `Theme` built from
`pididdle-orange.json`, with the sequences reduced to one channel per color.
Themes are validated by Pi's own `validateThemeJson`, loaded from the installed
package's `dist/` in tests only. A change to any extension is loaded in a real
Pi TUI before it is handed back.

## Status

Accepted. Reconstructed on 2026-12-12 from `lib/command-summary.ts`,
`__tests__/extensions.test.ts`, and `__tests__/themes.test.ts`.

## Consequences

- Role assertions read as the spec reads; width assertions match what Pi draws.
- The stand-ins cannot show the real theme, the real `lastComponent`, or the
  real render order; the live check covers those.
- The theme tests import a file the package does not export, so a Pi update can
  break the tests and never the package.
