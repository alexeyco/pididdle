# 5. Building Block View

## Level 1: Container

One npm package, no processes of its own. Pi loads it; Vitest tests it.

```mermaid
flowchart TB
  Pkg["pididdle (npm package)"] -->|pi manifest: extensions and themes| Pi[Pi]
  Pkg --> Tarball["tarball = files list"]
  Tests[__tests__] --> Pkg
  Tests -->|validateThemeJson from dist| PiDist[installed pi-coding-agent package]
```

| Container   | Technology           | Responsibility                                            |
| ----------- | -------------------- | --------------------------------------------------------- |
| `pididdle`  | TypeScript ESM, JSON | Three extension factories, ten themes, one library module |
| `cli.js`    | Node                 | Prints the version; the package has no commands           |
| `__tests__` | Vitest               | 38 tests over extensions and themes                       |

## Level 2: Components

```mermaid
flowchart TB
  Rows["extensions/tool-rows.ts: resolver, call line, status line, body, hidden thinking label"]
  Ask["extensions/ask.ts: the ask tool and its list and input"]
  Footer["extensions/footer.ts: footer component"]
  Summary["lib/command-summary.ts"]
  Themes["themes/*.json: ten palettes"]
  Rows -->|summarizeShell| Summary
  Rows -->|theme roles, mixColors| Themes
  Ask -->|theme roles| Themes
  Footer -->|customMessageLabel accent| Themes
```

| Component       | File                                   | Responsibility                                                                                                                                                       |
| --------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tool rows       | `extensions/tool-rows.ts`              | One resolver for every tool: the call line with its detail, the status line, the body, the running tick, the diff tint; the hidden thinking label on `session_start` |
| Ask             | `extensions/ask.ts`                    | `pi.registerTool` with the questions schema; the list and the input over `ctx.ui.custom`; the result text                                                            |
| Footer          | `extensions/footer.ts`                 | `ctx.ui.setFooter` on `session_start`; model, thinking level, context bar; redraw subscriptions                                                                      |
| Command summary | `lib/command-summary.ts`               | Splits a shell command and maps its executable to a short description; no Pi in it                                                                                   |
| Themes          | `themes/pididdle-<accent>[-dark].json` | Ten full palettes whose accent roles read the `accent` variables                                                                                                     |
| Version         | `cli.js`                               | `pididdle --version` reads the manifest                                                                                                                              |

### Interfaces Between Components

- **Extension factory** — each extension's only interface is its default export,
  a function taking Pi's `ExtensionAPI`.
- **`summarizeShell`** (`lib/command-summary.ts`) — the one function the rows
  import; pure, with the summary table inside.
- **Theme contract** — extensions read roles by name and the footer reads the
  accent through `customMessageLabel`; themes define those roles and the
  `accent`, `accentBg`, `selectedBg`, and `customBg` variables.

### Owned Data

The package owns no data. Row state lives in `ctx.state` for one tool call, ask
state for one call of the tool, and nothing survives the session.
