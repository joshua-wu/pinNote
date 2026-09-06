# Changelog

| # | Date | Summary |
|---|------|---------|
| [1](1-pinnote-v1-initial-implementation.md) | 2026-06-08 | pinNote v1: Tauri v2 + React + TipTap WYSIWYG note-taking app with always-on-top, three-layer crash recovery, outline panel, search/replace, macOS menu, and theme system |
| [2](2-bugfix-architect-review.md) | 2026-06-09 | Fix 8 correctness bugs from architect review: editor sync, pin button, outline nav, replaceAll, case sensitivity, auto-save closure, Rust panics, empty replacement |
| [3](3-fix-markdown-input-rules.md) | 2026-06-09 | Fix markdown InputRules: replace incompatible tiptap-markdown v0.9.0 with marked+turndown at I/O boundaries so `## `, `* `, `> ` shortcuts work correctly |
| [4](4-add-comprehensive-tests.md) | 2026-06-09 | Add 76 new tests (28→104 total): markdown conversion, store interactions, keyboard shortcuts, WordCount HTML stripping accuracy |
| [5](5-fix-ux-issues.md) | 2026-06-09 | Fix UX: markdown styling (Tailwind preflight override), window drag permission, traffic light close button, Cmd+Q quit handler |
| [6](6-blue-topaz-theme-and-icon.md) | 2026-06-09 | Add Blue Topaz dark theme (colored headings, Obsidian palette) and custom pin/thumbtack app icon |
| [7](7-ux-polish-highlights-links-layout-transparency.md) | 2026-06-09 | UX polish: code syntax highlighting, Cmd+click links, flickering fix, compact layout with menu options, rounded corners, window transparency |
| [8](8-codemirror-live-preview.md) | 2026-06-09 | Replace TipTap with CodeMirror 6: raw markdown editor with Typora-like live preview, Blue Topaz colors, reactive outline panel |
| [9](9-sticky-note-style.md) | 2026-06-09 | Transform app into classic light yellow sticky note style with pushpin decoration, folded corner, warm brown palette, and simplified titlebar |
| [10](10-ui-polish.md) | 2026-06-09 | UI polish: 📌 emoji pin toggle, bordered inline code, centered pushpin in app icon |
| [11](11-fix-code-rendering.md) | 2026-06-09 | Fix code block rendering: skip live preview inside fenced blocks, tighten inline code box, remove unused pushpin CSS, re-center dock icon |
| [12](12-fix-new-file-menu.md) | 2026-06-10 | Fix "New File" not working (setContent no-op guard), add 6 missing menu event handlers, replace window.confirm with native dialog |
| [13](13-fix-emacs-clipboard.md) | 2026-06-10 | Fix Emacs keybindings (Ctrl+N no longer hijacked) and Cmd+C/V clipboard (PredefinedMenuItem), add Ctrl+U kill-to-line-start |
| [14](14-typora-live-preview.md) | 2026-06-10 | Typora-style granular live preview: render cursor line, only reveal raw syntax for the specific element under cursor |
| [15](15-color-indent-tab.md) | 2026-07-09 | Remove green fonts (warm palette), default Tab and indentation to 4 spaces, extract testable editorConfig module (109 tests) |
| [16](16-editor-color-palette-fix.md) | 2026-09-03 | Restore warm-brown list prose, replace the pink Emacs cursor, strengthen selection visibility, and rebuild the macOS app |
| [17](17-strict-gfm-task-list-rendering.md) | 2026-09-05 | Render task-list checkboxes from strict GFM syntax while preserving invalid and code-block text |
