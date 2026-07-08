import { HighlightStyle, indentUnit } from "@codemirror/language";
import { EditorState, type Extension } from "@codemirror/state";
import { tags } from "@lezer/highlight";

/** Default tab width in spaces. */
export const TAB_SIZE = 4;
/** Indentation unit inserted per Tab / nesting level (4 spaces). */
export const INDENT_UNIT = "    ";

/**
 * Syntax highlight color spec for the warm sticky-note palette.
 * Colors are deliberately non-green (browns, ambers, teals, blues, purples)
 * to match the paper-note aesthetic.
 */
export const syntaxColorSpec = [
  { tag: tags.heading1, color: "#1565C0", fontWeight: "700", fontSize: "1.6em" },
  { tag: tags.heading2, color: "#B45309", fontWeight: "600", fontSize: "1.4em" },
  { tag: tags.heading3, color: "#00838F", fontWeight: "600", fontSize: "1.25em" },
  { tag: tags.heading4, color: "#6D4C41", fontWeight: "600", fontSize: "1.1em" },
  { tag: tags.heading5, color: "#00838F", fontWeight: "600" },
  { tag: tags.heading6, color: "#6A1B9A", fontWeight: "600" },
  { tag: tags.strong, color: "#E65100", fontWeight: "700" },
  { tag: tags.emphasis, color: "#00838F", fontStyle: "italic" },
  { tag: tags.strikethrough, textDecoration: "line-through" },
  { tag: tags.link, color: "#1565C0", textDecoration: "underline" },
  { tag: tags.url, color: "#1565C0", textDecoration: "underline" },
  { tag: tags.labelName, color: "#1565C0", textDecoration: "underline" },
  { tag: tags.quote, color: "#8D6E63", fontStyle: "italic" },
  { tag: tags.monospace, color: "#E65100", fontFamily: "'JetBrains Mono', monospace", borderRadius: "4px", padding: "0.15em 0.1em" },
  { tag: tags.processingInstruction, color: "#8D6E63" },
  { tag: tags.keyword, color: "#1565C0" },
  { tag: tags.string, color: "#B45309" },
  { tag: tags.comment, color: "#8D6E63" },
  { tag: tags.function(tags.variableName), color: "#6A1B9A" },
  { tag: tags.variableName, color: "#C62828" },
  { tag: tags.attributeName, color: "#00838F" },
  { tag: tags.number, color: "#E65100" },
  { tag: tags.typeName, color: "#6A1B9A" },
  { tag: tags.operator, color: "#5D4037" },
  { tag: tags.punctuation, color: "#5D4037" },
  { tag: tags.meta, color: "#8D6E63" },
  { tag: tags.contentSeparator, color: "#D7CCC8" },
  { tag: tags.list, color: "#8D6E63" },
];

export const stickyNoteHighlight = HighlightStyle.define(syntaxColorSpec);

/** Editor extensions that fix tab width and indentation to 4 spaces. */
export const tabConfig: Extension[] = [
  EditorState.tabSize.of(TAB_SIZE),
  indentUnit.of(INDENT_UNIT),
];

/**
 * Returns true when a hex color reads as a green hue (green channel clearly
 * dominant over both red and blue). Used to guard the palette against green.
 */
export function isGreenHue(hex: string): boolean {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 0xff;
  const g = (n >> 8) & 0xff;
  const b = n & 0xff;
  return g > r + 20 && g > b + 20;
}
