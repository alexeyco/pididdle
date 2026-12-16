import { Theme } from "@earendil-works/pi-coding-agent";
import { getKeybindings, stripTerminalSequences } from "@earendil-works/pi-tui";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import ask from "../extensions/ask.ts";
import footer from "../extensions/footer.ts";
import toolRows from "../extensions/tool-rows.ts";
import { summarizeShell } from "../lib/command-summary.ts";

type Resolver = (name: string, next: () => any) => any;

/** Resolvers as Pi runs them: each extension's resolver, in load order, then the tool's own renderers. */
function resolve(extensions: Array<(pi: any) => void>, name: string) {
	const resolvers: Resolver[] = [];
	for (const factory of extensions) factory({ registerTool: vi.fn(), on: vi.fn(), registerToolRenderer: (r: Resolver) => resolvers.push(r) });
	const run = (i: number): any => (i < resolvers.length ? resolvers[i]!(name, () => run(i + 1)) : undefined);
	return run(0);
}

/** A theme whose colors are their own names: `[role]text[/]`, so a rendered line shows the roles it uses. */
const T = {
	fg: (role: string, text: string) => `[${role}]${text}[/${role}]`,
	bg: (role: string, text: string) => `[bg:${role}]${text}[/bg:${role}]`,
	bold: (text: string) => `**${text}**`,
	italic: (text: string) => `_${text}_`,
} as unknown as Theme;
/** The orange theme, resolved: for code that measures visible width, which the named-color theme above would fool. */
const realTheme = (): Theme => {
	const json = JSON.parse(readFileSync(new URL("../themes/pididdle-orange.json", import.meta.url), "utf8")) as { vars: Record<string, string>; colors: Record<string, string> };
	const resolveVars = (v: string): string => (v in json.vars ? resolveVars(json.vars[v]!) : v);
	const fg = Object.fromEntries(Object.entries(json.colors).map(([role, value]) => [role, resolveVars(value!)]));
	return new Theme(fg as any, { userMessageBg: resolveVars(json.colors.userMessageBg!) } as any, "truecolor");
};
/** Rendered lines, right-trimmed: `Text` pads every line to the width. */
const render = (c: { render(w: number): readonly string[] }, w = 80) => [...c.render(w)].map((l) => l.trimEnd());
const ctx = (over: Record<string, unknown> = {}) => ({
	state: {}, args: {}, toolCallId: "1", invalidate: () => {}, lastComponent: undefined, cwd: "/", executionStarted: false, argsComplete: true,
	isPartial: false, expanded: false, showImages: false, isError: false, durationMs: undefined, outputPad: 0, keyText: () => "", keyHint: () => "", ...over,
}) as any;

