import { describe, it, expect } from "vitest";
import { tags } from "@lezer/highlight";
import {
  TAB_SIZE,
  INDENT_UNIT,
  syntaxColorSpec,
  isGreenHue,
} from "../../src/lib/editorConfig";

describe("editorConfig tab settings", () => {
  it("defaults tab size to 4", () => {
    expect(TAB_SIZE).toBe(4);
  });

  it("uses a 4-space indent unit", () => {
    expect(INDENT_UNIT).toBe("    ");
    expect(INDENT_UNIT.length).toBe(4);
  });
});

describe("isGreenHue", () => {
  it("flags the old green heading color", () => {
    expect(isGreenHue("#2E7D32")).toBe(true);
  });

  it("does not flag warm/blue/teal palette colors", () => {
    expect(isGreenHue("#B45309")).toBe(false); // amber-brown
    expect(isGreenHue("#1565C0")).toBe(false); // blue
    expect(isGreenHue("#00838F")).toBe(false); // teal
    expect(isGreenHue("#8D6E63")).toBe(false); // muted brown
    expect(isGreenHue("#6A1B9A")).toBe(false); // purple
    expect(isGreenHue("#E65100")).toBe(false); // orange
  });

  it("returns false for malformed input", () => {
    expect(isGreenHue("not-a-color")).toBe(false);
    expect(isGreenHue("")).toBe(false);
  });
});

describe("syntax palette has no green", () => {
  it("contains no green-hue colors", () => {
    const greens = syntaxColorSpec
      .map((s) => (s as { color?: string }).color)
      .filter((c): c is string => typeof c === "string")
      .filter((c) => isGreenHue(c));
    expect(greens).toEqual([]);
  });
});

it("does not color the whole list-item range", () => {
  const listStyles = syntaxColorSpec.filter((spec) => {
    const specTags = Array.isArray(spec.tag) ? spec.tag : [spec.tag];
    return specTags.includes(tags.list);
  });
  expect(listStyles).toEqual([]);
});
