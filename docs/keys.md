# Keymap

Every key pididdle reads. All of them are Pi keybindings, so the user's
keybindings decide the physical keys; the defaults below are Pi's. pididdle
binds nothing itself. See the [behavior specifications](spec/index.md).

## Tool rows

| Key                                   | Action                     |
| ------------------------------------- | -------------------------- |
| Pi's expand key (`ctrl+o` by default) | expand or collapse the row |
| mouse click on the row                | expand or collapse the row |

Left, up, and down are not read on a row; they reach Pi as usual.

## Ask

| Key                                             | Action                                                            |
| ----------------------------------------------- | ----------------------------------------------------------------- |
| `↑` / `↓` (`tui.select.up` / `tui.select.down`) | move to the previous / next option, wrapping at both ends         |
| `←` (`tui.editor.cursorLeft`)                   | go back to the previous question, with its answer kept            |
| `Enter` (`tui.select.confirm`)                  | pick the option under the cursor; on `Other`, open the text input |
| `Space`                                         | with `multi`, mark or unmark the option under the cursor          |
| `Esc` / `ctrl+c` (`tui.select.cancel`)          | cancel the whole call                                             |

In the text input: `Enter` submits, `Esc` returns to the list on `Other` with
the text kept, `←` / `→` move the text cursor, and everything else is Pi's input
editing.

On the first question `←` does nothing; `Esc` / `ctrl+c` is the only way out.

## Footer

The footer reads no keys.
