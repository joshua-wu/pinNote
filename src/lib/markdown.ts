import { marked } from "marked";
import TurndownService from "turndown";

const turndown = new TurndownService({
  headingStyle: "atx",
  hr: "---",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
  emDelimiter: "*",
  strongDelimiter: "**",
});

turndown.addRule("taskList", {
  filter: (node) =>
    node.nodeName === "LI" &&
    node.parentElement?.getAttribute("data-type") === "taskList",
  replacement: (_content, node) => {
    const checkbox = (node as HTMLElement).querySelector(
      'input[type="checkbox"]',
    );
    const checked = checkbox?.hasAttribute("checked") ? "x" : " ";
    const text = _content.replace(/^\n+/, "").replace(/\n+$/, "");
    return `- [${checked}] ${text}\n`;
  },
});

marked.setOptions({ async: false, gfm: true, breaks: false });

export function markdownToHtml(md: string): string {
  if (!md) return "";
  return marked.parse(md, { async: false }) as string;
}

export function htmlToMarkdown(html: string): string {
  if (!html || html === "<p></p>") return "";
  return turndown.turndown(html);
}

export function htmlToPlainText(html: string): string {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || "";
}
