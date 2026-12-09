import { describe, expect, it, vi } from "vitest";
import activate, { PIDIDDLE_COMMAND } from "../index.ts";

describe("activate", () => {
  it("registers the pididdle command", () => {
    const registerCommand = vi.fn();
    activate({ registerCommand } as unknown as Parameters<typeof activate>[0]);

    expect(registerCommand).toHaveBeenCalledOnce();
    expect(registerCommand).toHaveBeenCalledWith(PIDIDDLE_COMMAND, expect.objectContaining({ handler: expect.any(Function) }));
  });
});
