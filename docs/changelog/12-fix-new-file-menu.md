# 12 - Fix New File & Missing Menu Event Handlers

**Date:** 2026-06-10

## Bug: "New File" Not Working

### Symptom
Clicking File > New or pressing Cmd+N did nothing visible — the editor content was not cleared.

### Root Cause
`setContent()` in `appStore.ts` unconditionally set `isDirty: true` even when the new content was identical to the current content.

After `resetFile()` atomically set `content: ""` + `isDirty: false`, the Editor subscription dispatched the empty string to CodeMirror. CodeMirror's `updateListener` then called `setContent("")` again — which re-set `isDirty: true`. On the next "New" attempt, `isDirty` was already `true`, triggering `window.confirm()` (which may not work reliably in Tauri v2 webview), blocking execution.

### Fix
- `setContent` now no-ops when content hasn't actually changed (compares `s.content === content`)
- Replaced `window.confirm()` with Tauri's native `ask()` dialog from `@tauri-apps/plugin-dialog`

## Missing Menu Event Handlers

Several menu items defined in Rust (`lib.rs`) emitted events that were not handled in the frontend `App.tsx` listener:

| Menu ID | Action Added |
|---------|-------------|
| `find` | `toggleSearch()` |
| `replace` | `toggleReplace()` |
| `always_on_top` | `togglePin()` + `setAlwaysOnTop()` |
| `outline` | `toggleOutline()` |
| `word_count` | `toggleWordCount()` |
| `toggle_theme` | cycle light → system → dark |

## Files Changed

- `src/stores/appStore.ts` — `setContent` no-op guard
- `src/hooks/useFileOperations.ts` — `ask()` instead of `window.confirm()`
- `src/App.tsx` — Added 6 missing menu event handlers
- `tests/hooks/useFileOperations.test.ts` — 3 tests for setContent/resetFile interaction
- `tests/hooks/useMenuEvents.test.ts` — 18 tests for all menu-triggered store actions
