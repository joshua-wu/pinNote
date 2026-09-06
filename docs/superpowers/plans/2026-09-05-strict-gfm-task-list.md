# Strict GFM Task List Rendering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render task-list checkboxes exactly when CodeMirror's configured GFM parser recognizes a task item, without modifying saved Markdown.

**Architecture:** Replace the task-specific line regex with a small syntax-tree extraction boundary. `buildDecorations` derives list/task replacement ranges from `ListMark` and `TaskMarker` nodes, while the existing line decorator remains responsible for creating widgets and preserving cursor-driven source visibility.

**Tech Stack:** TypeScript, CodeMirror 6, Lezer GFM syntax tree, Vitest, jsdom, Tauri v2, Rust/Cargo

---

## File Map

- Create `tests/integration/livePreviewTasks.test.ts`: mount a real GFM-enabled
  editor and verify strict task rendering at the DOM boundary.
- Modify `src/lib/livePreview.ts`: derive task decorations from the CodeMirror
  syntax tree and remove regex-owned task recognition.
- Create `docs/changelog/17-strict-gfm-task-list-rendering.md`: record root
  cause, behavior, TDD evidence, release verification, and rollback.
- Modify `docs/changelog/readme.md`: add the entry 17 summary row.

### Task 1: Add the failing strict-GFM regression tests

**Files:**
- Create: `tests/integration/livePreviewTasks.test.ts`

- [ ] **Step 1: Create a real-editor test helper**

Create the test file with imports for `markdown`, `markdownLanguage`,
`EditorState`, `EditorView`, `livePreviewPlugin`, `afterEach`, `describe`,
`expect`, and `it`. Track created views and hosts, and construct each editor
with the cursor outside task markup. Keep the original document so every
behavior test can prove decoration does not rewrite Markdown:

```ts
const views: EditorView[] = [];
const hosts: HTMLElement[] = [];

afterEach(() => {
  views.splice(0).forEach((view) => view.destroy());
  hosts.splice(0).forEach((host) => host.remove());
});

function mountEditor(doc: string, anchor = doc.length): EditorView {
  const host = document.createElement("div");
  document.body.append(host);
  hosts.push(host);

  const view = new EditorView({
    state: EditorState.create({
      doc,
      selection: { anchor },
      extensions: [
        markdown({ base: markdownLanguage }),
        livePreviewPlugin,
      ],
    }),
    parent: host,
  });
  views.push(view);
  expect(view.state.doc.toString()).toBe(doc);
  return view;
}
```

- [ ] **Step 2: Specify valid GFM task behavior**

Add separate tests that assert:

```ts
const view = mountEditor([
  "- [ ] hyphen",
  "* [x] asterisk",
  "+ [X] plus",
  "1. [ ] ordered-dot",
  "2) [x] ordered-paren",
].join("\n"));

const widgets = [...view.dom.querySelectorAll(".cm-checkbox-widget")];
expect(widgets).toHaveLength(5);
expect(widgets.map((widget) => widget.textContent)).toEqual([
  "☐", "☑", "☑", "☐", "☑",
]);
```

Use this table to cover one through four spaces after a list marker, a tab after
the marker, up to three leading spaces, a four-space nested item under a parent
list, and a task inside a blockquote:

```ts
it.each([
  ["one separator space", "- [ ] one"],
  ["two separator spaces", "-  [ ] two"],
  ["three separator spaces", "-   [ ] three"],
  ["four separator spaces", "-    [ ] four"],
  ["tab separator", "-\t[ ] tab"],
  ["three leading spaces", "   - [ ] leading"],
  ["nested task", "- parent\n    - [ ] nested"],
  ["blockquote task", "> - [ ] quoted"],
])("renders %s", (_name, doc) => {
  const view = mountEditor(doc);
  expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(1);
  expect(view.state.doc.toString()).toBe(doc);
});
```

- [ ] **Step 3: Specify strict rejection and cursor behavior**

Assert that code indentation, excess post-list indentation, and invalid task
markers produce no checkbox widget:

```ts
const invalid = [
  "    - [ ] code",
  "\t- [x] tab-code",
  "-     [ ] code-after-marker",
  "* [  ] invalid",
  "*[ ] invalid",
].join("\n");
const invalidView = mountEditor(invalid);
expect(invalidView.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(0);
expect(invalidView.state.doc.toString()).toBe(invalid);
```

Then mount `"- [ ] task"` with the cursor inside the marker, assert no widget,
dispatch the cursor to the end of the line, and assert one unchecked widget:

```ts
const task = "- [ ] task";
const cursorView = mountEditor(task, 2);
expect(cursorView.dom.querySelector(".cm-checkbox-widget")).toBeNull();
cursorView.dispatch({ selection: { anchor: task.length } });
expect(cursorView.dom.querySelector(".cm-checkbox-widget")?.textContent).toBe("☐");
expect(cursorView.state.doc.toString()).toBe(task);
```

