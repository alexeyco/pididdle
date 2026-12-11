# Pididdle — Implementation Design

How the package is built on Pi, and the verified mechanics that must not regress. The behavior contract (what the package does) lives in [spec/](spec/README.md); this file records how it is achieved.

Architecture: three extension files in `extensions/`, each a Pi extension factory and its own entry point, and ten theme JSON files in `themes/`. Each extension's interface is its default export alone; what has an interface of its own and no Pi in it lives in `lib/`. Everything goes through Pi's public extension API. No patching, no configuration file, no state outside a session. TypeScript ESM, loaded by Pi directly from the `.ts` sources.

```text
extensions/
  tool-rows.ts   # one row per tool call: pi.registerToolRenderer, own body for built-ins
  ask.ts         # the ask tool: pi.registerTool, ctx.ui.custom for the list and the input
  footer.ts      # ctx.ui.setFooter, ctx.getContextUsage
lib/
  command-summary.ts  # what a shell command does, for the call line; no Pi in it
themes/          # pididdle-<accent>[-dark].json; the accent roles read the `accent` variable
__tests__/       # Vitest: rows rendered with stand-in themes, themes validated by Pi's schema
```

## Verified Pi mechanics

Established by live testing on Pi 1.8.0. Do not regress them.

- **A `pi` manifest with any resource field disables directory discovery.** `collectPackageResources` reads the conventional `extensions/` and `themes/` directories only when the manifest has no resource field at all. With `pi.themes` alone, the extensions were silently not loaded and Pi drew its native tool rows. The manifest lists both `extensions` and `themes`.
- **`registerToolRenderer` resolves every tool, not only built-ins.** `interactive-mode.getRegisteredToolDefinition` runs the resolvers in load order with `next()` falling through to the tool's own definition, and `ToolExecutionComponent` takes whatever they return. One resolver wraps every tool: built-ins get the row's own body, the rest keep `next()` as their author renderers for the expanded body.
- **`renderShell: "self"` is what removes the background.** With the default shell, `ToolExecutionComponent` wraps renderers in a `Box` painted with `toolPendingBg`, `toolSuccessBg`, or `toolErrorBg` across the whole row. With `self`, the component renders the returned component directly and adds no box. It also no longer applies `outputPad`, so the row's `Text` components carry it.
- **`lastComponent` is Pi's wrapper, not the component returned before.** Pi wraps what a renderer returns and hands the wrapper back on the next render; it is not the `Container` the row returned, so an `instanceof` test against it fails. The row keeps its container in `ctx.state.body`, which Pi shares between the call and result renders of one row.
- **A tool row renders three times.** Once with `isPartial: true` before the result, once with `isPartial: true` and the text already present, and once with `isPartial: false`. The body is built only on the final render; the first two draw the status line alone.
- **`theme.fg` wraps the whole rest of the line.** A real `Theme` opens the color and closes it at the end of the line, not before the following space. Tests that compare painted text strip the sequences first.
- **`Text` pads every line to the width and wraps by visible width.** A stand-in theme whose color markers are plain text makes `Text` count the markers and wrap. Anything that measures width (the footer, the diff tint) is tested with a real `Theme` built from a theme file.
- **Pi's `renderDiff` needs the live TUI theme.** It reads the global `theme` proxy and throws `Theme not initialized` outside the TUI. The row colors diff lines itself from `details.diff`, which already carries line numbers and four lines of context.
- **`Input.cursor` is private.** Whether the text cursor is at the start cannot be read, so `←` cannot both move the cursor and leave the input. `←` goes back only in the list; `Esc` leaves the input.
- **Pi's `keyHint` reads the global theme.** Inside `ctx.ui.custom` the component receives a theme of its own, so the hint is painted with `keybindings.getKeys(id)` and that theme.
- **Package themes do not hot-reload.** Pi watches only `<agent-dir>/themes/<active name>.json`. A change to a theme in `themes/` shows after `/reload`.

## Tool rows

- **Resolver.** `pi.registerToolRenderer((name, next) => renderers(name, next()))`. Every tool gets `{ renderShell: "self", renderCall, renderResult }`; `next()` is kept as `author` for the body.
- **Call line.** One `Text`: ` ` + dot + ` ` + `toolTitle` bold name + detail in `toolOutput`. `fileDetail` reads `path`, and `pattern` for `grep` and `find`; `summarizeShell` describes `bash`. No detail for other tools.
- **Status line.** One `Text`: ` └ ` in `borderMuted`, then the status in `dim`. The duration comes from `ctx.durationMs`, which Pi fills from the final result. For `edit`, the counts are read from `details.diff`; for everything else, `details.truncation.outputLines` or the text.
- **Body.** A component that paints on `render(width)`, because the diff tint must fill the row: each diff line is padded to the width less the rail before it is colored. The result text is shown only when `expanded`; the edit diff always, trimmed by `trimContext` to one unchanged line around each change when collapsed. The author's `renderResult` runs only when expanded and final, and its component is added without a rail, because it draws its own padding.
- **Dot.** `ctx.executionStarted` and `ctx.isPartial` pick the state. While running, a `setInterval` of 80 ms calls `ctx.invalidate()`; the interval handle lives in `ctx.state.timer` and is cleared on the first non-partial render.
- **Diff tint.** `mixColors(black or white, theme.colors[role], 0.17)` in OKLCH through pi-tui, then `backgroundAnsi`. `toolSuccessBg` and `toolErrorBg` are deliberately not used: they are sized for a whole tool box and read as bricks behind one line.

