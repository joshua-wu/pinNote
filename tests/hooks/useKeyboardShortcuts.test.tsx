import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";

const {
  mockTogglePin,
  mockToggleOutline,
  mockToggleSearch,
  mockToggleReplace,
  mockToggleWordCount,
  mockSetTheme,
  mockSetAlwaysOnTop,
  mockThemeRef,
} = vi.hoisted(() => {
  const mockThemeRef = { current: "system" };
  return {
    mockTogglePin: vi.fn(),
    mockToggleOutline: vi.fn(),
    mockToggleSearch: vi.fn(),
    mockToggleReplace: vi.fn(),
    mockToggleWordCount: vi.fn(),
    mockSetTheme: vi.fn(),
    mockSetAlwaysOnTop: vi.fn(() => Promise.resolve()),
    mockThemeRef,
  };
});

vi.mock("../../src/lib/tauriCommands", () => ({
  setAlwaysOnTop: (...args: unknown[]) => mockSetAlwaysOnTop(...(args as [])),
}));

vi.mock("../../src/stores/appStore", () => {
  const state = {
    togglePin: mockTogglePin,
    toggleOutline: mockToggleOutline,
    toggleSearch: mockToggleSearch,
    toggleReplace: mockToggleReplace,
    toggleWordCount: mockToggleWordCount,
    get theme() { return mockThemeRef.current; },
    setTheme: mockSetTheme,
    isPinned: false,
  };
  const useAppStore = Object.assign(
    (selector: (s: typeof state) => unknown) => selector(state),
    { getState: () => ({ isPinned: false }) },
  );
  return { useAppStore };
});

import { useKeyboardShortcuts } from "../../src/hooks/useKeyboardShortcuts";

function fireKey(key: string, meta = true, shift = false) {
  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      metaKey: meta,
      ctrlKey: false,
      shiftKey: shift,
      bubbles: true,
    }),
  );
}

function fireCtrlKey(key: string) {
  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      metaKey: false,
      ctrlKey: true,
      shiftKey: false,
      bubbles: true,
    }),
  );
}

describe("useKeyboardShortcuts", () => {
  const handlers = {
    onNew: vi.fn(),
    onOpen: vi.fn(),
    onSave: vi.fn(),
    onSaveAs: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockThemeRef.current = "system";
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("Cmd+N calls onNew", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("N");
    expect(handlers.onNew).toHaveBeenCalledOnce();
  });

  it("Cmd+O calls onOpen", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("O");
    expect(handlers.onOpen).toHaveBeenCalledOnce();
  });

  it("Cmd+S calls onSave", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("S");
    expect(handlers.onSave).toHaveBeenCalledOnce();
  });

  it("Cmd+F calls toggleSearch", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("F");
    expect(mockToggleSearch).toHaveBeenCalledOnce();
  });

  it("Cmd+Shift+S calls onSaveAs", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("S", true, true);
    expect(handlers.onSaveAs).toHaveBeenCalledOnce();
  });

  it("Cmd+Shift+T calls togglePin and setAlwaysOnTop", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("T", true, true);
    expect(mockTogglePin).toHaveBeenCalledOnce();
    expect(mockSetAlwaysOnTop).toHaveBeenCalledOnce();
  });

  it("Cmd+Shift+O calls toggleOutline", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("O", true, true);
    expect(mockToggleOutline).toHaveBeenCalledOnce();
  });

  it("Cmd+Shift+D calls setTheme", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("D", true, true);
    expect(mockSetTheme).toHaveBeenCalledOnce();
  });

  it("Cmd+Shift+D cycles theme: system -> dark", () => {
    mockThemeRef.current = "system";
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("D", true, true);
    expect(mockSetTheme).toHaveBeenCalledWith("dark");
  });

  it("Cmd+Shift+D cycles theme: dark -> light", () => {
    mockThemeRef.current = "dark";
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("D", true, true);
    expect(mockSetTheme).toHaveBeenCalledWith("light");
  });

  it("Cmd+Shift+D cycles theme: light -> system", () => {
    mockThemeRef.current = "light";
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("D", true, true);
    expect(mockSetTheme).toHaveBeenCalledWith("system");
  });

  it("Cmd+Shift+W calls toggleWordCount", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("W", true, true);
    expect(mockToggleWordCount).toHaveBeenCalledOnce();
  });

  it("Cmd+Shift+F calls toggleReplace", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("F", true, true);
    expect(mockToggleReplace).toHaveBeenCalledOnce();
  });

  it("ignores keys without meta/ctrl", () => {
    renderHook(() => useKeyboardShortcuts(handlers));
    fireKey("N", false);
    expect(handlers.onNew).not.toHaveBeenCalled();
  });

  it("cleans up event listener on unmount", () => {
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderHook(() => useKeyboardShortcuts(handlers));
    unmount();
    expect(removeSpy).toHaveBeenCalledWith("keydown", expect.any(Function));
  });

  describe("Emacs keybinding compatibility (Ctrl keys must not trigger app shortcuts)", () => {
    it("Ctrl+N does NOT trigger onNew (reserved for Emacs next-line)", () => {
      renderHook(() => useKeyboardShortcuts(handlers));
      fireCtrlKey("n");
      expect(handlers.onNew).not.toHaveBeenCalled();
    });

    it("Ctrl+O does NOT trigger onOpen (reserved for Emacs open-line)", () => {
      renderHook(() => useKeyboardShortcuts(handlers));
      fireCtrlKey("o");
      expect(handlers.onOpen).not.toHaveBeenCalled();
    });

    it("Ctrl+S does NOT trigger onSave (reserved for Emacs isearch)", () => {
      renderHook(() => useKeyboardShortcuts(handlers));
      fireCtrlKey("s");
      expect(handlers.onSave).not.toHaveBeenCalled();
    });

    it("Ctrl+F does NOT trigger toggleSearch (reserved for Emacs forward-char)", () => {
      renderHook(() => useKeyboardShortcuts(handlers));
      fireCtrlKey("f");
      expect(mockToggleSearch).not.toHaveBeenCalled();
    });

    it("Cmd+N still triggers onNew", () => {
      renderHook(() => useKeyboardShortcuts(handlers));
      fireKey("N");
      expect(handlers.onNew).toHaveBeenCalledOnce();
    });
  });
});
