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
    if (selectedText.toLowerCase() === query.toLowerCase()) {
      editor
        .chain()
        .focus()
        .deleteSelection()
        .insertContent(replacement)
        .run();
    }
  }, [editor, query, replacement]);

  const handleReplaceAll = useCallback(() => {
    if (!editor || !query) return;
    const content = editor.getHTML();
    const flags = caseSensitive ? "g" : "gi";
    const regex = new RegExp(
      query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      flags,
    );
    const newContent = content.replace(regex, replacement);
    editor.commands.setContent(newContent);
  }, [editor, query, replacement, caseSensitive]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      toggleSearch();
    }
  };

  if (!isSearchOpen) return null;

  return (
    <div
      className="absolute top-0 right-0 z-50 m-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg p-2 flex flex-col gap-2 min-w-72"
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-2 py-1 text-sm bg-gray-100 dark:bg-gray-700 rounded border-none outline-none"
        />
        <button
          onClick={() => setCaseSensitive(!caseSensitive)}
          className={`text-xs px-1.5 py-0.5 rounded ${caseSensitive ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-600"}`}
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
            className="flex-1 px-2 py-1 text-sm bg-gray-100 dark:bg-gray-700 rounded border-none outline-none"
          />
          <button
            onClick={handleReplace}
            className="text-xs px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
          >
            Replace
          </button>
          <button
            onClick={handleReplaceAll}
            className="text-xs px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500"
          >
            All
          </button>
        </div>
      )}
    </div>
  );
}
