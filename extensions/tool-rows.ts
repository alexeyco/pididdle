/**
 * One compact row per tool call: `⦁ bash Run tests`, then `└ 1.2s (3 lines)`.
 * The output stays hidden until the row is expanded with the expand key. An edit is the
 * exception: its diff is the result, so it shows up front with one line of context.
 *
 * A hidden thinking block gets a line of the same shape, `⦁ thinking...`, in place of Pi's own label, with a
 * dot that tells whether the agent is working.
 *
 * The built-in tools get the row's own body. Any other tool, such as one from another extension
 * or an MCP server, keeps the renderers its author wrote and gets the row wrapped around them:
 * the call line on top, and the author's view in place of the body once the row is expanded.
 */

import type { ExtensionAPI, Theme, ToolDefinition, ToolRenderers } from "@earendil-works/pi-coding-agent";
import { backgroundAnsi, Container, type Component, mixColors, rgbColor, Text, visibleWidth, wrapTextWithAnsi } from "@earendil-works/pi-tui";
import { summarizeShell } from "../lib/command-summary.ts";
import { resolveDots } from "../lib/glyphs.ts";

type AnyTool = ToolDefinition<any, any, any>;
/** The context Pi hands to `renderCall` and `renderResult`; not exported by name, so taken from the definition. */
type HostContext = Parameters<NonNullable<AnyTool["renderCall"]>>[2];
type Args = Record<string, unknown>;
type Result = Parameters<NonNullable<AnyTool["renderResult"]>>[0];
type Options = Parameters<NonNullable<AnyTool["renderResult"]>>[1];
/** Per-row bookkeeping, kept in the state object Pi shares between the call and result renders. */
type Row = { timer: ReturnType<typeof setInterval> | undefined; body: Container | undefined; authorBody: Component | undefined };
type RenderContext = Omit<HostContext, "state"> & { state: Row };

/** Tools whose rendering the row owns: the spec gives them the row's body, not their author's view. */
const BUILT_INS = new Set(["read", "write", "edit", "bash", "grep", "find", "ls"]);
/** Unchanged lines kept around each change in a collapsed edit diff. */
const PREVIEW_CONTEXT = 1;
/** Frames in one pulse of the running dot, and the pulse's period. */
const FRAMES = 14;
const TICK_MS = 80;
const RAIL = " │ ";
const FOOT = " └ ";
/** Resolved once at load: the terminal's font does not change while Pi runs. */
const DOTS = resolveDots(process.env);

export default function (pi: ExtensionAPI) {
	pi.registerToolRenderer((name, next) => renderers(name, next()));
	// Pi resets the label when a session ends, so it is set again each time one starts, like the footer.
	pi.on("session_start", (_event, ctx) => ctx.ui.setHiddenThinkingLabel(thinkingLabel(ctx.ui.theme)));
	// One label serves every hidden block, so it tells whether the agent is working, never which block is.
	pi.on("agent_start", (_event, ctx) => ctx.ui.setHiddenThinkingLabel(thinkingLabel(ctx.ui.theme, DOTS.working)));
	pi.on("agent_end", (_event, ctx) => ctx.ui.setHiddenThinkingLabel(thinkingLabel(ctx.ui.theme)));
}

/**
 * What Pi draws for a hidden thinking block: a row's dot on column 1, then the state, lowercase like the status
 * words. Pi paints the label italic as one run and offers no switch, and its chalk reopens the italic after an
 * italic-off code, but not after a reset. So the label opens with a reset and paints itself in `thinkingText`:
 * the dot plain, the word bold. The dot is the working one while the agent runs and the settled one otherwise.
 */
function thinkingLabel(theme: Theme, dot: string = DOTS.done): string {
	const paint = (text: string) => theme.fg("thinkingText", text);
	return `\x1b[0m${paint(` ${dot} `)}${paint("\x1b[1mthinking...")}`;
}

/**
 * `self` drops Pi's colored box around the row: no success, error, or pending background, so the row
 * reads as text. That also makes the row responsible for the `outputPad` margin.
 *
 * `author` is what the tool's own definition renders. A built-in tool has none here, and its row
 * draws its own body; any other tool keeps the author's renderers for the body.
 */
function renderers(name: string, author?: ToolRenderers): ToolRenderers {
	return {
		renderShell: "self",
		renderCall: (args, theme, ctx) => call(name, (args ?? {}) as Args, theme, ctx as RenderContext),
		renderResult: (result, options, theme, ctx) => result_(name, result, options, theme, ctx as RenderContext, author),
	};
}

// The call line: the status dot, the tool name, and what it was asked. A skill load is the
// exception: a read of a skill's file is drawn as `skill <name>`, since that is what the call does.
function call(name: string, args: Args, theme: Theme, ctx: RenderContext): Text {
	const path = typeof args.path === "string" ? args.path : undefined;
	const skill = name === "read" && path ? skillName(path) : undefined;
	const detail = skill ?? (name === "bash" ? summarizeShell(String(args.command ?? "")) : fileDetail(name, args));
	const title = `${theme.fg("toolTitle", theme.bold(skill ? "skill" : name))}${detail ? ` ${theme.fg("toolOutput", detail)}` : ""}`;
	return new Text(" " + dot(theme, ctx) + " " + title, ctx.outputPad, 0);
}

