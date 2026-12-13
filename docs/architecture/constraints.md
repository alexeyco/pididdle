# 2. Constraints

## Technical Constraints

Every Pi mechanic below was established by live testing on Pi 1.8.0 and 1.10.0
and is marked "do not regress". A newer Pi can change any of them.

- **A `pi` manifest with any resource field disables directory discovery** —
  hard; Pi reads the conventional `extensions/` and `themes/` directories only
  when the manifest has no resource field, so `package.json` lists both
  `pi.extensions` and `pi.themes`.
- **`registerToolRenderer` resolves every tool** — hard; resolvers run in load
  order with `next()` falling through to the tool's own definition, so one
  resolver can wrap built-ins and other extensions' tools alike.
- **`renderShell: "self"` removes the background box** — hard; with the default
  shell Pi paints `toolPendingBg`, `toolSuccessBg`, or `toolErrorBg` across the
  whole row and applies `outputPad`; with `self` the renderer's component is
  used as returned.
- **`lastComponent` is Pi's wrapper** — hard; it is not the component the
  renderer returned before, so an `instanceof` test against it fails.
- **A tool row renders three times** — hard; twice with `isPartial: true`
  (before and with the text present) and once final.
- **`theme.fg` wraps the rest of the line, `Text` pads and wraps by visible
  width** — hard; a stand-in theme with plain-text markers makes `Text` count
  the markers, so width-dependent output is tested with a real `Theme`.
- **Pi's `renderDiff` needs the live TUI theme** — hard; it throws
  `Theme not initialized` outside the TUI, so diff lines are colored by the row
  itself.
- **`Input.cursor` is private** — hard; whether the cursor is at the start
  cannot be read, so `←` goes back only in the list and `Esc` leaves the input.
- **Pi paints the hidden thinking label italic, as one label for every block** —
  hard; `ctx.ui.setHiddenThinkingLabel` is the only way to change it, its chalk
  reopens the italic after an italic-off code but not after a reset, and a label
  switched by events restyles every hidden block at once, each switch rebuilding
  every assistant message. The label opens with `ESC[0m`, paints itself in
  `thinkingText`, and follows the agent: the working dot from `agent_start` to
  `agent_end`, the settled one otherwise, with no pulse.
- **A resize requests a render, not an invalidate** — hard; pi-tui's resize
  handler calls `requestRender()` only, so a component that caches its lines
  must key the cache on the width, as the ask list does.
- **Package themes do not hot-reload** — hard; Pi watches only the active theme
  in the agent directory, so a changed theme file shows after `/reload`.
- **Node >= 20, TypeScript ~7.0, ESM** — hard; `engines` in `package.json`,
  `tsconfig.json`, and `"type": "module"`. Pi loads the `.ts` sources directly;
  there is no build step.
- **Tests need Pi's internals** — hard; `validateThemeJson` is not in the
  package's `exports`, so the theme tests load it from the installed package's
  `dist/`; the package is a dev dependency pinned to 1.8.0.

## Organizational Constraints

- **Documentation in English**, Markdown formatted by Prettier at 80 columns
  (CONTRIBUTING.md).
- **Release is a tag** — the workflow runs on a pushed `v*` tag, checks that the
  tag equals `v` plus the manifest's `version`, then publishes with provenance;
  nothing is published from any other trigger.
- **The changelog is the package's changelog** — Pi shows the entries of
  `CHANGELOG.md` newer than the last seen version after an update, so version
  headings must match the manifest.
