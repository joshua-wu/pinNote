import {
  ViewPlugin,
  ViewUpdate,
  Decoration,
  DecorationSet,
  EditorView,
  WidgetType,
} from "@codemirror/view";
import { Range, RangeSet } from "@codemirror/state";
import { syntaxTree } from "@codemirror/language";
import katex from "katex";

interface TaskDecoration {
  from: number;
  to: number;
  checked: boolean;
}

class MathWidget extends WidgetType {
  constructor(private latex: string, private displayMode: boolean) {
    super();
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = `cm-math-widget ${this.displayMode ? "cm-math-block" : "cm-math-inline"}`;
    try {
      katex.render(this.latex, span, {
        displayMode: this.displayMode,
        throwOnError: false,
        output: "html",
      });
    } catch {
      span.textContent = this.latex;
      span.className += " cm-math-error";
    }
    return span;
  }
  eq(other: MathWidget) {
    return this.latex === other.latex && this.displayMode === other.displayMode;
  }
}

class BulletWidget extends WidgetType {
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-bullet-widget";
    span.textContent = "•";
    return span;
  }
}

class CheckboxWidget extends WidgetType {
  constructor(private checked: boolean) {
    super();
  }
  toDOM() {
    const span = document.createElement("span");
    span.className = `cm-checkbox-widget ${this.checked ? "cm-checkbox-checked" : ""}`;
    span.textContent = this.checked ? "☑" : "☐";
    return span;
  }
}

const codeBlockLine = Decoration.line({ class: "cm-codeblock" });
const codeBlockOpen = Decoration.line({ class: "cm-codeblock cm-codeblock-open" });
const codeBlockClose = Decoration.line({ class: "cm-codeblock cm-codeblock-close" });

function cursorWithin(cursorPos: number, from: number, to: number): boolean {
  return cursorPos >= from && cursorPos <= to;
}

function collectTaskDecorations(view: EditorView): Map<number, TaskDecoration> {
  const tasks = new Map<number, TaskDecoration>();
  const doc = view.state.doc;

  syntaxTree(view.state).iterate({
    enter(ref) {
      if (ref.name !== "TaskMarker") return;

      const task = ref.node.parent;
      const listItem = task?.name === "Task" ? task.parent : null;
      const listMark =
        listItem?.name === "ListItem" ? listItem.getChild("ListMark") : null;
      if (!listMark) return;

      let to = ref.to;
      while (to < doc.length && /[ \t]/.test(doc.sliceString(to, to + 1))) {
        to++;
      }

      const lineFrom = doc.lineAt(ref.from).from;
      tasks.set(lineFrom, {
        from:
          doc.lineAt(listMark.from).from === lineFrom
            ? listMark.from
            : ref.from,
        to,
        checked:
          doc.sliceString(ref.from + 1, ref.from + 2).toLowerCase() === "x",
      });
    },
  });

  return tasks;
}

