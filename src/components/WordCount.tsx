import { useMemo, useEffect } from "react";
import { useAppStore } from "../stores/appStore";

function stripMarkdown(md: string): string {
  return md
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/^>\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function WordCount() {
  const content = useAppStore((s) => s.content);
  const isVisible = useAppStore((s) => s.isWordCountVisible);
  const toggleWordCount = useAppStore((s) => s.toggleWordCount);

  const stats = useMemo(() => {
    const text = stripMarkdown(content);
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    const readingTime = Math.max(1, Math.ceil(words / 200));
    return { words, chars, readingTime };
  }, [content]);

  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(() => {
      toggleWordCount();
    }, 5000);
    return () => clearTimeout(timer);
  }, [isVisible, toggleWordCount]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 rounded-lg shadow-lg px-3 py-2 text-xs flex gap-3"
      style={{
        background: "rgba(255, 224, 130, 0.95)",
        border: "1px solid var(--note-border)",
        color: "var(--note-text-muted)",
      }}
    >
      <span>{stats.words} words</span>
      <span>{stats.chars} chars</span>
      <span>~{stats.readingTime} min read</span>
    </div>
  );
}
