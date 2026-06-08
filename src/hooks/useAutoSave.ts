import { useEffect, useRef, useCallback } from "react";
import { useAppStore } from "../stores/appStore";
import { walAppend, walRecover, walClear, saveFile } from "../lib/tauriCommands";
import { htmlToMarkdown, markdownToHtml } from "../lib/markdown";

const LS_KEY = "pinnote:content";
const SAVE_DEBOUNCE_MS = 3000;

interface StoredEntry {
  content: string;
  timestamp: number;
}

function lsWrite(content: string): void {
  const entry: StoredEntry = { content, timestamp: Date.now() };
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(entry));
  } catch {
    // localStorage full or unavailable — L2/L3 still protect data
  }
}

function lsRead(): StoredEntry | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredEntry;
  } catch {
    return null;
  }
}

function lsClear(): void {
  try {
    localStorage.removeItem(LS_KEY);
  } catch {
    // ignore
  }
}

export function useAutoSave() {
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>("");

  const persistToFile = useCallback(async (htmlContent: string, filePath: string | null) => {
    if (!filePath) return;
    try {
      const markdown = htmlToMarkdown(htmlContent);
      await saveFile(filePath, markdown);
      lastSavedRef.current = htmlContent;
      useAppStore.getState().markClean();
      await walClear().catch(() => {});
      lsClear();
    } catch {
      // file save failed — WAL and localStorage still have the data
    }
  }, []);

  const handleContentChange = useCallback((htmlContent: string) => {
    const now = Date.now();

    // L1: localStorage — store markdown for crash recovery
    const markdown = htmlToMarkdown(htmlContent);
    lsWrite(markdown);

    // L2: WAL via Tauri IPC
    walAppend(markdown, now).catch(() => {});

    // L3: Debounced file save (3s)
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      const filePath = useAppStore.getState().filePath;
      persistToFile(htmlContent, filePath);
    }, SAVE_DEBOUNCE_MS);
  }, [persistToFile]);

  useEffect(() => {
    const unsub = useAppStore.subscribe(
      (state, prev) => {
        if (state.content !== prev.content && state.isDirty) {
          handleContentChange(state.content);
        }
      }
    );
    return () => {
      unsub();
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [handleContentChange]);

  return { persistToFile };
}

export async function recoverContent(): Promise<{
  content: string | null;
  source: "wal" | "localStorage" | "none";
}> {
  let walEntry: StoredEntry | null = null;
  try {
    const recovery = await walRecover();
    if (recovery.recovered && recovery.content && recovery.timestamp) {
      walEntry = { content: recovery.content, timestamp: recovery.timestamp };
    }
  } catch {
    // WAL unavailable
  }

  const lsEntry = lsRead();

  if (!walEntry && !lsEntry) {
    return { content: null, source: "none" };
  }

  if (walEntry && lsEntry) {
    if (walEntry.timestamp >= lsEntry.timestamp) {
      return { content: markdownToHtml(walEntry.content), source: "wal" };
    }
    return { content: markdownToHtml(lsEntry.content), source: "localStorage" };
  }

  if (walEntry) {
    return { content: markdownToHtml(walEntry.content), source: "wal" };
  }

  return { content: markdownToHtml(lsEntry!.content), source: "localStorage" };
}
