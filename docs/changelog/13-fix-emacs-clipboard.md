# 13 - Fix Emacs Keybindings & Cmd+C/V Clipboard

**Date:** 2026-06-10

## Bug 1: Ctrl+N Intercepted as "New File"

### Symptom
Pressing Ctrl+N created a new file instead of moving the cursor to the next line (Emacs binding).

### Root Cause
`useKeyboardShortcuts.ts` used `e.metaKey || e.ctrlKey` to detect modifier keys. On macOS, Ctrl is reserved for Emacs bindings while Cmd is for app shortcuts.

### Fix
Changed to check only `e.metaKey` (Cmd), so Ctrl+N/P/F/B/A/E etc. pass through to the Emacs plugin.

## Bug 2: Cmd+C / Cmd+V Not Working

### Symptom
Cmd+C (copy) and Cmd+V (paste) had no effect in the editor.

### Root Cause
Tauri's menu defined Cut/Copy/Paste/Undo/Redo as custom `MenuItem::with_id` with keyboard accelerators. Tauri intercepted the shortcut at the native level and emitted a `menu-event`, but the frontend had NO handler for "copy"/"paste"/"cut" events. The keyboard event was consumed before reaching the webview.

### Fix
Replaced custom `MenuItem::with_id` for clipboard operations with `PredefinedMenuItem` (`.copy()`, `.cut()`, `.paste()`, `.undo()`, `.redo()`, `.select_all()`). These trigger native macOS edit commands directly without routing through the event system.

## New Feature: Ctrl+U (Kill to Line Beginning)

Added Emacs `Ctrl+U` keybinding that deletes text from cursor position to the beginning of the current line.

## Tests Added

5 new tests verifying Emacs keybinding compatibility:
- Ctrl+N does NOT trigger onNew
- Ctrl+O does NOT trigger onOpen
- Ctrl+S does NOT trigger onSave
- Ctrl+F does NOT trigger toggleSearch
- Cmd+N still triggers onNew (positive control)

## Files Changed

- `src-tauri/src/lib.rs` — PredefinedMenuItem for clipboard operations
- `src/hooks/useKeyboardShortcuts.ts` — metaKey only (no ctrlKey)
- `src/components/Editor.tsx` — Ctrl+U keybinding
- `tests/hooks/useKeyboardShortcuts.test.tsx` — 5 new Emacs compatibility tests
