/**
 * `ask` tool: one or more questions for the user, shown one at a time in the
 * chat area — no box, no key hints. Up/down move, enter answers and goes to the
 * next question, space marks options when several may be picked, esc cancels
 * the whole call. Left goes back to the previous question with its answer kept; inside the
 * text input it moves the cursor and escape returns to the list. The last option, "Other",
 * turns into an inline text input.
 */

import { Type } from "typebox";
import type { ExtensionAPI, ExtensionToolContext } from "@earendil-works/pi-coding-agent";
import { Input, truncateToWidth, wrapTextWithAnsi } from "@earendil-works/pi-tui";

type Question = { question: string; options?: string[]; multi?: boolean };

const OTHER = "Other";
/** Options on screen at once; the rest hide behind an ellipsis. */
const WINDOW = 9;

export default function (pi: ExtensionAPI) {
	pi.registerTool({
		name: "ask",
		label: "Ask",
		description:
			"Ask the user one or more questions when the answers change what to do. Each question may list options to pick (several when `multi`); the user can always type an answer of their own.",
		parameters: Type.Object({
			questions: Type.Array(
				Type.Object({
					question: Type.String({ description: "The question, one sentence (at most 160 characters)", maxLength: 160 }),
					options: Type.Optional(Type.Array(Type.String({ maxLength: 60 }), { description: "Answers to pick from, at most 60 characters each" })),
					multi: Type.Optional(Type.Boolean({ description: "Allow picking several options" })),
				}),
				{ minItems: 1 },
			),
		}),
		async execute(_toolCallId, params: { questions: Question[] }, _signal, _onUpdate, ctx) {
			const answers = await ask(ctx, params.questions);
			return { content: [{ type: "text", text: answers }], details: {} };
		},
	});
}

async function ask(ctx: ExtensionToolContext, questions: Question[]): Promise<string> {
	if (ctx.mode !== "tui") return "Not in interactive mode: ask in plain text.";

	const result = await ctx.ui.custom<string[] | undefined>((tui, theme, keybindings, done) => {
		const choices = questions.map((q) => [...(q.options ?? []), OTHER]);
		const picked = questions.map(() => new Set<number>());
		const typed = questions.map(() => "");
		let current = 0;
		let index = 0;
		let editing = false;
		let cached: string[] | undefined;
		let cachedWidth: number;

		const input = new Input({ placeholder: "Type your answer", prompt: theme.fg("dim", "❯ ") });
		input.onSubmit = (value) => {
			typed[current] = value;
			editing = false;
			advance();
		};
		input.onEscape = () => {
			// A question without options has no list to fall back to; esc cancels the call.
			if (choices[current]!.length === 1) {
				done(undefined);
				return;
			}
			editing = false;
			invalidate();
			tui.requestRender();
		};

		const invalidate = () => {
			cached = undefined;
			input.invalidate();
		};
		// A question without options skips the list and answers in the input right away.
		const enterEditing = () => {
			editing = true;
			input.setValue(typed[current] ?? "");
			input.focused = true;
		};
		// Where the cursor was left on each question, so going back returns to that spot.
		const visited = questions.map(() => 0);
		const show = (i: number) => {
			visited[current] = index;
			current = i;
			index = visited[i] ?? 0;
			if (choices[i]!.length === 1) enterEditing();
			else editing = false;
			invalidate();
			tui.requestRender();
		};
		const advance = () => {
			if (current + 1 < questions.length) show(current + 1);
			else done(questions.map((q, i) => typed[i] || [...(picked[i] ?? [])].sort().map((k) => choices[i]?.[k] ?? "").join(", ")));
		};
		const back = () => {
			if (current === 0) return;
			editing = false;
			show(current - 1);
		};
		if (choices[0]!.length === 1) enterEditing();

		return {
			get focused() {
				return editing;
			},
			set focused(value: boolean) {
				if (editing) input.focused = value;
			},
			render(width: number) {
				if (cached && cachedWidth === width) return cached;
				// Re-render on resize: pi only requests a render, it does not invalidate.
				const q = questions[current]!;
				const list = choices[current]!;
				// Horizontal lines above and below, like the input line's borders.
				const rule = theme.fg("borderMuted", "─".repeat(width));
				const lines = [rule, ...wrapTextWithAnsi(theme.fg("text", q.question), width), ""];
				if (list.length === 1) {
					// No options: the input takes the list's place, at the full width.
					lines.push(...input.render(width));
					lines.push(rule);
					cachedWidth = width;
					return (cached = lines);
				}
				// A window of WINDOW options around the cursor; pi clips a taller component at the bottom.
				const first = Math.max(0, Math.min(index - Math.floor(WINDOW / 2), list.length - WINDOW));
				if (first > 0) lines.push(theme.fg("dim", "  …"));
				list.slice(first, first + WINDOW).forEach((choice, offset) => {
					const i = first + offset;
					if (editing && choice === OTHER) {
						lines.push(...input.render(width - 2).map((line) => "  " + line));
						return;
					}
					const cursor = i === index ? theme.fg("customMessageLabel", "❯ ") : "  ";
					const mark = q.multi ? (picked[current]!.has(i) ? theme.fg("customMessageLabel", "● ") : "○ ") : "";
					const color = i === index ? "text" : "muted";
					lines.push(truncateToWidth(cursor + mark + theme.fg(color, choice), width));
				});
				if (first + WINDOW < list.length) lines.push(theme.fg("dim", "  …"));
				lines.push(rule);
				cachedWidth = width;
				return (cached = lines);
			},
			handleInput(data: string) {
				if (editing) {
					input.handleInput(data);
					invalidate();
					tui.requestRender();
					return;
				}
				const n = choices[current]!.length;
				if (keybindings.matches(data, "tui.editor.cursorLeft")) back();
				else if (keybindings.matches(data, "tui.select.up")) index = (index - 1 + n) % n;
				else if (keybindings.matches(data, "tui.select.down")) index = (index + 1) % n;
				else if (questions[current]!.multi && data === " ") {
					const set = picked[current]!;
					if (choices[current]![index] !== OTHER) {
						if (set.has(index)) set.delete(index);
						else set.add(index);
					}
				} else if (keybindings.matches(data, "tui.select.confirm")) {
					if (choices[current]![index] === OTHER) {
						editing = true;
						input.setValue(typed[current] ?? "");
						input.focused = true;
					} else {
						picked[current]!.add(index);
						advance();
					}
				} else if (keybindings.matches(data, "tui.select.cancel")) {
					done(undefined);
					return;
				} else return;
				invalidate();
				tui.requestRender();
			},
			invalidate,
		};
	}, { blocked: { kind: "question", message: questions.map((q) => q.question).join(" / ") } });

	if (!result) return "The user cancelled the questions.";
	return questions.map((q, i) => `${q.question}\n→ ${result[i] || "(no answer)"}`).join("\n");
}
