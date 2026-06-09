import { useState, useEffect, useRef, useCallback } from "react";
import { EditorView } from "@codemirror/view";
import { SearchQuery, findNext, findPrevious, replaceNext, replaceAll, setSearchQuery } from "@codemirror/search";
import { useAppStore } from "../stores/appStore";

interface SearchBarProps {
  editorView: EditorView | null;
}

export function SearchBar({ editorView }: SearchBarProps) {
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
    if (!editorView || !query) {
      setMatchCount(0);
      return;
    }
    const text = editorView.state.doc.toString();
    const flags = caseSensitive ? "g" : "gi";
    const regex = new RegExp(
      query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      flags,
    );
    const matches = text.match(regex);
    setMatchCount(matches ? matches.length : 0);

    const searchQuery = new SearchQuery({
      search: query,
      replace: replacement,
      caseSensitive,
      literal: true,
    });
    editorView.dispatch({ effects: setSearchQuery.of(searchQuery) });
  }, [query, editorView, caseSensitive, replacement]);

  const handleFindNext = useCallback(() => {
    if (!editorView) return;
    findNext(editorView);
  }, [editorView]);

  const handleFindPrev = useCallback(() => {
    if (!editorView) return;
    findPrevious(editorView);
  }, [editorView]);

  const handleReplace = useCallback(() => {
    if (!editorView || !query) return;
    replaceNext(editorView);
  }, [editorView, query]);

  const handleReplaceAll = useCallback(() => {
    if (!editorView || !query) return;
    replaceAll(editorView);
  }, [editorView, query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      toggleSearch();
    } else if (e.key === "Enter") {
      if (e.shiftKey) {
        handleFindPrev();
      } else {
        handleFindNext();
      }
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
