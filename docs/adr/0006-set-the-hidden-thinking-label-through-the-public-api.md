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
cover custom messages only. In Pi 1.10.0 the setter hands the label to every
assistant message component, and each rebuilds its content, so every switch
redraws every hidden block at once.

## Decision

The tool rows extension sets the label on every `session_start`, through
`ctx.ui.setHiddenThinkingLabel`, the way the footer sets itself on the same
event. The label opens with a reset and paints itself with the session's theme:
the dot plain, `thinking...` bold, both in `thinkingText`, upright. The leading
space puts the dot on column 1, under the dots of the rows.

The label tells whether the agent is working, never which block is, because one
label serves every block. `agent_start` sets it with the working dot, the middle
step of the pulse, and `agent_end` with the settled one; a session starts
settled. While the agent runs, the finished blocks show the working dot too,
which reads as the agent still at work, the way Pi's working indicator does, not
as a block being thought. The label has no pulse, because every switch rebuilds
every assistant message; no success color, because thinking neither succeeds nor
fails; and no duration, because a label holds no time. Revealed thinking stays
Pi's: a transformer could put it behind a blockquote rail, but one column left
of the rows, in the accent color, and in italic, which reads worse than Pi's own
text.

The code lives in `extensions/tool-rows.ts`, not in an extension of its own: the
label is one line of the transcript's look, not a capability of its own; its
state is the agent's, two events and no storage. The specification puts the
label into the tool rows scenarios and keeps a restyled working indicator out of
scope.

## Status

Accepted on 2026-12-13. Amended on 2026-12-13: the label used to stay static; it
now follows the agent's state.

## Consequences

- A hidden thinking block reads like a row, so every line pididdle draws has one
  shape.
- The label leans on chalk's behavior. A chalk that reopened its italic after a
  reset would turn the label italic again.
- The color is read each time the label is set: at session start and on every
  `agent_start` and `agent_end`. A theme switched between two of them keeps the
  old `thinkingText` in the label until the next one.
- The thinking line shows no pulse, no color state, and no time. A block's own
  state stays out of reach: it needs a renderer for assistant messages, which Pi
  does not offer to extensions. A custom entry is not sent to the model, but it
  would be appended after the message, written into the session, and drawn only
  once the block had ended.
- Revealed thinking stays Pi's: its text, its markdown, its italic. The working
  indicator stays Pi's too.
