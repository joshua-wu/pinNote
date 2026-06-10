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
  fontSize: number;
  lineSpacing: number;
  opacity: number;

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
  setFontSize: (size: number) => void;
  setLineSpacing: (spacing: number) => void;
  setOpacity: (opacity: number) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  filePath: null,
  fileName: "Untitled",
  content: "",
  isDirty: false,
  isPinned: false,
  isOutlineOpen: false,
  theme: "light" as Theme,
  isSearchOpen: false,
  isReplaceOpen: false,
  isWordCountVisible: false,
  fontSize: 14,
  lineSpacing: 1.5,
  opacity: 100,

  setFilePath: (filePath) =>
    set({
      filePath,
      fileName: filePath ? filePath.split("/").pop() || "Untitled" : "Untitled",
    }),

  setContent: (content) =>
    set((s) => (s.content === content ? {} : { content, isDirty: true })),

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

  setFontSize: (fontSize) => set({ fontSize }),

  setLineSpacing: (lineSpacing) => set({ lineSpacing }),

  setOpacity: (opacity) => set({ opacity }),
}));
