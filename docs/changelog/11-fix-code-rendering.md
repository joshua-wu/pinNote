# 11 - Fix Code Block Rendering & Inline Code Sizing

**Date:** 2026-06-09

## Issues

1. **Inline code box too large** — `display: inline-block` on `.cm-rendered-code` caused the border box to extend beyond the text content
2. **Code block comments rendered as headings** — `# comment` lines inside fenced code blocks were processed by the live preview heading regex, turning them into styled headings
3. **Code block background missing** — the heading decoration replaced line styling, overriding `HyperMD-codeblock` background
4. **Unused CSS pushpin classes** — `.note-pushpin`, `.note-pushpin-head`, `.note-pushpin-shaft` remained in `editor.css` after the pushpin element was removed from `App.tsx`
5. **App icon pushpin off-center** — 5.5px offset at 128px scale; adjusted SVG translate from 430 to 474

## Root Cause

Issues 2 and 3 shared a root cause: `buildDecorations()` in `livePreview.ts` iterated over all visible lines without tracking fenced code block state. Lines inside ` ``` ` blocks were processed by heading/formatting regexes.

## Changes

### `src/lib/livePreview.ts`
- Replaced visible-range iteration with full-document iteration tracking `inCodeBlock` state
- Lines inside fenced code blocks (between ` ``` ` markers) are now skipped entirely

### `src/styles/editor.css`
- Removed `display: inline-block` and `line-height: 1.4` from `.cm-rendered-code`
- Reduced padding and border to tightly wrap inline code text
- Removed unused `.note-pushpin*` CSS classes (33 lines)

### `src/App.tsx`
- Removed `<div className="note-pushpin">` element (user only wanted pushpin in dock icon)

### App icon (SVG + all icon files)
- Adjusted pushpin SVG translate from 430 to 474 (0.5px offset vs previous 5.5px)
- Regenerated all icon files (png, icns, ico)
