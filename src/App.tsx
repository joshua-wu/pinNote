import { useState, useCallback, useEffect } from "react";
import type { Editor as TipTapEditor } from "@tiptap/react";
import { listen } from "@tauri-apps/api/event";
import { Titlebar } from "./components/Titlebar";
import { Editor } from "./components/Editor";
import { OutlinePanel } from "./components/OutlinePanel";
import { SearchBar } from "./components/SearchBar";
import { WordCount } from "./components/WordCount";
import { useTheme } from "./hooks/useTheme";
import { useAutoSave, recoverContent } from "./hooks/useAutoSave";
import { useFileOperations } from "./hooks/useFileOperations";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useAppStore } from "./stores/appStore";
import {
  loadWindowState,
  saveWindowState,
  setAlwaysOnTop,
  loadAppConfig,
} from "./lib/tauriCommands";

function App() {
  useTheme();
  useAutoSave();
  const [editor, setEditor] = useState<TipTapEditor | null>(null);
  const isOutlineOpen = useAppStore((s) => s.isOutlineOpen);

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
      }));
      if (config.is_pinned) {
        useAppStore.getState().togglePin();
        await setAlwaysOnTop(true).catch(() => {});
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
    const unlisten = listen<string>("menu-event", (event) => {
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
      }
    });
    return () => {
      unlisten.then((fn) => fn());
    };
  }, [handleNew, handleOpen, handleSave, handleSaveAs]);

  const onEditorReady = useCallback((ed: TipTapEditor) => {
    setEditor(ed);
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-white dark:bg-[var(--bt-bg-primary)] text-gray-900 dark:text-[var(--bt-text-normal)]">
      <Titlebar />
      <div className="flex flex-1 overflow-hidden relative">
        <div className="flex-1 overflow-hidden flex flex-col relative">
          <SearchBar editor={editor} />
          <Editor onEditorReady={onEditorReady} />
        </div>
        {isOutlineOpen && <OutlinePanel />}
      </div>
      <WordCount />
    </div>
  );
}

export default App;