describe("extensions register what Pi needs", () => {
	it("ask registers the ask tool", () => {
		const pi = { registerTool: vi.fn() };
		ask(pi as any);
		expect(pi.registerTool).toHaveBeenCalledWith(expect.objectContaining({ name: "ask", execute: expect.any(Function) }));
		// The schema carries the length limits; the descriptions tell the model the same numbers.
		const tool = (pi.registerTool as any).mock.calls[0]![0];
		const question = tool.parameters.properties.questions.items.properties.question;
		const option = tool.parameters.properties.questions.items.properties.options.items;
		expect(question.maxLength).toBe(160);
		expect(option.maxLength).toBe(60);
	});

	it("tool rows label a hidden thinking block like a row on every session start", () => {
		// Pi resets the label when a session ends, so each new session must set it again.
		const handlers: Record<string, Function> = {};
		toolRows({ registerToolRenderer: vi.fn(), on: (name: string, h: Function) => (handlers[name] = h) } as any);
		expect(Object.keys(handlers)).toEqual(["session_start", "agent_start", "agent_end"]);
		const setHiddenThinkingLabel = vi.fn();
		handlers.session_start!({}, { ui: { setHiddenThinkingLabel, theme: T } });
		// Pi paints the label italic as one run; the label resets that and paints itself in the theme's `thinkingText`.
		expect(setHiddenThinkingLabel).toHaveBeenCalledWith("\x1b[0m[thinkingText] ⦁ [/thinkingText][thinkingText]\x1b[1mthinking...[/thinkingText]");
	});

	it("the thinking label shows the working dot while the agent runs and the settled one once it ends", async () => {
		// One label serves every hidden block, so it follows the agent, not a block. Loaded again with Nerd Font dots.
		vi.resetModules();
		vi.stubEnv("PIDIDDLE_DOTS", "nerd");
		const { default: toolRowsNerd } = await import("../extensions/tool-rows.ts");
		vi.unstubAllEnvs();
		const handlers: Record<string, Function> = {};
		toolRowsNerd({ registerToolRenderer: vi.fn(), on: (name: string, h: Function) => (handlers[name] = h) } as any);
		const setHiddenThinkingLabel = vi.fn();
		const ctx = { ui: { setHiddenThinkingLabel, theme: T } };
		handlers.agent_start!({}, ctx);
		expect(setHiddenThinkingLabel).toHaveBeenLastCalledWith("\x1b[0m[thinkingText] \uf192 [/thinkingText][thinkingText]\x1b[1mthinking...[/thinkingText]");
		handlers.agent_end!({}, ctx);
		expect(setHiddenThinkingLabel).toHaveBeenLastCalledWith("\x1b[0m[thinkingText] \uf111 [/thinkingText][thinkingText]\x1b[1mthinking...[/thinkingText]");
	});

	it("footer sets the footer once the session starts", () => {
		const handlers: Record<string, Function> = {};
		footer({ on: (name: string, h: Function) => (handlers[name] = h) } as any);
		expect(Object.keys(handlers)).toEqual(["session_start"]);
		const setFooter = vi.fn();
		handlers.session_start!({}, { ui: { setFooter } });
		expect(setFooter).toHaveBeenCalledOnce();
	});

	it("footer shows the model, the thinking level, and a context bar that fills with use", () => {
		const handlers: Record<string, Function> = {};
		let factory: any;
		footer({ on: (name: string, h: Function) => (handlers[name] = h) } as any);
		handlers.session_start!({}, {
			ui: { setFooter: (f: any) => (factory = f) },
			model: { id: "glm-5.3" },
			thinkingLevel: "high",
			getContextUsage: () => ({ percent: 19 }),
		});
		const component = factory({ requestRender() {} }, realTheme(), { onBranchChange: () => () => {} });
		// 80 columns give a 16-cell bar; 19% of it fills 3 cells, and the line is padded to the full width.
		expect(render(component, 80).map(stripTerminalSequences)).toEqual(["  glm-5.3 · high                                 context ━━━━━━━━━━━━━━━━  19%  "]);
		expect(render(component, 100).map(stripTerminalSequences)).toEqual(["  glm-5.3 · high                             context ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  19%  "]);
	});

	it("tool rows wrap every tool: built-ins with the row's own body, the rest around their author's renderers", () => {
		const pi = { registerToolRenderer: vi.fn(), on: vi.fn() };
		toolRows(pi as any);
		const resolver = pi.registerToolRenderer.mock.calls[0]![0] as Resolver;
		const row = { renderShell: "self", renderCall: expect.any(Function), renderResult: expect.any(Function) };
		for (const name of ["read", "write", "edit", "bash", "grep", "find", "ls"]) expect(resolver(name, () => undefined), name).toEqual(row);
		// A tool from another extension: the row around it, with its own renderers kept for the expanded body.
		const own = { renderCall: () => 1, renderResult: () => 1 };
		expect(resolver("ask", () => own)).toEqual(row);
		// A tool with no renderers of its own, such as one from an MCP server, gets the plain row too.
		expect(resolver("mcp__x", () => undefined)).toEqual(row);
	});

	it("footer paints the cells past the 30 % mark red and keeps the stretch below accent", () => {
		const handlers: Record<string, Function> = {};
		let factory: any;
		footer({ on: (name: string, h: Function) => (handlers[name] = h) } as any);
		let percent = 29;
		handlers.session_start!({}, {
			ui: { setFooter: (f: any) => (factory = f) },
			model: { id: "glm-5.3" },
			thinkingLevel: "high",
			getContextUsage: () => ({ percent }),
		});
		const component = factory({ requestRender() {} }, realTheme(), { onBranchChange: () => () => {} });
		// The orange theme resolves `customMessageLabel` to accent #c2520a and `error` to red #c94f46.
		const accent = "\x1b[38;2;194;82;10m";
		const red = "\x1b[38;2;201;79;70m";
		// The styled run that follows an escape: its cells, until the reset.
		const cells = (line: string, escape: string) => line.slice(line.indexOf(escape) + escape.length).match(/^━*/)?.[0] ?? "";
		let line = render(component, 80)[0]!;
		expect(line.includes(accent), "below the threshold").toBe(true);
		expect(line.includes(red), "below the threshold").toBe(false);
		percent = 30;
		line = render(component, 80)[0]!;
		// 16 cells: the mark lands on cell 5 and 30 % fills it, so nothing runs red yet.
		expect(line.includes(red), "at the mark").toBe(false);
		expect(cells(line, accent), "at the mark").toBe("━━━━━");
		percent = 60;
		line = render(component, 80)[0]!;
		// 60 % fills 10 cells: 5 accent below the mark, then 5 red above it.
		expect(cells(line, accent), "past the mark").toBe("━━━━━");
		expect(cells(line, red), "past the mark").toBe("━━━━━");
	});

});

