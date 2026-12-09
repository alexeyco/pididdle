# Contributing to pididdle

Thanks for your interest. This document covers the local setup and the expectations for a change.

## Setup

- Node.js 20 or newer.
- `npm install`

## Checks

Run all three before opening a pull request; CI runs the same:

```sh
npm run typecheck
npm run lint
npm test
```

`npm pack --dry-run` should succeed and list only the files under `files` in `package.json`.

## Making a change

- Keep the scope of a pull request to one change.
- Add or update tests under `__tests__/` for any behavior you change. Tests get a throwaway `HOME`; never touch the real Pi agent directory.
- Add a line under `## [Unreleased]` in `CHANGELOG.md` for user-visible changes.
- Keep the UX minimal: anything the model sees on every turn costs context, so new tool descriptions and status text need a reason to exist.
- Do not commit `node_modules/`, `dist/`, or `package-lock.json` changes unrelated to your change.

## Commit messages

Use a short imperative subject line (`Add /pididdle status flag`). Explain why in the body when the reason is not obvious from the diff.

## Reporting issues

Include the Pi version (`pi --version`), the pididdle version (`pididdle --version`), your OS, and the smallest steps that reproduce the problem.
