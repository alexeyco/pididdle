# 3. Context and Scope

## Business Context

A user runs Pi with an agent; every tool call the agent makes is drawn by
Pididdle's rows; the agent can ask the user a question through the `ask` tool;
the footer shows what the session costs.

```mermaid
flowchart LR
  subgraph business[Business context]
    User([User])
    Agent([Agent])
  end
  subgraph technical[Technical context]
    Pi[Pi TUI]
    Npm[npm registry or a local path]
  end
  Pkg[Pididdle]
  User -->|installs the package, picks a theme| Npm
  Npm --> Pi
  Agent -->|tool calls, ask| Pi
  Pi -->|renders rows, ask list, footer through| Pkg
  Pkg -->|answers, redraws| Pi
  Pi --> User
```

| Element      | Responsibility                                                            |
| ------------ | ------------------------------------------------------------------------- |
| User         | Installs the package, picks an accent theme, answers `ask`                |
| Agent        | Calls tools; receives the `ask` result as the tool result                 |
| Pi           | Loads the extensions and themes, runs the TUI, provides the extension API |
| npm registry | Where the tagged version is published; a local path works until then      |

## Technical Context

Everything goes through Pi's public extension API. The package talks to no
process, file, or network at run time; the only file it reads is its own
manifest, in `cli.js`, for `--version`.

```mermaid
flowchart TB
  Pi[Pi extension API] -->|loads| Ext[extensions: tool-rows, ask, footer]
  Pi -->|loads| Themes[themes: ten JSON palettes]
  Ext -->|pi.registerToolRenderer, renderShell self| Pi
  Ext -->|pi.registerTool, ctx.ui.custom| Pi
  Ext -->|pi.on, ctx.ui.setFooter, ctx.getContextUsage| Pi
  Ext -->|theme roles and variables| Themes
  Ext --> Lib[lib/command-summary.ts]
  Tests[__tests__ with Vitest] -->|stand-in and real themes, validateThemeJson from dist| Ext
  Tests --> Themes
```

| Interface                            | Direction | Content                                                                |
| ------------------------------------ | --------- | ---------------------------------------------------------------------- |
| `pi.extensions`, `pi.themes`         | in        | The manifest fields that make Pi load the resources                    |
| `pi.registerToolRenderer`            | out       | One resolver per tool with `renderShell`, `renderCall`, `renderResult` |
| `pi.registerTool`                    | out       | The `ask` tool and its TypeBox schema                                  |
| `ctx.ui.custom`                      | out       | The ask list and input, built over `Input` and `theme`                 |
| `ctx.ui.setFooter`                   | out       | The footer component                                                   |
| `pi.on`, `footerData.onBranchChange` | out       | The events that ask for a footer redraw                                |
| Theme roles and `vars`               | in        | `accent`, `accentBg`, `selectedBg`, `customBg`, the shared colors      |

## Scope

In scope: tool rows for every tool, command summaries on the call line, the
`ask` tool, the footer, and the ten themes.

Out of scope: commands of its own, a configuration file, state outside a
session, and changes to Pi itself.
