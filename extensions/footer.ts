/**
 * Footer in the style of freehand's: `model · level` on the left, `context ━━━━━  19%`
 * on the right. No shortcut hint.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";

// The fill takes customMessageLabel: the theme role that holds the accent color of highlighted text.
// Cells the bar gets by terminal width (freehand's "wide" bar).
function barWidth(columns: number): number {
	if (columns < 72) return 0;
	if (columns < 90) return 16;
	if (columns < 100) return 24;
	if (columns < 140) return 40;
	return 48;
}

// How many of n cells are filled at pct: the edge rounds to a whole cell, and any use at all shows one.
function filled(pct: number, n: number): number {
	if (pct < 0.5) return 0;
	const ke = (pct / 100) * n;
	return Math.min(n, Math.max(1, ke - Math.floor(ke) >= 0.5 ? Math.ceil(ke) : Math.floor(ke)));
}

// The fill past this percent of the context window runs red: past it the model is measurably
// past its sharp stretch (Lost in the Middle, NoLiMa, Context Rot), and the user should compact.
const DEGRADES_AT = 30;

const RENDER_ON = [
	"session_compact",
	"model_select",
	"thinking_level_select",
	"message_end",
	"turn_end",
	"tool_execution_end",
] as const;

export default function (pi: ExtensionAPI) {
	pi.on("session_start", async (_event, ctx) => {
		ctx.ui.setFooter((tui, theme, footerData) => {
			const unsub = [footerData.onBranchChange(() => tui.requestRender())];
			const rerender = () => tui.requestRender();
			for (const name of RENDER_ON) (pi.on as (n: typeof name, h: () => void) => void)(name, rerender);

			return {
				dispose: () => unsub.forEach((u) => u()),
				invalidate() {},
				render(width: number): string[] {
					const left = theme.fg("dim", `  ${ctx.model?.id ?? "no model"} · ${ctx.thinkingLevel ?? "off"}`);

					const percent = ctx.getContextUsage()?.percent;
					let right = "";
					if (percent != null) {
						const n = barWidth(width);
						const k = filled(percent, n);
						// Only the cells above the threshold mark run red; the filled stretch below stays accent.
						const red = percent >= DEGRADES_AT ? Math.max(0, k - filled(DEGRADES_AT, n)) : 0;
						right =
							(n ? theme.fg("dim", "context ") : "") +
							(k - red ? theme.fg("customMessageLabel", "━".repeat(k - red)) : "") +
							(red ? theme.fg("error", "━".repeat(red)) : "") +
							(k < n ? theme.fg("borderMuted", "━".repeat(n - k)) : "") +
							theme.fg("dim", `${n ? " " : "  "}${String(Math.round(percent)).padStart(3)}%  `);
					}

					const pad = " ".repeat(Math.max(1, width - visibleWidth(left) - visibleWidth(right)));
					return [truncateToWidth(left + pad + right, width)];
				},
			};
		});
	});
}
