import { useState, useEffect, useRef, useCallback } from "react";
import { useAppStore } from "../stores/appStore";
import type { Editor } from "@tiptap/react";

interface SearchBarProps {
  editor: Editor | null;
}

export function SearchBar({ editor }: SearchBarProps) {
  const isSearchOpen = useAppStore((s) => s.isSearchOpen);
  const isReplaceOpen = useAppStore((s) => s.isReplaceOpen);
  const toggleSearch = useAppStore((s) => s.toggleSearch);
  const [query, setQuery] = useState("");
  const [replacement, setReplacement] = useState("");
  const [matchCount, setMatchCount] = useState(0);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!editor || !query) {
      setMatchCount(0);
      return;
    }
    const text = editor.getText();
    const flags = caseSensitive ? "g" : "gi";
    const regex = new RegExp(
      query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      flags,
    );
    const matches = text.match(regex);
    setMatchCount(matches ? matches.length : 0);
  }, [query, editor, caseSensitive]);

  const handleReplace = useCallback(() => {
    if (!editor || !query) return;
    const { state } = editor;
    const { from, to } = state.selection;
    const selectedText = state.doc.textBetween(from, to);
    const matches = caseSensitive
      ? selectedText === query
      : selectedText.toLowerCase() === query.toLowerCase();
    if (matches) {
      editor
        .chain()
        .focus()
        .deleteSelection()
        .insertContent(replacement)
        .run();
    }
  }, [editor, query, replacement, caseSensitive]);

  const handleReplaceAll = useCallback(() => {
    if (!editor || !query) return;
    const text = editor.getText();
    const flags = caseSensitive ? "g" : "gi";
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, flags);
    if (!regex.test(text)) return;

    const { doc, tr } = editor.state;
    const replacements: { from: number; to: number }[] = [];
    doc.descendants((node, pos) => {
      if (!node.isText || !node.text) return;
      let match;
      const nodeRegex = new RegExp(escaped, flags);
      while ((match = nodeRegex.exec(node.text)) !== null) {
        replacements.push({
          from: pos + match.index,
          to: pos + match.index + match[0].length,
        });
      }
    });

    for (let i = replacements.length - 1; i >= 0; i--) {
      const { from, to } = replacements[i];
      if (replacement) {
        tr.replaceWith(from, to, editor.state.schema.text(replacement));
      } else {
        tr.delete(from, to);
      }
    }
    editor.view.dispatch(tr);
  }, [editor, query, replacement, caseSensitive]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      toggleSearch();
    }
  };

  if (!isSearchOpen) return null;

  return (
    <div
      className="absolute top-0 right-0 z-50 m-2 bg-white dark:bg-[var(--bt-bg-tertiary)] border border-gray-300 dark:border-[var(--bt-border)] rounded-lg shadow-lg p-2 flex flex-col gap-2 min-w-72"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-2 py-1 text-sm bg-gray-100 dark:bg-[var(--bt-interactive)] rounded border-none outline-none"
        />
        <button
          onClick={() => setCaseSensitive(!caseSensitive)}
          className={`text-xs px-1.5 py-0.5 rounded ${caseSensitive ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-[var(--bt-interactive-hover)]"}`}
          title="Case sensitive"
        >
          Aa
        </button>
        <span className="text-xs text-gray-500 min-w-8">{matchCount}</span>
        <button
          aria-label="Close search"
          onClick={toggleSearch}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          ✕
        </button>
      </div>
      {isReplaceOpen && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Replace..."
            value={replacement}
            onChange={(e) => setReplacement(e.target.value)}
            className="flex-1 px-2 py-1 text-sm bg-gray-100 dark:bg-[var(--bt-interactive)] rounded border-none outline-none"
          />
          <button
            onClick={handleReplace}
            className="text-xs px-2 py-0.5 rounded bg-gray-200 dark:bg-[var(--bt-interactive)] hover:bg-gray-300 dark:hover:bg-[var(--bt-interactive-hover)]"
          >
            Replace
          </button>
          <button
            onClick={handleReplaceAll}
            className="text-xs px-2 py-0.5 rounded bg-gray-200 dark:bg-[var(--bt-interactive)] hover:bg-gray-300 dark:hover:bg-[var(--bt-interactive-hover)]"
          >
            All
          </button>
        </div>
      )}
    </div>
  );
}
