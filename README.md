# pididdle

A Pi package with a minimal UX: compact tool rows, an `ask` tool, a context footer, and ten accent themes. It changes how tool calls look, not how they run.

![Tool rows, an edit diff, and an ask question in pididdle-orange-dark](docs/demo.svg)

## Install

```sh
pi install npm:pididdle
```

Then `/reload`, or restart Pi. Requires Pi 1.8 or newer.

To run a checkout instead, for development:

```sh
pi install /path/to/pididdle
```

Pi loads the checkout as is, so `/reload` picks up every change. `pi list` shows which one is installed; `pi remove <source>` removes it.

## What it does

- **Tool rows.** One row per call, no background fill. The call line names what the command does (`npm test` → `Run tests`); the status line gives the duration and the size of the result. Output stays hidden until the row is expanded; an edit shows its diff up front.
- **`ask` tool.** Questions as a list to pick from, one at a time. `↑`/`↓` move, `enter` answers, `←` goes back, `space` marks several, `esc` cancels; *Other* opens a text input.
- **Footer.** `model · thinking level` on the left, `context ━━━━━  19%` on the right.
- **Themes.** `pididdle-orange`, `-red`, `-green`, `-blue`, `-yellow`, each as a light theme and a `-dark` one. Pick one in `/settings`, or a pair like `pididdle-orange/pididdle-orange-dark` to follow the terminal.

## Develop

- `npm install`
- `npm run typecheck` · `npm run lint` · `npm test`

Details live in [docs](docs/spec/README.md): the behavior specification, every exact value, the keymap, and the design with the Pi mechanics verified live. Workflow in [CONTRIBUTING.md](CONTRIBUTING.md), changes in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
