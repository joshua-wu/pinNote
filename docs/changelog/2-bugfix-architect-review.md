# 2 - Bugfix: Architect Review Corrections

**Date:** 2026-06-09

## Summary

Fixed 7 correctness bugs identified during architect review of pinNote v1, plus 1 edge-case bug found during re-review, and a deslop cleanup pass.

## Bugs Fixed

### Bug 1 (CRITICAL): One-way editor binding
- **File:** `src/components/Editor.tsx`
- **Problem:** TipTap editor pushed changes to Zustand store via `onUpdate` but never read content back. File open and crash recovery set store content that the editor never displayed.
- **Fix:** Added `useEffect` with `useAppStore.subscribe` to sync store-to-editor. Uses `isInternalUpdate` ref flag to prevent feedback loop.

### Bug 2 (HIGH): Pin button not calling Tauri
- **File:** `src/components/Titlebar.tsx`
- **Problem:** Pin button only toggled Zustand state (`togglePin()`), never called `setAlwaysOnTop()` Tauri command.
- **Fix:** Added `handleTogglePin` that computes `willBePinned = !isPinned`, calls both `togglePin()` and `setAlwaysOnTop(willBePinned)`.

### Bug 3 (HIGH): Outline heading navigation broken
- **File:** `src/components/OutlinePanel.tsx`
- **Problem:** `scrollToHeading` used `document.getElementById(id)` but TipTap doesn't add `id` attributes to headings. Always returned null.
- **Fix:** Changed to query `.ProseMirror h{level}` elements by `textContent` match.

### Bug 4 (MEDIUM): ReplaceAll corrupts HTML
- **File:** `src/components/SearchBar.tsx`
- **Problem:** `handleReplaceAll` operated on `editor.getHTML()` with regex, corrupting HTML tags when query matched inside tags.
- **Fix:** Replaced with ProseMirror-safe approach: walks `doc.descendants`, collects text match positions, applies replacements in reverse order via transactions.

### Bug 5 (MEDIUM): Replace ignores case sensitivity
- **File:** `src/components/SearchBar.tsx`
- **Problem:** `handleReplace` always used `.toLowerCase()` regardless of `caseSensitive` state.
- **Fix:** Conditional comparison: exact match when case-sensitive, `.toLowerCase()` when case-insensitive.

### Bug 6 (MEDIUM): Stale filePath in auto-save
- **File:** `src/hooks/useAutoSave.ts`
- **Problem:** `filePath` was read when debounce timer started but `setTimeout` fired 3s later with stale value (fails if user did Save As in between).
- **Fix:** Moved `useAppStore.getState().filePath` inside the `setTimeout` callback.

### Bug 7 (LOW): Rust panics on error
- **Files:** `src-tauri/src/config.rs`, `src-tauri/src/commands/wal.rs`, `src-tauri/src/commands/window.rs`
- **Problem:** `.expect()` calls caused panics on filesystem errors.
- **Fix:** `config_dir()`, `ensure_config_dir()`, `save_config()` now return `Result<_, String>` with error propagation via `?`.

### Bug 8 (Edge case): Empty replacement crashes replaceAll
- **File:** `src/components/SearchBar.tsx`
- **Problem:** `schema.text("")` throws because ProseMirror prohibits empty text nodes.
- **Fix:** Guard with conditional: use `tr.delete(from, to)` when replacement is empty.

## Deslop Cleanup

- Removed dead `id` field from `HeadingItem` interface and slug generation logic in `OutlinePanel.tsx` (became dead code after Bug 3 fix).

## Additional Changes

- Updated `tsconfig.json`: `moduleResolution` from `"Node"` to `"bundler"` to fix TS5107 deprecation warning.
- Added `setAlwaysOnTop` mock and assertion in `Titlebar.test.tsx`.

## Verification

- 28/28 vitest tests passing
- Rust `cargo check` clean
- Architect review: APPROVED
