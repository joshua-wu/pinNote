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

  it("preserves transparent text for a focused partial fat cursor", () => {
    const partialFocusedRule = extractRuleBlock(
      editorCss,
      '.cm-editor.cm-focused .cm-fat-cursor[style*="color: transparent"]',
    );

    expect(partialFocusedRule).toBeDefined();
    expect(partialFocusedRule).toContain("color: transparent !important;");
  });
});
