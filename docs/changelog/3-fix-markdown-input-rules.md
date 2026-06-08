# 3 — Fix Markdown Input Rules Not Working

**Date:** 2026-06-09  
**Branch:** `fix/markdown-input-rules`  
**Commit:** `e79eac6`

## Problem

When typing markdown shortcuts in the TipTap editor:
- `## heading` rendered as literal `##` text instead of converting to an h2 heading
- `* item` rendered as literal `* item` instead of a bullet list
- `> quote` rendered as literal text instead of a blockquote
- Bold (`**text**`) worked correctly

## Root Cause Analysis

The `tiptap-markdown` v0.9.0 package is designed for TipTap v2 and is incompatible with TipTap v3 (StarterKit 3.26.0). It overrides the `setContent` and `insertContentAt` commands, intercepting all content through the markdown-it parser.

When block-level InputRules fire (heading `## `, bullet list `* `, blockquote `> `), the `onUpdate` → store → `setContent` round-trip passes through `tiptap-markdown`'s markdown-it override, which corrupts the node type transformations that InputRules just applied. Inline marks (bold `**text**`) survive because they don't change node types — they only toggle marks on existing text nodes.

Additionally, `tiptap-markdown`'s `insertContentAt` override causes a ProseMirror crash when processing `* ` (empty list item), creating an invalid empty `listItem` node that violates the schema.

## Solution

Removed `tiptap-markdown` from the editor extension pipeline entirely. Replaced with standalone converters at file I/O boundaries:

- **`marked`** (markdown → HTML): Used when opening files and recovering from crash recovery (WAL/localStorage)
- **`turndown`** (HTML → markdown): Used when saving files and persisting to WAL/localStorage

The store now holds HTML internally, so TipTap's native InputRules are never disrupted by external markdown parsing.

## Files Changed (10 files, +98 −38)

| File | Change |
|------|--------|
| `src/lib/markdown.ts` | New: `markdownToHtml()`, `htmlToMarkdown()`, `htmlToPlainText()` utilities using marked + turndown |
| `src/components/Editor.tsx` | Removed `tiptap-markdown` import and Markdown extension; `onUpdate` uses `editor.getHTML()` |
| `src/hooks/useFileOperations.ts` | Convert markdown↔HTML at file open/save boundaries |
| `src/hooks/useAutoSave.ts` | Convert HTML→markdown for WAL/localStorage persistence; markdown→HTML for recovery |
| `src/components/OutlinePanel.tsx` | Parse headings from HTML (`<h1>`..`<h6>` regex) instead of markdown |
| `src/components/WordCount.tsx` | Added `stripHtml()` to strip HTML tags before word counting |
| `package.json` | Added `marked`, `turndown`, `@types/turndown` dependencies |
| `package-lock.json` | Updated lockfile |
| `tests/components/OutlinePanel.test.tsx` | Updated mock content from markdown to HTML format |
| `tests/components/Titlebar.test.tsx` | Fixed mock typing for `setAlwaysOnTop` |

## Verification

- 28/28 vitest tests: PASS
- TypeScript `tsc --noEmit`: clean (0 errors)
- Vite production build: success (848KB JS bundle)
