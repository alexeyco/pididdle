# Glossary

Terms used across the pididdle documentation.

- **Accent** — the one color a theme is named after; it colors highlights,
  headings, inline code, list bullets, the bash mode, and the user message
  background.
- **Accent group** — the roles that read the accent: `accent`, `borderAccent`,
  `customMessageLabel`, `mdHeading`, `mdCode`, `mdQuoteBorder`, `mdListBullet`,
  `bashMode`, and the backgrounds `userMessageBg`, `selectedBg`,
  `customMessageBg`.
- **Agent dir** — Pi's configuration directory, `~/.pi/agent` by default; it
  holds settings, extensions, and themes of the user.
- **Ask** — the tool that lets the model put questions to the user as lists to
  pick from.
- **Body** — the lines of a row between the call line and the status line: a
  result's text once expanded, or an edit's diff.
- **Call line** — the first line of a row: the status dot, the tool name, and
  the detail of what was asked.
- **Command summary** — the call line's one-line description of what a shell
  command does, from the summary table.
- **Context bar** — the footer's bar of `━` cells that fills with the context
  used.
- **Detail** — the part of the call line after the tool name: a path, a search,
  or a command summary.
- **Diff tint** — the background of a changed diff line: the line's diff color
  mixed into the page.
- **Dot** — the `⦁` at the start of a row that shows the call's state. With a
  Nerd Font it is `○` while the call waits, `○` → `◉` → `●` while it runs, and
  `●` once it ends.
- **Expand key** — the key Pi binds to expanding a tool row, `ctrl+o` by
  default.
- **Footer** — the line under the editor: the model, the thinking level, and the
  context usage.
- **Other** — the last option of every ask question; choosing it opens a text
  input.
- **Rail** — the `│` that starts every body line of a row.
- **Role** — a named color of a Pi theme, such as `dim` or `toolDiffAdded`; the
  package paints with roles and derives no color except the diff tint.
- **Row** — what one tool call is drawn as: the call line, the body when shown,
  and the status line.
- **Status line** — the last line of a row: `└`, then the duration and the size
  of the result, or `done`, `failed`, `running`, or `pending`; the text is
  italic, the connector upright.
- **Theme** — a Pi theme JSON file; pididdle ships ten, five accents as light
  and dark pairs.
- **Thinking label** — the line Pi draws for a hidden thinking block,
  `⦁ thinking...`, the word in bold, in the shape of a call line; its dot tells
  whether the agent is working.
