# Set the hidden thinking label through the public API

## Context

Pi draws a hidden thinking block as one line, `Thinking...` in sentence case and
italic, which did not match the lowercase rows around it. The specification had
put a restyled thinking indicator out of scope. Pi offers
`ExtensionUIContext.setHiddenThinkingLabel`, which replaces the text of that
line for every thinking block of the transcript at once. Pi paints the line
italic as one run and offers no switch; its chalk answers an italic-off code
inside the label by reopening the italic, but not after a reset. Pi restores its
own label whenever a session ends and whenever extensions reload. Nothing in the
public API lets an extension draw a thinking block of its own: message renderers
cover custom messages only.

## Decision

The tool rows extension sets the label on every `session_start`, through
`ctx.ui.setHiddenThinkingLabel`, the way the footer sets itself on the same
event. The label opens with a reset and paints itself with the session's theme:
the dot plain, `thinking...` bold, both in `thinkingText`, upright. The leading
space puts the dot on column 1, under the dots of the rows.

The label stays static: no pulse, no success color, no duration, because one
label serves every block and a label switched by events would restyle finished
blocks with the state of the running one. Revealed thinking stays Pi's: a
transformer could put it behind a blockquote rail, but one column left of the
rows, in the accent color, and in italic, which reads worse than Pi's own text.

The code lives in `extensions/tool-rows.ts`, not in an extension of its own: the
label is one line of the transcript's look, not a capability with state of its
own. The specification moves a restyled thinking label into the tool rows
scenarios and keeps a restyled working indicator out of scope.

## Status

Accepted on 2026-12-13.

## Consequences

- A hidden thinking block reads like a row, so every line pididdle draws has one
  shape.
- The label leans on chalk's behavior. A chalk that reopened its italic after a
  reset would turn the label italic again.
- The color is read when the session starts. A theme switched without a new
  session keeps the old `thinkingText` in the label until the next session
  starts.
- The thinking line shows no state and no time. Per-block state needs a renderer
  for assistant messages, which Pi does not offer to extensions, and a custom
  entry would reach the model as a user message.
- Revealed thinking stays Pi's: its text, its markdown, its italic. The working
  indicator stays Pi's too.
