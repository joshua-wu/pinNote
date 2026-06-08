# 1 - pinNote v1: Initial Implementation

**Date:** 2026-06-08
**Branch:** `feat/pinnote-v1` merged to `master`

## Summary

Built pinNote from scratch — a minimal macOS-only note-taking desktop app with always-on-top capability, WYSIWYG Markdown editing, and crash-proof data durability.

## Tech Stack

- **Framework:** Tauri v2 (Rust backend + WebView frontend)
- **Frontend:** React 18 + TypeScript
- **Editor:** TipTap (ProseMirror-based WYSIWYG) with `tiptap-markdown`
- **State:** Zustand
- **Styling:** Tailwind CSS v4 with dark mode
- **Testing:** Vitest + Testing Library (28 tests, 6 test files)

## Features Implemented

### Core
- **WYSIWYG Markdown Editor** — H1-H6, bold, italic, strikethrough, code, lists, task lists, blockquotes, code blocks with syntax highlighting, links, images
- **Always-on-Top Pin** — Titlebar button + Cmd+Shift+T toggle, visual feedback (filled/outline pin icon)
- **File Operations** — New (Cmd+N), Open (Cmd+O), Save (Cmd+S), Save As (Cmd+Shift+S) with native macOS file dialogs

### Data Durability (Three-Layer)
- **L1: localStorage** (~1ms) — Survives renderer crashes
- **L2: WAL with fsync** (~5-20ms) — Survives app crashes
- **L3: Debounced file save** (3s) — Atomic write via tmp+rename
- **Startup recovery** picks newest source across all three layers

### UI Components
- **Custom Titlebar** — Draggable, pin button, dirty indicator, filename, outline toggle
- **Outline Panel** — Toggleable right-side panel showing H1-H6 hierarchy, click-to-scroll
- **Search & Replace** — Floating bar with case-sensitive toggle, match count, replace/replace-all
- **Word Count Overlay** — Words, characters, reading time; auto-dismisses after 5s
- **Theme System** — System preference sync + manual override (Cmd+Shift+D)

### Platform Integration
- **macOS Menu Bar** — pinNote, File, Edit, Format, View menus with all keyboard shortcuts
- **Window State Persistence** — Position, size, outline state saved to `~/.pinnote/window-state.json`
- **Config Persistence** — Theme and pin state saved to `~/.pinnote/config.json`

## Architecture

```
Frontend (WebView)              Backend (Rust)
├── App.tsx (root wiring)       ├── commands/file.rs (read/write)
├── components/                 ├── commands/window.rs (pin, state)
│   ├── Titlebar.tsx            ├── commands/wal.rs (crash recovery)
│   ├── Editor.tsx              ├── config.rs (app config)
│   ├── OutlinePanel.tsx        └── lib.rs (menu + command registry)
│   ├── SearchBar.tsx
│   └── WordCount.tsx
├── hooks/
│   ├── useAutoSave.ts
│   ├── useFileOperations.ts
│   ├── useKeyboardShortcuts.ts
│   └── useTheme.ts
├── stores/appStore.ts
└── lib/tauriCommands.ts
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Cmd+N | New file |
| Cmd+O | Open file |
| Cmd+S | Save |
| Cmd+Shift+S | Save As |
| Cmd+Shift+T | Toggle pin |
| Cmd+Shift+O | Toggle outline |
| Cmd+Shift+D | Toggle theme |
| Cmd+Shift+W | Toggle word count |
| Cmd+F | Search |
| Cmd+Shift+F | Search & Replace |

## Test Coverage

- 6 test files, 28 tests, all passing
- Store tests (9), Tauri command wrapper tests (9), component tests (10)

## Commits (19 total)

1. `4cea710` docs: add pinNote design spec and implementation plan
2. `458485f` feat: scaffold Tauri v2 + React + TipTap project
3. `970a0a0` feat: add Zustand store for app state management
4. `743926f` feat: add Rust file read/write commands with atomic save
5. `ff2f88d` feat: add window management commands
6. `3a48f1d` feat: add WAL crash recovery with fsync
7. `b62f9a0` feat: add typed Tauri command wrappers
8. `7e2d41f` feat: add custom titlebar with pin and outline toggle
9. `76c5784` feat: add TipTap WYSIWYG Markdown editor
10. `fc38000` feat: add theme system with macOS system preference sync
11. `ee7605a` feat: add global keyboard shortcuts
12. `8ffd28d` feat: add three-layer auto-save with crash recovery
13. `2d76f6a` feat: add outline panel with heading navigation
14. `ef8232a` feat: add floating word count overlay
15. `c8441b2` feat: add floating search and replace bar
16. `a999ba4` feat: add file operations hook
17. `dbd3719` feat: wire all components and hooks in App.tsx
18. `620a4f9` feat: add macOS menu bar, startup recovery, window state
19. `2076b9f` chore: update Cargo.lock and add .omc to gitignore
