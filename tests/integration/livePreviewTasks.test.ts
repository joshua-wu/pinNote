import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { forceParsing } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { afterEach, describe, expect, it } from "vitest";
import { livePreviewPlugin } from "../../src/lib/livePreview";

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
      extensions: [markdown({ base: markdownLanguage }), livePreviewPlugin],
    }),
    parent: host,
  });
  views.push(view);
  expect(view.state.doc.toString()).toBe(doc);
  return view;
}

function hasDecoration(view: EditorView, from: number, to: number): boolean {
  let found = false;
  view.plugin(livePreviewPlugin)?.decorations.between(
    from,
    to,
    (decorationFrom, decorationTo) => {
      if (decorationFrom === from && decorationTo === to) found = true;
    },
  );
  return found;
}

describe("strict GFM task-list rendering", () => {
  it("renders supported list markers and checked states", () => {
    const doc = [
      "- [ ] hyphen",
      "* [x] asterisk",
      "+ [X] plus",
      "1. [ ] ordered-dot",
      "2) [x] ordered-paren",
    ].join("\n");
    const view = mountEditor(doc);

    const widgets = [...view.dom.querySelectorAll(".cm-checkbox-widget")];
    expect(widgets).toHaveLength(5);
    expect(widgets.map((widget) => widget.textContent)).toEqual([
      "☐",
      "☑",
      "☑",
      "☐",
      "☑",
    ]);
    expect(view.state.doc.toString()).toBe(doc);
  });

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

  it("renders parser-approved multiline tasks without replacing line breaks", () => {
    const doc = "-\n\n  [ ] one";
    const view = mountEditor(doc);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(1);
    expect(view.state.doc.toString()).toBe(doc);
    expect(view.state.doc.lines).toBe(3);
  });

  it("preserves blockquote rendering around quoted tasks", () => {
    const doc = "> - [ ] quoted";
    const view = mountEditor(doc);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(1);
    expect(view.dom.querySelector(".cm-rendered-blockquote")).not.toBeNull();
    expect(view.contentDOM.textContent).not.toContain("> ");
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("preserves an outer bullet around a same-line nested task", () => {
    const doc = "- - [ ] nested";
    const view = mountEditor(doc);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(1);
    expect(view.dom.querySelectorAll(".cm-bullet-widget")).toHaveLength(1);
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("rejects code indentation, excess spacing, and invalid task markers", () => {
    const doc = [
      "    - [ ] code",
      "\t- [x] tab-code",
      "-     [ ] code-after-marker",
      "* [  ] invalid",
      "*[ ] invalid",
    ].join("\n");
    const view = mountEditor(doc);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(0);
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("renders a parsed task after an invalid fence-like opener", () => {
    const doc = "``` foo`\n- [ ] task";
    const view = mountEditor(doc);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(1);
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("renders a parsed task after a four-backtick fence closes", () => {
    const doc = ["````", "```", "````", "- [ ] after"].join("\n");
    const view = mountEditor(doc);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(1);
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("does not render task-like text inside a valid fenced code block", () => {
    const doc = ["```", "- [ ] code", "```"].join("\n");
    const view = mountEditor(doc);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(0);
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("reveals task source at the cursor and restores the widget afterward", () => {
    const doc = "- [ ] task";
    const view = mountEditor(doc, 2);

    expect(view.dom.querySelector(".cm-checkbox-widget")).toBeNull();
    expect(view.contentDOM.textContent).toContain("- [ ] task");

    view.dispatch({ selection: { anchor: doc.length } });

    expect(view.dom.querySelector(".cm-checkbox-widget")?.textContent).toBe(
      "☐",
    );
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("preserves inline emphasis and bold rendering in asterisk tasks", () => {
    const doc = "* [ ] task *emphasis*\n* [ ] **bold**";
    const view = mountEditor(doc, 7);

    expect(view.dom.querySelectorAll(".cm-checkbox-widget")).toHaveLength(2);
    expect(
      view.dom.querySelector(".cm-rendered-italic")?.textContent,
    ).toBe("emphasis");
    expect(view.dom.querySelector(".cm-rendered-bold")?.textContent).toBe(
      "bold",
    );
    expect(view.dom.textContent).not.toContain("*emphasis*");
    expect(view.dom.textContent).not.toContain("**bold**");
    expect(view.state.doc.toString()).toBe(doc);
  });

  it("refreshes task decorations after parsing reaches the end of a long document", () => {
    const doc = `${"plain\n".repeat(10_000)}- [ ] tail`;
    const taskFrom = doc.lastIndexOf("- [ ]");
    const taskTo = taskFrom + "- [ ] ".length;
    const view = mountEditor(doc, 0);

    expect(hasDecoration(view, taskFrom, taskTo)).toBe(false);
    expect(forceParsing(view, doc.length, 1_000)).toBe(true);
    expect(hasDecoration(view, taskFrom, taskTo)).toBe(true);
    expect(view.state.doc.toString()).toBe(doc);
  });
});
