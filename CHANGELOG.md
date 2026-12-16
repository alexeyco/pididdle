# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.1] - 2026-12-17

### Fixed

- The bar's red zone covers only the cells past the 30 % mark: the filled
  stretch below it keeps the accent, where 0.3.0 turned the whole fill red.

## [0.3.0] - 2026-12-17

### Added

- The context bar's fill turns red once the context used reaches 30 % of the
  model's context window: past that point quality starts to slide, and the bar
  should say so.

## [0.2.4] - 2026-12-16

### Changed

- Updated dev dependencies: `@earendil-works/pi-coding-agent` 1.10.0,
  `@types/node` 26.6.12.

## [0.2.3] - 2026-12-16

### Changed

- The `ask` tool caps its input: a question holds at most 160 characters and
  each option at most 60. The limits are in the parameter descriptions; the
  schema rejects longer text, so the model retries with a shorter one.

## [0.2.2] - 2026-12-14

### Changed

- The `ask` result puts each answer on its own line under its question, prefixed
  `→ `, instead of continuing the question line.
- A row body wraps its long lines: every wrapped row carries the `│` rail, so
  the row's left edge holds instead of jutting out.

## [0.2.1] - 2026-12-14

### Changed

- A `read` of a skill's `SKILL.md` now reads `⦁ skill <name>`, with the name of
  the folder holding the file, in place of `⦁ read <path>`.

## [0.2.0] - 2026-12-13

### Added

- With a Nerd Font among the installed fonts, the status dot pulses in shape as
  well as color: `○` while a call waits, `○` → `◉` → `●` while it runs, `●` once
  it ends. The `thinking...` label shows `◉` while the agent works and `●` once
  it ends. `PIDIDDLE_DOTS=nerd` or `plain` forces either set; without a Nerd
  Font every dot stays `⦁`.

## [0.1.7] - 2026-12-13

### Fixed

- Pressing `Enter` on `Other` in an `ask` question opened the text input and
  moved on at once: with one question the call returned `(no answer)`, and with
  several the next question came up with the input closed. It now opens the
  input on the same question and waits for the text.

## [0.1.6] - 2026-12-13

### Changed

- The status line of a tool row no longer starts with `Done`: it reads the
  duration and the size, `└ 0.008s (1 line)`, in italic with the connector
  upright; `failed`, `running`, and `pending` are lowercase and italic too.
- A hidden thinking block reads as an upright `⦁ thinking...` line with the word
  in bold, in place of Pi's italic `Thinking...` label.

## [0.1.5] - 2026-12-13

### Changed

- The question is separated from the chat by a horizontal line above and below,
  like the input line, and wraps to the terminal width, re-wrapping when the
  terminal is resized, instead of running past it.
- A question without options opens the text input right away instead of listing
  a single `Other`.

## [0.1.4] - 2026-12-13

### Added

- An architecture document under `docs/architecture/` and five decision records
  under `docs/adr/`.

### Changed

- Brought the seven repository artifacts to the `artifacts` skill format.
- Moved the exact values of `docs/constraints.md` into each specification's
  Global Constraints.
- Dated the release headings of this changelog.

### Removed

- `docs/design.md` and `docs/constraints.md`.

## [0.1.3] - 2026-12-12

### Fixed

- Expanding a tool row crashed Pi with a stack overflow when the tool's own
  renderer reused the component Pi hands back as `lastComponent`, as the
  built-in shell renderers do: the row's container came back and the row added
  it to itself. The author now reuses its own component instead.
- An expanded row of a built-in tool no longer repeats Pi's own rendering next
  to the row's body.

## [0.1.2] - 2026-12-12

### Changed

- The `ask` tool shows the question alone: the key hints (`back`, `cancel`) are
  gone from the question line.

## [0.1.1] - 2026-12-11

### Added

- A gallery preview for the Pi package gallery, through `pi.image`.

## [0.1.0] - 2026-12-11

### Added

- Compact rows without a background fill for every tool through
  `pi.registerToolRenderer`: a status dot and a one-line summary of the call,
  the output hidden until expanded, and a status line with the duration and the
  size of the result. An edit shows its diff up front, with added and removed
  lines on a tint of their color.
- The `ask` tool for questions with options, answered in the TUI. Left goes back
  to the previous question with its answers kept.
- A context footer with the model, the thinking level, and a context usage bar.
- Ten themes: `pididdle-orange`, `-red`, `-green`, `-blue`, and `-yellow`, each
  as a light and a `-dark` variant.

### Removed

- The `/pididdle` placeholder command.
