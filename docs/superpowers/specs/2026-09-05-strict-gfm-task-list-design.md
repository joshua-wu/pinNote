# Strict GFM Task List Rendering Design

**Date:** 2026-09-05

## Context

Live Preview currently recognizes task items with the line-level expression
`/^(\s*)-\s\[([ x])\]\s/`. That expression implements only one spelling of a
task item: a hyphen marker followed by `[ ]` or lowercase `[x]`. It therefore
misses valid GitHub Flavored Markdown (GFM) such as `* [ ]`, `+ [X]`, and
ordered task items. Because it runs before Markdown semantics are consulted, it
can also turn indented code like `    - [ ] code` into a checkbox.

The editor already installs CodeMirror's `markdownLanguage`, whose documented
grammar is GFM and whose parser emits `ListMark`, `Task`, and `TaskMarker` nodes.
The parser accepts `[ ]`, `[x]`, and `[X]` only when the marker begins a real
list item and is followed by a space or tab.

## Goals

- Render every task marker recognized by the configured GFM parser.
- Support unordered `-`, `*`, and `+` markers and ordered list markers.
- Render `[ ]` unchecked and both `[x]` and `[X]` checked.
- Preserve the existing editing behavior: reveal raw markup while the cursor is
  within the list/task marker range.
- Ensure invalid task-like text and indented code produce no checkbox widget
  while preserving stored Markdown byte-for-byte; existing non-task Live
  Preview decorations may still apply.

## Non-Goals

- Tolerating or rewriting invalid spellings such as `* [  ]` or `*[ ]`.
- Making the checkbox interactive or mutating task state by clicking it.
- Replacing the other Live Preview regular expressions in this change.
- Changing checkbox colors, sizing, or spacing.

## Design

### Parser-owned recognition

`buildDecorations` will traverse `syntaxTree(view.state)` and collect only
`TaskMarker` nodes. For each marker it will resolve the enclosing `ListItem` and
that item's `ListMark`. The replacement range begins at the parser-owned list
marker, ends after the required whitespace following `TaskMarker`, and uses the
marker text to choose checked state.

The collected task range is passed into the existing line decorator. The
line-level checkbox regular expression is removed, making the GFM grammar the
single authority for whether a checkbox exists. Other line decorators remain
unchanged. Inline decoration starts after the replaced task prefix rather than
at the start of the source line. This prevents an asterisk list marker from
being mistaken for the opening delimiter of later emphasis.

### Cursor behavior

The complete replacement range—from `ListMark` through the separator after
`TaskMarker`—is considered editable markup. When the primary cursor touches the
range, Live Preview leaves it visible. Moving the cursor outside the range
causes the checkbox widget to replace it again.

### Parsing lifecycle

CodeMirror may advance its incremental parser without changing the document,
selection, or viewport. The plugin must therefore also rebuild when
`syntaxTree(update.startState)` and `syntaxTree(update.state)` have different
tree identities. This syntax-tree-only update path ensures a task becomes a
widget when background or forced parsing reaches it. No second parser or
parallel parse state is introduced.

## Test Boundary

A jsdom integration test will mount a real `EditorView` with
`markdownLanguage` and `livePreviewPlugin`. It will cover:

1. `-`, `*`, `+`, and ordered task items.
2. `[ ]`, `[x]`, and `[X]` checked-state mapping.
3. legal indentation and tab separators.
4. cursor-inside raw markup and cursor-outside widget rendering.
5. indented code and invalid `* [  ]` / `*[ ]` remaining non-checkbox text.
6. inline emphasis and bold following an asterisk task marker.
7. a task near the end of a long document appearing after parser-only progress.
8. the editor document remaining byte-for-byte identical after decoration.

The regression test must fail against the existing regex implementation before
production code changes, then pass after the parser-backed implementation.

## Risks and Mitigations

- **Incomplete incremental parse:** rebuild on syntax-tree identity changes and
  force parser progress in a long-document regression test.
- **Incorrect replacement bounds:** tests cover one- and multi-character list
  markers, one through four legal spaces, tab separators, and nested lists.
- **List marker consumed as emphasis:** run inline decoration only on the task
  content slice that begins after the replacement prefix.
- **Broader Live Preview regression:** the full Vitest suite and production
  TypeScript/Vite build run before merge, then again on merged `master`.

## Rollback

The change is isolated to Live Preview task recognition, one integration test,
and documentation. Reverting the implementation commit restores the former
regex behavior. No persisted note data or application configuration is
migrated.
