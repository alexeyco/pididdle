import type { ExtensionCommandContext, RegisteredCommand } from "@earendil-works/pi-coding-agent";

/** What `pi.registerCommand` accepts: a registered command minus the fields Pi fills in itself. */
export type PididdleCommand = Omit<RegisteredCommand, "name" | "sourceInfo">;

export const PIDIDDLE_COMMAND = "pididdle";

/**
 * Placeholder command that proves the extension is loaded; replaced by real behavior later.
 */
export const pididdleCommand: PididdleCommand = {
  description: "Show that pididdle is loaded",
  handler: async (_args: string, ctx: ExtensionCommandContext) => {
    ctx.ui.notify("pididdle is loaded", "info");
  },
};
