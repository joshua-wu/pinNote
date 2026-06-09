import { describe, it, expect } from "vitest";
import { markdownToHtml, htmlToMarkdown, htmlToPlainText } from "../../src/lib/markdown";

describe("markdownToHtml", () => {
  it("returns empty string for empty input", () => {
    expect(markdownToHtml("")).toBe("");
  });

  it("converts heading to h tag", () => {
    const result = markdownToHtml("## Hello");
    expect(result).toContain("<h2");
    expect(result).toContain("Hello");
    expect(result).toContain("</h2>");
  });

  it("converts h1 heading", () => {
    const result = markdownToHtml("# Title");
    expect(result).toContain("<h1");
    expect(result).toContain("Title");
  });

  it("converts h3 heading", () => {
    const result = markdownToHtml("### Subsection");
    expect(result).toContain("<h3");
    expect(result).toContain("Subsection");
  });

  it("converts bold text", () => {
    const result = markdownToHtml("**bold**");
    expect(result).toContain("<strong>bold</strong>");
  });

  it("converts italic text", () => {
    const result = markdownToHtml("*italic*");
    expect(result).toContain("<em>italic</em>");
  });

  it("converts unordered list", () => {
    const result = markdownToHtml("- item 1\n- item 2");
    expect(result).toContain("<ul>");
    expect(result).toContain("<li>item 1</li>");
    expect(result).toContain("<li>item 2</li>");
  });

  it("converts ordered list", () => {
    const result = markdownToHtml("1. first\n2. second");
    expect(result).toContain("<ol>");
    expect(result).toContain("<li>first</li>");
    expect(result).toContain("<li>second</li>");
  });

  it("converts blockquote", () => {
    const result = markdownToHtml("> quoted text");
    expect(result).toContain("<blockquote>");
    expect(result).toContain("quoted text");
  });

  it("converts inline code", () => {
    const result = markdownToHtml("`code`");
    expect(result).toContain("<code>code</code>");
  });

  it("converts fenced code block", () => {
    const result = markdownToHtml("```js\nconst x = 1;\n```");
    expect(result).toContain("<pre>");
    expect(result).toContain("<code");
    expect(result).toContain("const x = 1;");
  });

  it("converts links", () => {
    const result = markdownToHtml("[text](https://example.com)");
    expect(result).toContain('<a href="https://example.com"');
    expect(result).toContain("text</a>");
  });

  it("converts horizontal rule", () => {
    const result = markdownToHtml("---");
    expect(result).toContain("<hr");
  });

  it("converts paragraph text", () => {
    const result = markdownToHtml("Hello world");
    expect(result).toContain("<p>Hello world</p>");
  });

  it("converts multiple paragraphs", () => {
    const result = markdownToHtml("First paragraph\n\nSecond paragraph");
    expect(result).toContain("<p>First paragraph</p>");
    expect(result).toContain("<p>Second paragraph</p>");
  });

  it("converts task list checkboxes", () => {
    const result = markdownToHtml("- [x] done\n- [ ] todo");
    expect(result).toContain("done");
    expect(result).toContain("todo");
    expect(result).toContain('type="checkbox"');
  });
});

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

describe("htmlToPlainText", () => {
  it("strips all HTML tags", () => {
    const result = htmlToPlainText("<p>Hello <strong>world</strong></p>");
    expect(result).toBe("Hello world");
  });

  it("returns empty string for empty input", () => {
    const result = htmlToPlainText("");
    expect(result).toBe("");
  });

  it("handles nested tags", () => {
    const result = htmlToPlainText("<div><p>nested <em>text</em></p></div>");
    expect(result).toBe("nested text");
  });

  it("handles headings", () => {
    const result = htmlToPlainText("<h1>Title</h1><p>Body</p>");
    expect(result).toBe("TitleBody");
  });

  it("handles list items", () => {
    const result = htmlToPlainText("<ul><li>one</li><li>two</li></ul>");
    expect(result).toContain("one");
    expect(result).toContain("two");
  });
});

describe("roundtrip: markdown -> html -> markdown", () => {
  it("preserves heading", () => {
    const md = "## Hello World";
    const result = htmlToMarkdown(markdownToHtml(md));
    expect(result).toContain("## Hello World");
  });

  it("preserves bold text in paragraph", () => {
    const md = "some **bold** text";
    const result = htmlToMarkdown(markdownToHtml(md));
    expect(result).toContain("**bold**");
  });

  it("preserves unordered list", () => {
    const md = "- one\n- two\n- three";
    const result = htmlToMarkdown(markdownToHtml(md));
    expect(result).toMatch(/^-\s+one/m);
    expect(result).toMatch(/^-\s+two/m);
    expect(result).toMatch(/^-\s+three/m);
  });

  it("preserves blockquote", () => {
    const md = "> important note";
    const result = htmlToMarkdown(markdownToHtml(md));
    expect(result).toContain("> important note");
  });

  it("preserves inline code", () => {
    const md = "use `const` keyword";
    const result = htmlToMarkdown(markdownToHtml(md));
    expect(result).toContain("`const`");
  });

  it("preserves link", () => {
    const md = "[click](https://example.com)";
    const result = htmlToMarkdown(markdownToHtml(md));
    expect(result).toContain("[click](https://example.com)");
  });
});
