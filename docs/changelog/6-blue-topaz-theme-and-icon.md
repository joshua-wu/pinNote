# 6 — Blue Topaz Dark Theme & Pin App Icon

**Date:** 2026-06-09  
**Branch:** `feat/blue-topaz-and-icon`

## Summary

Integrated the Obsidian "Blue Topaz" dark theme as pinNote's default dark mode, and replaced placeholder icons with a custom pin/thumbtack app icon.

## Blue Topaz Theme

Extracted key colors from `~/.obsidian/themes/Blue Topaz/theme.css` and applied as CSS custom properties under `.dark`:

- **Backgrounds:** primary `#202020`, secondary `#151515`, tertiary `#2b2b2b`
- **Text:** normal `#bdbdbd`, muted `#8a8a8a`
- **Accent:** `hsl(208, 64%, 49%)` (teal-blue)
- **Colored headings (h1–h6):** rainbow gradient from yellow-green through blue to purple
- **Code blocks:** dark bg `#111111e0`, orange text `#d58000`
- **Borders/dividers:** `#4a4a4a`

All components updated to reference CSS variables instead of generic Tailwind gray palette.

## Pin App Icon

Generated a custom pin/thumbtack icon:
- Teal-blue rounded rectangle background (matching Blue Topaz accent)
- White pin silhouette (circle head, cross bar, tapered needle)
- All required sizes: 32×32, 128×128, 256×256 PNG + .icns + .ico

## Files Changed

- `src/styles/index.css` — Added 23 CSS custom properties under `.dark`
- `src/styles/editor.css` — Dark mode headings use `var(--bt-h1)` through `var(--bt-h6)`, code/blockquote/link updated
- `src/App.tsx` — Dark background/text reference CSS variables
- `src/components/Titlebar.tsx` — Dark border/bg/hover use theme variables
- `src/components/OutlinePanel.tsx` — Dark colors updated
- `src/components/SearchBar.tsx` — Dark bg/border/input colors updated
- `src/components/WordCount.tsx` — Dark bg/border/text updated
- `src-tauri/icons/*` — All icon files replaced with pin design

## Verification

- 104/104 tests pass
- TypeScript: zero errors
- Dark mode renders Blue Topaz colors (colored headings, dark backgrounds)
- App icon shows pin/thumbtack in Dock and title bar
