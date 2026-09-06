# 17 - Strict GFM Task-List Rendering

**Date:** 2026-09-05
**Branch:** `fix/strict-gfm-task-list`

## Summary

Live Preview now renders task-list checkboxes only when CodeMirror's configured
GitHub Flavored Markdown (GFM) parser recognizes a task item. Valid unordered,
ordered, nested, quoted, and parser-approved multiline tasks render as checkbox
widgets. Invalid task-like text and indented code produce no checkbox widget,
and the stored Markdown remains byte-for-byte unchanged. Existing non-task
Live Preview decorations may still apply.

## User Symptom

The editor recognized only the narrow `- [ ]` and lowercase `- [x]` spellings.
Other valid GFM task items, including `* [ ]`, `+ [X]`, and ordered tasks, stayed
as raw text. At the same time, four-space- and tab-indented code that happened
to contain `- [ ]` could be misrendered as a checkbox.

## Root Cause

`src/lib/livePreview.ts` used the line expression
`/^(\s*)-\s\[([ x])\]\s/` as its task-list parser. That expression:

- accepted only a hyphen list marker;
- accepted unchecked or lowercase `x`, but not uppercase `X`;
- ignored the installed GFM syntax tree and its list semantics; and
- ran on source lines without knowing whether Markdown classified them as list
  items or indented code.

The editor already installs CodeMirror's `markdownLanguage`, whose parser emits
`ListMark`, `Task`, and `TaskMarker` nodes. Maintaining a second, narrower regex
made Live Preview disagree with the parser that owns the document grammar.

