# Behavior specification

What pididdle does, as observable scenarios. Each file is a capability with
WHEN/THEN scenarios and the exact values that bind it; terms are in the
[glossary](../glossary.md), keys in [keys](../keys.md). How it is built is in
the [architecture document](../architecture/index.md).

If a scenario and the implementation disagree, the implementation is wrong.

## Scenarios

- [Package](package.md) — loading, resource discovery, Pi version, what pididdle
  never touches.
- [Tool rows](tool-rows.md) — the call line, the status line, the body, every
  tool, the hidden thinking label.
- [Command summaries](command-summaries.md) — what the call line says about a
  shell command.
- [Ask](ask.md) — questions, options, moving, answering, going back, the result
  text.
- [Footer](footer.md) — model, thinking level, context bar.
- [Themes](themes.md) — names, accents, what an accent colors, light/dark pairs.

## Out of Scope

- Configuration files.
- Commands of pididdle's own.
- Silent mode.
- Grouping of tool calls.
- Claude or Codex row styles.
- A restyled working indicator.
- Syntax highlighting in diffs.
- Intra-line word diffs.
- Mouse support.
- HTML export styling.
- Project-level settings.
- Vim-style keys.