## Command summaries

`lib/command-summary.ts` splits the command on `&&`, `||`, `;`, and `|`, drops directory changes, takes the first remaining stage, strips assignments and wrapper words, and reduces the executable to its lowercased base name. One `if` chain maps executable and action to the summary table in [constraints](constraints.md#summary-table); further stages add ` +<n>`. It is a table of the commands that recur in a coding session, not a shell parser: anything it does not recognize reads `Run <executable>`.

## Ask

- **One tool.** `pi.registerTool` with a TypeBox schema: `questions[{ question, options?, multi? }]`, at least one. Outside the TUI it returns a fixed sentence.
- **The list.** `ctx.ui.custom` builds a component over `Input` and `theme`. State is per call: `picked` (a `Set` per question), `typed` (the text per question), `visited` (the cursor per question), `current`, `index`, `editing`. `show(i)` saves the cursor, switches the question, and restores the cursor there. `back()` is `show(current - 1)`, inert on the first question.
- **Rendering.** Lines are cached until `invalidate()`: the question and hints, a blank line, the window of 9 options centered on the cursor with `…` above and below where options are hidden, and a blank line that keeps the list off the line below. `Other` is replaced by the `Input` rendering while it is edited.
- **Input routing.** While editing, every key goes to the `Input`. In the list, the keybindings are matched in one chain: left goes back, up and down move, space marks under `multi`, confirm picks or opens the input, cancel ends the call with `undefined`.
- **Result.** `questions.map((q, i) => \`${q.question} → ${answer}\`)` joined by newlines; the answer is the typed text, or the marked options in list order joined by `, `.

## Footer

`ctx.ui.setFooter` on `session_start`. The component reads `ctx.model.id`, `ctx.thinkingLevel`, and `ctx.getContextUsage().percent` on every render and caches nothing. `barWidth(width)` and `filled(pct, n)` are pure functions of the constraints. The footer asks for a redraw on the events that change its inputs, through `pi.on` for each name in `RENDER_ON` and `footerData.onBranchChange`; `dispose` releases the branch subscription. The bar's fill takes `customMessageLabel`, the role that holds the theme's accent.

## Themes

Ten files, each the full palette with the accent group replaced. The light and the dark palette come from one base each; every accent keeps text, semantic colors, syntax, tool backgrounds, diff colors, and thinking colors identical, so switching accents changes only what the accent group covers. `vars` holds `accent`, `accentBg`, `selectedBg`, and `customBg` next to the shared colors, and the accent roles reference them by name. Unused variables are removed from each file; a variable nobody reads is a mistake. `bashMode` reads the accent in both appearances.

## Testing per boundary

- **Rows** are rendered with a stand-in theme whose colors are their own names, so an assertion reads the roles a line uses. Width-dependent rows (the diff tint) use a real `Theme` built from `pididdle-orange.json`, with the sequences reduced to one channel per color.
- **Themes** are validated by Pi's own `validateThemeJson`, loaded from the installed package's `dist/` because the package's `exports` does not expose it; a test, never runtime code. Each theme is also checked for the accent roles reading `accent`.
- **The footer** is rendered with a real theme and stripped, and asserts the exact line at two widths.
- **Live checks.** A change to any extension is loaded in a real Pi TUI before it is handed back: the tests render with stand-ins, and only Pi shows the real theme, the real `lastComponent`, and the real render order.

## Packaging and release

- **The tarball is `files` in `package.json`:** `cli.js`, `extensions/*.ts`, `lib/*.ts`, `themes/*.json`, the docs, `README.md`, `CHANGELOG.md`, and `LICENSE`. Pi loads the TypeScript sources directly; there is no build step.
- **Install is a local path until the package is published**, then `pi install npm:pididdle`. Either way `/reload` picks it up.
- **Release is a tag.** `.github/workflows/release.yml` runs on a pushed `v*` tag: the CI checks, a guard that the tag equals `v` plus the manifest's `version`, then `npm publish` with `NPM_TOKEN` and provenance. Nothing is published from any other trigger, and the workflow never picks a version: the manifest on the tagged commit is the version.
- **The changelog is the package's changelog.** Pi shows the entries of a package's `CHANGELOG.md` newer than the last seen version on the next launch after an update, so version headings must match the manifest.
