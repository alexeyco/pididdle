# Command summaries

## Purpose

Say what a shell command does on the call line, in the user's terms, instead of
showing the command.

## Global Constraints

The call line's summary of a shell command, by executable and action. The first
stage that is not `cd`, `pushd`, or `popd` is described; each further stage adds
` +<n>`.

| Executable                   | Action                           | Summary                                   |
| ---------------------------- | -------------------------------- | ----------------------------------------- |
| `npm`, `pnpm`, `yarn`, `bun` | `run <script>`                   | `Run <script> task`                       |
| `npm`, `pnpm`, `yarn`, `bun` | `test`                           | `Run tests`                               |
| `npm`, `pnpm`, `yarn`, `bun` | `install`, `i`, `ci`             | `Install dependencies`                    |
| `git`                        | `status`, `diff`                 | `Review repository <action>`              |
| `git`                        | `log`                            | `Review commit history`                   |
| `git`                        | `fetch`, `pull`, `push`, `clone` | `<Action> repository`                     |
| `rg`, `grep`, `ag`           | any                              | `Search text`                             |
| `ls`, `find`, `fd`, `tree`   | any                              | `List files`                              |
| `jest`, `vitest`, `pytest`   | any                              | `Run tests`                               |
| `go`, `cargo`                | `test`                           | `Run tests`                               |
| `tsc`, `mypy`, `pyright`     | any                              | `Check types`                             |
| `pi`                         | any                              | `Run pi`                                  |
| any other                    | any                              | `Run <executable>`, `-` and `_` as spaces |
| none                         | none                             | `Run shell command`                       |

Left out before the executable: `NAME=value` assignments, and the words `sudo`,
`env`, `time`, `command`. A path or a `.cmd`, `.exe`, `.ps1` suffix is stripped
from the executable, which is then lowercased.

- Rows render with `renderShell: "self"`: no pending, success, or error
  background. The row applies the `outputPad` setting itself.
- Columns: the dot, the rail, and the foot connector sit on column 1, one space
  in.
- Glyphs: dot `⦁`, rail `│`, foot connector `└`, list cursor `❯ `.
- Roles: tool name `toolTitle` bold; detail and body `toolOutput`; dot `dim`,
  pulsing `borderMuted` → `dim` → `muted`, then `success` or `error`; rail and
  connector `borderMuted`; status text `dim`; failure reason `error`.
- Dot pulse: 14 frames, one frame every 80 ms, strength
  `(cos(2π·frame/14) + 1) / 2`; below 0.35 `borderMuted`, below 0.7 `dim`, else
  `muted`.
- Output is hidden until the row is expanded; there is no preview.
- Edit diff, collapsed: one unchanged line kept around each change; expanded:
  the whole diff the tool produced.
- Diff tint: the line's diff color mixed into the page by 0.17, into black on a
  dark theme and into white on a light one, in OKLCH; the tint fills the row to
  the right edge.
- Duration format: under a minute `s.mmm s` with three decimals (`1.234s`);
  under an hour `m s` whole seconds (`1m 1s`); else `h m s` (`1h 1m 1s`).
- Line count: the tool's own `truncation.outputLines` when it reports one, else
  the number of lines in the result text.
- A failed call shows its first output line on the status line only while the
  output is not shown.

## Requirements

### The command is reduced to what matters

The summary SHALL be built from the command's main stage and its executable.

#### Stages

- **WHEN** the command has several stages joined by `&&`, `||`, `;`, or `|`
- **THEN** the summary describes the first stage that is not a directory change,
  and ` +<n>` follows for each further stage

#### Directory changes

- **WHEN** a stage is `cd`, `pushd`, or `popd`
- **THEN** it is left out of the summary

#### Assignments and wrappers

- **WHEN** the first words are `NAME=value` assignments, or `sudo`, `env`,
  `time`, or `command`
- **THEN** they are left out, and the executable is the next word

#### Executable

- **WHEN** the executable is given with a path or a `.cmd`, `.exe`, or `.ps1`
  suffix
- **THEN** only its base name, lowercased, is considered

### Known commands

The summary SHALL follow the [summary table](#global-constraints).

#### Table hit

- **WHEN** the executable and action match a row of the table
- **THEN** the summary is the row's text, with the task name where the row takes
  one

#### Package scripts

- **WHEN** a package manager runs a script, as `npm run <script>`
- **THEN** the summary is `Run <script> task`

#### Unknown command

- **WHEN** the executable matches no row
- **THEN** the summary is `Run <executable>`, with `-` and `_` in the name read
  as spaces

#### No command

- **WHEN** the command is empty
- **THEN** the summary is `Run shell command`

### Further stages

The summary SHALL count the stages after the first without describing them.

#### Pipelines

- **WHEN** the command is `git status | head`
- **THEN** the summary is `Review repository status +1`
