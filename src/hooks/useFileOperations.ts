import { useCallback } from "react";
import { open, save, ask } from "@tauri-apps/plugin-dialog";
import { useAppStore } from "../stores/appStore";
import { readFile, saveFile, walClear } from "../lib/tauriCommands";

export function useFileOperations() {
  const handleSaveAs = useCallback(async () => {
    const selected = await save({
      filters: [
        { name: "Markdown", extensions: ["md"] },
        { name: "Text", extensions: ["txt"] },
      ],
    });
    if (selected) {
      const { content } = useAppStore.getState();
      await saveFile(selected, content);
      useAppStore.getState().setFilePath(selected);
      useAppStore.getState().markClean();
      await walClear().catch(() => {});
    }
  }, []);

  const handleSave = useCallback(async () => {
    const { filePath, content } = useAppStore.getState();
    if (filePath) {
      await saveFile(filePath, content);
      useAppStore.getState().markClean();
      await walClear().catch(() => {});
    } else {
      await handleSaveAs();
    }
  }, [handleSaveAs]);

  const handleNew = useCallback(async () => {
    const { isDirty } = useAppStore.getState();
    if (isDirty) {
      const shouldSave = await ask(
        "You have unsaved changes. Save before creating a new file?",
        { title: "pinNote", kind: "warning" },
      );
      if (shouldSave) {
        await handleSave();
      }
    }
    useAppStore.getState().resetFile();
  }, [handleSave]);

  const handleOpen = useCallback(async () => {
    const selected = await open({
      multiple: false,
      filters: [
        { name: "Markdown", extensions: ["md"] },
        { name: "Text", extensions: ["txt"] },
        { name: "All Files", extensions: ["*"] },
      ],
    });
    if (selected) {
      const path = typeof selected === "string" ? selected : selected;
      const content = await readFile(path as string);
      useAppStore.getState().setFilePath(path as string);
      useAppStore.getState().setContent(content);
      useAppStore.getState().markClean();
    }
  }, []);

  return { handleNew, handleOpen, handleSave, handleSaveAs };
}
