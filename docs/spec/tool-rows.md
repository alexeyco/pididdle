# Tool rows

## Purpose

Show every tool call as one compact row with no background fill: what was asked
on one line, what came back on the next. A hidden thinking block reads as one
line of the same shape. See [glossary](../glossary.md) and
[command summaries](command-summaries.md).

## Global Constraints

- Rows render with `renderShell: "self"`: no pending, success, or error
  background. The row applies the `outputPad` setting itself.
- Columns: the dot, the rail, and the foot connector sit on column 1, one space
  in.
- Glyphs: dot `⦁`, or `○`, `◉`, `●` from a Nerd Font; rail `│`, foot connector
  `└`, list cursor `❯ `. Where a scenario says `⦁`, the dot is the one of the
  set below.
- Dot glyphs: `PIDIDDLE_DOTS=plain` draws `⦁` for every dot;
  `PIDIDDLE_DOTS=nerd` draws `○` while a call waits, `○` → `◉` → `●` across the
  pulse steps, and `●` once it ends. With neither, a font named like a Nerd Font
  among the installed fonts chooses `nerd`, and no such font chooses `plain`.
- Wording is lowercase: `done`, `failed`, `running`, `pending`, and the thinking
  label `⦁ thinking...`. A success carries no word of its own; the dot says it.
- Thinking label: a row's dot, plain, then `thinking...` in bold, both upright
  in `thinkingText`. Pi draws one label for every hidden block, so it tells
  whether the agent is working, never which block is, and has no duration.
- Roles: tool name `toolTitle` bold; detail and body `toolOutput`; dot `dim`,
  pulsing `borderMuted` → `dim` → `muted`, then `success` or `error`; rail and
  connector `borderMuted`; status text `dim`, italic, the edit counts in their
  diff colors, italic too; failure reason `error`, upright.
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

### Every tool gets a row

The tool rows extension SHALL draw a row for every tool call, whichever
extension or server registered the tool.

#### Built-in tools

- **WHEN** `read`, `write`, `edit`, `bash`, `grep`, `find`, or `ls` is called
- **THEN** the row draws its own body

#### Tools from other extensions and servers

- **WHEN** any other tool is called, such as `ask` or an MCP tool
- **THEN** the row is drawn around it
- **AND** once expanded, the body is what the tool's author renders
- **AND** when the author renders nothing, the expanded row shows the result
  text

#### Not yet registered

- **WHEN** a session is resumed with a tool call whose tool has not registered
  yet
- **THEN** the row is still drawn, from the tool name and the stored result

### No background

The row SHALL render with no background color of its own.

#### No box

- **WHEN** a row is drawn, whatever its state
- **THEN** Pi draws no colored box around it: no pending, success, or error
  background

### The call line

The row SHALL start with the status dot, the tool name, and a one-line detail of
what was asked.

#### Layout

- **WHEN** the call line is drawn
- **THEN** it reads ` ⦁ <tool> <detail>`: one space, the dot on column 1, the
  tool name in `toolTitle`, then the detail in `toolOutput`
- **AND** the dot, the rail, and the foot connector all sit on column 1

#### File tools

- **WHEN** `read`, `write`, or `edit` is called
- **THEN** the detail is the `path` argument

#### Skill reads

- **WHEN** `read` is called on a `SKILL.md` file
- **THEN** the tool name reads `skill` and the detail is the name of the folder
  holding the file, `⦁ skill <name>`: loading a skill is what the call does
- **AND** a `write` or `edit` on the same file keeps the tool name and the path

#### Search tools

- **WHEN** `grep` is called
- **THEN** the detail is `/<pattern>/ in <path>`, or the path alone without a
  pattern
- **WHEN** `find` is called
- **THEN** the detail is `<pattern> in <path>`, or the path alone without a
  pattern

#### Shell

- **WHEN** `bash` is called
- **THEN** the detail is the [command summary](command-summaries.md)

#### Other tools

- **WHEN** any other tool is called
- **THEN** the detail is omitted

### The status dot

The dot SHALL show the state of the call.

#### Not started

- **WHEN** the call has not started executing
- **THEN** the dot is the waiting dot in `dim`: `⦁`, or `○` with Nerd Font dots

#### Running

- **WHEN** the tool is executing
- **THEN** the dot pulses through `borderMuted`, `dim`, and `muted` in a cosine
  wave over the frame period
- **AND** with Nerd Font dots the glyph steps `○`, `◉`, `●` with the color
- **AND** the row redraws every tick while the tool runs

#### Done and failed

- **WHEN** the call finished successfully
- **THEN** the dot is the settled dot in `success`: `⦁`, or `●` with Nerd Font
  dots
- **WHEN** the call finished with an error
- **THEN** the dot is the settled dot in `error`

### The status line

The row SHALL end with one status line, body or no body.

#### Connector

- **WHEN** the status line is drawn
- **THEN** it starts with `└` in `borderMuted`

#### Running

- **WHEN** the tool is executing
- **THEN** the status reads `running` in `dim`, italic
- **WHEN** the call has not started
- **THEN** it reads `pending`

