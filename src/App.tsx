import { useState, useCallback, useEffect } from "react";
import { EditorView } from "@codemirror/view";
import { listen } from "@tauri-apps/api/event";
import { Titlebar } from "./components/Titlebar";
import { Editor } from "./components/Editor";
import { OutlinePanel } from "./components/OutlinePanel";
import { SearchBar } from "./components/SearchBar";
import { WordCount } from "./components/WordCount";
import { useAutoSave, recoverContent } from "./hooks/useAutoSave";
import { useFileOperations } from "./hooks/useFileOperations";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useAppStore } from "./stores/appStore";
import {
  loadWindowState,
  saveWindowState,
  setAlwaysOnTop,
  loadAppConfig,
  saveAppConfig,
} from "./lib/tauriCommands";

function App() {
  useAutoSave();
  const [editorView, setEditorView] = useState<EditorView | null>(null);
  const isOutlineOpen = useAppStore((s) => s.isOutlineOpen);
  const opacity = useAppStore((s) => s.opacity);

  const { handleNew, handleOpen, handleSave, handleSaveAs } =
    useFileOperations();

  useKeyboardShortcuts({
    onNew: handleNew,
    onOpen: handleOpen,
    onSave: handleSave,
    onSaveAs: handleSaveAs,
  });

  useEffect(() => {
    (async () => {
      const config = await loadAppConfig().catch(() => ({
        theme: null,
        is_pinned: null,
        font_size: null,
        line_spacing: null,
        opacity: null,
      }));
      if (config.is_pinned) {
        useAppStore.getState().togglePin();
        await setAlwaysOnTop(true).catch(() => {});
      }
      if (config.font_size) {
        useAppStore.getState().setFontSize(config.font_size);
      }
      if (config.line_spacing) {
        useAppStore.getState().setLineSpacing(config.line_spacing);
      }
      if (config.opacity) {
        useAppStore.getState().setOpacity(config.opacity);
      }

      const windowState = await loadWindowState().catch(() => null);
      if (windowState) {
        useAppStore.setState({ isOutlineOpen: windowState.is_outline_open });
      }

      const recovery = await recoverContent();
      if (recovery.source !== "none" && recovery.content) {
        useAppStore.getState().setContent(recovery.content);
        useAppStore.getState().markClean();
      }
    })();
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      const { isOutlineOpen } = useAppStore.getState();
      saveWindowState({
        x: window.screenX,
        y: window.screenY,
        width: window.innerWidth,
        height: window.innerHeight,
        is_outline_open: isOutlineOpen,
      }).catch(() => {});
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  useEffect(() => {
    const persistConfig = () => {
      const s = useAppStore.getState();
      saveAppConfig({
        theme: null,
        is_pinned: s.isPinned,
        font_size: s.fontSize,
        line_spacing: s.lineSpacing,
        opacity: s.opacity,
      }).catch(() => {});
    };

    const unlisten = listen<string>("menu-event", (event) => {
      const store = useAppStore.getState();
      switch (event.payload) {
        case "new":
          handleNew();
          break;
        case "open":
          handleOpen();
          break;
        case "save":
          handleSave();
          break;
        case "save_as":
          handleSaveAs();
          break;
        case "quit":
          window.close();
          break;
        case "find":
          store.toggleSearch();
          break;
        case "replace":
          store.toggleReplace();
          break;
        case "always_on_top": {
          const willBePinned = !store.isPinned;
          store.togglePin();
          setAlwaysOnTop(willBePinned).catch(() => {});
          persistConfig();
          break;
        }
        case "outline":
          store.toggleOutline();
          break;
        case "word_count":
          store.toggleWordCount();
          break;
        case "toggle_theme": {
          const next = store.theme === "dark" ? "light" : store.theme === "light" ? "system" : "dark";
          store.setTheme(next as "system" | "light" | "dark");
          break;
        }
        case "font_small":
          store.setFontSize(13);
          persistConfig();
          break;
        case "font_medium":
          store.setFontSize(14);
          persistConfig();
          break;
        case "font_large":
          store.setFontSize(16);
          persistConfig();
          break;
        case "font_xlarge":
          store.setFontSize(18);
          persistConfig();
          break;
        case "spacing_compact":
          store.setLineSpacing(1.3);
          persistConfig();
          break;
        case "spacing_normal":
          store.setLineSpacing(1.5);
          persistConfig();
          break;
        case "spacing_relaxed":
          store.setLineSpacing(1.8);
          persistConfig();
          break;
        case "opacity_100":
          store.setOpacity(100);
          persistConfig();
          break;
        case "opacity_90":
          store.setOpacity(90);
          persistConfig();
          break;
        case "opacity_80":
          store.setOpacity(80);
          persistConfig();
          break;
        case "opacity_70":
          store.setOpacity(70);
          persistConfig();
          break;
      }
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, [handleNew, handleOpen, handleSave, handleSaveAs]);

  const onViewReady = useCallback((view: EditorView) => {
    setEditorView(view);
  }, []);

  return (
    <div
      className="h-screen w-screen flex flex-col rounded-lg overflow-hidden relative"
      style={{
        opacity: opacity / 100,
        background: "linear-gradient(135deg, #FFF9C4 0%, #FFE082 100%)",
        color: "var(--note-text)",
      }}
    >
      <Titlebar />
      <div className="flex flex-1 overflow-hidden relative">
        <div className="flex-1 overflow-hidden flex flex-col relative">
          <SearchBar editorView={editorView} />
          <Editor onViewReady={onViewReady} />
        </div>
        {isOutlineOpen && <OutlinePanel />}
      </div>
      <WordCount />
      <div className="note-fold-corner" />
    </div>
  );
}

export default App;