describe("tool rows", () => {
	const { renderCall, renderResult } = resolve([toolRows], "bash");

	it("shows the duration alone for a success: seconds to the millisecond, then minutes, then hours", () => {
		const result = { content: [], details: {} };
		const status = (ms: number) => render(renderResult(result, { expanded: false, isPartial: false }, T, ctx({ durationMs: ms })))[0];
		expect(status(1234)).toBe("[borderMuted] └ [/borderMuted]_[dim]1.234s[/dim]_");
		expect(status(61_000)).toBe("[borderMuted] └ [/borderMuted]_[dim]1m 1s[/dim]_");
		expect(status(3_661_000)).toBe("[borderMuted] └ [/borderMuted]_[dim]1h 1m 1s[/dim]_");
	});

	it("keeps one unchanged line around each change in a collapsed edit diff", () => {
		const { renderResult: editResult } = resolve([toolRows], "edit");
		const diff = " 1 a\n 2 b\n 3 c\n-4 d\n+4 e\n 5 f\n 6 g\n 7 h";
		// A real theme: the diff tint reads the theme's colors.
		const r = editResult({ content: [], details: { diff } }, { expanded: false, isPartial: false }, realTheme(), ctx());
		expect(render(r, 20).map((l) => stripTerminalSequences(l).trimEnd())).toEqual([" │  3 c", " │ -4 d", " │ +4 e", " │  5 f", " └ (+1 -1)"]);
	});

	it("summarizes the call on one line", () => {
		expect(render(renderCall({ command: "npm test" }, T, ctx()))).toEqual([" [dim]⦁[/dim] [toolTitle]**bash**[/toolTitle] [toolOutput]Run tests[/toolOutput]"]);
	});

	it("reads a skill load as `skill <name>` and any other read as the path", () => {
		const { renderCall: readCall } = resolve([toolRows], "read");
		// The stand-in theme paints roles as literal markers, so the call lines render wide: 200 columns keep each on one line.
		expect(render(readCall({ path: "/Users/a/.agents/skills/merge/SKILL.md" }, T, ctx()), 200)).toEqual([" [dim]⦁[/dim] [toolTitle]**skill**[/toolTitle] [toolOutput]merge[/toolOutput]"]);
		// A file that is not a skill keeps the tool name, and so does an edit of a skill's file.
		expect(render(readCall({ path: "/Users/a/notes.txt" }, T, ctx()), 200)).toEqual([" [dim]⦁[/dim] [toolTitle]**read**[/toolTitle] [toolOutput]/Users/a/notes.txt[/toolOutput]"]);
		const { renderCall: editCall } = resolve([toolRows], "edit");
		expect(render(editCall({ path: "/Users/a/.agents/skills/merge/SKILL.md" }, T, ctx()), 200)).toEqual([" [dim]⦁[/dim] [toolTitle]**edit**[/toolTitle] [toolOutput]/Users/a/.agents/skills/merge/SKILL.md[/toolOutput]"]);
	});

	it("reports the outcome and the size of what came back", () => {
		const result = renderResult({ content: [{ type: "text", text: "a\nb\nc\n" }], details: undefined }, { expanded: false, isPartial: false }, T, ctx({ durationMs: 1234 }));
		expect(render(result)).toEqual(["[borderMuted] └ [/borderMuted]_[dim]1.234s (3 lines)[/dim]_"]);
		// With neither a duration nor a size, the word stands in so the line is never empty.
		const bare = renderResult({ content: [], details: undefined }, { expanded: false, isPartial: false }, T, ctx());
		expect(render(bare)).toEqual(["[borderMuted] └ [/borderMuted]_[dim]done[/dim]_"]);
	});

	it("hides the output until the row is expanded, then shows all of it", () => {
		const text = Array.from({ length: 15 }, (_, i) => `line ${i + 1}`).join("\n");
		const result = { content: [{ type: "text", text }], details: undefined };
		const collapsed = renderResult(result, { expanded: false, isPartial: false }, T, ctx({ durationMs: 1 }));
		expect(render(collapsed)).toEqual(["[borderMuted] └ [/borderMuted]_[dim]0.001s (15 lines)[/dim]_"]);
		const expanded = renderResult(result, { expanded: true, isPartial: false }, T, ctx({ durationMs: 1 }));
		expect(render(expanded)).toEqual([
			...Array.from({ length: 15 }, (_, i) => `[borderMuted] │ [/borderMuted]line ${i + 1}`),
			"[borderMuted] └ [/borderMuted]_[dim]0.001s (15 lines)[/dim]_",
		]);
	});

	it("wraps a long body line and carries the rail on every wrapped row", () => {
		const result = { content: [{ type: "text", text: "alpha beta gamma delta" }], details: undefined };
		const r = renderResult(result, { expanded: true, isPartial: false }, realTheme(), ctx({ durationMs: 1 }));
		expect(render(r, 20).map((l) => stripTerminalSequences(l).trimEnd())).toEqual([" │ alpha beta gamma", "   delta", " └ 0.001s (1 line)"]);
	});

	it("shows another extension's own view only once the row is expanded", () => {
		const authorResult = vi.fn(() => ({ render: () => ["author's view"], invalidate() {} }));
		const { renderResult: askResult } = resolve([toolRows], "ask");
		const r = { content: [{ type: "text", text: "Q1 → A" }], details: {} };
		expect(render(askResult(r, { expanded: false, isPartial: false }, T, ctx()))).toEqual(["[borderMuted] └ [/borderMuted]_[dim](1 line)[/dim]_"]);
		expect(authorResult).not.toHaveBeenCalled();
		const expanded = askResult(r, { expanded: true, isPartial: false }, T, ctx());
		expect(render(expanded)).toEqual(["[borderMuted] │ [/borderMuted]Q1 → A", "[borderMuted] └ [/borderMuted]_[dim](1 line)[/dim]_"]);
	});

	it("draws a built-in's expanded body itself: Pi's own renderers stay unused", () => {
		// The spec gives built-ins the row's own body; their "author" is Pi's shell renderer, whose
		// output would duplicate the body (and whose `lastComponent` reuse crashed 0.1.2).
		const authorResult = vi.fn(() => ({ render: () => ["author's view"], invalidate() {} }));
		const authorExt = (pi: any) => pi.registerToolRenderer((_n: string, _next: () => any) => ({ renderCall: () => ({ render: () => [] }), renderResult: authorResult }));
		const { renderResult } = resolve([toolRows, authorExt], "bash");
		const r = { content: [{ type: "text", text: "a\nb" }], details: {} };
		const expanded = renderResult(r, { expanded: true, isPartial: false }, T, ctx());
		expect(authorResult).not.toHaveBeenCalled();
		expect(render(expanded)).toEqual([
			"[borderMuted] │ [/borderMuted]a",
			"[borderMuted] │ [/borderMuted]b",
			"[borderMuted] └ [/borderMuted]_[dim](2 lines)[/dim]_",
		]);
	});

	it("hands an author its own previous component back, never the row's container", () => {
		// Pi passes a renderer's previous return back as `lastComponent`, and the built-in shell
		// renderers clear and refill theirs. If the row's own container reached the author, it came
		// back and the row added it to itself — the next render recursed until the stack overflowed
		// (the 0.1.2 crash on expanding any row).
		const seen: any[] = [];
		const author = {
			renderCall: () => ({ render: () => [] }),
			renderResult: (_r: any, _o: any, _t: any, c: any) => {
				seen.push(c.lastComponent);
				const component: any = c.lastComponent ?? { children: [], render() { return this.children.flatMap((ch: any) => ch.render()); }, invalidate() {} };
				component.children.splice(0, component.children.length, { render: () => ["author's view"] });
				return component;
			},
		};
		const authorExt = (pi: any) => pi.registerToolRenderer((_name: string, _next: () => any) => author);
		const { renderResult } = resolve([toolRows, authorExt], "ask");
		const r = { content: [{ type: "text", text: "a\nb" }], details: {} };
		const first = renderResult(r, { expanded: true, isPartial: false }, T, ctx()) as any;
		const second = renderResult(r, { expanded: true, isPartial: false }, T, ctx({ lastComponent: first })) as any;
		expect(seen[0]).toBeUndefined();
		expect(seen[1]).not.toBe(first);
		expect(second.children.includes(second)).toBe(false);
		expect(render(second)).toEqual([
			"[borderMuted] │ [/borderMuted]a",
			"[borderMuted] │ [/borderMuted]b",
			"author's view",
			"[borderMuted] └ [/borderMuted]_[dim](2 lines)[/dim]_",
		]);
	});

	it("replaces the partial body once the final result arrives, whatever Pi hands back as the last component", () => {
		// Pi renders a running tool with `isPartial: true`, wraps the component it gets, and passes that
		// wrapper back as `lastComponent` on the next render. The final render must win.
		const result = { content: [{ type: "text", text: "a\nb\n" }], details: {} };
		const partial = renderResult(result, { expanded: false, isPartial: true }, T, ctx());
		renderResult(result, { expanded: false, isPartial: true }, T, ctx({ lastComponent: { render: () => [] } }));
		const final = renderResult(result, { expanded: true, isPartial: false }, T, ctx({ lastComponent: { render: () => [] }, durationMs: 12 }));
		expect(render(partial)).toEqual(["[borderMuted] └ [/borderMuted]_[dim]pending[/dim]_"]);
		expect(render(renderResult(result, { expanded: false, isPartial: true }, T, ctx({ executionStarted: true })))).toEqual(["[borderMuted] └ [/borderMuted]_[dim]running[/dim]_"]);
		expect(render(final)).toEqual([
			"[borderMuted] │ [/borderMuted]a",
			"[borderMuted] │ [/borderMuted]b",
			"[borderMuted] └ [/borderMuted]_[dim]0.012s (2 lines)[/dim]_",
		]);
	});

	it("puts a failed call's reason on the status line and shows the output once expanded", () => {
		const result = { content: [{ type: "text", text: "command not found: foo\nmore" }], details: undefined };
		// A real theme: the named-color stand-in would make `Text` measure the markers and wrap the line.
		const collapsed = renderResult(result, { expanded: false, isPartial: false }, realTheme(), ctx({ isError: true, durationMs: 2000 }));
		expect(render(collapsed).map(stripTerminalSequences)).toEqual([" └ failed in 2.000s · command not found: foo"]);
		const expanded = renderResult(result, { expanded: true, isPartial: false }, T, ctx({ isError: true, durationMs: 2000 }));
		expect(render(expanded)).toEqual([
			"[borderMuted] │ [/borderMuted]command not found: foo",
			"[borderMuted] │ [/borderMuted]more",
			"[borderMuted] └ [/borderMuted]_[dim]failed in 2.000s[/dim]_",
		]);
	});

	it("wraps a long failure reason under the status text, with the connector on the first row only", () => {
		const result = { content: [{ type: "text", text: "fatal: cannot change to '/nonexistent-dir/with/a/long/path': No such file or directory" }], details: undefined };
		const r = renderResult(result, { expanded: false, isPartial: false }, realTheme(), ctx({ isError: true, durationMs: 26 }));
		expect(render(r, 60).map((l) => stripTerminalSequences(l).trimEnd())).toEqual([
			" └ failed in 0.026s · fatal: cannot change to",
			"   '/nonexistent-dir/with/a/long/path': No such file or",
			"   directory",
		]);
	});

	it("shows an edit's diff on a tint of each change's color and counts the changes in those colors", () => {
		// A real theme: diff lines are padded to the row so their background is one block, and the
		// named-color stand-in would make `Text` measure its markers and wrap.
		const { renderResult: editResult } = resolve([toolRows], "edit");
		const diff = "  10 keep\n- 11 old\n+ 11 new\n+ 12 added";
		const r = editResult({ content: [{ type: "text", text: "ok" }], details: { diff } }, { expanded: false, isPartial: false }, realTheme(), ctx({ durationMs: 5 }));
		const ESC = "\x1b";
		const paint = (l: string) => l
			.replace(new RegExp(`${ESC}\\[48;2;(\\d+);\\d+;\\d+m`, "g"), "<bg $1>")
			.replace(new RegExp(`${ESC}\\[38;2;(\\d+);\\d+;\\d+m`, "g"), "<fg $1>")
			.replace(new RegExp(`${ESC}\\[[0-9;]*m`, "g"), "");
		const lines = render(r, 80).map(paint);
		// Light theme: each background is its change's color tinted 17% toward white, so the red channel
		// leads on the removed line and the green on the added one. The counts repeat the text colors.
		expect(lines[0]).toMatch(/^<fg 154> │ <fg 117> {2}10 keep$/);
		expect(lines[1]).toMatch(/^<fg 154> │ <bg 249><fg 201>- 11 old +$/);
		expect(lines[2]).toMatch(/^<fg 154> │ <bg 224><fg 74>\+ 11 new +$/);
		expect(lines[4]).toMatch(/^<fg 154> └ <fg 154>0\.005s \(<fg 74>\+2<fg 154> <fg 201>-1<fg 154>\)/);
	});
});

