# Constraints

Exact values binding every requirement. The scenario specs in [spec/](spec/) reference these.

## Platform and scope

- Pi 1.8.0 or newer; `pi.registerToolRenderer` is the lowest requirement.
- Node.js 20 or newer.
- No configuration file; every value below is fixed.
- UI copy and documentation in English.

## Package

- Extensions, each its own entry point: `extensions/ask.ts`, `extensions/footer.ts`, `extensions/tool-rows.ts`.
- Themes: ten files in `themes/`, named after the theme they hold.
- The package has no commands of its own; `pididdle --version` prints the version and nothing else does anything.
- Host-provided packages are peers, never dependencies: `@earendil-works/pi-coding-agent`, `@earendil-works/pi-tui`.

## Tool rows

- Rows render with `renderShell: "self"`: no pending, success, or error background. The row applies the `outputPad` setting itself.
- Columns: the dot, the rail, and the foot connector sit on column 1, one space in.
- Glyphs: dot `⦁`, rail ` │ `, foot connector ` └ `, list cursor `❯ `.
- Roles: tool name `toolTitle` bold; detail and body `toolOutput`; dot `dim`, pulsing `borderMuted` → `dim` → `muted`, then `success` or `error`; rail and connector `borderMuted`; status text `dim`; failure reason `error`.
- Dot pulse: 14 frames, one frame every 80 ms, strength `(cos(2π·frame/14) + 1) / 2`; below 0.35 `borderMuted`, below 0.7 `dim`, else `muted`.
- Output is hidden until the row is expanded; there is no preview.
- Edit diff, collapsed: one unchanged line kept around each change; expanded: the whole diff the tool produced.
- Diff tint: the line's diff color mixed into the page by 0.17, into black on a dark theme and into white on a light one, in OKLCH; the tint fills the row to the right edge.
- Duration format: under a minute `s.mmm s` with three decimals (`1.234s`); under an hour `m s` whole seconds (`1m 1s`); else `h m s` (`1h 1m 1s`).
- Line count: the tool's own `truncation.outputLines` when it reports one, else the number of lines in the result text.
- A failed call shows its first output line on the status line only while the output is not shown.

## Summary table

The call line's summary of a shell command, by executable and action. The first stage that is not `cd`, `pushd`, or `popd` is described; each further stage adds ` +<n>`.

| Executable                       | Action                  | Summary                              |
| -------------------------------- | ----------------------- | ------------------------------------ |
| `npm`, `pnpm`, `yarn`, `bun`     | `run <script>`          | `Run <script> task`                  |
| `npm`, `pnpm`, `yarn`, `bun`     | `test`                  | `Run tests`                          |
| `npm`, `pnpm`, `yarn`, `bun`     | `install`, `i`, `ci`    | `Install dependencies`               |
| `git`                            | `status`, `diff`        | `Review repository <action>`         |
| `git`                            | `log`                   | `Review commit history`              |
| `git`                            | `fetch`, `pull`, `push`, `clone` | `<Action> repository`       |
| `rg`, `grep`, `ag`               | any                     | `Search text`                        |
| `ls`, `find`, `fd`, `tree`       | any                     | `List files`                         |
| `jest`, `vitest`, `pytest`       | any                     | `Run tests`                          |
| `go`, `cargo`                    | `test`                  | `Run tests`                          |
| `tsc`, `mypy`, `pyright`         | any                     | `Check types`                        |
| `pi`                             | any                     | `Run pi`                             |
| any other                        | any                     | `Run <executable>`, `-` and `_` as spaces |
| none                             | none                    | `Run shell command`                  |

Left out before the executable: `NAME=value` assignments, and the words `sudo`, `env`, `time`, `command`. A path or a `.cmd`, `.exe`, `.ps1` suffix is stripped from the executable, which is then lowercased.

## Ask

- The last option is always `Other`, after the options the model gave.
- The list shows a window of 9 options centered on the cursor; hidden options are marked `…`.
- Answers: one line per question, `<question> → <answer>`, joined by newlines; no answer reads `(no answer)`; several picks are joined by `, ` in list order.
- Cancelling returns `The user cancelled the questions.`
- Outside the TUI the tool returns `Not in interactive mode: ask in plain text.`
- Key hints come from the user's keybindings; the left key is `tui.editor.cursorLeft`, the rest are Pi's select keys.

## Footer

- Left: `  <model> · <thinking level>`; `no model` and `off` when unset.
- Right: `context `, the bar, then ` <pct>%  ` with the percentage rounded and padded to three columns.
- Bar width by terminal columns: under 72 none, 72–89 16, 90–99 24, 100–139 40, 140 and up 48.
- Fill: below 0.5 % no cell; else the share rounded to the nearest cell, at least one, never more than the bar.
- Colors: text and label `dim`, filled cells `customMessageLabel`, empty cells `borderMuted`.

## Accents

Each accent is an `accent` foreground and an `accentBg` for user messages. Dark accents are lighter so they read on a dark background.

| Accent  | Light `accent` | Light `accentBg` | Dark `accent` | Dark `accentBg` |
| ------- | -------------- | ---------------- | ------------- | --------------- |
| orange  | `#c2520a`      | `#fbeee6`        | `#d97757`     | `#2b2320`       |
| red     | `#c0392b`      | `#fbeaea`        | `#e06c60`     | `#2b2222`       |
| green   | `#2e8b57`      | `#e9f5ee`        | `#6cc48a`     | `#1f2a24`       |
| blue    | `#2f6fb8`      | `#e8f0fa`        | `#7aa7e8`     | `#1f2632`       |
| yellow  | `#a67c00`      | `#fbf3dc`        | `#d9b44a`     | `#2b2820`       |

- Light semantic colors: `success #4a9256`, `error #c94f46`, `warning #b28422`.
- Dark semantic colors: `success okhsl(159 59% 67%)`, `error okhsl(20 72% 67%)`, `warning okhsl(83 88% 67%)`.
