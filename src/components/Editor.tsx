import { useEffect, useRef } from "react";
import { EditorView, keymap, placeholder, drawSelection, highlightActiveLine } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { defaultKeymap, indentWithTab, history, historyKeymap } from "@codemirror/commands";
import { syntaxHighlighting, bracketMatching } from "@codemirror/language";
import { emacs } from "@replit/codemirror-emacs";
import { useAppStore } from "../stores/appStore";
import { livePreviewPlugin } from "../lib/livePreview";
import { stickyNoteHighlight, tabConfig } from "../lib/editorConfig";
import "katex/dist/katex.min.css";

const stickyNoteTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "#4E342E",
    height: "100%",
  },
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
        tabConfig,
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
