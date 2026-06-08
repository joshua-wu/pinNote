import { useCallback } from "react";
import { open, save } from "@tauri-apps/plugin-dialog";
import { useAppStore } from "../stores/appStore";
import { readFile, saveFile, walClear } from "../lib/tauriCommands";
import { markdownToHtml, htmlToMarkdown } from "../lib/markdown";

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
      const markdown = htmlToMarkdown(content);
      await saveFile(selected, markdown);
      useAppStore.getState().setFilePath(selected);
      useAppStore.getState().markClean();
      await walClear().catch(() => {});
    }
  }, []);

  const handleSave = useCallback(async () => {
    const { filePath, content } = useAppStore.getState();
    if (filePath) {
      const markdown = htmlToMarkdown(content);
      await saveFile(filePath, markdown);
      useAppStore.getState().markClean();
      await walClear().catch(() => {});
    } else {
      await handleSaveAs();
    }
  }, [handleSaveAs]);

  const handleNew = useCallback(async () => {
    const { isDirty } = useAppStore.getState();
    if (isDirty) {
      const shouldSave = window.confirm(
        "You have unsaved changes. Save before creating a new file?",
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
      const markdown = await readFile(path as string);
      const html = markdownToHtml(markdown);
      useAppStore.getState().setFilePath(path as string);
      useAppStore.getState().setContent(html);
      useAppStore.getState().markClean();
    }
  }, []);

  return { handleNew, handleOpen, handleSave, handleSaveAs };
}
