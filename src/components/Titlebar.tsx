import { getCurrentWindow } from "@tauri-apps/api/window";
import { useAppStore } from "../stores/appStore";
import { setAlwaysOnTop } from "../lib/tauriCommands";

export function Titlebar() {
  const isPinned = useAppStore((s) => s.isPinned);
  const isOutlineOpen = useAppStore((s) => s.isOutlineOpen);
  const isDirty = useAppStore((s) => s.isDirty);
  const fileName = useAppStore((s) => s.fileName);
  const togglePin = useAppStore((s) => s.togglePin);
  const toggleOutline = useAppStore((s) => s.toggleOutline);

  const handleTogglePin = () => {
    const willBePinned = !isPinned;
    togglePin();
    setAlwaysOnTop(willBePinned).catch(() => {});
  };

  const handleClose = () => {
    getCurrentWindow().close();
  };

  const handleMinimize = () => {
    getCurrentWindow().minimize();
  };

  const handleMaximize = () => {
    getCurrentWindow().toggleMaximize();
  };

  return (
    <div
      className="h-8 flex items-center justify-between px-2 select-none"
      style={{
        borderBottom: "1px solid var(--note-border)",
        background: "var(--note-bg-titlebar)",
      }}
      data-tauri-drag-region
    >
      <div className="flex items-center gap-1.5 pl-1">
        <button
          aria-label="Close window"
          onClick={handleClose}
          className="w-3 h-3 rounded-full transition-colors group flex items-center justify-center opacity-60 hover:opacity-100"
          style={{ background: "#E53935" }}
        >
          <svg width="6" height="6" viewBox="0 0 6 6" className="opacity-0 group-hover:opacity-100" fill="white">
            <path d="M0.5 0.5L5.5 5.5M5.5 0.5L0.5 5.5" stroke="white" strokeWidth="1.2" />
          </svg>
        </button>
        <button
          aria-label="Minimize window"
          onClick={handleMinimize}
          className="w-3 h-3 rounded-full transition-colors group flex items-center justify-center opacity-60 hover:opacity-100"
          style={{ background: "#FBC02D" }}
        >
          <svg width="6" height="2" viewBox="0 0 6 2" className="opacity-0 group-hover:opacity-100">
            <path d="M0.5 1H5.5" stroke="#886600" strokeWidth="1.2" />
          </svg>
        </button>
        <button
          aria-label="Maximize window"
          onClick={handleMaximize}
          className="w-3 h-3 rounded-full transition-colors group flex items-center justify-center opacity-60 hover:opacity-100"
          style={{ background: "#4CAF50" }}
        >
          <svg width="6" height="6" viewBox="0 0 6 6" className="opacity-0 group-hover:opacity-100">
            <path d="M1 3L3 1L5 3M1 3L3 5L5 3" stroke="#1B5E20" strokeWidth="1" fill="none" />
          </svg>
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center" data-tauri-drag-region>
        <button
          aria-label="Toggle pin"
          onClick={handleTogglePin}
          className="flex items-center justify-center rounded transition-all mr-1"
          style={{
            fontSize: "14px",
            lineHeight: 1,
            padding: "2px 4px",
            opacity: isPinned ? 1 : 0.5,
            transform: isPinned ? "rotate(-45deg) scale(1.1)" : "none",
            filter: isPinned ? "drop-shadow(0 1px 2px rgba(0,0,0,0.3))" : "none",
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "var(--note-interactive-hover)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
        >
          📌
        </button>
        <span
          className="text-xs font-medium"
          style={{ color: "var(--note-text-secondary)", opacity: 0.7 }}
          data-tauri-drag-region
        >
          {isDirty ? "● " : ""}
          {fileName}
        </span>
      </div>
      <button
        aria-label="Toggle outline"
        onClick={toggleOutline}
        className="w-6 h-6 flex items-center justify-center rounded transition-colors"
        style={{
          color: "var(--note-text-secondary)",
          background: isOutlineOpen ? "var(--note-interactive-hover)" : "transparent",
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = "var(--note-interactive-hover)"}
        onMouseLeave={(e) => {
          if (!isOutlineOpen) e.currentTarget.style.background = "transparent";
        }}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
          <path d="M2 3h12v1H2V3zm0 4h8v1H2V7zm0 4h10v1H2v-1zm11-4h2v1h-2V7zm0 4h2v1h-2v-1z" />
        </svg>
      </button>
    </div>
  );
}
