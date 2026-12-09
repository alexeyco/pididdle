#!/usr/bin/env node

import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

if (process.argv.includes("--version") || process.argv.includes("-v")) {
  console.log(pkg.version);
} else {
  console.log(`${pkg.name} ${pkg.version} — ${pkg.description}`);
  console.log("This command is a placeholder; pididdle runs as a Pi extension.");
}
