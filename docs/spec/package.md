# Package

## Purpose

Load into Pi as one package that brings three extensions and ten themes, and
change nothing about how tools run. See [glossary](../glossary.md).

## Global Constraints

- Pi 1.8.0 or newer; `pi.registerToolRenderer` is the lowest requirement.
- Node.js 20 or newer.
- No configuration file; every value below is fixed.
- UI copy and documentation in English.

- Extensions, each its own entry point: `extensions/ask.ts`,
  `extensions/footer.ts`, `extensions/tool-rows.ts`.
- Themes: ten files in `themes/`, named after the theme they hold.
- The package has no commands of its own; `pididdle --version` prints the
  version and nothing else does anything.
- Host-provided packages are peers, never dependencies:
  `@earendil-works/pi-coding-agent`, `@earendil-works/pi-tui`.

## Requirements

### Pi discovers every resource

The package SHALL declare its extensions and themes in the `pi` field of
`package.json`, so Pi loads all of them and nothing depends on directory
discovery.

#### Loaded from a local checkout

- **WHEN** the package is installed from a local path (`pi install <path>`) and
  Pi starts or `/reload` runs
- **THEN** `extensions/ask.ts`, `extensions/footer.ts`, and
  `extensions/tool-rows.ts` load as three extensions
- **AND** every `themes/*.json` file is available as a theme

#### Explicit manifest

- **WHEN** the `pi` field lists any resource
- **THEN** it lists extensions and themes both, because Pi reads only the listed
  resources once the field is present and ignores the conventional `extensions/`
  and `themes/` directories otherwise

#### Duplicate names

- **WHEN** the same extension file is also present in `<agent-dir>/extensions/`
- **THEN** Pi reports a collision: the `ask` tool is registered twice and the
  footer is set twice
- **AND** the copy in `<agent-dir>` is removed when the package is installed

### Public API only

The extensions SHALL use Pi's public extension API and SHALL NOT patch its
classes or reach into its components.

#### Tool rows

- **WHEN** a tool row is restyled
- **THEN** it is done through `pi.registerToolRenderer`, which resolves
  renderers for every tool, including ones not yet registered

#### Hidden thinking label

- **WHEN** the label Pi draws for a hidden thinking block is replaced
- **THEN** it is set through `ctx.ui.setHiddenThinkingLabel` on `session_start`
- **AND** on `agent_start` with the working dot and on `agent_end` with the
  settled one

#### No configuration file

- **WHEN** pididdle is installed
- **THEN** it reads no file of its own; every value is fixed in
  [Global Constraints](#global-constraints)
- **AND** no `pididdle.json` or similar is created

### Nothing changes for the model or the session

The package SHALL leave tool execution, model input, and session records as they
are.

#### Rows are presentation

- **WHEN** a tool row is drawn, collapsed, or expanded
- **THEN** the tool's execution, its result as the model receives it, and the
  stored session entry do not change

#### Ask is the one tool

- **WHEN** the package is loaded
- **THEN** the model sees exactly one tool it would not see otherwise: `ask`
- **AND** no built-in tool is added, removed, renamed, or disabled

### Pi version

The package SHALL require the Pi version that has `registerToolRenderer`.

#### Older Pi

- **WHEN** the package is loaded by Pi older than 1.8.0
- **THEN** `registerToolRenderer` does not exist, so the tool rows extension
  fails to load and Pi reports it
- **AND** the `ask` tool and the footer still load
