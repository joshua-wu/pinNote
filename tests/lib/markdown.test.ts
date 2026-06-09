import { describe, it, expect } from "vitest";
import { htmlToMarkdown } from "../../src/lib/markdown";

describe("htmlToMarkdown", () => {
  it("returns empty string for empty input", () => {
    expect(htmlToMarkdown("")).toBe("");
  });

  it("returns empty string for empty paragraph", () => {
    expect(htmlToMarkdown("<p></p>")).toBe("");
  });

  it("converts heading tags to markdown", () => {
    const result = htmlToMarkdown("<h2>Hello</h2>");
    expect(result).toContain("## Hello");
  });

  it("converts h1 to markdown", () => {
    const result = htmlToMarkdown("<h1>Title</h1>");
    expect(result).toContain("# Title");
  });

  it("converts strong to bold markdown", () => {
    const result = htmlToMarkdown("<p><strong>bold</strong></p>");
    expect(result).toContain("**bold**");
  });

  it("converts em to italic markdown", () => {
    const result = htmlToMarkdown("<p><em>italic</em></p>");
    expect(result).toContain("*italic*");
  });

  it("converts unordered list to markdown", () => {
    const result = htmlToMarkdown("<ul><li>one</li><li>two</li></ul>");
    expect(result).toContain("-");
    expect(result).toContain("one");
    expect(result).toContain("two");
    expect(result).toMatch(/^-\s+one/m);
    expect(result).toMatch(/^-\s+two/m);
  });

  it("converts ordered list to markdown", () => {
    const result = htmlToMarkdown("<ol><li>first</li><li>second</li></ol>");
    expect(result).toMatch(/^1\.\s+first/m);
    expect(result).toMatch(/^2\.\s+second/m);
  });

  it("converts blockquote to markdown", () => {
    const result = htmlToMarkdown("<blockquote><p>quoted</p></blockquote>");
    expect(result).toContain("> quoted");
  });

  it("converts code to backticks", () => {
    const result = htmlToMarkdown("<p><code>x</code></p>");
    expect(result).toContain("`x`");
  });

  it("converts link to markdown", () => {
    const result = htmlToMarkdown('<p><a href="https://example.com">text</a></p>');
    expect(result).toContain("[text](https://example.com)");
  });

  it("converts hr to markdown", () => {
    const result = htmlToMarkdown("<hr>");
    expect(result).toContain("---");
  });

  it("converts paragraph to plain text", () => {
    const result = htmlToMarkdown("<p>Hello world</p>");
    expect(result).toBe("Hello world");
  });
});
