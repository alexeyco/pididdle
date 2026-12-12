# 7. Deployment View

The package is published as-is: the tarball is the `files` list and Pi loads the
TypeScript sources from it.

```mermaid
flowchart LR
  Tag[v tag] --> Release[release workflow: CI checks, tag equals v plus version, npm publish with provenance]
  Release --> Npm[npm registry]
  Npm -->|pi install npm:pididdle| Pi[Pi package directory]
  Local[local checkout] -->|pi install with a path| Pi
  Pi -->|/reload| Pi
```

- **Tarball** — `files` in `package.json` names `cli.js`, `extensions/*.ts`,
  `lib/*.ts`, `themes/*.json`, the docs, `README.md`, `CHANGELOG.md`, and
  `LICENSE`; CI runs `npm pack --dry-run` on every push.
- **Install** — a local path until the package is published, then
  `pi install npm:pididdle`; `/reload` picks a change up.
- **Release** — `.github/workflows/release.yml` runs on a pushed `v*` tag, runs
  the CI checks, guards that the tag equals `v` plus the manifest's `version`,
  then publishes with `NPM_TOKEN` and provenance. The workflow never picks a
  version.
- **After an update** — Pi shows the `CHANGELOG.md` entries newer than the last
  seen version, so the changelog's version headings must match the manifest.
