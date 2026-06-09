import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { OutlinePanel } from "../../src/components/OutlinePanel";

const mockState = {
  content: "# Title\n## Section 1\n### Sub\n## Section 2",
};

vi.mock("../../src/stores/appStore", () => ({
  useAppStore: Object.assign(
    (selector: any) => selector(mockState),
    {
      getState: () => mockState,
      subscribe: () => () => {},
    }
  ),
}));

describe("OutlinePanel", () => {
  it("renders headings from content", () => {
    render(<OutlinePanel />);
    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Section 1")).toBeInTheDocument();
    expect(screen.getByText("Sub")).toBeInTheDocument();
    expect(screen.getByText("Section 2")).toBeInTheDocument();
  });

  it("displays outline header", () => {
    render(<OutlinePanel />);
    expect(screen.getByText("Outline")).toBeInTheDocument();
  });

  it("renders correct number of heading buttons", () => {
    render(<OutlinePanel />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
  });
});