describe("ask", () => {
	const down = "\x1b[B";
	const enter = "\r";
	const escape = "\x1b";
	const rule = `[borderMuted]${"─".repeat(80)}[/borderMuted]`;
	/** The ask component as Pi mounts it, with `done` recording what it returns; the call stays open. */
	const mount = (questions: unknown[]) => {
		let tool: any;
		ask({ registerTool: (t: any) => (tool = t) } as any);
		const done = vi.fn();
		let component: any;
		const ctx = { mode: "tui", ui: { custom: (factory: any) => (component = factory({ requestRender() {} }, T, getKeybindings(), done), new Promise(() => {})) } };
		void tool.execute("1", { questions }, undefined, undefined, ctx);
		const press = (...keys: string[]) => {
			for (const key of keys) component.handleInput(key);
		};
		return { component, done, press, screen: () => [...component.render(80)].map((l) => stripTerminalSequences(l).trimEnd()) };
	};

	it("Enter on Other opens the input on the same question instead of moving on", () => {
		// Enter on Other used to advance() as well: with one question the call returned "(no answer)" at
		// once, and with several the next question came up with the input closed.
		const one = mount([{ question: "Q?", options: ["a", "b"] }]);
		one.press(down, down, enter);
		expect(one.done).not.toHaveBeenCalled();
		expect(one.component.focused).toBe(true);
		one.press("h", "i");
		expect(one.screen()).toEqual([rule, "[text]Q?[/text]", "", "  [muted]a[/muted]", "  [muted]b[/muted]", "  [dim]❯ [/dim]hi", rule]);
		one.press(enter);
		expect(one.done).toHaveBeenCalledWith(["hi"]);

		const two = mount([{ question: "Q1?", options: ["a"] }, { question: "Q2?", options: ["x"] }]);
		two.press(down, enter);
		expect(two.done).not.toHaveBeenCalled();
		expect(two.component.focused).toBe(true);
		expect(two.screen()[1]).toBe("[text]Q1?[/text]");
	});

	it("Esc in the input closes it with the cursor back on Other, and the call goes on", () => {
		const { press, screen, done, component } = mount([{ question: "Q?", options: ["a"] }]);
		press(down, enter, "h", "i", escape);
		expect(component.focused).toBe(false);
		expect(done).not.toHaveBeenCalled();
		expect(screen()).toEqual([rule, "[text]Q?[/text]", "", "  [muted]a[/muted]", "[customMessageLabel]❯ [/customMessageLabel][text]Other[/text]", rule]);
	});

	it("the result puts each answer on its own line under its question", async () => {
		let tool: any;
		ask({ registerTool: (t: any) => (tool = t) } as any);
		const custom = (factory: any) => {
			let done!: (r: string[] | undefined) => void;
			const promise = new Promise<string[] | undefined>((resolve) => (done = resolve));
			factory({ requestRender() {} }, T, getKeybindings(), done);
			done(["a", ""]);
			return promise;
		};
		const ctx = { mode: "tui", ui: { custom } };
		const result = await tool.execute("1", { questions: [{ question: "Q1?", options: ["a"] }, { question: "Q2?" }] }, undefined, undefined, ctx);
		expect(result.content[0].text).toBe("Q1?\n→ a\nQ2?\n→ (no answer)");
	});
});

describe("command summary", () => {
	it.each([
		["npm test", "Run tests"],
		["npm run build", "Run build task"],
		["pnpm install", "Install dependencies"],
		["git status", "Review repository status"],
		["git diff", "Review repository diff"],
		["git log --oneline", "Review commit history"],
		["git push origin main", "Push repository"],
		["git -C /repo status", "Review repository status"],
		["git -C /repo log --oneline", "Review commit history"],
		["rg -n foo src", "Search text"],
		["ls -la", "List files"],
		["FOO=1 sudo tsc --noEmit", "Check types"],
		["cd .. && npm test", "Run tests"],
		["npm test && npm run lint", "Run tests +1"],
		["git status | head", "Review repository status +1"],
		["some-tool --flag", "Run some tool"],
		["", "Run shell command"],
	])("%s → %s", (command, summary) => {
		expect(summarizeShell(command)).toBe(summary);
	});
});
