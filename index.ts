import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { PIDIDDLE_COMMAND, pididdleCommand } from "./command.ts";

export { PIDIDDLE_COMMAND, pididdleCommand, type PididdleCommand } from "./command.ts";
export type { PididdleConfig } from "./types.ts";

/**
 * Pi package entry point. Pi calls this factory once per session.
 */
export default function activate(pi: ExtensionAPI): void {
  pi.registerCommand(PIDIDDLE_COMMAND, pididdleCommand);
}
