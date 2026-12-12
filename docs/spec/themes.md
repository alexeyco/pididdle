# Themes

## Purpose

Ship ten themes that differ by one accent color, five light and five dark, so
the package looks the same on every terminal. See [glossary](../glossary.md).

## Global Constraints

Each accent is an `accent` foreground and an `accentBg` for user messages. Dark
accents are lighter so they read on a dark background.

| Accent | Light `accent` | Light `accentBg` | Dark `accent` | Dark `accentBg` |
| ------ | -------------- | ---------------- | ------------- | --------------- |
| orange | `#c2520a`      | `#fbeee6`        | `#d97757`     | `#2b2320`       |
| red    | `#c0392b`      | `#fbeaea`        | `#e06c60`     | `#2b2222`       |
| green  | `#2e8b57`      | `#e9f5ee`        | `#6cc48a`     | `#1f2a24`       |
| blue   | `#2f6fb8`      | `#e8f0fa`        | `#7aa7e8`     | `#1f2632`       |
| yellow | `#a67c00`      | `#fbf3dc`        | `#d9b44a`     | `#2b2820`       |

- Light semantic colors: `success #4a9256`, `error #c94f46`, `warning #b28422`.
- Dark semantic colors: `success okhsl(159 59% 67%)`, `error okhsl(20 72% 67%)`,
  `warning okhsl(83 88% 67%)`.

## Requirements

### Names and pairs

The package SHALL provide a light and a dark theme for each accent.

#### Names

- **WHEN** Pi lists themes
- **THEN** `pididdle-<accent>` and `pididdle-<accent>-dark` are present for each
  accent in [Global Constraints](#global-constraints)

#### Light and dark pair

- **WHEN** the `theme` setting is `pididdle-orange/pididdle-orange-dark`
- **THEN** Pi follows the terminal's appearance and switches between the two
  when it changes

#### Validity

- **WHEN** Pi loads a theme file
- **THEN** it validates against Pi's theme schema: every required token is
  present, no custom key is under `colors`, and no name contains `/`

### One accent per theme

Each theme SHALL take its accent from one variable, so retinting it is a
one-line change.

#### Accent roles

- **WHEN** a theme is drawn
- **THEN** `accent`, `borderAccent`, `customMessageLabel`, `mdHeading`,
  `mdCode`, `mdQuoteBorder`, `mdListBullet`, and `bashMode` all read the
  `accent` variable
- **AND** `userMessageBg` reads `accentBg`
- **AND** `selectedBg` and `customMessageBg` are tints of the accent

#### Bash mode

- **WHEN** the bash mode of the editor is drawn
- **THEN** it is the accent, in the light and the dark theme alike

### The rest of the palette is shared

The themes SHALL differ only by the accent group.

#### Unchanged

- **WHEN** two themes are compared
- **THEN** text, `muted`, `dim`, `success`, `error`, `warning`, links, every
  syntax color, every tool background, diff colors, and thinking colors are
  identical

#### Semantic colors stay semantic

- **WHEN** the accent is red or yellow
- **THEN** `error` and `warning` keep their own colors, chosen to differ from
  the accent

### Appearance

Each theme SHALL declare the background it is made for.

#### Declared

- **WHEN** a theme is loaded
- **THEN** a light theme declares `appearance: "light"` and a dark one
  `appearance: "dark"`

#### HTML export

- **WHEN** a session is exported to HTML
- **THEN** the page and card backgrounds are the shared ones and the info
  background is a tint of the accent

### No duplicates

The package SHALL be the only source of its themes.

#### Collision

- **WHEN** a theme with the same name also exists in `<agent-dir>/themes/`
- **THEN** Pi reports a collision and keeps one of them
- **AND** the copy in `<agent-dir>` is removed when the package is installed
