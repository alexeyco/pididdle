# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.2] - 2026-12-12

### Changed

- The `ask` tool shows the question alone: the key hints (`back`, `cancel`) are gone from the question line.

## [0.1.1] - 2026-12-11

### Added

- A gallery preview for the Pi package gallery, through `pi.image`.

## [0.1.0] - 2026-12-11

### Added

- Compact rows without a background fill for every tool through `pi.registerToolRenderer`: a status dot and a one-line summary of the call, the output hidden until expanded, and a status line with the duration and the size of the result. An edit shows its diff up front, with added and removed lines on a tint of their color.
- The `ask` tool for questions with options, answered in the TUI. Left goes back to the previous question with its answers kept.
- A context footer with the model, the thinking level, and a context usage bar.
- Ten themes: `pididdle-orange`, `-red`, `-green`, `-blue`, and `-yellow`, each as a light and a `-dark` variant.

### Removed

- The `/pididdle` placeholder command.
