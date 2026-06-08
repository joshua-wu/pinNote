import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { OutlinePanel } from "../../src/components/OutlinePanel";

vi.mock("../../src/stores/appStore", () => ({
  useAppStore: (selector: any) => {
    const state = {
      content: "<h1>Title</h1><h2>Section 1</h2><h3>Sub</h3><h2>Section 2</h2>",
    };
    return selector(state);
  },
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
