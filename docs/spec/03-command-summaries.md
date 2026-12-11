# Command summaries

## Purpose

Say what a shell command does on the call line, in the user's terms, instead of showing the command. See [constraints](../constraints.md).

## Requirements

### The command is reduced to what matters

The summary SHALL be built from the command's main stage and its executable.

#### Stages

- **WHEN** the command has several stages joined by `&&`, `||`, `;`, or `|`
- **THEN** the summary describes the first stage that is not a directory change, and ` +<n>` follows for each further stage

#### Directory changes

- **WHEN** a stage is `cd`, `pushd`, or `popd`
- **THEN** it is left out of the summary

#### Assignments and wrappers

- **WHEN** the first words are `NAME=value` assignments, or `sudo`, `env`, `time`, or `command`
- **THEN** they are left out, and the executable is the next word

#### Executable

- **WHEN** the executable is given with a path or a `.cmd`, `.exe`, or `.ps1` suffix
- **THEN** only its base name, lowercased, is considered

### Known commands

The summary SHALL follow the [summary table](../constraints.md#summary-table).

#### Table hit

- **WHEN** the executable and action match a row of the table
- **THEN** the summary is the row's text, with the task name where the row takes one

#### Package scripts

- **WHEN** a package manager runs a script, as `npm run <script>`
- **THEN** the summary is `Run <script> task`

#### Unknown command

- **WHEN** the executable matches no row
- **THEN** the summary is `Run <executable>`, with `-` and `_` in the name read as spaces

#### No command

- **WHEN** the command is empty
- **THEN** the summary is `Run shell command`

### Further stages

The summary SHALL count the stages after the first without describing them.

#### Pipelines

- **WHEN** the command is `git status | head`
- **THEN** the summary is `Review repository status +1`
