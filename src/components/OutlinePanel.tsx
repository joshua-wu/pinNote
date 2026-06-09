import { useMemo } from "react";
import { useAppStore } from "../stores/appStore";

interface HeadingItem {
  level: number;
  text: string;
}

function parseHeadings(html: string): HeadingItem[] {
  const headings: HeadingItem[] = [];
  const regex = /<h([1-6])[^>]*>(.*?)<\/h[1-6]>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const level = parseInt(match[1], 10);
    const text = match[2].replace(/<[^>]+>/g, "").trim();
    if (text) {
      headings.push({ level, text });
    }
  }
  return headings;
}

export function OutlinePanel() {
  const content = useAppStore((s) => s.content);
  const headings = useMemo(() => parseHeadings(content), [content]);

  const scrollToHeading = (text: string, level: number) => {
    const tag = `h${level}`;
    const elements = document.querySelectorAll(`.ProseMirror ${tag}`);
    for (const el of elements) {
      if (el.textContent?.trim() === text) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
  };

  return (
    <div className="w-56 border-l border-gray-200 dark:border-[var(--bt-border)] bg-gray-50 dark:bg-[var(--bt-bg-secondary)] overflow-y-auto flex-shrink-0 transition-all duration-200">
      <div className="p-3">
        <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-[var(--bt-text-muted)] mb-2">
          Outline
        </h3>
        {headings.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-[var(--bt-text-muted)]">
            No headings found
          </p>
        ) : (
          <ul className="space-y-0.5">
            {headings.map((h, i) => (
              <li key={`${h.level}-${h.text}-${i}`}>
                <button
                  onClick={() => scrollToHeading(h.text, h.level)}
                  className="w-full text-left text-sm py-1 px-1 rounded hover:bg-gray-200 dark:hover:bg-[var(--bt-interactive-hover)] transition-colors truncate"
                  style={{ paddingLeft: `${(h.level - 1) * 0.75 + 0.25}rem` }}
                  title={h.text}
                >
                  {h.text}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
