import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { WordCount } from "../../src/components/WordCount";

vi.mock("../../src/stores/appStore", () => ({
  useAppStore: (selector: any) => {
    const state = {
      content: "Hello world, this is a test with seven words total here.",
      isWordCountVisible: true,
      toggleWordCount: vi.fn(),
    };
    return selector(state);
  },
}));

describe("WordCount", () => {
  it("renders word count", () => {
    render(<WordCount />);
    expect(screen.getByText(/words/i)).toBeInTheDocument();
  });

  it("renders character count", () => {
    render(<WordCount />);
    expect(screen.getByText(/chars/i)).toBeInTheDocument();
  });
});