Verify inline formatting after an asterisk task marker:

```ts
const formatted = "* [ ] task *emphasis*\n* [ ] **bold**";
const formattedView = mountEditor(formatted);
expect(formattedView.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(2);
expect(formattedView.dom.querySelector(".cm-rendered-italic")?.textContent)
  .toBe("emphasis");
expect(formattedView.dom.querySelector(".cm-rendered-bold")?.textContent)
  .toBe("bold");
expect(formattedView.dom.textContent).not.toContain("*emphasis*");
expect(formattedView.dom.textContent).not.toContain("**bold**");
expect(formattedView.state.doc.toString()).toBe(formatted);
```

- [ ] **Step 4: Run the focused test and verify RED**

Run:

```bash
npm test -- tests/integration/livePreviewTasks.test.ts
```

Expected: FAIL because the current regex misses valid asterisk, plus, ordered,
and uppercase-X items, incorrectly renders indented code, and cannot preserve
asterisk-task inline formatting.

- [ ] **Step 5: Commit the verified regression test**

```bash
git add tests/integration/livePreviewTasks.test.ts
git commit -m "test: specify strict GFM task rendering"
```

### Task 2: Replace task regex recognition with GFM syntax semantics

**Files:**
- Modify: `src/lib/livePreview.ts`
- Test: `tests/integration/livePreviewTasks.test.ts`

- [ ] **Step 1: Import the parser boundary and define task metadata**

Import `syntaxTree` from `@codemirror/language` and add:

```ts
interface TaskDecoration {
  from: number;
  to: number;
  checked: boolean;
}
```

- [ ] **Step 2: Collect parser-approved task ranges**

Add a helper that iterates `syntaxTree(view.state)`, handles only
`TaskMarker`, resolves its enclosing `ListItem` and `ListMark`, extends the end
over the grammar-required spaces/tabs, and maps the result by source line:

```ts
function collectTaskDecorations(view: EditorView): Map<number, TaskDecoration> {
  const tasks = new Map<number, TaskDecoration>();
  const doc = view.state.doc;

  syntaxTree(view.state).iterate({
    enter(ref) {
      if (ref.name !== "TaskMarker") return;

      const task = ref.node.parent;
      const listItem = task?.parent;
      const listMark = listItem?.name === "ListItem"
        ? listItem.getChild("ListMark")
        : null;
      if (!listMark) return;

      let to = ref.to;
      while (to < doc.length && /[ \t]/.test(doc.sliceString(to, to + 1))) {
        to += 1;
      }

      const marker = doc.sliceString(ref.from, ref.to);
      tasks.set(doc.lineAt(ref.from).from, {
        from: listMark.from,
        to,
        checked: marker[1]?.toLowerCase() === "x",
      });
    },
  });

  return tasks;
}
```

- [ ] **Step 3: Consume parser metadata in the line decorator**

Compute the map once in `buildDecorations`, pass the current line's entry into
`decorateLine`, and replace the checkbox regex branch with:

```ts
if (task) {
  if (!cursorWithin(cursorPos, task.from, task.to)) {
    decorations.push(
      Decoration.replace({ widget: new CheckboxWidget(task.checked) }).range(
        task.from,
        task.to,
      ),
    );
  }
  const contentOffset = task.to - lineFrom;
  decorateInline(text.slice(contentOffset), task.to, decorations, cursorPos);
  return;
}
```

Do not add a fallback checkbox regex and do not rewrite invalid Markdown. At
this stage, retain the existing plugin update conditions; parser-only progress
is added through a separate red/green cycle below.

- [ ] **Step 4: Run focused and full verification**

Run:

```bash
npm test -- tests/integration/livePreviewTasks.test.ts
npm test
npm run build
```

Expected: the focused strict-GFM tests pass, all tests remain green, and the
TypeScript/Vite build exits 0.

- [ ] **Step 5: Commit the minimal implementation**

```bash
git add src/lib/livePreview.ts
git commit -m "fix: render tasks from GFM syntax tree"
```

### Task 3: Refresh decorations after parser-only progress

**Files:**
- Modify: `tests/integration/livePreviewTasks.test.ts`
- Modify: `src/lib/livePreview.ts`

- [ ] **Step 1: Add a long-document parser-progress regression test**

Import `forceParsing` from `@codemirror/language`. Add a helper that detects an
exact decoration range so the ordinary two-character bullet replacement cannot
be mistaken for the longer checkbox replacement:

```ts
function hasDecoration(view: EditorView, from: number, to: number): boolean {
  const plugin = view.plugin(livePreviewPlugin);
  if (!plugin) return false;

  let found = false;
  plugin.decorations.between(from, to, (rangeFrom, rangeTo) => {
    if (rangeFrom === from && rangeTo === to) found = true;
  });
  return found;
}
```

