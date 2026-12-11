# Themes

## Purpose

Ship ten themes that differ by one accent color, five light and five dark, so the package looks the same on every terminal. See [constraints](../constraints.md) and [glossary](../glossary.md).

## Requirements

### Names and pairs

The package SHALL provide a light and a dark theme for each accent.

#### Names

- **WHEN** Pi lists themes
- **THEN** `pididdle-<accent>` and `pididdle-<accent>-dark` are present for each accent in [constraints](../constraints.md#accents)

#### Light and dark pair

- **WHEN** the `theme` setting is `pididdle-orange/pididdle-orange-dark`
- **THEN** Pi follows the terminal's appearance and switches between the two when it changes

#### Validity

- **WHEN** Pi loads a theme file
- **THEN** it validates against Pi's theme schema: every required token is present, no custom key is under `colors`, and no name contains `/`

### One accent per theme

Each theme SHALL take its accent from one variable, so retinting it is a one-line change.

#### Accent roles

- **WHEN** a theme is drawn
- **THEN** `accent`, `borderAccent`, `customMessageLabel`, `mdHeading`, `mdCode`, `mdQuoteBorder`, `mdListBullet`, and `bashMode` all read the `accent` variable
- **AND** `userMessageBg` reads `accentBg`
- **AND** `selectedBg` and `customMessageBg` are tints of the accent

#### Bash mode

- **WHEN** the bash mode of the editor is drawn
- **THEN** it is the accent, in the light and the dark theme alike

### The rest of the palette is shared

The themes SHALL differ only by the accent group.

#### Unchanged

- **WHEN** two themes are compared
- **THEN** text, `muted`, `dim`, `success`, `error`, `warning`, links, every syntax color, every tool background, diff colors, and thinking colors are identical

#### Semantic colors stay semantic

- **WHEN** the accent is red or yellow
- **THEN** `error` and `warning` keep their own colors, chosen to differ from the accent

### Appearance

Each theme SHALL declare the background it is made for.

#### Declared

- **WHEN** a theme is loaded
- **THEN** a light theme declares `appearance: "light"` and a dark one `appearance: "dark"`

#### HTML export

- **WHEN** a session is exported to HTML
- **THEN** the page and card backgrounds are the shared ones and the info background is a tint of the accent

### No duplicates

The package SHALL be the only source of its themes.

#### Collision

- **WHEN** a theme with the same name also exists in `<agent-dir>/themes/`
- **THEN** Pi reports a collision and keeps one of them
- **AND** the copy in `<agent-dir>` is removed when the package is installed
