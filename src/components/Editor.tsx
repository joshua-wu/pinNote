import { useEffect, useRef } from "react";
import { EditorView, keymap, placeholder, drawSelection, highlightActiveLine } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { defaultKeymap, indentWithTab, history, historyKeymap } from "@codemirror/commands";
import { syntaxHighlighting, HighlightStyle, bracketMatching } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { emacs } from "@replit/codemirror-emacs";
import { useAppStore } from "../stores/appStore";
import { livePreviewPlugin } from "../lib/livePreview";
import "katex/dist/katex.min.css";

const stickyNoteHighlight = HighlightStyle.define([
  { tag: tags.heading1, color: "#1565C0", fontWeight: "700", fontSize: "1.6em" },
  { tag: tags.heading2, color: "#2E7D32", fontWeight: "600", fontSize: "1.4em" },
  { tag: tags.heading3, color: "#00838F", fontWeight: "600", fontSize: "1.25em" },
  { tag: tags.heading4, color: "#6D4C41", fontWeight: "600", fontSize: "1.1em" },
  { tag: tags.heading5, color: "#00838F", fontWeight: "600" },
  { tag: tags.heading6, color: "#6A1B9A", fontWeight: "600" },
  { tag: tags.strong, color: "#E65100", fontWeight: "700" },
  { tag: tags.emphasis, color: "#00838F", fontStyle: "italic" },
  { tag: tags.strikethrough, textDecoration: "line-through" },
  { tag: tags.link, color: "#1565C0", textDecoration: "underline" },
  { tag: tags.url, color: "#1565C0", textDecoration: "underline" },
  { tag: tags.labelName, color: "#1565C0", textDecoration: "underline" },
  { tag: tags.quote, color: "#8D6E63", fontStyle: "italic" },
  { tag: tags.monospace, color: "#E65100", fontFamily: "'JetBrains Mono', monospace", borderRadius: "4px", padding: "0.15em 0.1em" },
  { tag: tags.processingInstruction, color: "#8D6E63" },
  { tag: tags.keyword, color: "#1565C0" },
  { tag: tags.string, color: "#2E7D32" },
  { tag: tags.comment, color: "#8D6E63" },
  { tag: tags.function(tags.variableName), color: "#6A1B9A" },
  { tag: tags.variableName, color: "#C62828" },
  { tag: tags.attributeName, color: "#00838F" },
  { tag: tags.number, color: "#E65100" },
  { tag: tags.typeName, color: "#6A1B9A" },
  { tag: tags.operator, color: "#5D4037" },
  { tag: tags.punctuation, color: "#5D4037" },
  { tag: tags.meta, color: "#8D6E63" },
  { tag: tags.contentSeparator, color: "#D7CCC8" },
  { tag: tags.list, color: "#2E7D32" },
]);

const stickyNoteTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "#4E342E",
    height: "100%",
  },
  ".cm-content": {
    padding: "1rem",
    caretColor: "#5D4037",
    fontFamily: "inherit",
  },
  ".cm-cursor": {
    borderLeftColor: "#5D4037",
  },
  ".cm-activeLine": {
    backgroundColor: "rgba(0, 0, 0, 0.03)",
  },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
    backgroundColor: "rgba(139, 90, 43, 0.2) !important",
  },
  ".cm-gutters": {
    display: "none",
  },
  ".cm-scroller": {
    overflow: "auto",
    fontFamily: "inherit",
  },
  "&.cm-focused": {
    outline: "none",
  },
  ".cm-line": {
    padding: "0 0",
  },
  ".tok-monospace": {
    padding: "0.05em 0.12em",
    borderRadius: "3px",
    border: "1px solid rgba(78, 52, 46, 0.2)",
  },
}, { dark: false });

interface EditorProps {
  onViewReady?: (view: EditorView) => void;
}

export function Editor({ onViewReady }: EditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const isInternalUpdate = useRef(false);
  const fontSize = useAppStore((s) => s.fontSize);
  const lineSpacing = useAppStore((s) => s.lineSpacing);

  useEffect(() => {
    if (!containerRef.current) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        isInternalUpdate.current = true;
        useAppStore.getState().setContent(update.state.doc.toString());
      }
    });

    const state = EditorState.create({
      doc: useAppStore.getState().content,
      extensions: [
        stickyNoteTheme,
        syntaxHighlighting(stickyNoteHighlight),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        history(),
        drawSelection(),
        highlightActiveLine(),
        bracketMatching(),
        placeholder("Start writing..."),
        emacs(),
        keymap.of([
          {
            key: "Ctrl-u",
            run: (view) => {
              const { head } = view.state.selection.main;
              const line = view.state.doc.lineAt(head);
              if (head > line.from) {
                view.dispatch({ changes: { from: line.from, to: head } });
              }
              return true;
            },
          },
          ...defaultKeymap,
          ...historyKeymap,
          indentWithTab,
        ]),
        updateListener,
        EditorView.lineWrapping,
        livePreviewPlugin,
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });

    viewRef.current = view;
    if (onViewReady) onViewReady(view);

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const unsub = useAppStore.subscribe((state, prev) => {
      if (state.content !== prev.content) {
        if (isInternalUpdate.current) {
          isInternalUpdate.current = false;
          return;
        }
        const currentDoc = view.state.doc.toString();
        if (currentDoc === state.content) return;
        view.dispatch({
          changes: { from: 0, to: currentDoc.length, insert: state.content },
        });
      }
    });
    return unsub;
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-hidden"
      style={{
        fontSize: `${fontSize}px`,
        lineHeight: `${lineSpacing}`,
      }}
    />
  );
}
