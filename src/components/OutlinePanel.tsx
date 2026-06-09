import { useState, useEffect, useRef } from "react";
import { useAppStore } from "../stores/appStore";

interface HeadingItem {
  level: number;
  text: string;
  line: number;
}

function parseHeadings(content: string): HeadingItem[] {
  const headings: HeadingItem[] = [];
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(#{1,6})\s+(.+)/);
    if (match) {
      headings.push({
        level: match[1].length,
        text: match[2].trim(),
        line: i,
      });
    }
  }
  return headings;
}

export function OutlinePanel() {
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setHeadings(parseHeadings(useAppStore.getState().content));

    const unsub = useAppStore.subscribe((state, prev) => {
      if (state.content !== prev.content) {
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          setHeadings(parseHeadings(state.content));
        }, 300);
      }
    });
    return () => {
      unsub();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const scrollToHeading = (line: number) => {
    const cmElement = document.querySelector(".cm-editor");
    if (!cmElement) return;
    const cmLines = cmElement.querySelectorAll(".cm-line");
    if (cmLines[line]) {
      cmLines[line].scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      className="w-56 overflow-y-auto flex-shrink-0 transition-all duration-200"
      style={{
        borderLeft: "1px solid var(--note-border)",
        background: "rgba(255, 249, 196, 0.5)",
      }}
    >
      <div className="p-3">
        <h3
          className="text-xs font-semibold uppercase mb-2"
          style={{ color: "var(--note-text-muted)" }}
        >
          Outline
        </h3>
        {headings.length === 0 ? (
          <p className="text-xs" style={{ color: "var(--note-text-muted)" }}>
            No headings found
          </p>
        ) : (
          <ul className="space-y-0.5">
            {headings.map((h, i) => (
              <li key={`${h.level}-${h.text}-${i}`}>
                <button
                  onClick={() => scrollToHeading(h.line)}
                  className="w-full text-left text-sm py-1 px-1 rounded transition-colors truncate"
                  style={{
                    paddingLeft: `${(h.level - 1) * 0.75 + 0.25}rem`,
                    color: "var(--note-text-secondary)",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--note-interactive-hover)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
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
