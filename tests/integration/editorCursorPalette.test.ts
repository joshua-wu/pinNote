import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { emacs } from "@replit/codemirror-emacs";
import { afterEach, describe, expect, it } from "vitest";

const indexCss = readFileSync(
  resolve(process.cwd(), "src/styles/index.css"),
  "utf8",
);
const editorCss = readFileSync(
  resolve(process.cwd(), "src/styles/editor.css"),
  "utf8",
);

type Restore = () => void;

function stubProperty(
  target: object,
  property: PropertyKey,
  value: unknown,
): Restore {
  const descriptor = Object.getOwnPropertyDescriptor(target, property);
  Object.defineProperty(target, property, {
    configurable: true,
    value,
  });
  return () => {
    if (descriptor) Object.defineProperty(target, property, descriptor);
    else Reflect.deleteProperty(target, property);
  };
}

function installLayoutPolyfills(): Restore {
  const rect = new DOMRect(0, 0, 8, 20);
  const rectList = {
    0: rect,
    length: 1,
    item: (index: number) => (index === 0 ? rect : null),
    [Symbol.iterator]: function* () {
      yield rect;
    },
  } as unknown as DOMRectList;
  const restores = [
    stubProperty(HTMLElement.prototype, "getBoundingClientRect", () => rect),
    stubProperty(Range.prototype, "getBoundingClientRect", () => rect),
    stubProperty(Range.prototype, "getClientRects", () => rectList),
  ];

  return () => restores.reverse().forEach((restore) => restore());
}

function resolveCssVariables(value: string): string {
  const rootStyle = getComputedStyle(document.documentElement);
  return value.replace(/var\((--[^)]+)\)/g, (_match, token: string) =>
    rootStyle.getPropertyValue(token).trim(),
  );
}

function expectNoPink(value: string): void {
  expect(value.toLowerCase()).not.toContain("#ff9696");
  expect(value.replace(/ /g, "")).not.toContain("rgb(255,150,150)");
}

async function waitForAnimationFrame(): Promise<void> {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

describe("rendered editor cursor palette", () => {
  const cleanups: Restore[] = [];

  afterEach(() => {
    cleanups.reverse().forEach((cleanup) => cleanup());
    cleanups.length = 0;
  });

  it("applies the warm palette to a real Emacs fat cursor", async () => {
    cleanups.push(installLayoutPolyfills());

    const style = document.createElement("style");
    style.textContent = `${indexCss}\n${editorCss}`;
    document.head.append(style);
    cleanups.push(() => style.remove());

    const parent = document.createElement("div");
    const outsideButton = document.createElement("button");
    document.body.append(parent, outsideButton);
    cleanups.push(() => {
      parent.remove();
      outsideButton.remove();
    });

    const view = new EditorView({
      state: EditorState.create({ doc: "note", extensions: [emacs()] }),
      parent,
    });
    cleanups.push(() => view.destroy());

    view.focus();
    await waitForAnimationFrame();

    const cursor = view.dom.querySelector<HTMLElement>(".cm-fat-cursor");
    expect(cursor).not.toBeNull();

    const focusedStyle = getComputedStyle(cursor!);
    const focusedBackground = resolveCssVariables(focusedStyle.background);
    expect(focusedBackground).toBe("#5D4037");
    expectNoPink(focusedBackground);

    outsideButton.focus();
    view.dispatch({});
    await waitForAnimationFrame();

    const unfocusedStyle = getComputedStyle(cursor!);
    const unfocusedOutline = resolveCssVariables(unfocusedStyle.outlineColor);
    expect(unfocusedStyle.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(unfocusedOutline).toBe("#5D4037");
    expectNoPink(unfocusedOutline);
  });
});
