# 6. Runtime View

Three scenarios cover the package: a tool call, an `ask` call, and a session.

## A Tool Call Renders Three Times

```mermaid
sequenceDiagram
  autonumber
  participant pi as Pi
  participant row as tool-rows resolver
  pi ->> row: renderCall, then renderResult with isPartial true
  row -->> pi: call line and status line with the running dot
  row ->> row: start an 80 ms tick that calls ctx.invalidate
  pi ->> row: renderResult with isPartial true and the text present
  row -->> pi: unchanged status line
  pi ->> row: renderResult with isPartial false and durationMs
  row ->> row: clear the tick, build the body once, keep it in ctx.state
  alt expanded or an edit
    row ->> row: draw the body on the rail, the edit diff trimmed by trimContext
  else collapsed
    row ->> row: draw the status line with counts from details
  end
  alt an author's renderer returned a component
    row ->> row: add it without a rail when expanded and final
  end
  row -->> pi: final row
```

The call line is one `Text`: the dot, the tool's bold title, and a detail in
`toolOutput` — the path, the pattern, or `summarizeShell`'s description. The
status line is one `Text`: `└` and the status text in `dim`, italic, with the
edit counts in their diff colors.

## The Agent Asks the User

```mermaid
sequenceDiagram
  autonumber
  participant agent
  participant pi as Pi
  participant ask as ask tool
  participant user
  agent ->> pi: call ask with questions
  pi ->> ask: run the tool
  ask ->> pi: ctx.ui.custom, one list per question
  pi ->> user: question and a window of 9 options
  user ->> pi: up, down, space under multi, confirm, or Other
  pi ->> ask: keybindings matched in one chain
  alt Other
    ask ->> pi: the Input replaces the option while edited
  else confirm
    ask ->> ask: move to the next question, back with left
  else cancel
    ask -->> pi: undefined, the call ends
  end
  ask -->> pi: questions.map(question → answer) joined by newlines
  pi -->> agent: the result text
```

Outside the TUI the tool returns a fixed sentence.

## A Session Starts the Footer and Sets the Thinking Label

```mermaid
sequenceDiagram
  autonumber
  participant pi as Pi
  participant footer
  participant rows as tool rows
  pi ->> footer: session_start
  footer ->> pi: ctx.ui.setFooter
  footer ->> pi: pi.on for each event in RENDER_ON, footerData.onBranchChange
  pi ->> rows: session_start
  rows ->> pi: ctx.ui.setHiddenThinkingLabel(" ● thinking...")
  pi ->> rows: agent_start
  rows ->> pi: ctx.ui.setHiddenThinkingLabel(" ◉ thinking...")
  pi ->> rows: agent_end
  rows ->> pi: ctx.ui.setHiddenThinkingLabel(" ● thinking...")
  loop every render
    footer ->> pi: ctx.model.id, ctx.thinkingLevel, ctx.getContextUsage().percent
    footer -->> pi: model, level, and the context bar at barWidth
  end
  pi ->> footer: an event that changes an input
  footer ->> pi: invalidate
  footer ->> footer: dispose releases the branch subscription
```
