import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// Pi's theme validator lives outside the package's `exports`, so it is loaded from the installed package directly.
import { validateThemeJson } from "../node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/theme/theme-schema.js";

const dir = new URL("../themes/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

describe("themes", () => {
	it("ships a light and a dark theme per accent", () => {
		const names = files.map((f) => f.replace(".json", "")).sort();
		expect(names).toEqual([
			"pididdle-blue", "pididdle-blue-dark",
			"pididdle-green", "pididdle-green-dark",
			"pididdle-orange", "pididdle-orange-dark",
			"pididdle-red", "pididdle-red-dark",
			"pididdle-yellow", "pididdle-yellow-dark",
		]);
	});

	it("validates every theme against Pi's schema", () => {
		for (const file of files) {
			const json = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
			expect(() => validateThemeJson(file, json), file).not.toThrow();
			expect(json.name, file).toBe(file.replace(".json", ""));
		}
	});

	it("derives the accent roles from one variable so a theme can be retinted in one place", () => {
		for (const file of files) {
			const { vars, colors } = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
			for (const role of ["accent", "borderAccent", "customMessageLabel", "mdHeading", "mdCode", "mdQuoteBorder", "mdListBullet", "bashMode"]) {
				expect(colors[role], `${file} ${role}`).toBe("accent");
			}
			expect(colors.userMessageBg, file).toBe("accentBg");
			expect(vars.accent, file).toMatch(/^#[0-9a-f]{6}$/i);
			expect(vars.accentBg, file).toMatch(/^(#[0-9a-f]{6}|okhsl\()/i);
		}
	});
});
