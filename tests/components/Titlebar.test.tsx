import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Titlebar } from "../../src/components/Titlebar";

const mockTogglePin = vi.fn();
const mockToggleOutline = vi.fn();

vi.mock("../../src/lib/tauriCommands", () => ({
  setAlwaysOnTop: vi.fn(() => Promise.resolve()),
}));

vi.mock("../../src/stores/appStore", () => ({
  useAppStore: (selector: any) => {
    const state = {
      isPinned: false,
      isOutlineOpen: false,
      isDirty: false,
      fileName: "Untitled",
      togglePin: mockTogglePin,
      toggleOutline: mockToggleOutline,
    };
    return selector(state);
  },
}));

describe("Titlebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the filename", () => {
    render(<Titlebar />);
    expect(screen.getByText("Untitled")).toBeInTheDocument();
  });

  it("calls togglePin when pin button is clicked", () => {
    render(<Titlebar />);
    const pinButton = screen.getByLabelText("Toggle pin");
    fireEvent.click(pinButton);
    expect(mockTogglePin).toHaveBeenCalledOnce();
  });

  it("calls toggleOutline when outline button is clicked", () => {
    render(<Titlebar />);
    const outlineButton = screen.getByLabelText("Toggle outline");
    fireEvent.click(outlineButton);
    expect(mockToggleOutline).toHaveBeenCalledOnce();
  });
});
