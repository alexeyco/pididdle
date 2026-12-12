# Wrap every tool with one resolver

## Context

Pi's `registerToolRenderer` resolves tools in load order with `next()` falling
through to the tool's own definition. With the default shell, Pi wraps every
renderer in a `Box` painted with the tool status background across the whole
row.

## Decision

One resolver is registered for every tool:
`pi.registerToolRenderer((name, next) => renderers(name, next()))`. Each tool
gets `{ renderShell: "self", renderCall, renderResult }`; built-ins draw the
row's own body, every other tool keeps `next()` as its author's renderer for the
expanded body. `self` removes Pi's background box, so the row's `Text`
components carry their own padding and the diff tint can fill the row.

## Status

Accepted. Reconstructed on 2026-12-12 from `extensions/tool-rows.ts` and the
tool rows specification.

## Consequences

- Every tool call looks the same, whether Pi or another extension defines the
  tool.
- An author's renderer is never discarded: it runs when the row is expanded and
  final, added without a rail because it draws its own padding.
- Pi's `toolSuccessBg` and `toolErrorBg` no longer appear; the status shows in
  the dot, the text, and the tint.
