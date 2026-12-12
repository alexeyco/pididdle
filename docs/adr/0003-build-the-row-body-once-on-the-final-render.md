# Build the row body once, on the final render

## Context

Pi renders a tool row three times: twice with `isPartial: true` — before the
result and with the text already present — and once final. Pi also wraps what a
renderer returns and hands the wrapper back as `lastComponent`, which is not the
component the row returned.

## Decision

The first two renders draw the call line and the status line alone; while
running, a `setInterval` of 80 ms calls `ctx.invalidate()` so the dot animates,
and its handle lives in `ctx.state.timer` until the first non-partial render
clears it. The body is built only on the final render and kept in
`ctx.state.body`, which Pi shares between the call and the result renders of one
row; the author's component is kept in `ctx.state.authorBody` the same way. No
`instanceof` test is made against `lastComponent`.

## Status

Accepted. Reconstructed on 2026-12-12 from `extensions/tool-rows.ts`.

## Consequences

- No partial body is ever painted over a final one; a test asserts that the
  partial body is replaced whatever Pi hands back.
- `ctx.state` is the only row state; nothing leaks into a module global.
- The row depends on Pi keeping `ctx.state` per row and the three-render order.
