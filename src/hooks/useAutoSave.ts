import { useEffect, useRef, useCallback } from "react";
import { useAppStore } from "../stores/appStore";
import { walAppend, walRecover, walClear, saveFile } from "../lib/tauriCommands";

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

  const persistToFile = useCallback(async (content: string, filePath: string | null) => {
    if (!filePath) return;
    try {
      await saveFile(filePath, content);
      lastSavedRef.current = content;
      useAppStore.getState().markClean();
      await walClear().catch(() => {});
      lsClear();
    } catch {
      // file save failed — WAL and localStorage still have the data
    }
  }, []);

  const handleContentChange = useCallback((content: string) => {
    const now = Date.now();

    // L1: localStorage (sync, ~1ms)
    lsWrite(content);

    // L2: WAL via Tauri IPC (~5-20ms)
    walAppend(content, now).catch(() => {});

    // L3: Debounced file save (3s)
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      const filePath = useAppStore.getState().filePath;
      persistToFile(content, filePath);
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
      return { content: walEntry.content, source: "wal" };
    }
    return { content: lsEntry.content, source: "localStorage" };
  }

  if (walEntry) {
    return { content: walEntry.content, source: "wal" };
  }

  return { content: lsEntry!.content, source: "localStorage" };
}
