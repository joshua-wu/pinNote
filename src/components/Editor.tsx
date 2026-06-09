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

const blueTopazHighlight = HighlightStyle.define([
  { tag: tags.heading1, color: "#3a8fff", fontWeight: "700", fontSize: "1.6em" },
  { tag: tags.heading2, color: "#4caf7c", fontWeight: "600", fontSize: "1.4em" },
  { tag: tags.heading3, color: "#2bb5a0", fontWeight: "600", fontSize: "1.25em" },
  { tag: tags.heading4, color: "#8a8a8a", fontWeight: "600", fontSize: "1.1em" },
  { tag: tags.heading5, color: "#2bb5a0", fontWeight: "600" },
  { tag: tags.heading6, color: "#9c7cdb", fontWeight: "600" },
  { tag: tags.strong, color: "#e67e22", fontWeight: "700" },
  { tag: tags.emphasis, color: "#56c8d8", fontStyle: "italic" },
  { tag: tags.strikethrough, textDecoration: "line-through" },
  { tag: tags.link, color: "#5b9ef5", textDecoration: "underline" },
  { tag: tags.url, color: "#5b9ef5", textDecoration: "underline" },
  { tag: tags.labelName, color: "#5b9ef5", textDecoration: "underline" },
  { tag: tags.quote, color: "#8a8a8a", fontStyle: "italic" },
  { tag: tags.monospace, color: "#e6a855", fontFamily: "'JetBrains Mono', monospace" },
  { tag: tags.processingInstruction, color: "#8a8a8a" },
  { tag: tags.keyword, color: "#478fee" },
  { tag: tags.string, color: "#abd58e" },
  { tag: tags.comment, color: "#568060" },
  { tag: tags.function(tags.variableName), color: "#cac685" },
  { tag: tags.variableName, color: "#db7c84" },
  { tag: tags.attributeName, color: "#a0c7e9" },
  { tag: tags.number, color: "#d6b87f" },
  { tag: tags.typeName, color: "#c594d4" },
  { tag: tags.operator, color: "#abb2bf" },
  { tag: tags.punctuation, color: "#abb2bf" },
  { tag: tags.meta, color: "#a89984" },
  { tag: tags.contentSeparator, color: "#4a4a4a" },
  { tag: tags.list, color: "#2bb5a0" },
]);

const blueTopazTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "#bdbdbd",
    height: "100%",
  },
  ".cm-content": {
    padding: "1rem",
    caretColor: "#bdbdbd",
    fontFamily: "inherit",
  },
  ".cm-cursor": {
    borderLeftColor: "#bdbdbd",
  },
  ".cm-activeLine": {
    backgroundColor: "rgba(255, 255, 255, 0.03)",
  },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
    backgroundColor: "rgba(71, 143, 238, 0.25) !important",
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
}, { dark: true });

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
        blueTopazTheme,
        syntaxHighlighting(blueTopazHighlight),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        history(),
        drawSelection(),
        highlightActiveLine(),
        bracketMatching(),
        placeholder("Start writing..."),
        emacs(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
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
