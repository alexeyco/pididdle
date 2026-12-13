import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { nerdFontsInstalled, resolveDots } from "../lib/glyphs.ts";

const PLAIN = { pending: "⦁", pulse: ["⦁", "⦁", "⦁"], working: "⦁", done: "⦁" };
const NERD = { pending: "\uf10c", pulse: ["\uf10c", "\uf192", "\uf111"], working: "\uf192", done: "\uf111" };
const made: string[] = [];
/** A font directory holding the given file names, removed after the test. */
const fonts = (...names: string[]) => {
	const dir = mkdtempSync(join(tmpdir(), "pididdle-fonts-"));
	for (const name of names) writeFileSync(join(dir, name), "");
	made.push(dir);
	return dir;
};
afterEach(() => {
	for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("dots", () => {
	it("find a Nerd Font by its file name, and none in a directory that cannot be read", () => {
		expect(nerdFontsInstalled([fonts("MesloLGLDZNerdFontMono-Regular.ttf", "Arial.ttf")])).toBe(true);
		expect(nerdFontsInstalled([fonts("Hack-Regular.ttf", "Menlo.ttf")])).toBe(false);
		expect(nerdFontsInstalled([join(tmpdir(), "pididdle-no-such-font-dir")])).toBe(false);
	});

	it("come from PIDIDDLE_DOTS first, then from the installed fonts", () => {
		const withNerd = [fonts("MesloLGLDZNerdFontMono-Regular.ttf")];
		const plain = [fonts("Menlo.ttf")];
		expect(resolveDots({ PIDIDDLE_DOTS: "nerd" }, plain)).toEqual(NERD);
		expect(resolveDots({ PIDIDDLE_DOTS: "plain" }, withNerd)).toEqual(PLAIN);
		expect(resolveDots({}, withNerd)).toEqual(NERD);
		expect(resolveDots({}, plain)).toEqual(PLAIN);
	});
});
