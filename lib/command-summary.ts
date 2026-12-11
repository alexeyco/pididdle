/** What a shell command does, in the user's terms, for the call line of a tool row. No Pi here. */

// A one-line summary of what a shell command does, for the commands that recur in a coding session.
const PACKAGES = new Set(["npm", "pnpm", "yarn", "bun"]);
const SEARCH = new Set(["rg", "grep", "ag"]);
const LIST = new Set(["ls", "find", "fd", "tree"]);
const TESTS = new Set(["jest", "vitest", "pytest"]);
const TYPES = new Set(["tsc", "mypy", "pyright"]);

export function summarizeShell(command: string): string {
	const stages = command.split(/\s*(?:&&|\|\||;|\|)\s*/).filter((s) => s && !/^(?:cd|pushd|popd)\b/.test(s));
	const [primary = "", ...rest] = stages;
	const words = primary.split(/\s+/).filter((w) => w && !/^\w+=/.test(w) && !["sudo", "env", "time", "command"].includes(w));
	const exe = (words[0] ?? "").replace(/^.*[\\/]/, "").replace(/\.(?:cmd|exe|ps1)$/i, "").toLowerCase();
	// A global option that takes a value (`git -C <path> status`) is skipped with its value, so the
	// action is the command the user meant.
	const args = words.slice(1);
	if (exe === "git" && args[0] === "-C") args.splice(0, 2);
	const action = (args[0] ?? "").toLowerCase();
	let summary: string;
	if (PACKAGES.has(exe) && action === "run" && args[1]) summary = `Run ${args[1]} task`;
	else if (PACKAGES.has(exe) && action === "test") summary = "Run tests";
	else if (PACKAGES.has(exe) && ["install", "i", "ci"].includes(action)) summary = "Install dependencies";
	else if (exe === "git" && ["status", "diff", "log"].includes(action)) summary = `Review ${action === "log" ? "commit history" : `repository ${action}`}`;
	else if (exe === "git" && ["fetch", "pull", "push", "clone"].includes(action)) summary = `${capitalize(action)} repository`;
	else if (SEARCH.has(exe)) summary = "Search text";
	else if (LIST.has(exe)) summary = "List files";
	else if (TESTS.has(exe) || (action === "test" && ["go", "cargo"].includes(exe))) summary = "Run tests";
	else if (TYPES.has(exe)) summary = "Check types";
	else if (exe === "pi") summary = "Run pi";
	else summary = exe ? `Run ${exe.replace(/[-_]+/g, " ")}` : "Run shell command";
	return rest.length ? `${summary} +${rest.length}` : summary;
}

function capitalize(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}
