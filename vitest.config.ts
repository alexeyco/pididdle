import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

// Tests must never write into the developer's real Pi agent dir, so they get a throwaway HOME.
const testHome = mkdtempSync(join(tmpdir(), "pididdle-test-home-"));
process.on("exit", () => rmSync(testHome, { recursive: true, force: true }));

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    env: {
      HOME: testHome,
      // The rows are tested with the plain dots; a Nerd Font on the developer's machine must not pick the others.
      PIDIDDLE_DOTS: "plain",
    },
    include: ["__tests__/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["*.ts"],
      exclude: ["__tests__/**", "vitest.config.ts", "cli.js"],
    },
  },
});
