import { describe, it, expect, vi, beforeEach } from "vitest";
import { useAppStore } from "../../src/stores/appStore";

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
  save: vi.fn(),
  ask: vi.fn(() => Promise.resolve(false)),
}));

vi.mock("../../src/lib/tauriCommands", () => ({
  readFile: vi.fn(() => Promise.resolve("file content")),
  saveFile: vi.fn(() => Promise.resolve()),
  walClear: vi.fn(() => Promise.resolve()),
  setAlwaysOnTop: vi.fn(() => Promise.resolve()),
  loadWindowState: vi.fn(() => Promise.resolve(null)),
  saveWindowState: vi.fn(() => Promise.resolve()),
  loadAppConfig: vi.fn(() => Promise.resolve({})),
  saveAppConfig: vi.fn(() => Promise.resolve()),
}));

describe("setContent no-op on same content", () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState());
  });

  it("does not set isDirty when content is unchanged", () => {
    useAppStore.getState().setContent("hello");
    expect(useAppStore.getState().isDirty).toBe(true);

    useAppStore.getState().markClean();
    expect(useAppStore.getState().isDirty).toBe(false);

    useAppStore.getState().setContent("hello");
    expect(useAppStore.getState().isDirty).toBe(false);
  });

  it("sets isDirty when content actually changes", () => {
    useAppStore.getState().setContent("hello");
    useAppStore.getState().markClean();

    useAppStore.getState().setContent("world");
    expect(useAppStore.getState().isDirty).toBe(true);
    expect(useAppStore.getState().content).toBe("world");
  });

  it("resetFile clears content and isDirty stays false after setContent no-op", () => {
    useAppStore.getState().setContent("some text");
    expect(useAppStore.getState().isDirty).toBe(true);

    useAppStore.getState().resetFile();
    expect(useAppStore.getState().content).toBe("");
    expect(useAppStore.getState().isDirty).toBe(false);
    expect(useAppStore.getState().fileName).toBe("Untitled");
    expect(useAppStore.getState().filePath).toBeNull();

    // Simulates what happens when CodeMirror's updateListener re-calls setContent("")
    useAppStore.getState().setContent("");
    expect(useAppStore.getState().isDirty).toBe(false);
  });
});