Create a document whose task is beyond the initial parser window, mount it with
the selection at the beginning, assert the syntax tree has not yet produced the
tail decoration, force parsing to `doc.length`, and assert the task decoration
appears without any document, selection, or viewport change:

```ts
const doc = `${"plain\n".repeat(10_000)}- [ ] tail`;
const taskFrom = doc.lastIndexOf("- [ ]");
const taskTo = taskFrom + "- [ ] ".length;
const view = mountEditor(doc, 0);

expect(hasDecoration(view, taskFrom, taskTo)).toBe(false);
expect(forceParsing(view, doc.length, 1_000)).toBe(true);
expect(hasDecoration(view, taskFrom, taskTo)).toBe(true);
expect(view.state.doc.toString()).toBe(doc);
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```bash
npm test -- tests/integration/livePreviewTasks.test.ts
```

Expected: the new long-document assertion fails because the syntax-tree-only
update does not satisfy any existing plugin rebuild condition.

- [ ] **Step 3: Rebuild on syntax-tree identity changes**

Extend the plugin's update condition:

```ts
update.docChanged ||
update.selectionSet ||
update.viewportChanged ||
syntaxTree(update.startState) !== syntaxTree(update.state)
```

- [ ] **Step 4: Run focused and full verification**

Run:

```bash
npm test -- tests/integration/livePreviewTasks.test.ts
npm test
npm run build
```

Expected: the parser-progress regression, complete integration file, full test
suite, and production build all pass.

- [ ] **Step 5: Commit the lifecycle fix**

```bash
git add tests/integration/livePreviewTasks.test.ts src/lib/livePreview.ts
git commit -m "fix: refresh preview after Markdown parsing"
```

### Task 4: Review, document, integrate, and release

**Files:**
- Create: `docs/changelog/17-strict-gfm-task-list-rendering.md`
- Modify: `docs/changelog/readme.md`

- [ ] **Step 1: Complete independent reviews**

Provide the approved design, this plan, base SHA, head SHA, diff, and test
evidence to a spec-compliance reviewer. After approval, provide the same range
to a separate code-quality reviewer. Resolve all Critical and Important issues
and request re-review before proceeding.

- [ ] **Step 2: Add changelog entry 17**

Document the parser/regex root cause, strict GFM contract, affected files,
red/green evidence, full verification commands, rollout evidence, and rollback
instructions in `docs/changelog/17-strict-gfm-task-list-rendering.md`.

- [ ] **Step 3: Add the changelog index row**

Append:

```md
| [17](17-strict-gfm-task-list-rendering.md) | 2026-09-05 | Render task-list checkboxes from strict GFM syntax while preserving invalid and code-block text |
```

- [ ] **Step 4: Commit the changelog**

```bash
git add docs/changelog/17-strict-gfm-task-list-rendering.md docs/changelog/readme.md
git commit -m "docs: record strict GFM task rendering fix"
```

- [ ] **Step 5: Verify the feature branch**

Run:

```bash
npm test
npm run build
DEVELOPER_DIR=/Library/Developer/CommandLineTools \
RUSTC=/Users/wujian/.rustup/toolchains/stable-aarch64-apple-darwin/bin/rustc \
RUSTDOC=/Users/wujian/.rustup/toolchains/stable-aarch64-apple-darwin/bin/rustdoc \
/Users/wujian/.rustup/toolchains/stable-aarch64-apple-darwin/bin/cargo \
  test --manifest-path src-tauri/Cargo.toml
```

Expected: zero failing tests and successful frontend and Rust builds.

- [ ] **Step 6: Merge, package, and relaunch**

Merge `fix/strict-gfm-task-list` into `master`, rerun the complete verification,
and build the macOS bundle with:

```bash
env PATH=/Users/wujian/.rustup/toolchains/stable-aarch64-apple-darwin/bin:/Users/wujian/.nvm/versions/node/v22.21.0/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin \
DEVELOPER_DIR=/Library/Developer/CommandLineTools \
RUSTC=/Users/wujian/.rustup/toolchains/stable-aarch64-apple-darwin/bin/rustc \
RUSTDOC=/Users/wujian/.rustup/toolchains/stable-aarch64-apple-darwin/bin/rustdoc \
npm run tauri -- build --bundles app --ci \
  --runner /Users/wujian/.rustup/toolchains/stable-aarch64-apple-darwin/bin/cargo
```

Terminate only the running repository-bundle process, open the rebuilt
`pinNote.app`, and verify its PID, start time, executable path, and bundle
timestamp.

- [ ] **Step 7: Push and clean up**

Run `git push origin master`, verify local `master` and `origin/master` resolve
to the same SHA, then remove the completed worktrees and their merged local
feature branches. Preserve the pre-existing untracked `.claude/` tree.
