#!/usr/bin/env node

import { readFileSync } from "node:fs";

// pididdle has no commands of its own: Pi loads it as a package. This exists for `pididdle --version`.
const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

console.log(process.argv.includes("--version") || process.argv.includes("-v") ? pkg.version : `${pkg.name} ${pkg.version}`);
