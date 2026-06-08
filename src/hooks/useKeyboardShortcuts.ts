import { useEffect } from "react";
import { useAppStore } from "../stores/appStore";
import { setAlwaysOnTop } from "../lib/tauriCommands";

interface ShortcutHandlers {
  onNew: () => void;
  onOpen: () => void;
  onSave: () => void;
  onSaveAs: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const togglePin = useAppStore((s) => s.togglePin);
  const toggleOutline = useAppStore((s) => s.toggleOutline);
  const toggleSearch = useAppStore((s) => s.toggleSearch);
  const toggleReplace = useAppStore((s) => s.toggleReplace);
  const toggleWordCount = useAppStore((s) => s.toggleWordCount);
  const theme = useAppStore((s) => s.theme);
  const setTheme = useAppStore((s) => s.setTheme);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      const shift = e.shiftKey;

      if (!meta) return;

      if (shift) {
        switch (e.key.toUpperCase()) {
          case "T": {
            e.preventDefault();
            const isPinned = !useAppStore.getState().isPinned;
            togglePin();
            setAlwaysOnTop(isPinned).catch(console.error);
            break;
          }
          case "O":
            e.preventDefault();
            toggleOutline();
            break;
          case "D": {
            e.preventDefault();
            const nextTheme =
              theme === "dark"
                ? "light"
                : theme === "light"
                  ? "system"
                  : "dark";
            setTheme(nextTheme as "system" | "light" | "dark");
            break;
          }
          case "W":
            e.preventDefault();
            toggleWordCount();
            break;
          case "S":
            e.preventDefault();
            handlers.onSaveAs();
            break;
          case "F":
            e.preventDefault();
            toggleReplace();
            break;
        }
      } else {
        switch (e.key.toUpperCase()) {
          case "N":
            e.preventDefault();
            handlers.onNew();
            break;
          case "O":
            e.preventDefault();
            handlers.onOpen();
            break;
          case "S":
            e.preventDefault();
            handlers.onSave();
            break;
          case "F":
            e.preventDefault();
            toggleSearch();
            break;
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    handlers,
    togglePin,
    toggleOutline,
    toggleSearch,
    toggleReplace,
    toggleWordCount,
    theme,
    setTheme,
  ]);
}