function buildDecorations(view: EditorView): DecorationSet {
  const decorations: Range<Decoration>[] = [];
  const cursorPos = view.state.selection.main.head;
  let inCodeBlock = false;

  const doc = view.state.doc;
  const tasks = collectTaskDecorations(view);
  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    const text = line.text;
    const task = tasks.get(line.from);

    if (/^```/.test(text)) {
      if (!inCodeBlock) {
        decorations.push(codeBlockOpen.range(line.from));
        inCodeBlock = true;
      } else {
        decorations.push(codeBlockClose.range(line.from));
        inCodeBlock = false;
      }
      continue;
    }

    if (inCodeBlock && !task) {
      decorations.push(codeBlockLine.range(line.from));
      continue;
    }

    decorateLine(text, line.from, decorations, cursorPos, task);
  }

  return RangeSet.of(decorations, true);
}

function decorateLine(
  text: string,
  lineFrom: number,
  decorations: Range<Decoration>[],
  cursorPos: number,
  task?: TaskDecoration
) {
  const lineEnd = lineFrom + text.length;

  // Headings: hide `# ` prefix
  const headingMatch = text.match(/^(#{1,6})\s/);
  if (headingMatch) {
    const level = headingMatch[1].length;
    const prefixEnd = lineFrom + headingMatch[0].length;
    if (!cursorWithin(cursorPos, lineFrom, lineEnd)) {
      decorations.push(
        Decoration.replace({}).range(lineFrom, prefixEnd)
      );
    }
    decorations.push(
      Decoration.mark({ class: `cm-rendered-h${level}` }).range(
        prefixEnd,
        lineEnd
      )
    );
    return;
  }

  let inlineText = text;
  let inlineFrom = lineFrom;
  if (task) {
    if (!cursorWithin(cursorPos, task.from, task.to)) {
      decorations.push(
        Decoration.replace({ widget: new CheckboxWidget(task.checked) }).range(
          task.from,
          task.to
        )
      );
    }
    inlineText = text.slice(task.to - lineFrom);
    inlineFrom = task.to;
  }

  // Unordered list: `- ` or `* `
  const listMatch = text.match(/^(\s*)[-*]\s/);
  if (listMatch) {
    const indent = listMatch[1]?.length || 0;
    const bulletStart = lineFrom + indent;
    const bulletEnd = bulletStart + 2;
    if (
      bulletStart !== task?.from &&
      !cursorWithin(cursorPos, bulletStart, bulletEnd)
    ) {
      decorations.push(
        Decoration.replace({ widget: new BulletWidget() }).range(
          bulletStart,
          bulletEnd
        )
      );
    }
  }

  // Blockquote: hide `> ` prefix
  const quoteMatch = text.match(/^>\s/);
  if (quoteMatch) {
    if (!cursorWithin(cursorPos, lineFrom, lineFrom + 2)) {
      decorations.push(
        Decoration.replace({}).range(lineFrom, lineFrom + 2)
      );
    }
    decorations.push(
      Decoration.mark({ class: "cm-rendered-blockquote" }).range(
        lineFrom + 2,
        lineEnd
      )
    );
    if (task) {
      decorateInline(inlineText, inlineFrom, decorations, cursorPos);
    }
    return;
  }

  decorateInline(inlineText, inlineFrom, decorations, cursorPos);
}

function decorateInline(
  text: string,
  lineFrom: number,
  decorations: Range<Decoration>[],
  cursorPos: number
) {
  let match;

  // Bold: **text**
  const boldRegex = /\*\*(.+?)\*\*/g;
  while ((match = boldRegex.exec(text)) !== null) {
    const start = lineFrom + match.index;
    const end = start + match[0].length;
    if (cursorWithin(cursorPos, start, end)) continue;
    decorations.push(Decoration.replace({}).range(start, start + 2));
    decorations.push(
      Decoration.mark({ class: "cm-rendered-bold" }).range(
        start + 2,
        start + 2 + match[1].length
      )
    );
    decorations.push(
      Decoration.replace({}).range(
        start + 2 + match[1].length,
        end
      )
    );
  }

  // Italic: *text* (but not **)
  const italicRegex = /(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g;
  while ((match = italicRegex.exec(text)) !== null) {
    const start = lineFrom + match.index;
    const end = start + match[0].length;
    if (cursorWithin(cursorPos, start, end)) continue;
    decorations.push(Decoration.replace({}).range(start, start + 1));
    decorations.push(
      Decoration.mark({ class: "cm-rendered-italic" }).range(
        start + 1,
        start + 1 + match[1].length
      )
    );
    decorations.push(
      Decoration.replace({}).range(
        start + 1 + match[1].length,
        end
      )
    );
  }

  // Strikethrough: ~~text~~
  const strikeRegex = /~~(.+?)~~/g;
  while ((match = strikeRegex.exec(text)) !== null) {
    const start = lineFrom + match.index;
    const end = start + match[0].length;
    if (cursorWithin(cursorPos, start, end)) continue;
    decorations.push(Decoration.replace({}).range(start, start + 2));
    decorations.push(
      Decoration.mark({ class: "cm-rendered-strikethrough" }).range(
        start + 2,
        start + 2 + match[1].length
      )
    );
    decorations.push(
      Decoration.replace({}).range(
        start + 2 + match[1].length,
        end
      )
    );
  }

  // Inline code: `text`
  const codeRegex = /`([^`]+)`/g;
  while ((match = codeRegex.exec(text)) !== null) {
    const start = lineFrom + match.index;
    const end = start + match[0].length;
    if (cursorWithin(cursorPos, start, end)) continue;
    decorations.push(Decoration.replace({}).range(start, start + 1));
    decorations.push(
      Decoration.mark({ class: "cm-rendered-code" }).range(
        start + 1,
        start + 1 + match[1].length
      )
    );
    decorations.push(
      Decoration.replace({}).range(
        start + 1 + match[1].length,
        end
      )
    );
  }

  // Links: [text](url)
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  while ((match = linkRegex.exec(text)) !== null) {
    const start = lineFrom + match.index;
    const end = start + match[0].length;
    const linkText = match[1];
    if (cursorWithin(cursorPos, start, end)) continue;
    decorations.push(Decoration.replace({}).range(start, start + 1));
    decorations.push(
      Decoration.mark({ class: "cm-rendered-link" }).range(
        start + 1,
        start + 1 + linkText.length
      )
    );
    decorations.push(
      Decoration.replace({}).range(
        start + 1 + linkText.length,
        end
      )
    );
  }

  // Inline math: $...$  (not $$)
  const inlineMathRegex = /(?<!\$)\$(?!\$)([^$\n]+?)\$(?!\$)/g;
  while ((match = inlineMathRegex.exec(text)) !== null) {
    const start = lineFrom + match.index;
    const end = start + match[0].length;
    if (cursorWithin(cursorPos, start, end)) continue;
    decorations.push(
      Decoration.replace({ widget: new MathWidget(match[1], false) }).range(
        start,
        end
      )
    );
  }

  // Block math: $$...$$  (on single line)
  const blockMathRegex = /\$\$(.+?)\$\$/g;
  while ((match = blockMathRegex.exec(text)) !== null) {
    const start = lineFrom + match.index;
    const end = start + match[0].length;
    if (cursorWithin(cursorPos, start, end)) continue;
    decorations.push(
      Decoration.replace({ widget: new MathWidget(match[1], true) }).range(
        start,
        end
      )
    );
  }
}

export const livePreviewPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = buildDecorations(view);
    }
    update(update: ViewUpdate) {
      if (
        update.docChanged ||
        update.selectionSet ||
        update.viewportChanged ||
        syntaxTree(update.startState) !== syntaxTree(update.state)
      ) {
        this.decorations = buildDecorations(update.view);
      }
    }
  },
  {
    decorations: (v) => v.decorations,
  }
);
