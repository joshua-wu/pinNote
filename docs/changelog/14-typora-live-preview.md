# 14 - Typora-Style Granular Live Preview

**Date:** 2026-06-10

## Feature: Cursor-Element-Level Reveal

### Before
The entire cursor line showed raw markdown — no rendering on the line where the cursor sits.

### After (Typora-like)
All lines are rendered including the cursor line. Only the specific inline markdown element where the cursor sits reveals raw syntax. Moving the cursor away from an element immediately renders it.

Example with `Hello **world** and *italic*`:
- Cursor inside `**world**` → bold markers visible around "world", italic still rendered
- Cursor inside `*italic*` → italic markers visible, bold still rendered
- Cursor elsewhere on the line → everything rendered

### Implementation

Changed `buildDecorations()` in `livePreview.ts`:
1. Track cursor character offset (`cursorPos`) instead of line number
2. Renamed `decorateNonCursorLine` → `decorateLine` (now handles all lines)
3. Each inline regex match checks `cursorWithin(cursorPos, start, end)` — if cursor is inside, skip that element's decoration
4. Block-level elements (headings, bullets, checkboxes, blockquotes) also check cursor proximity before hiding prefix markers
5. Code blocks unchanged (always render background regardless of cursor)

### Affected Elements

| Element | Behavior when cursor inside |
|---------|---------------------------|
| `**bold**` | Shows `**` markers |
| `*italic*` | Shows `*` markers |
| `` `code` `` | Shows backtick markers |
| `~~strike~~` | Shows `~~` markers |
| `[text](url)` | Shows full link syntax |
| `$math$` | Shows raw LaTeX |
| `# Heading` | Shows `#` prefix |
| `> Quote` | Shows `>` prefix |
| `- item` | Shows `-` bullet marker |
| `- [x] task` | Shows checkbox syntax |

## Files Changed

- `src/lib/livePreview.ts` — Core rendering logic (73 additions, 48 deletions)
