# pididdle

A harness on top of the [Pi coding agent](https://github.com/earendil-works/pi) with a minimal UX.

## Status

Early scaffold. The package loads into Pi as an extension and registers one command; the harness itself is still being built.

## Install

```sh
npm install -g pididdle
```

Pi picks the package up automatically through the `pi.extensions` field in `package.json`.

## Use

```
/pididdle
```

Reports that the extension is loaded. More commands will appear here as the harness grows.

## Develop

- Node.js 20 or newer
- `npm install`
- `npm run typecheck` · `npm run lint` · `npm test`

See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and [CHANGELOG.md](CHANGELOG.md) for changes.

## License

[MIT](LICENSE)
