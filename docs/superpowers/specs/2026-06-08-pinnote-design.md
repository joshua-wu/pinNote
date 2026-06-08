# pinNote — Design Spec

## Overview

pinNote is a minimal macOS-only note-taking app with always-on-top capability, WYSIWYG Markdown editing, and crash-proof data durability. Built with Tauri v2 (Rust + WebView).

## Target Platform

- macOS only
- Distributed as a `.dmg` or direct `.app` bundle

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Tauri v2 |
| Backend | Rust (std::fs, Tauri commands) |
| Frontend | React + TypeScript |
| Editor | TipTap (ProseMirror-based WYSIWYG) |
| State | Zustand |
| Styling | Tailwind CSS |

## Architecture

```
┌─────────────────────┐     ┌──────────────────────┐
│   Frontend (WebView) │     │   Backend (Rust)      │
│                     │     │                      │
│  React + TypeScript │◄───►│  Tauri Commands:     │
│  TipTap Editor      │ IPC │  • read_file()       │
│  Keyboard Shortcuts │     │  • save_file()       │
│  Theme (system-sync)│     │  • set_always_on_top()│
│                     │     │  • window_state()    │
│  State: Zustand     │     │  • wal_append()      │
│  Styles: Tailwind   │     │  • wal_recover()     │
└─────────────────────┘     └──────────────────────┘
```

Frontend communicates with Rust backend via Tauri's type-safe IPC command system. All file I/O and window management is handled in Rust. Editor state lives in the frontend (Zustand store).

## Window Layout

```
┌──────────────────────────────────────┬──┐
│  📌  pinNote - notes.md             │▦ │
├──────────────────────────────────────┤  │
│                                      │  │
│         TipTap WYSIWYG Editor        │  │
│                                      │  │
│  (full window, no toolbars,          │  │
│   no status bar, no panels)          │  │
│                                      │  │
└──────────────────────────────────────┴──┘
```

- No status bar, no toolbars, no panels by default
- Only the 📌 pin button (left of titlebar) and ▦ outline toggle (right edge) are visible
- All features accessible via keyboard shortcuts
- Default window size: 480×640, centered
- Window position and size remembered across sessions (stored in `~/.pinnote/window-state.json`)

## Features

### 1. Always-on-Top (Pin)

- **Titlebar button**: 📌 icon in titlebar, click to toggle. Filled = pinned.
- **Menu**: View → Always on Top
- **Shortcut**: Cmd+Shift+T
- **Visual feedback**: Pin icon changes from outline (unpinned) to filled (pinned).
- **Persistence**: Pin state remembered across sessions.

### 2. WYSIWYG Markdown Editor

Uses TipTap with Markdown extensions for true WYSIWYG editing — user types Markdown syntax and it renders inline immediately.

**Supported elements:**

- Headings (H1–H6)
- Bold, Italic, Strikethrough, Inline code
- Ordered and unordered lists
- Task lists (interactive checkboxes)
- Blockquotes
- Code blocks with syntax highlighting
- Horizontal rules
- Links (auto-detect URLs)
- Images (paste / drag-drop)

**Rich text paste:**

- Paste from browsers → converts HTML to Markdown nodes
- Paste from Word / Google Docs → preserves formatting
- Paste plain text → inserts as-is
- Paste images → saves to `~/.pinnote/images/<hash>.png`, inserts as image node with absolute path. When saving to .md, image paths are converted to relative paths alongside the .md file if possible.
- Cmd+Shift+V → force paste as plain text

### 3. Outline Panel

A toggleable right-side panel that displays the document's heading structure.

- **Toggle button**: ▦ icon at right edge of titlebar area
- **Shortcut**: Cmd+Shift+O
- **Content**: Auto-generated from H1–H6 headings, nested indentation reflects hierarchy
- **Navigation**: Click a heading to scroll the editor to that section
- **Active highlight**: The heading nearest to the current cursor/scroll position is highlighted
- **Live update**: Outline updates in real-time as headings are added/removed/edited
- **Animation**: Smooth slide-in/out (~200ms), editor area resizes to accommodate
- **Default state**: Hidden. Remembers open/closed state across sessions.

```
Outline visible:
┌────────────────────────────┬──┬─────────┐
│  📌  pinNote - notes.md   │▦ │ Outline  │
├────────────────────────────┤  ├─────────┤
│                            │  │ # Title  │
│  Editor content...         │  │ ## Sec 1 │
│                            │  │ ## Sec 2 │
│                            │  │   ### Sub│
└────────────────────────────┴──┴─────────┘
```

### 4. File Handling

Single-file mode — one file open at a time.

| Operation | Behavior |
|-----------|----------|
| New (Cmd+N) | Clear editor, reset to untitled. Prompt save if unsaved changes. |
| Open (Cmd+O) | Native file dialog with filters: .md, .txt, all files. |
| Save (Cmd+S) | Overwrite if file path exists. Trigger Save As if untitled. |
| Save As (Cmd+Shift+S) | Native save dialog. User picks .md or .txt. |
| Unsaved indicator | Titlebar shows "●" dot before filename when unsaved changes exist. |