#### Done

- **WHEN** the call finished successfully and Pi reports a duration
- **THEN** the status reads `<duration>` in `dim`, italic, with no word before
  it
- **AND** when the result has a size, ` (<n> line|lines)` follows, italic too
- **AND** for `edit`, ` (+<added> -<removed>)` follows instead, italic, with the
  added count in `toolDiffAdded` and the removed count in `toolDiffRemoved`

#### Failed

- **WHEN** the call finished with an error and its output is not shown
- **THEN** the status reads `failed in <duration> · <first line of output>`, the
  status in `dim`, italic, and the reason in `error`, upright
- **WHEN** the output is shown
- **THEN** the reason is omitted and the status reads `failed in <duration>`

#### No duration

- **WHEN** Pi reports no duration for the call
- **THEN** the duration is omitted and `failed` or the size stands alone
- **AND** when a successful result has no size either, the status reads `done`,
  so the line is never empty

### The body is hidden until expanded

The row SHALL show no output until it is expanded, so a finished call takes two
lines.

#### Collapsed

- **WHEN** a call other than `edit` has finished and the row is collapsed
- **THEN** the row is the call line and the status line, nothing between

#### Expanded

- **WHEN** the row is expanded with Pi's expand key
- **THEN** every line of the result text is shown between the call line and the
  status line, each behind a `│` rail in `borderMuted`
- **AND** a line longer than the row wraps, and every wrapped row carries the
  rail, its text lining up under the line's first row

#### Result size

- **WHEN** the result text was truncated by the tool
- **THEN** the line count is the tool's count of output lines, not the count of
  lines shown

### An edit shows its diff

The row SHALL show an edit's diff up front, because the diff is the result.

#### Collapsed

- **WHEN** `edit` finished successfully and the row is collapsed
- **THEN** each change is shown with one unchanged line above and below it
- **AND** added lines read `+<n> <text>` on a background tinted from
  `toolDiffAdded`, in `toolDiffAdded`
- **AND** removed lines read `-<n> <text>` on a background tinted from
  `toolDiffRemoved`, in `toolDiffRemoved`
- **AND** unchanged lines read ` <n> <text>` in `toolDiffContext`, with no
  background

#### Expanded

- **WHEN** the row is expanded
- **THEN** every line of the diff is shown, with the context the tool produced

#### Tint

- **WHEN** a diff line's background is drawn
- **THEN** it is the line's diff color mixed into the page by the tint amount,
  into black on a dark theme and into white on a light one
- **AND** the tint fills the row to the right edge, so a change reads as one
  block

#### Failed edit

- **WHEN** `edit` finished with an error
- **THEN** no diff is shown and the row follows the failed-call rules

### Re-rendering keeps one body

The row SHALL replace its content when Pi re-renders it.

#### Partial then final

- **WHEN** Pi renders the row while the tool runs and again with the final
  result
- **THEN** the final render replaces the running status, and the row never shows
  two bodies

#### Pi's wrapper

- **WHEN** Pi hands back the component it wrapped around the previous render
- **THEN** the row ignores it and keeps its own container, so a new body
  replaces the old one

### Collapsing and expanding

The row SHALL follow Pi's expand key and mouse click.

#### Expand key

- **WHEN** Pi's expand key is pressed on the row, or the row is clicked
- **THEN** the row expands or collapses with the full result or diff shown and
  hidden

### Other tools keep their author's view

A row around another extension's tool SHALL show the author's rendering once
expanded.

#### Collapsed

- **WHEN** the tool of another extension finishes and the row is collapsed
- **THEN** the row shows the call line and the status line, with the author's
  renderers not called

#### Expanded

- **WHEN** the row is expanded
- **THEN** the author's result renderer draws the body, with its own padding,
  under the row's call line

### A hidden thinking block reads like a row

The tool rows extension SHALL replace the label Pi draws for a hidden thinking
block with one line of the shape of a call line.

#### Set on session start

- **WHEN** a session starts
- **THEN** the label is set to ` ⦁ thinking...`, with the settled dot of the
  row's set, through `ctx.ui.setHiddenThinkingLabel`, painted with the theme of
  that moment
- **AND** it is set again at the start of every later session, because Pi
  restores its own label when a session ends

#### While the agent works

- **WHEN** the agent starts, on `agent_start`
- **THEN** the label is set with the working dot of the row's set: `◉`, or `⦁`
  with plain dots
- **WHEN** the agent ends, on `agent_end`
- **THEN** the label is set with the settled dot again

#### Hidden thinking

- **WHEN** an assistant message holds a thinking block that is hidden
- **THEN** the label is drawn with its dot on column 1, under the dots of the
  rows
- **AND** the dot is plain and `thinking...` is bold, both upright in
  `thinkingText`
- **AND** the label carries no pulse, no success color, and no duration; every
  hidden block shows the same dot, finished or not, because one label serves
  them all

#### Shown thinking

- **WHEN** the thinking block is shown
- **THEN** Pi draws the thinking text itself, and the extension changes nothing
  about it
