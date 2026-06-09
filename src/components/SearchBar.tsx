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
      className="absolute top-0 right-0 z-50 m-2 rounded-lg shadow-lg p-2 flex flex-col gap-2 min-w-72"
      style={{
        background: "rgba(255, 249, 196, 0.97)",
        border: "1px solid var(--note-border)",
        color: "var(--note-text)",
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-2 py-1 text-sm rounded border-none outline-none"
          style={{
            background: "rgba(0, 0, 0, 0.06)",
            color: "var(--note-text)",
          }}
        />
        <button
          onClick={() => setCaseSensitive(!caseSensitive)}
          className="text-xs px-1.5 py-0.5 rounded"
          style={{
            background: caseSensitive ? "#1565C0" : "rgba(0, 0, 0, 0.06)",
            color: caseSensitive ? "white" : "var(--note-text-secondary)",
          }}
          title="Case sensitive"
        >
          Aa
        </button>
        <span className="text-xs min-w-8" style={{ color: "var(--note-text-muted)" }}>
          {matchCount}
        </span>
        <button
          aria-label="Close search"
          onClick={toggleSearch}
          style={{ color: "var(--note-text-muted)" }}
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
            className="flex-1 px-2 py-1 text-sm rounded border-none outline-none"
            style={{
              background: "rgba(0, 0, 0, 0.06)",
              color: "var(--note-text)",
            }}
          />
          <button
            onClick={handleReplace}
            className="text-xs px-2 py-0.5 rounded transition-colors"
            style={{ background: "rgba(0, 0, 0, 0.06)", color: "var(--note-text-secondary)" }}
          >
            Replace
          </button>
          <button
            onClick={handleReplaceAll}
            className="text-xs px-2 py-0.5 rounded transition-colors"
            style={{ background: "rgba(0, 0, 0, 0.06)", color: "var(--note-text-secondary)" }}
          >
            All
          </button>
        </div>
      )}
    </div>
  );
}
