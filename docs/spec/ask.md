# Ask

## Purpose

Let the model put questions to the user as lists to pick from, one question at a
time, instead of a wall of text. See [glossary](../glossary.md) and
[keys](../keys.md).

## Global Constraints

- The last option is always `Other`, after the options the model gave.
- The list shows a window of 9 options centered on the cursor; hidden options
  are marked `…`.
- Answers: one block per question, the question on one line and the answer on
  the next line prefixed `→ `; blocks are joined by newlines; no answer reads
  `→ (no answer)`; several picks are joined by `, ` in list order.
- Cancelling returns `The user cancelled the questions.`
- Outside the TUI the tool returns `Not in interactive mode: ask in plain text.`

## Requirements

### One tool, any number of questions

The extension SHALL register one tool, `ask`, that takes one or more questions
and returns the answers as text.

#### Parameters

- **WHEN** the model calls `ask`
- **THEN** `questions` is an array with at least one item
- **AND** each question has `question` (one sentence) and, when present,
  `options` (answers to pick from) and `multi` (whether several can be picked)
- **AND** `question` holds at most 160 characters and each option at most 60

#### Interactive mode only

- **WHEN** `ask` is called outside the interactive TUI, such as in print mode
- **THEN** it returns `Not in interactive mode: ask in plain text.` and shows
  nothing

### The question list

The tool SHALL show one question at a time in the chat area, with no box and no
key legend.

#### Layout

- **WHEN** a question is shown
- **THEN** a horizontal rule in `borderMuted` spans the full width above and
  below the question and its options
- **AND** the question follows the top rule in `text`, wrapped to the width
- **AND** the options follow, one per line, the cursor line starting with `❯ `
  in `customMessageLabel` and the others with two spaces
- **AND** the current option is in `text` and the others in `muted`

#### Other

- **WHEN** the options are listed
- **THEN** `Other` is always the last option, after the ones the model gave

#### Long lists

- **WHEN** a question has more options than the window
- **THEN** the window of options is centered on the cursor, with `…` in `dim`
  above and below where options are hidden

#### No options

- **WHEN** a question has no `options`
- **THEN** the text input opens below the question right away, focused and at
  the full width, holding any text typed for this question before
- **AND** the cancel key in the input cancels the whole call

#### Resize

- **WHEN** the terminal is resized while a question is shown
- **THEN** the question re-wraps to the new width, with no key pressed

### Moving and picking

The user SHALL move with the up and down keys, as bound in Pi.

#### Move

- **WHEN** the up or down key is pressed
- **THEN** the cursor moves to the previous or next option, wrapping around at
  both ends

#### Pick one

- **WHEN** the confirm key is pressed on an option and the question is not
  `multi`
- **THEN** that option is the answer and the next question is shown, or the tool
  returns on the last one

#### Pick several

- **WHEN** the question is `multi` and space is pressed on an option other than
  `Other`
- **THEN** the option is marked with `● ` in `customMessageLabel`, or unmarked
  back to `○ `
- **AND** when the confirm key is pressed, the marked options are the answer, in
  list order, joined with `, `
- **AND** when nothing is marked, `Other` is chosen

### Typing an answer

The user SHALL be able to type an answer instead of picking one.

#### Open the input

- **WHEN** the confirm key is pressed on `Other`
- **THEN** `Other` becomes an inline text input with the placeholder
  `Type your answer`, focused, holding any text typed for this question before

#### Submit

- **WHEN** the confirm key is pressed in the input
- **THEN** the text is the answer, even when empty, and the next question is
  shown or the tool returns

#### Leave the input

- **WHEN** the cancel key is pressed in the input of a question with options
- **THEN** the input closes, the text is kept, and the cursor is back on `Other`

#### Cursor keys

- **WHEN** the left or right key is pressed in the input
- **THEN** it moves the text cursor; it does not go back to the previous
  question

### Going back

The user SHALL return to the previous question with the left key, with every
answer kept.

#### Back

- **WHEN** the left key is pressed in the list on any question after the first
- **THEN** the previous question is shown
- **AND** the cursor is where it was left on that question
- **AND** the answer given there is kept, so the text typed into `Other` is
  still in the input and the marked options are still marked

#### Forward again

- **WHEN** the confirm key is pressed on a question reached by going back
- **THEN** the answer is replaced by the new choice and the next question is
  shown
- **AND** its cursor is where it was left on that question

#### First question

- **WHEN** the left key is pressed on the first question
- **THEN** nothing happens

#### From the input

- **WHEN** the left key is pressed in the text input
- **THEN** it moves the text cursor and does not go back; the cancel key leaves
  the input first

### Cancelling

The user SHALL be able to cancel the whole call.

#### Cancel

- **WHEN** the cancel key is pressed in the list
- **THEN** every question is closed and the tool returns
  `The user cancelled the questions.`

### The result

The tool SHALL return one block per question, the answer on its own line under
the question.

#### Format

- **WHEN** the last question is answered
- **THEN** the result is one block per question, in order, joined by newlines
- **AND** each block is the question on one line and `<answer>` on the next
  line, prefixed `→ `
- **AND** a question left without an answer reads the question, then
  `→ (no answer)`

#### Model input

- **WHEN** the result is returned
- **THEN** it is the text above and nothing else: no options, no marks, no key
  names
