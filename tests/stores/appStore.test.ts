import { describe, it, expect, beforeEach } from "vitest";
import { useAppStore } from "../../src/stores/appStore";

describe("appStore", () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState());
  });

  it("initializes with default state", () => {
    const state = useAppStore.getState();
    expect(state.filePath).toBeNull();
    expect(state.fileName).toBe("Untitled");
    expect(state.isDirty).toBe(false);
    expect(state.isPinned).toBe(false);
    expect(state.isOutlineOpen).toBe(false);
    expect(state.theme).toBe("system");
    expect(state.content).toBe("");
  });

  it("setFilePath updates filePath and fileName", () => {
    useAppStore.getState().setFilePath("/Users/test/notes.md");
    const state = useAppStore.getState();
    expect(state.filePath).toBe("/Users/test/notes.md");
    expect(state.fileName).toBe("notes.md");
  });

  it("setFilePath with null resets to Untitled", () => {
    useAppStore.getState().setFilePath("/Users/test/notes.md");
    useAppStore.getState().setFilePath(null);
    expect(useAppStore.getState().fileName).toBe("Untitled");
  });

  it("setContent marks dirty", () => {
    useAppStore.getState().setContent("hello");
    const state = useAppStore.getState();
    expect(state.content).toBe("hello");
    expect(state.isDirty).toBe(true);
  });

  it("markClean resets dirty flag", () => {
    useAppStore.getState().setContent("hello");
    useAppStore.getState().markClean();
    expect(useAppStore.getState().isDirty).toBe(false);
  });

  it("togglePin flips isPinned", () => {
    useAppStore.getState().togglePin();
    expect(useAppStore.getState().isPinned).toBe(true);
    useAppStore.getState().togglePin();
    expect(useAppStore.getState().isPinned).toBe(false);
  });

  it("toggleOutline flips isOutlineOpen", () => {
    useAppStore.getState().toggleOutline();
    expect(useAppStore.getState().isOutlineOpen).toBe(true);
    useAppStore.getState().toggleOutline();
    expect(useAppStore.getState().isOutlineOpen).toBe(false);
  });

  it("setTheme cycles through values", () => {
    useAppStore.getState().setTheme("dark");
    expect(useAppStore.getState().theme).toBe("dark");
    useAppStore.getState().setTheme("light");
    expect(useAppStore.getState().theme).toBe("light");
    useAppStore.getState().setTheme("system");
    expect(useAppStore.getState().theme).toBe("system");
  });

  it("resetFile clears content, filePath, and dirty", () => {
    useAppStore.getState().setContent("hello");
    useAppStore.getState().setFilePath("/test.md");
    useAppStore.getState().resetFile();
    const state = useAppStore.getState();
    expect(state.content).toBe("");
    expect(state.filePath).toBeNull();
    expect(state.fileName).toBe("Untitled");
    expect(state.isDirty).toBe(false);
  });
});