**Save format:**

- `.md` → serialize TipTap content to Markdown source
- `.txt` → serialize TipTap content to plain text (no Markdown syntax)

### 5. Three-Layer Data Durability

Every keystroke is protected against data loss, even in crash scenarios.

```
User types keystroke
       │
       ▼
┌─────────────────────────────┐
│  L1: localStorage (sync)    │  ~1ms   Survives: renderer crash
│  Key: "pinnote:content"     │
│  Stores: content + timestamp│
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│  L2: WAL via Tauri IPC      │  ~5-20ms  Survives: app crash
│  Rust appends to .wal file  │
│  Uses fsync for OS crashes  │
│  Location: ~/.pinnote/wal/  │
└──────────────┬──────────────┘
               │ debounced 3s
               ▼
┌─────────────────────────────┐
│  L3: Full file save         │  3s delay  Survives: everything
│  Atomic write (tmp + rename)│
│  To: user's chosen .md/.txt │
└─────────────────────────────┘
```

**Recovery on startup:**

1. Compare three sources by embedded timestamp: WAL journal → localStorage → last saved file
2. Use the source with the most recent timestamp
3. If recovered from WAL/localStorage (crash detected), show brief "Recovered unsaved changes" toast

**Guarantees:**

- App crash → 0 data loss (localStorage + WAL)
- OS crash / power loss → at most ~1 keystroke lost (fsync on WAL)

### 6. Theme

- Follows macOS system preference by default (light/dark)
- Manual override via Cmd+Shift+D
- Theme preference persisted in `~/.pinnote/config.json`
- Tailwind `dark:` variants for all UI elements

### 7. Search & Replace

- **Search**: Cmd+F — minimal floating search bar at top of editor
- **Search & Replace**: Cmd+Shift+F — search bar expands to include replace field
- **Features**: case-sensitive toggle, match count indicator
- Dismiss with Escape

### 8. Word Count

- **Toggle**: Cmd+Shift+W
- **Display**: Small floating overlay in bottom-right corner
- **Content**: Words, characters, reading time
- **Auto-dismiss**: Disappears after 5 seconds or on next keystroke

## Keyboard Shortcuts

### File Operations

| Shortcut | Action |
|----------|--------|
| Cmd+N | New file |
| Cmd+O | Open file |
| Cmd+S | Save |
| Cmd+Shift+S | Save as |

### Formatting

| Shortcut | Action |
|----------|--------|
| Cmd+B | Bold |
| Cmd+I | Italic |
| Cmd+E | Inline code |
| Cmd+Shift+X | Strikethrough |

### App Controls

| Shortcut | Action |
|----------|--------|
| Cmd+Shift+T | Toggle always-on-top |
| Cmd+Shift+D | Toggle dark/light theme |
| Cmd+Shift+W | Toggle word count overlay |
| Cmd+Shift+O | Toggle outline panel |

### Editing

| Shortcut | Action |
|----------|--------|
| Cmd+F | Search |
| Cmd+Shift+F | Search & Replace |
| Cmd+Z | Undo |
| Cmd+Shift+Z | Redo |
| Cmd+Shift+V | Paste as plain text |

## Data Storage

All app configuration and recovery data stored in `~/.pinnote/`:

```
~/.pinnote/
├── config.json          # theme preference, pin state
├── window-state.json    # window position, size, outline panel state
└── wal/                 # write-ahead log for crash recovery
    └── <session-id>.wal
```

## Menu Bar Structure

```
pinNote
├── About pinNote
├── Preferences (Cmd+,) — reserved for future use
├── Quit (Cmd+Q)

File
├── New (Cmd+N)
├── Open (Cmd+O)
├── Save (Cmd+S)
├── Save As (Cmd+Shift+S)

Edit
├── Undo (Cmd+Z)
├── Redo (Cmd+Shift+Z)
├── Cut (Cmd+X)
├── Copy (Cmd+C)
├── Paste (Cmd+V)
├── Paste as Plain Text (Cmd+Shift+V)
├── Find (Cmd+F)
├── Find and Replace (Cmd+Shift+F)

Format
├── Bold (Cmd+B)
├── Italic (Cmd+I)
├── Code (Cmd+E)
├── Strikethrough (Cmd+Shift+X)

View
├── Always on Top (Cmd+Shift+T)
├── Outline (Cmd+Shift+O)
├── Word Count (Cmd+Shift+W)
├── Toggle Theme (Cmd+Shift+D)
```

## Non-Goals (Explicitly Out of Scope)

- Multi-tab / multi-file management
- Cloud sync
- Collaboration / sharing
- Plugin system
- Sidebar file browser
- Export to PDF/HTML
- Spell check (rely on macOS system spell check)
- Version history
