import { describe, it, expect, vi, beforeEach } from "vitest";
import { useAppStore } from "../../src/stores/appStore";

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
  save: vi.fn(),
  ask: vi.fn(() => Promise.resolve(false)),
}));

vi.mock("../../src/lib/tauriCommands", () => ({
  readFile: vi.fn(() => Promise.resolve("")),
  saveFile: vi.fn(() => Promise.resolve()),
  walClear: vi.fn(() => Promise.resolve()),
  setAlwaysOnTop: vi.fn(() => Promise.resolve()),
  loadWindowState: vi.fn(() => Promise.resolve(null)),
  saveWindowState: vi.fn(() => Promise.resolve()),
  loadAppConfig: vi.fn(() => Promise.resolve({})),
  saveAppConfig: vi.fn(() => Promise.resolve()),
}));

describe("Menu event store actions", () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState());
  });

  describe("File menu", () => {
    it("resetFile clears state for new file", () => {
      useAppStore.getState().setContent("existing content");
      useAppStore.getState().setFilePath("/path/to/file.md");

      useAppStore.getState().resetFile();

      expect(useAppStore.getState().content).toBe("");
      expect(useAppStore.getState().filePath).toBeNull();
      expect(useAppStore.getState().fileName).toBe("Untitled");
      expect(useAppStore.getState().isDirty).toBe(false);
    });
  });

  describe("View menu", () => {
    it("find toggles search panel", () => {
      expect(useAppStore.getState().isSearchOpen).toBe(false);
      useAppStore.getState().toggleSearch();
      expect(useAppStore.getState().isSearchOpen).toBe(true);
      useAppStore.getState().toggleSearch();
      expect(useAppStore.getState().isSearchOpen).toBe(false);
    });

    it("replace toggles replace panel", () => {
      expect(useAppStore.getState().isReplaceOpen).toBe(false);
      useAppStore.getState().toggleReplace();
      expect(useAppStore.getState().isReplaceOpen).toBe(true);
      expect(useAppStore.getState().isSearchOpen).toBe(true);
    });

    it("always_on_top toggles pin state", () => {
      expect(useAppStore.getState().isPinned).toBe(false);
      useAppStore.getState().togglePin();
      expect(useAppStore.getState().isPinned).toBe(true);
      useAppStore.getState().togglePin();
      expect(useAppStore.getState().isPinned).toBe(false);
    });

    it("outline toggles outline panel", () => {
      expect(useAppStore.getState().isOutlineOpen).toBe(false);
      useAppStore.getState().toggleOutline();
      expect(useAppStore.getState().isOutlineOpen).toBe(true);
      useAppStore.getState().toggleOutline();
      expect(useAppStore.getState().isOutlineOpen).toBe(false);
    });

    it("word_count toggles word count visibility", () => {
      expect(useAppStore.getState().isWordCountVisible).toBe(false);
      useAppStore.getState().toggleWordCount();
      expect(useAppStore.getState().isWordCountVisible).toBe(true);
    });

    it("toggle_theme cycles through themes", () => {
      expect(useAppStore.getState().theme).toBe("light");
      useAppStore.getState().setTheme("dark");
      expect(useAppStore.getState().theme).toBe("dark");
      useAppStore.getState().setTheme("system");
      expect(useAppStore.getState().theme).toBe("system");
    });
  });

  describe("View menu - font/spacing/opacity", () => {
    it("font_small sets fontSize to 13", () => {
      useAppStore.getState().setFontSize(13);
      expect(useAppStore.getState().fontSize).toBe(13);
    });

    it("font_medium sets fontSize to 14", () => {
      useAppStore.getState().setFontSize(14);
      expect(useAppStore.getState().fontSize).toBe(14);
    });

    it("font_large sets fontSize to 16", () => {
      useAppStore.getState().setFontSize(16);
      expect(useAppStore.getState().fontSize).toBe(16);
    });

    it("font_xlarge sets fontSize to 18", () => {
      useAppStore.getState().setFontSize(18);
      expect(useAppStore.getState().fontSize).toBe(18);
    });

    it("spacing_compact sets lineSpacing to 1.3", () => {
      useAppStore.getState().setLineSpacing(1.3);
      expect(useAppStore.getState().lineSpacing).toBe(1.3);
    });

    it("spacing_normal sets lineSpacing to 1.5", () => {
      useAppStore.getState().setLineSpacing(1.5);
      expect(useAppStore.getState().lineSpacing).toBe(1.5);
    });

    it("spacing_relaxed sets lineSpacing to 1.8", () => {
      useAppStore.getState().setLineSpacing(1.8);
      expect(useAppStore.getState().lineSpacing).toBe(1.8);
    });

    it("opacity_100 sets opacity to 100", () => {
      useAppStore.getState().setOpacity(100);
      expect(useAppStore.getState().opacity).toBe(100);
    });

    it("opacity_90 sets opacity to 90", () => {
      useAppStore.getState().setOpacity(90);
      expect(useAppStore.getState().opacity).toBe(90);
    });

    it("opacity_80 sets opacity to 80", () => {
      useAppStore.getState().setOpacity(80);
      expect(useAppStore.getState().opacity).toBe(80);
    });

    it("opacity_70 sets opacity to 70", () => {
      useAppStore.getState().setOpacity(70);
      expect(useAppStore.getState().opacity).toBe(70);
    });
  });
});
