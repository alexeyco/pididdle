# Footer

## Purpose

Replace Pi's footer with one line: what is answering, and how much context is
left.

## Global Constraints

- Left: `  <model> · <thinking level>`; `no model` and `off` when unset.
- Right: `context `, the bar, then `<pct>% ` with the percentage rounded and
  padded to three columns.
- Bar width by terminal columns: under 72 none, 72–89 16, 90–99 24, 100–139 40,
  140 and up 48.
- Fill: below 0.5 % no cell; else the share rounded to the nearest cell, at
  least one, never more than the bar.
- Colors: text and label `dim`, empty cells `borderMuted`; filled cells are
  `customMessageLabel`, and the filled cells past the 30 % mark are `error`.

## Requirements

### One line

The footer SHALL show the model and thinking level on the left and the context
usage on the right.

#### Left

- **WHEN** the footer is drawn
- **THEN** the left reads `  <model> · <thinking level>` in `dim`
- **AND** with no model selected it reads `no model`, and with thinking off it
  reads `off`

#### Right

- **WHEN** the context usage is known
- **THEN** the right reads `context ` in `dim`, the bar, and `<pct>% ` in `dim`
  with the percentage rounded and padded to three columns
- **WHEN** the context usage is not known
- **THEN** the right is empty

#### Padding

- **WHEN** the two sides are shorter than the width
- **THEN** at least one space separates them and the line is cut to the width

### The context bar

The bar SHALL fill from left to right with the context used.

#### Width

- **WHEN** the terminal has fewer columns than the smallest bar width
- **THEN** there is no bar and the label, and the right reads only the
  percentage with two spaces on each side
- **WHEN** the terminal is wider
- **THEN** the bar has the width for that range from
  [Global Constraints](#global-constraints)

#### Fill

- **WHEN** the context used is below half a percent
- **THEN** no cell is filled
- **WHEN** any context is used
- **THEN** at least one cell is filled
- **AND** the filled count is the share of the bar rounded to the nearest cell,
  never more than the bar

#### Colors

- **WHEN** the bar is drawn
- **THEN** the filled cells are `━` in `customMessageLabel` and the rest are `━`
  in `borderMuted`
- **WHEN** the context used is past 30 % of the context window
- **THEN** the filled cells above the 30 % mark are `━` in `error`, and the
  filled cells below the mark stay `━` in `customMessageLabel`

### Stays current

The footer SHALL redraw when its inputs change.

#### Events

- **WHEN** the session is compacted, the model or thinking level changes, a
  message or turn ends, or a tool execution ends
- **THEN** the footer is redrawn

#### Branch

- **WHEN** the session branch changes
- **THEN** the footer is redrawn

#### Replaceable

- **WHEN** another extension sets a footer later, or this one is unloaded
- **THEN** Pi shows that footer instead, and the hooks this footer registered
  are released
