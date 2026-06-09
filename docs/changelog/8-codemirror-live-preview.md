# 8 - Replace TipTap with CodeMirror 6 + Live Preview Mode

**Date:** 2026-06-09

## Summary

Replace TipTap WYSIWYG editor with CodeMirror 6, implementing an Emacs org-mode style raw markdown editor with Typora-like hybrid rendering (live preview).

## Motivation

- TipTap hides markdown markers, losing the "source editing" experience
- User wants to see raw markdown with rich syntax highlighting
- Typora-like behavior: cursor line shows raw markdown, other lines render output
- Eliminates lossy HTML round-trip (markdown → marked → HTML → TipTap → turndown → markdown)

## Changes

### Core Architecture Change

**Before:** disk (markdown) → `marked` → HTML store → TipTap → HTML → `turndown` → disk  
**After:** disk (markdown) → markdown store → CodeMirror 6 → markdown → disk

### New Files

- `src/lib/livePreview.ts` — CM6 ViewPlugin for Typora-like hybrid rendering

### Modified Files

- `src/components/Editor.tsx` — Full rewrite: CM6 with Blue Topaz colors + live preview plugin
- `src/components/SearchBar.tsx` — Rewritten for CM6 search API (`@codemirror/search`)
- `src/components/OutlinePanel.tsx` — Reactive store subscription with debounced heading parse
- `src/components/WordCount.tsx` — Strip markdown syntax instead of HTML tags
- `src/hooks/useAutoSave.ts` — Simplified: no HTML conversion, raw markdown persistence
- `src/hooks/useFileOperations.ts` — Direct markdown I/O (no markdownToHtml/htmlToMarkdown)
- `src/lib/markdown.ts` — Reduced to legacy helper only
- `src/stores/appStore.ts` — Default theme set to "dark"
- `src/styles/editor.css` — Live preview rendered element styles
- `src/styles/index.css` — Removed hljs rules (CM6 handles highlighting)
- `src/App.tsx` — Updated for CM6 EditorView interface
- `package.json` — Removed TipTap/marked/lowlight deps, added CM6 packages

### Color Scheme (matching user screenshot)

- H1: bright blue (#3a8fff)
- H2: green (#4caf7c)
- H3: teal (#2bb5a0)
- H4: gray (#8a8a8a)
- H5: teal (#2bb5a0)
- H6: purple (#9c7cdb)
- Bold: orange (#e67e22)
- Italic: cyan (#56c8d8)
- Code: amber (#e6a855)
- Links: blue (#3a8fff)
- List bullets: teal (#2bb5a0)

### Live Preview Features

- Headings: hide `#` markers, show styled text
- Bold/Italic/Strikethrough: hide `**`/`*`/`~~` markers, render styled
- Inline code: hide backticks, show with background
- Links: hide `[](url)` syntax, show clickable styled text
- Lists: replace `- ` with bullet `•` widget
- Checkboxes: replace `- [ ]`/`- [x]` with ☐/☑ widget
- Blockquotes: hide `>`, show with left border

### Active Line Behavior

When cursor is on a line, raw markdown is shown. Moving away from a line triggers rendered display.

## Testing

- All 77 tests passing
- TypeScript compiles with zero errors
- Vite + Tauri build succeeds
- Tests updated for new store subscription pattern and markdown content mocks

## Removed Dependencies

- `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-*`
- `@tiptap/pm`, `lowlight`, `marked`

## Added Dependencies

- `@codemirror/view`, `@codemirror/state`, `@codemirror/language`
- `@codemirror/lang-markdown`, `@codemirror/language-data`
- `@codemirror/search`, `@codemirror/commands`, `@lezer/highlight`
