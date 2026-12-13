/**
 * The dots of a tool row: one while the call waits, three that pulse while it runs, one when it ends.
 * A terminal does not report its font, so with a Nerd Font among the installed fonts the pulse runs in
 * shape as well as color, and otherwise every dot is `⦁`. `PIDIDDLE_DOTS=nerd|plain` decides instead.
 */

import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/** The dots of one rendering: the waiting dot, the pulse from faint to strong, the dot of a hidden thinking block while the agent works, the settled dot. */
export type Dots = { pending: string; pulse: readonly string[]; working: string; done: string };

const PLAIN: Dots = { pending: "⦁", pulse: ["⦁", "⦁", "⦁"], working: "⦁", done: "⦁" };
/** Nerd Fonts' Font Awesome icons: circle-o, dot-circle-o, circle. Every Nerd Font ships them. */
const NERD: Dots = { pending: "\uf10c", pulse: ["\uf10c", "\uf192", "\uf111"], working: "\uf192", done: "\uf111" };

/** Where fonts get installed for the user or for the system, by platform. */
export function fontDirectories(home: string, env: Record<string, string | undefined>): string[] {
	if (process.platform === "darwin") return [join(home, "Library", "Fonts"), "/Library/Fonts"];
	if (process.platform === "win32") {
		const local = env.LOCALAPPDATA ?? join(home, "AppData", "Local");
		return [join(local, "Microsoft", "Windows", "Fonts"), join(env.WINDIR ?? "C:\\Windows", "Fonts")];
	}
	return [join(home, ".local", "share", "fonts"), join(home, ".fonts"), "/usr/share/fonts", "/usr/local/share/fonts"];
}

/** Whether a font named like a Nerd Font sits in one of the directories. A directory that cannot be read holds none. */
export function nerdFontsInstalled(dirs: string[]): boolean {
	return dirs.some((dir) => {
		try {
			return readdirSync(dir).some((name) => /nerd/i.test(name));
		} catch {
			return false;
		}
	});
}

/** The dots to draw: the setting wins, then a Nerd Font found among the installed fonts, else plain. */
export function resolveDots(env: Record<string, string | undefined>, dirs: string[] = fontDirectories(homedir(), env)): Dots {
	if (env.PIDIDDLE_DOTS === "nerd") return NERD;
	if (env.PIDIDDLE_DOTS === "plain") return PLAIN;
	return nerdFontsInstalled(dirs) ? NERD : PLAIN;
}
