# pididdle

A Pi package with a minimal UX for people who spend long sessions in its chat:
compact tool rows, an `ask` tool, a context footer, and ten accent themes. It
changes how tool calls look, not how they run.

<p align="center">
  <img src="docs/demo.svg" alt="Tool rows, an edit diff, and an ask in pididdle-orange-dark" />
</p>

## Why

The goal is a Pi chat that is more ergonomic to read and to answer. A session is
mostly tool calls. Pi draws each one as a box on a colored background, so in a
long session the boxes outnumber the messages, and your words and the model's
answers have to be found between them.

pididdle removes the noise first. A tool call becomes a short row of plain text
instead of a box: what was done, how long it took, and how big the result is.
The output stays out of sight until you expand the row, and a footer keeps the
model and the context usage in view.

One thing is added instead of removed: the `ask` tool. When the answer changes
what to do, the model asks you while the turn is still running, as a list you
answer with a few keys or with a line of your own. A decision then costs `enter`
instead of a typed reply.

## Install

```sh
pi install npm:pididdle
```

Then `/reload`, or restart Pi. Requires Pi 1.8 or newer.

To run a checkout instead, for development:

```sh
pi install /path/to/pididdle
```

Pi loads the checkout as is, so `/reload` picks up every change. `pi list` shows
which one is installed; `pi remove <source>` removes it.

## What it does

- **Tool rows** — one row per call, no background fill. The call line names what
  the command does (`npm test` → `Run tests`); the status line gives the
  duration and the size of the result, in italic. Output stays hidden until the
  row is expanded; an edit shows its diff up front. A hidden thinking block
  reads as a `⦁ thinking...` line of the same shape, its dot telling whether the
  agent is still working. With a Nerd Font installed the dot pulses in shape as
  well as color (`○` → `◉` → `●`); set `PIDIDDLE_DOTS=plain` or `=nerd` to force
  one set.
- **`ask` tool** — questions as a list to pick from, one at a time. `↑`/`↓`
  move, `enter` answers, `←` goes back, `space` marks several, `esc` cancels;
  _Other_ opens a text input.
- **Footer** — `model · thinking level` on the left, `context ━━━━━  19%` on the
  right.
- **Themes** — `pididdle-orange`, `-red`, `-green`, `-blue`, `-yellow`, each as
  a light theme and a `-dark` one. Pick one in `/settings`, or a pair like
  `pididdle-orange/pididdle-orange-dark` to follow the terminal.

## Development

- `npm install`
- `npm run check` — typecheck, lint, test, Markdown formatting

Details live in [docs](docs/spec/index.md): the behavior specification, every
exact value, the keymap, and the design with the Pi mechanics verified live.
Workflow in [CONTRIBUTING.md](CONTRIBUTING.md), changes in
[CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
