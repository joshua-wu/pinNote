# 5 — Fix UX Issues: Markdown Styling, Window Drag, Close/Quit

**Date:** 2026-06-09  
**Branch:** `fix/ux-issues`  
**Commit:** `69e85d7`

## Summary

Fixed three critical UX issues reported after the initial build:

1. **Markdown styling not rendering** — headings, lists, blockquotes appeared unstyled
2. **Window not draggable** — missing Tauri permission for `start_dragging`
3. **No close button, Cmd+Q not working** — no way to quit the app

## Root Causes & Fixes

### 1. Markdown Styling

**Root cause:** Tailwind CSS v4 preflight resets all element styles (headings, lists, etc.), and the `@tailwindcss/typography` plugin was not installed. The `prose` class alone does nothing without the plugin.

**Fix:** Added explicit `.tiptap`-scoped CSS rules in `src/styles/editor.css` for all typography elements (h1–h6, ul, ol, blockquote, hr, code, links, strong/em). Dark mode overrides included.

### 2. Window Drag

**Root cause:** Tauri v2 requires explicit capability permissions. The `core:window:allow-start-dragging` permission was missing from `capabilities/default.json`.

**Fix:** Added `core:window:allow-start-dragging` and related window permissions.

### 3. Close Button / Cmd+Q

**Root cause:** Custom titlebar (`decorations: false`) removed native traffic lights. No quit handler existed.

**Fix:**
- Added macOS-style traffic light buttons (red/yellow/green) to `Titlebar.tsx`
- Close button calls `getCurrentWindow().close()`
- Cmd+Q handled in Rust via `.on_menu_event()` calling `app.exit(0)`

## Files Changed

- `src/styles/editor.css` — Complete rewrite with explicit typography styles
- `src/components/Titlebar.tsx` — Added traffic light buttons, close handler
- `src/components/Editor.tsx` — Removed dead `prose dark:prose-invert` classes
- `src-tauri/capabilities/default.json` — Added window permissions
- `src-tauri/src/lib.rs` — Added quit menu event handler

## Verification

- Editor renders headings, lists, blockquotes, code blocks with correct styling
- Window draggable via titlebar
- Red button closes window, Cmd+Q quits app
- All 104 tests pass