/** The name of the skill a path loads: the folder holding its `SKILL.md`. */
function skillName(path: string): string | undefined {
	return path.match(/[/\\]([^/\\]+)[/\\]SKILL\.md$/)?.[1];
}

function fileDetail(name: string, args: Args): string | undefined {
	const path = typeof args.path === "string" ? args.path : undefined;
	if (name === "grep") return args.pattern ? `/${args.pattern}/ in ${path ?? "."}` : path;
	if (name === "find") return args.pattern ? `${args.pattern} in ${path ?? "."}` : path;
	return path;
}

// The body, when the row shows one, above the status line.
function result_(name: string, result: Result, options: Options, theme: Theme, ctx: RenderContext, author?: ToolRenderers): Container {
	// Pi hands back exactly what a renderer returned as `lastComponent` on the next render; the row
	// keeps its own container in `state.body` so a re-render replaces the content instead of adding
	// a second body. The container must never reach an author as `lastComponent` (see below).
	const container = ctx.state.body ?? new Container();
	ctx.state.body = container;
	container.clear();
	const output = textOf(result.content);
	const lines = options.isPartial ? [] : bodyLines(name, result, output, options.expanded, ctx);
	if (lines.length > 0) container.addChild(body(name, lines, theme, ctx));
	// Another extension's tool shows what its author wrote once the row is expanded. The author's
	// component draws its own padding, so the row adds none around it. A built-in keeps the row's
	// own body: the author there is Pi's own renderer, and the spec gives the row the body.
	if (author?.renderResult && !BUILT_INS.has(name) && options.expanded && !options.isPartial) {
		// Authors reuse what they returned last time (`lastComponent`, like the shell renderer's
		// "clear and refill"). That must never be the row's own container: the author would return
		// it, the row would add it to itself, and the next render would recurse until the stack
		// overflowed. The author keeps its own slot, so its reuse works as intended.
		const authorCtx = { ...ctx, lastComponent: ctx.state.authorBody };
		const view = author.renderResult(result, options, theme, authorCtx);
		ctx.state.authorBody = view ?? undefined;
		if (view && view !== container) container.addChild(view);
	}
	const hasBody = lines.length > 0 || Boolean(author?.renderResult && options.expanded);
	container.addChild(foot(name, result, output, hasBody, theme, ctx, options.isPartial));
	return container;
}

/** The lines under the call: an edit's diff, or the output once the row is expanded. */
function bodyLines(name: string, result: Result, output: string, expanded: boolean, ctx: RenderContext): string[] {
	if (name === "edit" && !ctx.isError) {
		const diff = (result.details as { diff?: string } | undefined)?.diff;
		if (!diff) return [];
		const lines = diff.split("\n");
		return expanded ? lines : trimContext(lines, PREVIEW_CONTEXT);
	}
	if (!expanded || !output) return [];
	return output.replace(/\n$/, "").split("\n");
}

/** The body with its rail. Diff lines are painted to the full row width so their background reads as one block. */
function body(name: string, lines: string[], theme: Theme, ctx: RenderContext): Component {
	const rail = theme.fg("borderMuted", RAIL);
	const text = new Text("", ctx.outputPad, 0);
	const isDiff = name === "edit";
	return {
		render(width: number) {
			const room = Math.max(1, width - ctx.outputPad - visibleWidth(RAIL));
			const painted = isDiff ? lines.map((l) => colorDiff([l], theme, room)[0]!) : lines;
			// Each logical line wraps on its own, and the rail goes on every wrapped row: the row's
			// left edge holds, like the status line's. A continuation lines up under its text.
			const rows = painted.flatMap((line) => wrapTextWithAnsi(line, room).map((row, i) => (i === 0 ? rail : " ".repeat(visibleWidth(RAIL))) + row));
			text.setText(rows.join("\n"));
			return text.render(width);
		},
		invalidate: () => text.invalidate(),
	};
}

/** A diff line's background: its color tinted 17% into the page, the way a highlighted change reads on GitHub. */
function tint(theme: Theme, role: "toolDiffAdded" | "toolDiffRemoved"): string {
	const base = theme.appearance === "dark" ? rgbColor(0, 0, 0) : rgbColor(255, 255, 255);
	return backgroundAnsi(mixColors(base, theme.colors[role], 0.17), "truecolor");
}

/** Paints display diff lines: added and removed lines on their tint, context as context. */
function colorDiff(lines: string[], theme: Theme, width: number): string[] {
	const tints = { "+": tint(theme, "toolDiffAdded"), "-": tint(theme, "toolDiffRemoved") } as const;
	const pad = (line: string) => line + " ".repeat(Math.max(0, width - line.length));
	return lines.map((line) => {
		const bg = tints[line[0] as keyof typeof tints];
		if (!bg) return theme.fg("toolDiffContext", line);
		const fg = theme.fg(line[0] === "+" ? "toolDiffAdded" : "toolDiffRemoved", pad(line));
		return `${bg}${fg}\x1b[49m`;
	});
}

