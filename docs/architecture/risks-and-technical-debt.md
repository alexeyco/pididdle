# 11. Risks and Technical Debt

Each entry names what could go wrong, what it would cost, and how it is handled
today.

- **Every Pi mechanic was verified on one version** — the manifest rule, the
  resolver order, the `self` shell, the wrapper `lastComponent`, the three
  renders, and the theme reload behavior were established live on Pi 1.8.0.
  Cost: a Pi update can break the rows silently. Handled by the "do not regress"
  list in §2 and by the live check before any change is handed back.
- **Tests render with stand-ins** — only the real TUI shows the real theme, the
  real `lastComponent`, and the real render order. Cost: a test can pass where
  Pi draws differently. Accepted; the live check in AGENTS.md is the gate.
- **The theme tests import Pi's `dist/` directly** — `validateThemeJson` is not
  exported by the package, so a moved internal file breaks the tests. Cost: a
  test-only failure after a Pi update. Accepted; it is never runtime code.
- **Package themes do not hot-reload** — a theme change shows after `/reload`
  only. Cost: a user thinks a change did not apply. Accepted; a Pi limitation.
- **`←` cannot leave the ask input** — `Input.cursor` is private, so `Esc` is
  the only way out of the input and `←` only goes back in the list. Cost: one
  extra key to learn. Accepted.
- **Diff lines are colored by the row, not by Pi's `renderDiff`** — the row
  reads `details.diff` and tints lines itself because `renderDiff` needs the
  live TUI theme. Cost: the tint can drift from Pi's diff rendering. Accepted.
- **The footer's redraw list is maintained by hand** — `RENDER_ON` names the
  events that change the footer's inputs; a new Pi event that changes them is
  missed until someone adds it. Cost: a stale footer until the next redraw.
  Accepted.
