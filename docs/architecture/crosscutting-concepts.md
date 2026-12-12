# 8. Crosscutting Concepts

## Row Anatomy

Every tool gets the same three parts from one resolver: the call line (the dot,
the bold title, the detail in `toolOutput`), the status line (`└` in
`borderMuted`, the status in `dim`, the duration from `ctx.durationMs`, the
counts from `details.diff` for `edit` or `details.truncation.outputLines`
otherwise), and the body, drawn on `render(width)` because the diff tint must
fill the row (`extensions/tool-rows.ts`).

## State Lives in `ctx.state`

Pi shares `ctx.state` between the call and the result renders of one row. The
row keeps its body container there — because `lastComponent` is Pi's wrapper —
and the handle of its 80 ms tick, cleared on the first non-partial render. Ask
keeps its state per call; nothing survives the session.

## Colors and Width in Tests

A stand-in theme whose colors are their own names lets an assertion read the
roles a line uses. Anything that measures width — the footer, the diff tint — is
tested with a real `Theme` built from `pididdle-orange.json`, because `Text`
counts plain-text markers as visible width. Compared text has its escape
sequences stripped first.

## Diff Tint

Each diff line is padded to the width less the rail, then colored with
`mixColors(black or white, theme.colors[role], 0.17)` in OKLCH through pi-tui
and `backgroundAnsi`. Pi's `toolSuccessBg` and `toolErrorBg` are not used: they
are sized for a whole tool box and read as bricks behind one line. The lines
come from `details.diff`, which already carries line numbers and context, not
from Pi's `renderDiff`.

## Command Summaries

`lib/command-summary.ts` splits a command on `&&`, `||`, `;`, and `|`, drops
directory changes, takes the first remaining stage, strips assignments and
wrapper words, and reduces the executable to its lowercased base name. One `if`
chain maps executable and action to the summary table in the specification;
further stages add ` +<n>`. It is a table of commands that recur in a coding
session, not a shell parser: anything it does not recognize reads
`Run <executable>`.

## Ask Keybindings

While editing, every key goes to the `Input`. In the list, one chain matches the
keys: left goes back, up and down move, space marks under `multi`, confirm picks
or opens the input, cancel ends the call with `undefined`. `Esc` leaves the
input because `Input.cursor` is private and `←` cannot both move the cursor and
leave.

## Themes

Ten files, each the full palette with the accent group replaced. Light and dark
palettes come from one base each; `vars` holds `accent`, `accentBg`,
`selectedBg`, and `customBg` next to the shared colors, and the accent roles
reference them by name. Unused variables are removed: a variable nobody reads is
a mistake. `bashMode` reads the accent in both appearances.