A final review found a second authority mismatch. `buildDecorations()` still
used a manual `/^```/` line check to toggle `inCodeBlock`. That heuristic could
veto a real parser `TaskMarker` after an invalid fence-like opener such as
```` ``` foo` ````, or after a four-backtick fence containing a line of triple
backticks. In both cases, the GFM parser recognized the later task, but the
manual tracker incorrectly treated its line as fenced code and skipped it.

## Approved Strict GFM Contract

Live Preview renders the parser-approved forms, including:

- unordered list markers `-`, `*`, and `+`;
- ordered list markers such as `1.` and `2)`;
- unchecked `[ ]` and checked `[x]` or `[X]` task markers;
- one through four separator spaces or a tab after a list marker;
- up to three leading spaces, nested list tasks, and blockquoted tasks; and
- multiline task structures accepted by the parser, such as a `TaskMarker` in
  a later block of its list item.

The contract remains strict. Invalid spellings such as `* [  ]` and `*[ ]`,
five-space post-marker indentation, and four-space- or tab-indented code produce
no checkbox widget. Live Preview never normalizes or rewrites those forms, and
the editor document remains byte-for-byte unchanged. Existing non-task
decorations, such as ordinary bullet rendering, may still apply.

When the cursor touches the task prefix, Live Preview reveals the original
Markdown for editing. Moving the cursor outside that range restores the
checkbox widget.

Parser-recognized tasks also render after invalid fence-like text and after a
closed four-backtick fence. Task-like text inside a real fenced code block
produces no checkbox widget and does not change the stored Markdown; existing
code-block decoration may still apply.

## Implementation

### Parser-owned task extraction

`collectTaskDecorations()` walks `syntaxTree(view.state)` and accepts only
`TaskMarker` nodes with the expected enclosing `Task`, `ListItem`, and
`ListMark`. It derives the checked state from the parser-owned marker text and
extends the replacement end over the required following spaces or tabs. The
line regex no longer decides whether text is a task.

### Parser authority over fence heuristics

`buildDecorations()` now looks up the parser-collected task before applying its
legacy `inCodeBlock` shortcut. A real `TaskMarker` bypasses that heuristic skip
and reaches `decorateLine()`, so manual fence-state drift cannot suppress a
parser-approved task. Text inside a valid fenced code block has no parser task
entry, so this task-specific path emits zero checkbox widgets. Existing
code-block styling remains governed by the legacy heuristic, which this change
does not broaden.

### Safe same-line and later-block ranges

CodeMirror does not allow `Decoration.replace` to cross line breaks. For a
same-line task, the replacement starts at `ListMark` and ends after the
`TaskMarker` separator. If the parser places the `TaskMarker` in a later block
than its `ListMark`, the replacement starts at `TaskMarker` instead. This keeps
the checkbox range on one line and prevents the cross-line decoration exception
found during implementation review.

### Composition with quote and nested-list decorations

Task handling no longer returns before the other line decorators run. A quoted
task keeps its blockquote decoration, and a same-line nested task keeps the
outer bullet widget while replacing only the inner task prefix. The ordinary
bullet decorator skips its own replacement only when its marker starts the
task-owned replacement range.

### Inline formatting after the task prefix

Inline scanning begins at `task.to`, after the complete task prefix. This stops
an asterisk list marker from being mistaken for an emphasis delimiter while
still rendering emphasis, bold, and other inline syntax in the task text.

### Parser-only lifecycle refresh

CodeMirror can advance incremental parsing without changing the document,
selection, or viewport. The plugin now also rebuilds decorations when
`syntaxTree(update.startState) !== syntaxTree(update.state)`. A long-document
regression test forces parsing to a task near the end and proves the widget
appears after that parser-only update.

## TDD Chronology

| Commit | Stage | Evidence |
|--------|-------|----------|
| `256290d` | Initial RED | Added 12 real-`EditorView` integration cases. The old regex produced 5 passes and 7 failures across valid markers, strict rejection, and inline formatting behavior. |
| `a6f059c` | Test isolation | Moved the inline-formatting cursor to position 7 so the test measured formatting after the task prefix rather than cursor-driven source reveal. The corrected test specification passed review. |
| `652d8ec` | Initial GREEN | Replaced regex-owned recognition with parser-owned `TaskMarker`/`ListMark` extraction; all 12 focused tests passed. |
| `fbddac6` | Review RED to GREEN | Implementation review exposed a cross-line replacement exception plus lost blockquote and outer-bullet decorations. Three new tests first failed while the original 12 passed, then the range and composition fix made all 15 pass. |
| `af9071e` | Lifecycle RED to GREEN | Added the parser-only long-document case: 15 of 16 passed before the update trigger, then all 16 passed after rebuilding on syntax-tree identity changes. The focused file remained stable for 20 repeated runs. |
| `4473721` | Fence authority RED to GREEN | Added three fence regressions. The invalid-opener and four-backtick cases produced the expected 2 RED failures while the valid fenced-code control passed; after parser tasks bypassed the heuristic skip, the focused file passed 19/19, the full suite passed 133/133, and the production build exited 0. |

## Independent Review Evidence

- The initial plan review found missing parser-lifecycle and inline-formatting
  coverage. The revised plan passed review.
- Test specification review found the cursor-position confound; commit
  `a6f059c` isolated it, after which the specification passed.
- The integration test quality review passed.
- Implementation quality review found the multiline exception and lost
  container decorations. The TDD fix in `fbddac6` passed re-review.
- Lifecycle specification and code-quality reviews passed after `af9071e`,
  including the 20-repeat focused stability run.
- The initial final code review found an Important semantic mismatch between
  parser-owned task recognition and the manual fence tracker. Commit `4473721`
  resolved it with the three focused regressions.
- The fence test specification review passed, followed by a passing cumulative
  final re-review of the complete feature range.

## Rollout Verification

### Feature branch

- Focused integration test: **19/19 passed**.
- Canonical `npm test`: **133/133 tests passed across 16 test files**.
- `npm run build`: exited 0 after transforming **187 modules**. Vite emitted
  only the existing chunk-size warning.
- The Cargo test command and doc-test phase both exited 0 using the
  CommandLineTools SDK. Cargo reported 0 Rust test cases, so this records the
  successful command result rather than claiming a Rust test count.

### Local `master`

- Merged the feature into local `master` as `f0c4c26`
  (`merge: fix strict GFM task rendering`).
- `npm test`: **210/210 tests passed across 26 test files**. This comprises the
  canonical 133 tests in 16 files plus 77 tests in 10 files discovered under
  pre-existing untracked `.claude/worktrees`; every discovered test passed.
- `npm run build`: exited 0 after transforming **187 modules**, with only the
  existing chunk-size warning.
- The merged-source Cargo test command and doc-test phase both exited 0 using
  the CommandLineTools SDK. As on the feature branch, this is command-success
  evidence and does not claim a nonzero Rust test count.

### Tauri bundle and application restart

- The Tauri packaging command exited 0 and produced
  `/Users/wujian/data/project/pinNote/src-tauri/target/release/bundle/macos/pinNote.app`.
- The bundled executable has modification time
  **2026-09-06 08:35:54 +0800**, size **10,705,728 bytes**, and SHA-256
  `fe3c5f49cffc7d37415cb135e97e84e0848fb9db4e334d0d0846e15eb58f5f4b`.
- The previous repository-bundle process, PID `99161`, was terminated. PID
  `50830` started at **2026-09-06 08:36:48 +0800** from the exact executable:
  `/Users/wujian/data/project/pinNote/src-tauri/target/release/bundle/macos/pinNote.app/Contents/MacOS/pinnote`.

### Remote publication

- `git push origin master` advanced `origin/master` from `d8946f1` to
  `16ff401`.
- `git rev-parse master origin/master` returned
  `16ff401d392649d6e1610ad4de95cda60fe19776` for both refs, and
  `git ls-remote origin refs/heads/master` returned the same full SHA.
- Local `master` was clean relative to `origin/master` except for the preserved
  pre-existing untracked `.claude/` directory.

This documentation-only follow-up was created after that remote verification,
so it is not claimed as part of `16ff401`. It will be included in the final
sync.

## Files Changed

- `docs/superpowers/specs/2026-09-05-strict-gfm-task-list-design.md`
- `docs/superpowers/plans/2026-09-05-strict-gfm-task-list.md`
- `src/lib/livePreview.ts`
- `tests/integration/livePreviewTasks.test.ts`
- `docs/changelog/17-strict-gfm-task-list-rendering.md`
- `docs/changelog/readme.md`

## Rollback

No note data or application configuration was migrated. Before integration,
revert `4473721`, `af9071e`, `fbddac6`, `652d8ec`, `a6f059c`, and `256290d` in
reverse chronological order, together with the associated plan,
specification, and changelog commits. After integration, revert the feature
merge commit so code, tests, and documentation roll back together, then rebuild
and restart the previous application bundle. Rollback restores the narrow
regex behavior and its original rendering defects, but stored Markdown needs
no conversion.
