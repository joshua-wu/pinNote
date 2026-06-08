import { useMemo } from "react";
import { useAppStore } from "../stores/appStore";

interface HeadingItem {
  level: number;
  text: string;
  id: string;
}

function parseHeadings(content: string): HeadingItem[] {
  const headings: HeadingItem[] = [];
  const lines = content.split("\n");

  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();
      const id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      headings.push({ level, text, id });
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
    <div className="w-56 border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 overflow-y-auto flex-shrink-0 transition-all duration-200">
      <div className="p-3">
        <h3 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 mb-2">
          Outline
        </h3>
        {headings.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-gray-500">
            No headings found
          </p>
        ) : (
          <ul className="space-y-0.5">
            {headings.map((h, i) => (
              <li key={`${h.id}-${i}`}>
                <button
                  onClick={() => scrollToHeading(h.text, h.level)}
                  className="w-full text-left text-sm py-1 px-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors truncate"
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
