import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SearchBar } from "../../src/components/SearchBar";

vi.mock("../../src/stores/appStore", () => ({
  useAppStore: (selector: any) => {
    const state = {
      isSearchOpen: true,
      isReplaceOpen: false,
      toggleSearch: vi.fn(),
    };
    return selector(state);
  },
}));

describe("SearchBar", () => {
  it("renders search input when open", () => {
    render(<SearchBar editorView={null} />);
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
  });

  it("shows close button", () => {
    render(<SearchBar editorView={null} />);
    expect(screen.getByLabelText("Close search")).toBeInTheDocument();
  });
});
