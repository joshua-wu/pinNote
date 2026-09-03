# Editor Color Palette Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore warm-brown list prose, replace the dependency-supplied pink Emacs cursor, strengthen selection visibility, and relaunch a freshly built macOS application.

**Architecture:** Keep Markdown semantic colors in `editorConfig.ts`, but do not assign a color to the whole-list `tags.list` range. Keep shared interaction colors as CSS custom properties and consume them from both the CodeMirror theme and explicit high-specificity Emacs cursor overrides. Guard both boundaries with syntax-spec and stylesheet contract tests.

**Tech Stack:** React, TypeScript, CodeMirror 6, Vitest/jsdom, CSS custom properties, Tauri v2, Rust/Cargo

---

## File Map

- Modify `src/lib/editorConfig.ts`: remove the whole-list color assignment.
- Modify `src/components/Editor.tsx`: consume interaction color tokens for normal CodeMirror cursor, active line, and selection.
- Modify `src/styles/index.css`: define sticky-note cursor, cursor-text, active-line, and stronger selection tokens.
- Modify `src/styles/editor.css`: override focused and unfocused Emacs fat-cursor styles while retaining marker-only list coloring.
- Modify `tests/lib/editorConfig.test.ts`: prove list prose has no semantic color override.
- Create `tests/styles/editorPalette.test.ts`: prove application CSS owns cursor and selection colors and excludes dependency pink.
- Create `docs/changelog/16-editor-color-palette-fix.md`: document root cause, behavior, tests, and rollout.
- Modify `docs/changelog/readme.md`: add the entry 16 summary row.

### Task 1: Add failing palette regression tests

**Files:**
- Modify: `tests/lib/editorConfig.test.ts`
- Create: `tests/styles/editorPalette.test.ts`

- [ ] **Step 1: Add a list-scope regression test**

Import `tags` from `@lezer/highlight` in `tests/lib/editorConfig.test.ts`, then add:

```ts
it("does not color the whole list-item range", () => {
  const listStyles = syntaxColorSpec.filter((spec) => {
    const specTags = Array.isArray(spec.tag) ? spec.tag : [spec.tag];
    return specTags.includes(tags.list);
  });
  expect(listStyles).toEqual([]);
});
```

- [ ] **Step 2: Add a stylesheet contract test**

Create `tests/styles/editorPalette.test.ts`:

```ts
// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const indexCss = readFileSync(
  new URL("../../src/styles/index.css", import.meta.url),
  "utf8",
);
const editorCss = readFileSync(
  new URL("../../src/styles/editor.css", import.meta.url),
  "utf8",
);

function extractRuleBlock(css: string, selector: string): string | undefined {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`).exec(css)?.[1];
}

