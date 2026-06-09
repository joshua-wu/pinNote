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

  it("counts words in plain HTML paragraph", async () => {
    mockStore("<p>one two three four five</p>");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("5 words")).toBeInTheDocument();
  });

  it("strips HTML tags and counts correctly", async () => {
    mockStore("<p>Hello <strong>brave</strong> new <em>world</em></p>");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("4 words")).toBeInTheDocument();
  });

  it("counts characters excluding HTML tags", async () => {
    mockStore("<p>abc</p>");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("3 chars")).toBeInTheDocument();
  });

  it("handles multiple headings and paragraphs", async () => {
    mockStore("<h1>Title</h1><p>First paragraph here</p><h2>Sub</h2><p>More text</p>");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("7 words")).toBeInTheDocument();
  });

  it("handles empty content", async () => {
    mockStore("<p></p>");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("0 words")).toBeInTheDocument();
  });

  it("handles nested formatting", async () => {
    mockStore("<p><strong><em>bold italic</em></strong> plain</p>");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("3 words")).toBeInTheDocument();
  });

  it("shows reading time of at least 1 min", async () => {
    mockStore("<p>word</p>");
    const { WordCount: WC } = await import("../../src/components/WordCount");
    render(<WC />);
    expect(screen.getByText("~1 min read")).toBeInTheDocument();
  });

  it("returns null when not visible", async () => {
    mockStore("<p>test</p>", false);
    const { WordCount: WC } = await import("../../src/components/WordCount");
    const { container } = render(<WC />);
    expect(container.firstChild).toBeNull();
  });
});
