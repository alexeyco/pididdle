# Ship the TypeScript sources with no build step

## Context

Pi loads package extensions and themes from the installed package directory and
can load TypeScript directly. A build step would add a compiler configuration, a
`dist/` to keep in sync with `files`, and a second copy of every source.

## Decision

The tarball is the source: `files` in `package.json` names `cli.js`,
`extensions/*.ts`, `lib/*.ts`, `themes/*.json`, the docs, `README.md`,
`CHANGELOG.md`, and `LICENSE`, and `pi.extensions` points at the `.ts` files.
The only JavaScript is `cli.js`, which prints the version for
`pididdle --version`; the package has no commands of its own.

## Status

Accepted. Reconstructed on 2026-12-12 from `package.json`, `cli.js`, and the
package specification.

## Consequences

- What is edited is what Pi runs; `/reload` picks a change up with no build.
- The tarball is checked by `npm pack --dry-run` in CI, nothing else.
- `tsc --noEmit` type-checks what ships, so a type error is caught without a
  build.
- The package depends on Pi's TypeScript loader staying as it is.
