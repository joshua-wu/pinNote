import { create } from "zustand";

type Theme = "system" | "light" | "dark";

interface AppState {
  filePath: string | null;
  fileName: string;
  content: string;
  isDirty: boolean;
  isPinned: boolean;
  isOutlineOpen: boolean;
  theme: Theme;
  isSearchOpen: boolean;
  isReplaceOpen: boolean;
  isWordCountVisible: boolean;

  setFilePath: (path: string | null) => void;
  setContent: (content: string) => void;
  markClean: () => void;
  togglePin: () => void;
  toggleOutline: () => void;
  setTheme: (theme: Theme) => void;
  toggleSearch: () => void;
  toggleReplace: () => void;
  toggleWordCount: () => void;
  resetFile: () => void;
}

export const useAppStore = create<AppState>()((set) => ({
  filePath: null,
  fileName: "Untitled",
  content: "",
  isDirty: false,
  isPinned: false,
  isOutlineOpen: false,
  theme: "system" as Theme,
  isSearchOpen: false,
  isReplaceOpen: false,
  isWordCountVisible: false,

  setFilePath: (filePath) =>
    set({
      filePath,
      fileName: filePath ? filePath.split("/").pop() || "Untitled" : "Untitled",
    }),

  setContent: (content) => set({ content, isDirty: true }),

  markClean: () => set({ isDirty: false }),

  togglePin: () => set((s) => ({ isPinned: !s.isPinned })),

  toggleOutline: () => set((s) => ({ isOutlineOpen: !s.isOutlineOpen })),

  setTheme: (theme) => set({ theme }),

  toggleSearch: () =>
    set((s) => ({
      isSearchOpen: !s.isSearchOpen,
      isReplaceOpen: false,
    })),

  toggleReplace: () =>
    set((s) => ({
      isSearchOpen: true,
      isReplaceOpen: !s.isReplaceOpen,
    })),

  toggleWordCount: () =>
    set((s) => ({ isWordCountVisible: !s.isWordCountVisible })),

  resetFile: () =>
    set({
      filePath: null,
      fileName: "Untitled",
      content: "",
      isDirty: false,
    }),
}));
