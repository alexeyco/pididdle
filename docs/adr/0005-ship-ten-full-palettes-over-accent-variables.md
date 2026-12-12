# Ship ten full palettes over accent variables

## Context

Users want an accent that fits their terminal. Pi loads theme files as whole
palettes; there is no theme inheritance and no configuration file in the
package.

## Decision

Ten theme files, `pididdle-<accent>[-dark].json`: five accents in a light and a
dark appearance. The light and the dark palette come from one base each; every
accent file keeps text, semantic colors, syntax, tool backgrounds, diff colors,
and thinking colors identical, so switching accents changes only what the accent
group covers. `vars` holds `accent`, `accentBg`, `selectedBg`, and `customBg`
next to the shared colors, and the accent roles reference them by name; the
footer's bar takes `customMessageLabel`, the role that holds the accent. Unused
variables are removed from each file.

## Status

Accepted. Reconstructed on 2026-12-12 from `themes/` and
`__tests__/themes.test.ts`.

## Consequences

- A new accent is one file; retinting an accent is one variable.
- Ten near-identical files must stay in sync outside the accent group; a test
  derives the accent roles from one variable to keep that true.
- Package themes do not hot-reload; a change shows after `/reload`.
