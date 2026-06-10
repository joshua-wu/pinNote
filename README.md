<p align="center">
  <img src="assets/icon.png" width="128" height="128" alt="pinNote icon">
</p>

<h1 align="center">pinNote</h1>

<p align="center">
  A minimal, always-on-top sticky note app for macOS with Typora-like live markdown preview.<br>
  Built with <b>Tauri v2</b> + <b>React</b> + <b>CodeMirror 6</b>.
</p>

<p align="center">
  <a href="https://github.com/joshua-wu/pinNote/releases/latest">Download DMG</a>
</p>

<p align="center">
  <img src="assets/screenshot.png" width="480" alt="pinNote screenshot">
</p>

## Features

- **Typora-style live preview** — Markdown renders inline as you type. Only the element under your cursor shows raw syntax; everything else is rendered in real-time.
- **Always-on-top** — Pin the note above all windows with a single click.
- **Emacs keybindings** — Full Emacs movement and editing shortcuts (Ctrl+N/P/F/B/A/E/K/U).
- **Fenced code blocks** — Syntax-highlighted code with background shading.
- **LaTeX math** — Inline `$...$` and display `$$...$$` rendered via KaTeX.
- **Outline panel** — Navigate headings with Cmd+Shift+O.
- **Search & Replace** — Cmd+F / Cmd+Shift+F with case-sensitive and regex modes.
- **Crash recovery** — Three-layer WAL system: auto-save, content journaling, and window state persistence.
- **Transparent window** — Adjustable opacity (60%–100%) from the View menu.
- **Native macOS menu** — Full File/Edit/Format/View menu with keyboard accelerators.

## Screenshots

*Warm sticky-note aesthetic with live markdown rendering.*

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Cmd+N | New file |
| Cmd+O | Open file |
| Cmd+S | Save |
| Cmd+Shift+S | Save As |
| Cmd+F | Find |
| Cmd+Shift+F | Find & Replace |
| Cmd+Shift+O | Toggle outline |
| Cmd+Shift+T | Toggle always-on-top |
| Cmd+Shift+D | Cycle theme |
| Cmd+Shift+W | Word count |
| Ctrl+N/P/F/B | Emacs: down/up/right/left |
| Ctrl+A/E | Emacs: line start/end |
| Ctrl+K | Emacs: kill to end of line |
| Ctrl+U | Kill to beginning of line |
| Ctrl+V | Emacs: page down |

## Tech Stack

- **Frontend:** React 18, TypeScript, CodeMirror 6, Zustand, KaTeX
- **Backend:** Tauri v2 (Rust), tauri-plugin-dialog, tauri-plugin-global-shortcut
- **Build:** Vite, Vitest (103 tests)

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Run tests
npm test

# Build for production
npm run tauri build
```

### Prerequisites

- Node.js 18+
- Rust toolchain (rustup)
- macOS 12+ (Apple Silicon or Intel)

## Building a DMG

```bash
npm run tauri build
# Output: src-tauri/target/release/bundle/dmg/pinNote_0.1.0_aarch64.dmg
```

## License

MIT
