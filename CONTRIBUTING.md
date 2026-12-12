# Contributing to pididdle

This document covers the local setup and the expectations for a change.

## Setup

- Node.js 20 or newer.
- `npm install`

## Checks

Run `npm run check` before opening a pull request; CI runs the same typecheck,
lint, test, and Markdown formatting check as separate steps:

```sh
npm run check
```

`npm pack --dry-run` should succeed and list only the files under `files` in
`package.json`. Load the package in a real Pi session (`pi install .`, then
`/reload`) before opening a pull request: the tests render rows with a stand-in
theme, and only Pi shows the real one.

In the pull request's Verification section, mark each check only if it passed.
If a check fails, leave it unchecked and report the result.

## Making a change

- Keep the scope of a pull request to one change.
- Add or update tests under `__tests__/` for any behavior you change. Tests get
  a throwaway `HOME`; never touch the real Pi agent directory.
- Add a line under `## [Unreleased]` in `CHANGELOG.md` for user-visible changes,
  and update the matching scenario in `docs/spec/`. If a scenario and the
  implementation disagree, the implementation is wrong; change the scenario only
  when the behavior is meant to change.
- Keep the UX minimal: anything the model sees on every turn costs context, so
  new tool descriptions and status text need a reason to exist.
- Do not commit `node_modules/`, `dist/`, or `package-lock.json` changes
  unrelated to your change.

## Branch names

Name branches `<type>/<short-description>` in kebab-case: `feat/status-flag`,
`fix/empty-session-crash`, `docs/install-guide`, `chore/ci-node-version`,
`refactor/command-registry`, `test/home-isolation`. The description names the
change, not the issue number.

## Commit messages

Write the subject in the past tense and keep the commit to the subject line only
— no body. For example: `Added /pididdle status flag`,
`Fixed crash on empty session`. One commit per change; a pull request is
squashed into one commit whose message is the pull request title, so name the
pull request the same way.

## Releases

- Bump `version` in `package.json` and `package-lock.json`, and give the
  changelog entry a version and a date under a fresh empty `## [Unreleased]`.
- After the pull request is merged, tag the merge commit `v<version>`. The tag
  must match the manifest: the release workflow stops when it does not.
- Pushing the tag runs `.github/workflows/release.yml`: the same checks as CI,
  then `npm publish` with provenance. Nothing is published from any other
  trigger.
- `NPM_TOKEN` is a granular access token allowed to publish this package, kept
  in the repository's actions secrets.

## Reporting issues

Use a template: a bug report for a problem, a feature request for an
improvement. A bug report names the Pi version (`pi --version`), the pididdle
version (`pididdle --version`), the terminal, and the OS, with the smallest
steps that reproduce the problem.
