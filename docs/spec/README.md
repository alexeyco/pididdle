# Behavior specification

What pididdle does, as observable scenarios. Each file is a capability with WHEN/THEN scenarios; exact values live in [constraints](../constraints.md), terms in [glossary](../glossary.md), keys in [keys](../keys.md). How it is built lives in [design](../design.md).

If a scenario and the implementation disagree, the implementation is wrong.

## Scenarios

1. [Package](01-package.md) — loading, resource discovery, Pi version, what pididdle never touches.
2. [Tool rows](02-tool-rows.md) — the call line, the status line, the body, every tool.
3. [Command summaries](03-command-summaries.md) — what the call line says about a shell command.
4. [Ask](04-ask.md) — questions, options, moving, answering, going back, the result text.
5. [Footer](05-footer.md) — model, thinking level, context bar.
6. [Themes](06-themes.md) — names, accents, what an accent colors, light/dark pairs.

## Out of scope

Configuration files, commands of pididdle's own, silent mode, grouping of tool calls, Claude or Codex row styles, restyled thinking or working indicator, syntax highlighting in diffs, intra-line word diffs, mouse support, HTML export styling, project-level settings, Vim-style keys.
