import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { WordCount } from "../../src/components/WordCount";

function mockStore(content: string, visible = true) {
  vi.doMock("../../src/stores/appStore", () => ({
    useAppStore: (selector: (s: Record<string, unknown>) => unknown) => {
      const state: Record<string, unknown> = {
        content,
        isWordCountVisible: visible,
        toggleWordCount: vi.fn(),
      };
      return selector(state);
    },
  }));
}

describe("WordCount accuracy", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("counts words in plain paragraph", async () => {
    mockStore("one two three four five");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("5 words")).toBeInTheDocument();
  });

  it("strips markdown formatting and counts correctly", async () => {
    mockStore("Hello **brave** new *world*");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("4 words")).toBeInTheDocument();
  });

  it("counts characters excluding markdown syntax", async () => {
    mockStore("abc");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("3 chars")).toBeInTheDocument();
  });

  it("handles multiple headings and paragraphs", async () => {
    mockStore("# Title\nFirst paragraph here\n## Sub\nMore text");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("7 words")).toBeInTheDocument();
  });

  it("handles empty content", async () => {
    mockStore("");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("0 words")).toBeInTheDocument();
  });

  it("handles nested formatting", async () => {
    mockStore("***bold italic*** plain");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("3 words")).toBeInTheDocument();
  });

  it("shows reading time of at least 1 min", async () => {
    mockStore("word");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("~1 min read")).toBeInTheDocument();
  });

  it("returns null when not visible", async () => {
    mockStore("test", false);
    const { WordCount: WC } = await import("../../src/components/WordCount");
    const { container } = render(<WC />);
    expect(container.firstChild).toBeNull();
  });
});
