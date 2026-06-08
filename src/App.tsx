import { useState, useCallback } from "react";
import type { Editor as TipTapEditor } from "@tiptap/react";
import { Titlebar } from "./components/Titlebar";
import { Editor } from "./components/Editor";
import { OutlinePanel } from "./components/OutlinePanel";
import { SearchBar } from "./components/SearchBar";
import { WordCount } from "./components/WordCount";
import { useTheme } from "./hooks/useTheme";
import { useAutoSave } from "./hooks/useAutoSave";
import { useFileOperations } from "./hooks/useFileOperations";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useAppStore } from "./stores/appStore";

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

  const onEditorReady = useCallback((ed: TipTapEditor) => {
    setEditor(ed);
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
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
