# 4. Solution Strategy

Five decisions carry the goals of §1. Each is recorded with its evidence and
alternatives in [§9](architectural-decisions.md).

1. **Ship the TypeScript sources; there is no build step** — Pi loads the `.ts`
   files directly, the tarball is the `files` list, and the only JavaScript is
   `cli.js` for `--version` (ADR 0001).
2. **One resolver wraps every tool** — `pi.registerToolRenderer` runs for
   built-ins and other extensions' tools alike; built-ins get the row's own
   body, the rest keep their author's renderer, and `renderShell: "self"`
   removes Pi's background box (ADR 0002).
3. **The row body is built once, on the final render** — a row renders three
   times; the first two draw the status line, the last builds the body, and the
   row keeps its container in `ctx.state` because Pi hands back its own wrapper
   as `lastComponent` (ADR 0003).
4. **Pi-free logic lives in `lib/`, and tests render with stand-ins** —
   `command-summary.ts` has no Pi in it; rows are tested with a stand-in theme
   whose colors are their own names, width-dependent output with a real `Theme`,
   and themes with Pi's own `validateThemeJson` (ADR 0004).
5. **Themes are ten full palettes over accent variables** — one light and one
   dark base; every accent file replaces only the accent group, whose roles read
   `accent`, so switching accents changes nothing else (ADR 0005).
