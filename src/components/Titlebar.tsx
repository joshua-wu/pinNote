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

  return (
    <div
      className="h-8 flex items-center justify-between px-2 select-none"
      style={{
        borderBottom: "1px solid var(--note-border)",
        background: "var(--note-bg-titlebar)",
      }}
      data-tauri-drag-region
    >
      <div className="flex items-center gap-1.5 pl-8">
        <button
          aria-label="Close window"
          onClick={handleClose}
          className="w-3 h-3 rounded-full transition-colors group flex items-center justify-center opacity-40 hover:opacity-100"
          style={{ background: "#E53935" }}
        >
          <svg
            width="6"
            height="6"
            viewBox="0 0 6 6"
            className="opacity-0 group-hover:opacity-100"
            fill="white"
          >
            <path d="M0.5 0.5L5.5 5.5M5.5 0.5L0.5 5.5" stroke="white" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center" data-tauri-drag-region>
        <button
          aria-label="Toggle pin"
          onClick={handleTogglePin}
          className="w-6 h-6 flex items-center justify-center rounded transition-colors mr-1"
          style={{ color: "var(--note-text-secondary)" }}
          onMouseEnter={(e) => e.currentTarget.style.background = "var(--note-interactive-hover)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
        >
          {isPinned ? (
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4.146.146A.5.5 0 0 1 4.5 0h7a.5.5 0 0 1 .5.5c0 .68-.342 1.174-.646 1.479-.126.125-.25.224-.354.298v4.431l.078.048c.203.127.476.314.751.555C12.36 7.775 13 8.527 13 9.5a.5.5 0 0 1-.5.5h-4v4.5a.5.5 0 0 1-1 0V10h-4A.5.5 0 0 1 3 9.5c0-.973.64-1.725 1.17-2.189A5.921 5.921 0 0 1 5 6.708V2.277a2.77 2.77 0 0 1-.354-.298C4.342 1.674 4 1.179 4 .5a.5.5 0 0 1 .146-.354z" />
            </svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M4.146.146A.5.5 0 0 1 4.5 0h7a.5.5 0 0 1 .5.5c0 .68-.342 1.174-.646 1.479-.126.125-.25.224-.354.298v4.431l.078.048c.203.127.476.314.751.555C12.36 7.775 13 8.527 13 9.5a.5.5 0 0 1-.5.5h-4v4.5a.5.5 0 0 1-1 0V10h-4A.5.5 0 0 1 3 9.5c0-.973.64-1.725 1.17-2.189A5.921 5.921 0 0 1 5 6.708V2.277a2.77 2.77 0 0 1-.354-.298C4.342 1.674 4 1.179 4 .5a.5.5 0 0 1 .146-.354z" />
            </svg>
          )}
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
