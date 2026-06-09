# 4 — Add Comprehensive Test Coverage

**Date:** 2026-06-09  
**Branch:** `feat/add-tests`  
**Commit:** `1d517a4`

## Summary

Added 76 new test cases across 4 new test files, bringing the total from 28 to 104 tests. Focused on modules that had zero or minimal test coverage.

## New Test Files

### tests/lib/markdown.test.ts (40 tests)
Covers the `markdownToHtml`, `htmlToMarkdown`, and `htmlToPlainText` conversion utilities:
- Empty/null input handling
- Heading conversion (h1–h3) in both directions
- Bold, italic, inline code, links, horizontal rules
- Unordered and ordered lists
- Blockquotes and fenced code blocks
- Task list checkboxes
- Paragraph handling (single and multiple)
- **Roundtrip tests** (markdown → HTML → markdown) verifying headings, bold, lists, blockquotes, code, and links survive conversion

### tests/stores/appStore.interactions.test.ts (14 tests)
Covers store action interactions not tested by the existing appStore tests:
- `toggleSearch` / `toggleReplace` interaction: opening search closes replace, opening replace forces search open, toggling replace doesn't close search
- `toggleWordCount` toggle behavior
- `setFilePath` edge cases: nested paths, trailing slash, no-path filename, paths with spaces
- `setContent` / `markClean` interaction: re-dirtying after clean, multiple edits then reset
- `resetFile` preserving unrelated state: isPinned, theme, and isOutlineOpen survive reset

### tests/hooks/useKeyboardShortcuts.test.tsx (15 tests)
Covers all keyboard shortcuts in the `useKeyboardShortcuts` hook:
- Cmd+N (new), Cmd+O (open), Cmd+S (save), Cmd+F (search)
- Cmd+Shift+S (save as), Cmd+Shift+T (pin), Cmd+Shift+O (outline)
- Cmd+Shift+D theme cycling: system→dark→light→system
- Cmd+Shift+W (word count), Cmd+Shift+F (replace)
- Ignores keystrokes without meta/ctrl modifier
- Cleans up event listener on unmount

### tests/components/WordCount.accuracy.test.tsx (8 tests)
Covers HTML-aware word/character counting accuracy:
- Counts words in plain HTML paragraphs
- Strips `<strong>`, `<em>` and other tags before counting
- Character count excludes HTML tag text
- Handles multiple headings and paragraphs
- Empty content returns 0 words
- Nested formatting (`<strong><em>...`) counted correctly
- Reading time shows minimum 1 minute
- Returns null when not visible

## Verification

- 104/104 tests: PASS
- No bugs discovered (all tests verify existing behavior is correct)