// Keeps `n` unchanged lines around each change, like a diff with `-U<n>`.

function trimContext(lines: string[], n: number): string[] {
	const changed = lines.map((line) => /^[+-]/.test(line));
	const keep = lines.map(() => false);
	for (let i = 0; i < lines.length; i++) {
		if (!changed[i]) continue;
		for (let j = Math.max(0, i - n); j <= Math.min(lines.length - 1, i + n); j++) keep[j] = true;
	}
	return lines.filter((_, i) => keep[i]);
}

// The status line: `└ 1.234s (3 lines)`, `└ failed in 2s · <reason>`, `└ running`, or `└ done` with neither a duration nor a size.
function foot(name: string, result: Result, output: string, showsOutput: boolean, theme: Theme, ctx: RenderContext, partial: boolean): Component {
	const chrome = (s: string) => theme.fg("borderMuted", s);
	// The status text is italic; the connector and a failure's reason, which quotes the tool, stay upright.
	const meta = (s: string) => theme.italic(theme.fg("dim", s));
	const elapsed = ctx.durationMs === undefined ? undefined : duration(ctx.durationMs);
	let line: string;
	if (partial) line = meta(ctx.executionStarted ? "running" : "pending");
	else if (ctx.isError) {
		const reason = !showsOutput && output ? `${chrome(" · ")}${theme.fg("error", output.split("\n")[0]!)}` : "";
		line = meta(elapsed ? `failed in ${elapsed}` : "failed") + reason;
	} else {
		const changes = name === "edit" ? editCount(result) : undefined;
		const count = changes ? undefined : lineCount(result, output);
		if (changes) {
			line = `${meta(`${elapsed ? `${elapsed} (` : "("}`)}${theme.italic(theme.fg("toolDiffAdded", `+${changes.added}`))}${meta(" ")}${theme.italic(theme.fg("toolDiffRemoved", `-${changes.removed}`))}${meta(")")}`;
		} else {
			// Success carries no word of its own: the dot says it. `done` stands in when there is nothing else to show.
			const text = [elapsed, count && `(${count})`].filter(Boolean).join(" ");
			line = meta(text || "done");
		}
	}
	// A long status wraps under its own text, not under the connector: the connector on the first row,
	// as many spaces as it is wide on the others.
	return {
		render: (width: number) => wrapTextWithAnsi(line, Math.max(1, width - ctx.outputPad - visibleWidth(FOOT)))
			.map((row, i) => " ".repeat(ctx.outputPad) + (i === 0 ? chrome(FOOT) : " ".repeat(visibleWidth(FOOT))) + row),
		invalidate: () => {},
	};
}

function lineCount(result: Result, output: string): string | undefined {
	const truncated = (result.details as { truncation?: { outputLines?: number } } | undefined)?.truncation?.outputLines;
	const n = truncated ?? (output ? output.replace(/\n$/, "").split("\n").length : undefined);
	return n === undefined ? undefined : `${n} ${n === 1 ? "line" : "lines"}`;
}

function editCount(result: Result): { added: number; removed: number } | undefined {
	const diff = (result.details as { diff?: string } | undefined)?.diff;
	if (!diff) return undefined;
	const added = diff.split("\n").filter((line) => line.startsWith("+")).length;
	const removed = diff.split("\n").filter((line) => line.startsWith("-")).length;
	return { added, removed };
}

// The dot: pulsing while the tool runs, then success or error.
function dot(theme: Theme, ctx: RenderContext): string {
	if (!ctx.executionStarted) return theme.fg("dim", DOTS.pending);
	if (!ctx.isPartial) {
		if (ctx.state.timer) clearInterval(ctx.state.timer);
		ctx.state.timer = undefined;
		return theme.fg(ctx.isError ? "error" : "success", DOTS.done);
	}
	ctx.state.timer ??= setInterval(() => ctx.invalidate(), TICK_MS);
	const frame = Math.floor(Date.now() / TICK_MS) % FRAMES;
	const strength = (Math.cos((frame / FRAMES) * Math.PI * 2) + 1) / 2;
	const step = strength < 0.35 ? 0 : strength < 0.7 ? 1 : 2;
	return theme.fg((["borderMuted", "dim", "muted"] as const)[step]!, DOTS.pulse[step]!);
}

function duration(ms: number): string {
	const s = ms / 1000;
	if (s < 60) return `${s.toFixed(3)}s`;
	const total = Math.floor(s);
	const m = Math.floor(total / 60);
	return m < 60 ? `${m}m ${total % 60}s` : `${Math.floor(m / 60)}h ${m % 60}m ${total % 60}s`;
}

function textOf(content: Result["content"]): string {
	return content.filter((c): c is Extract<typeof c, { type: "text" }> => c.type === "text").map((c) => c.text ?? "").join("\n");
}
