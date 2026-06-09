import { describe, it, expect, beforeEach } from "vitest";
import { useAppStore } from "../../src/stores/appStore";

describe("appStore interactions", () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState());
  });

  describe("toggleSearch / toggleReplace interaction", () => {
    it("toggleSearch opens search and closes replace", () => {
      useAppStore.getState().toggleReplace();
      expect(useAppStore.getState().isReplaceOpen).toBe(true);
      expect(useAppStore.getState().isSearchOpen).toBe(true);

      useAppStore.getState().toggleSearch();
      expect(useAppStore.getState().isSearchOpen).toBe(false);
      expect(useAppStore.getState().isReplaceOpen).toBe(false);
    });

    it("toggleReplace opens search when search is closed", () => {
      expect(useAppStore.getState().isSearchOpen).toBe(false);
      useAppStore.getState().toggleReplace();
      expect(useAppStore.getState().isSearchOpen).toBe(true);
      expect(useAppStore.getState().isReplaceOpen).toBe(true);
    });

    it("toggleReplace toggles replace without closing search", () => {
      useAppStore.getState().toggleSearch();
      expect(useAppStore.getState().isSearchOpen).toBe(true);

      useAppStore.getState().toggleReplace();
      expect(useAppStore.getState().isSearchOpen).toBe(true);
      expect(useAppStore.getState().isReplaceOpen).toBe(true);

      useAppStore.getState().toggleReplace();
      expect(useAppStore.getState().isReplaceOpen).toBe(false);
      expect(useAppStore.getState().isSearchOpen).toBe(true);
    });

    it("opening search after replace was open closes replace", () => {
      useAppStore.getState().toggleReplace();
      expect(useAppStore.getState().isReplaceOpen).toBe(true);

      useAppStore.getState().toggleSearch();
      expect(useAppStore.getState().isSearchOpen).toBe(false);
      expect(useAppStore.getState().isReplaceOpen).toBe(false);
    });
  });

  describe("toggleWordCount", () => {
    it("toggles word count visibility", () => {
      expect(useAppStore.getState().isWordCountVisible).toBe(false);
      useAppStore.getState().toggleWordCount();
      expect(useAppStore.getState().isWordCountVisible).toBe(true);
      useAppStore.getState().toggleWordCount();
      expect(useAppStore.getState().isWordCountVisible).toBe(false);
    });
  });

  describe("setFilePath edge cases", () => {
    it("extracts filename from nested path", () => {
      useAppStore.getState().setFilePath("/Users/test/docs/deep/notes.md");
      expect(useAppStore.getState().fileName).toBe("notes.md");
    });

    it("handles path ending in slash", () => {
      useAppStore.getState().setFilePath("/Users/test/");
      expect(useAppStore.getState().fileName).toBe("Untitled");
    });

    it("handles single filename without path", () => {
      useAppStore.getState().setFilePath("file.txt");
      expect(useAppStore.getState().fileName).toBe("file.txt");
    });

    it("handles path with spaces", () => {
      useAppStore.getState().setFilePath("/Users/test/my notes.md");
      expect(useAppStore.getState().fileName).toBe("my notes.md");
    });
  });

  describe("setContent and markClean interaction", () => {
    it("setContent after markClean re-dirties the state", () => {
      useAppStore.getState().setContent("first");
      useAppStore.getState().markClean();
      expect(useAppStore.getState().isDirty).toBe(false);

      useAppStore.getState().setContent("second");
      expect(useAppStore.getState().isDirty).toBe(true);
      expect(useAppStore.getState().content).toBe("second");
    });

    it("resetFile clears dirty even after multiple edits", () => {
      useAppStore.getState().setContent("a");
      useAppStore.getState().setContent("b");
      useAppStore.getState().setContent("c");
      expect(useAppStore.getState().isDirty).toBe(true);

      useAppStore.getState().resetFile();
      expect(useAppStore.getState().isDirty).toBe(false);
      expect(useAppStore.getState().content).toBe("");
    });
  });

  describe("resetFile does not affect unrelated state", () => {
    it("preserves isPinned and theme after reset", () => {
      useAppStore.getState().togglePin();
      useAppStore.getState().setTheme("dark");
      useAppStore.getState().setContent("hello");
      useAppStore.getState().setFilePath("/test.md");

      useAppStore.getState().resetFile();

      expect(useAppStore.getState().isPinned).toBe(true);
      expect(useAppStore.getState().theme).toBe("dark");
      expect(useAppStore.getState().content).toBe("");
      expect(useAppStore.getState().filePath).toBeNull();
    });

    it("preserves isOutlineOpen after reset", () => {
      useAppStore.getState().toggleOutline();
      useAppStore.getState().setContent("content");
      useAppStore.getState().resetFile();

      expect(useAppStore.getState().isOutlineOpen).toBe(true);
    });
  });
});