describe("editor interaction palette", () => {
  it("defines visible warm cursor and selection tokens", () => {
    expect(indexCss).toContain("--note-cursor: #5D4037");
    expect(indexCss).toContain("--note-cursor-text: #FFF9C4");
    expect(indexCss).toContain("--note-selection: rgba(93, 64, 55, 0.28)");
    expect(indexCss).toContain("--note-active-line: rgba(93, 64, 55, 0.06)");
  });

  it("overrides both focused and unfocused Emacs fat cursors", () => {
    const focusedRule = extractRuleBlock(
      editorCss,
      ".cm-editor.cm-focused .cm-fat-cursor",
    );
    const unfocusedRule = extractRuleBlock(
      editorCss,
      ".cm-editor:not(.cm-focused) .cm-fat-cursor",
    );

    expect(focusedRule).toBeDefined();
    expect(focusedRule).toContain("background: var(--note-cursor) !important;");
    expect(focusedRule).toContain("color: var(--note-cursor-text) !important;");
    expect(focusedRule).toContain("outline: none !important;");

    expect(unfocusedRule).toBeDefined();
    expect(unfocusedRule).toContain("background: transparent !important;");
    expect(unfocusedRule).toContain("color: transparent !important;");
    expect(unfocusedRule).toContain(
      "outline: 1px solid var(--note-cursor) !important;",
    );

    expect(editorCss.toLowerCase()).not.toContain("#ff9696");
  });
});
```

- [ ] **Step 3: Run the focused tests and verify RED**

Run:

```bash
npm test -- tests/lib/editorConfig.test.ts tests/styles/editorPalette.test.ts
```

Expected: the list-scope test fails because `tags.list` still has a color, and the stylesheet tests fail because the new tokens/selectors do not exist.

### Task 2: Implement the minimal semantic and interaction-color fix

**Files:**
- Modify: `src/lib/editorConfig.ts`
- Modify: `src/components/Editor.tsx`
- Modify: `src/styles/index.css`
- Modify: `src/styles/editor.css`
- Test: `tests/lib/editorConfig.test.ts`
- Test: `tests/styles/editorPalette.test.ts`

- [ ] **Step 1: Stop coloring complete list items**

Delete this entry from `syntaxColorSpec` in `src/lib/editorConfig.ts`:

```ts
{ tag: tags.list, color: "#8D6E63" },
```

Do not remove `.cm-bullet-widget`; rendered bullet markers remain muted brown.

- [ ] **Step 2: Define shared interaction tokens**

Replace the existing selection token in `src/styles/index.css` and add the related tokens:

```css
--note-cursor: #5D4037;
--note-cursor-text: #FFF9C4;
--note-active-line: rgba(93, 64, 55, 0.06);
--note-selection: rgba(93, 64, 55, 0.28);
```

- [ ] **Step 3: Consume tokens in the CodeMirror theme**

In `src/components/Editor.tsx`, use the shared tokens:

```ts
".cm-content": {
  padding: "1rem",
  caretColor: "var(--note-cursor)",
  fontFamily: "inherit",
},
".cm-cursor": {
  borderLeftColor: "var(--note-cursor)",
},
".cm-activeLine": {
  backgroundColor: "var(--note-active-line)",
},
".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
  backgroundColor: "var(--note-selection) !important",
},
```

- [ ] **Step 4: Override the dependency cursor at the stylesheet boundary**

Add to `src/styles/editor.css`:

```css
/* @replit/codemirror-emacs ships a highest-precedence pink block cursor. */
.cm-editor.cm-focused .cm-fat-cursor {
  background: var(--note-cursor) !important;
  color: var(--note-cursor-text) !important;
  outline: none !important;
}

.cm-editor:not(.cm-focused) .cm-fat-cursor {
  background: transparent !important;
  color: transparent !important;
  outline: 1px solid var(--note-cursor) !important;
}
```

- [ ] **Step 5: Run focused and full verification**

Run:

```bash
npm test -- tests/lib/editorConfig.test.ts tests/styles/editorPalette.test.ts
npm test
npm run build
```

Expected: focused tests pass, all existing tests remain green, and TypeScript/Vite build exits 0.

- [ ] **Step 6: Commit the tested fix**

```bash
git add src/lib/editorConfig.ts src/components/Editor.tsx src/styles/index.css src/styles/editor.css tests/lib/editorConfig.test.ts tests/styles/editorPalette.test.ts
git commit -m "fix: restore editor color hierarchy"
```

### Task 3: Document, package, and verify the release

**Files:**
- Create: `docs/changelog/16-editor-color-palette-fix.md`
- Modify: `docs/changelog/readme.md`

- [ ] **Step 1: Add changelog entry 16**

Document the stale bundle, whole-list semantic scope, Emacs cursor override, exact changed tokens, TDD red/green evidence, verification commands, and rollback procedure in `docs/changelog/16-editor-color-palette-fix.md`.

- [ ] **Step 2: Add the changelog index row**

Append this row to `docs/changelog/readme.md`:

```md
| [16](16-editor-color-palette-fix.md) | 2026-09-03 | Restore warm-brown list prose, replace the pink Emacs cursor, strengthen selection visibility, and rebuild the macOS app |
```

- [ ] **Step 3: Commit the changelog**

```bash
git add docs/changelog/16-editor-color-palette-fix.md docs/changelog/readme.md
git commit -m "docs: record editor color palette fix"
```

- [ ] **Step 4: Run release verification**

Run:

```bash
npm test
npm run build
cargo test --manifest-path src-tauri/Cargo.toml
npm run tauri build
```

Expected: 0 failing tests and a new `src-tauri/target/release/bundle/macos/pinNote.app` whose executable and assets have the current build timestamp.

- [ ] **Step 5: Merge, rebuild from `master`, and relaunch**

Merge `fix/editor-color-palette` into `master`, rerun the full verification on the merged result, terminate the currently running repository-bundle process, and launch the freshly built `pinNote.app`. Verify the running executable resolves to the rebuilt bundle and does not contain the old `#2E7D32`/`#ff9696` application colors.

- [ ] **Step 6: Push the integrated branch**

```bash
git push origin master
```

Confirm the remote `origin/master` SHA equals local `master`, then remove the completed worktree and local feature branch.
