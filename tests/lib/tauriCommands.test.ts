import { describe, it, expect, vi, beforeEach } from "vitest";
import { invoke } from "@tauri-apps/api/core";
import {
  readFile,
  saveFile,
  setAlwaysOnTop,
  walAppend,
  walRecover,
  walClear,
  loadWindowState,
  saveWindowState,
  loadAppConfig,
} from "../../src/lib/tauriCommands";

vi.mock("@tauri-apps/api/core", () => ({
  invoke: vi.fn(),
}));

describe("tauriCommands", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("readFile calls invoke with correct args", async () => {
    vi.mocked(invoke).mockResolvedValue("file content");
    const result = await readFile("/test.md");
    expect(invoke).toHaveBeenCalledWith("read_file", { path: "/test.md" });
    expect(result).toBe("file content");
  });

  it("saveFile calls invoke with path and content", async () => {
    vi.mocked(invoke).mockResolvedValue(undefined);
    await saveFile("/test.md", "# Hello");
    expect(invoke).toHaveBeenCalledWith("save_file", {
      path: "/test.md",
      content: "# Hello",
    });
  });

  it("setAlwaysOnTop calls invoke with pinned flag", async () => {
    vi.mocked(invoke).mockResolvedValue(undefined);
    await setAlwaysOnTop(true);
    expect(invoke).toHaveBeenCalledWith("set_always_on_top", { pinned: true });
  });

  it("walAppend sends content and timestamp", async () => {
    vi.mocked(invoke).mockResolvedValue(undefined);
    await walAppend("content", 12345);
    expect(invoke).toHaveBeenCalledWith("wal_append", {
      content: "content",
      timestamp: 12345,
    });
  });

  it("walRecover returns recovery data", async () => {
    const recovery = { content: "test", timestamp: 100, recovered: true };
    vi.mocked(invoke).mockResolvedValue(recovery);
    const result = await walRecover();
    expect(result).toEqual(recovery);
  });

  it("walClear calls invoke", async () => {
    vi.mocked(invoke).mockResolvedValue(undefined);
    await walClear();
    expect(invoke).toHaveBeenCalledWith("wal_clear");
  });

  it("loadWindowState returns state", async () => {
    const state = { x: 100, y: 200, width: 480, height: 640, is_outline_open: false };
    vi.mocked(invoke).mockResolvedValue(state);
    const result = await loadWindowState();
    expect(result).toEqual(state);
  });

  it("saveWindowState calls invoke with state", async () => {
    const state = { x: 100, y: 200, width: 480, height: 640, is_outline_open: false };
    vi.mocked(invoke).mockResolvedValue(undefined);
    await saveWindowState(state);
    expect(invoke).toHaveBeenCalledWith("save_window_state", { state });
  });

  it("loadAppConfig returns config", async () => {
    const config = { theme: "dark", is_pinned: true };
    vi.mocked(invoke).mockResolvedValue(config);
    const result = await loadAppConfig();
    expect(result).toEqual(config);
  });
});
