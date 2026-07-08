# 15 - Non-Green Palette, 4-Space Indentation & Tab

**Date:** 2026-07-09

## Changes

Three user-requested editor refinements: remove all green fonts, widen
indentation, and default Tab to 4 characters.

### 1. No Green Fonts

The warm sticky-note palette had three green (`#2E7D32`) accents that clashed
with the paper aesthetic. Replaced across both the CodeMirror syntax highlight
and the live-preview CSS:

| Element | Before | After |
|---------|--------|-------|
| `heading2` / `.cm-rendered-h2` | `#2E7D32` (green) | `#B45309` (amber-brown) |
| `string` tag | `#2E7D32` (green) | `#B45309` (amber-brown) |
| `list` tag | `#2E7D32` (green) | `#8D6E63` (muted brown) |
| `.cm-bullet-widget` | `#2E7D32` (green) | `#8D6E63` (muted brown) |
| `.cm-checkbox-checked` | `#2E7D32` (green) | `#00838F` (teal) |

### 2. 4-Space Indentation & Tab

Previously no explicit indent config existed, so CodeMirror used its 2-space
`indentUnit` default — nested lists looked cramped. Added explicit config:

- `EditorState.tabSize` = 4
- `indentUnit` = 4 spaces (`"    "`)

Pressing Tab now inserts 4 spaces and nested list levels are visually distinct.

## Refactor

Extracted the inline `stickyNoteHighlight` (~30 lines) and new tab config out of
`Editor.tsx` into a dedicated, testable `src/lib/editorConfig.ts`. This shrinks
the component and makes the palette unit-testable.

## Tests

New `tests/lib/editorConfig.test.ts` (6 cases):
- `TAB_SIZE` is 4, `INDENT_UNIT` is 4 spaces
- `isGreenHue()` correctly flags the old green and clears the new palette
- Regression guard: the entire `syntaxColorSpec` contains no green-hue color

Full suite: 109 tests passing (was 103).

## Files Changed

- `src/lib/editorConfig.ts` — New module: palette, tab config, `isGreenHue` guard
- `src/components/Editor.tsx` — Import config, add `tabConfig`, drop inline highlight
- `src/styles/editor.css` — Replace 3 green values
- `tests/lib/editorConfig.test.ts` — New test file
