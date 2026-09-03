# 16 - Fix Editor Color Palette and Stale Release Bundle

**Date:** 2026-09-03
**Branch:** `fix/editor-color-palette`

## Summary

Restored the sticky-note editor's intended color hierarchy: list prose now
inherits the primary warm-brown text color, list markers keep their muted-brown
accent, and the Emacs cursor no longer uses the dependency's bright pink. The
selection and active-line surfaces are also more visible on the yellow note.

## Investigation

The reported screenshot and running application came from a stale release
bundle built on 2026-06-10. It predated the non-green source palette merged on
2026-07-09, so it still displayed the old `#2E7D32` list color.

Rebuilding that source alone would not have fully fixed the list behavior. The
July change only swapped the `tags.list` color from green to muted brown.
CodeMirror applies `tags.list` to the complete list-item range, so any color on
that tag recolors the sentence as well as its Markdown marker. The hex swap was
therefore structurally insufficient.

The pink block cursor had a separate cause. `@replit/codemirror-emacs` supplies
a highest-precedence `#ff9696` fat-cursor theme, which the application's normal
`.cm-cursor` rule did not override.

## Changes

### List color scope

- Removed the `tags.list` color from `syntaxColorSpec`, allowing list prose to
  inherit the editor's primary `#4E342E` text color.
- Kept `.cm-bullet-widget` at `#8D6E63`, so rendered list markers remain
  visually distinct without coloring the whole list item.

### Cursor, selection, and active line

- Added shared warm interaction tokens:
  - `--note-cursor: #5D4037`
  - `--note-cursor-text: #FFF9C4`
  - `--note-active-line: rgba(93, 64, 55, 0.06)`
  - `--note-selection: rgba(93, 64, 55, 0.28)`
- Updated the normal CodeMirror caret, cursor, active line, and selection to use
  those tokens. This raises the active-line opacity from `0.03` to `0.06` and
  the selection opacity from `0.2` to `0.28` while keeping the warm palette.
- Added explicit focused and unfocused `.cm-fat-cursor` overrides. The focused
  cursor uses a warm-brown block with light note-colored text; the unfocused
  cursor uses a transparent fill with a warm-brown outline.
- Preserved transparent text for the focused half-height partial fat cursor via
  the dependency's inline `color: transparent` state, preventing text from
  appearing inside that partial cursor.

## TDD and Verification Evidence

### RED

Before the implementation, the new focused regression tests failed for the
intended reasons:

- The list-scope test found the existing colored `tags.list` specification
  instead of an empty result.
- The stylesheet contract tests could not find the warm cursor, selection, and
  active-line tokens or the focused/unfocused Emacs cursor overrides.

### GREEN

- Focused palette tests passed after removing the list-wide style and adding
  the shared tokens and cursor overrides.
- `npm test` passed all **114 frontend tests across 15 test files**.
- `npm run build` passed, including TypeScript compilation and the Vite
  production build.
- `tests/integration/editorCursorPalette.test.ts` mounts a real CodeMirror
  `EditorView` with the actual `emacs()` extension and application CSS. It
  verifies the computed focused background is `#5D4037`, the unfocused cursor
  is transparent with a `#5D4037` outline, and neither state resolves to the
  dependency pink.

## Release Verification

### Completed on the feature branch

- `cargo test --manifest-path src-tauri/Cargo.toml` passed.
- `npm run tauri build` succeeded and produced
  `src-tauri/target/release/bundle/macos/pinNote.app` with timestamp
  **2026-09-03 14:32:19 +0800**.
- The application styles contain no `#2E7D32` definition.

The dependency still embeds its original `#ff9696` cursor declaration, so a
bundle-wide string search for that value is not a valid acceptance check. The
application overrides it at runtime.

### Completed after merge

- On merged `master`, `npm test` passed **191 tests across 25 test files**.
  Vitest also discovered duplicate tests under pre-existing untracked
  `.claude/worktrees` directories; the canonical feature suite remains **114
  tests across 15 test files**.
- `npm run build` passed on merged `master`.
- `cargo test --manifest-path src-tauri/Cargo.toml` passed using the
  CommandLineTools SDK.
- `npm run tauri build` produced the application bundle from merged `master`.
  Its executable timestamp is **2026-09-03 15:02:03 +0800**.
- The stale process with PID `97691` was terminated. PID `99161` started at
  **2026-09-03 15:22:59 +0800** from:
  `/Users/wujian/data/project/pinNote/src-tauri/target/release/bundle/macos/pinNote.app/Contents/MacOS/pinnote`.
- The passing merged suite includes the rendered `EditorView` integration test,
  which resolves the focused and unfocused Emacs cursor styles to the warm
  application palette rather than the dependency pink.

This records the verified local `master` rollout only. It does not claim that
the branch or merge has been pushed to a remote.

## Rollback

No persisted configuration or data migration is involved. Before integration,
revert the implementation and test commits (`00e2aa3` and `0e27138`, newest
first) and all associated documentation commits. This includes the
specification and plan commits (`b5945ba`, `10706d5`, and `829bd64`), the
original changelog commit (`df0abfa`), and this verification-update commit.
After integration, revert the feature merge commit instead so code, tests, and
documentation roll back together. Then rebuild and relaunch the previous
application bundle. Reverting restores the former list and cursor styles, so
the original visual defects will also return.

## Files Changed

- `src/lib/editorConfig.ts`
- `src/components/Editor.tsx`
- `src/styles/index.css`
- `src/styles/editor.css`
- `tests/lib/editorConfig.test.ts`
- `tests/styles/editorPalette.test.ts`
- `tests/integration/editorCursorPalette.test.ts`
