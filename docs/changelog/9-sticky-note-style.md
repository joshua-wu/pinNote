# 9 - Sticky Note Visual Style

**Date:** 2026-06-09

## Summary

Transform the entire app from a dark Blue Topaz theme into a classic light yellow sticky note (Post-it) visual style with warm brown text, a CSS pushpin decoration, and a folded corner effect.

## Planning

The user requested the app look like a real sticky note pinned to a surface. After generating SVG mockups of two color options (light yellow vs pastel pink), the user chose the classic light yellow Post-it style. The implementation plan covered 8 source files plus 1 test file, working in a git worktree on `feat/sticky-note-style`.

## Changes

### Styles (`src/styles/index.css`)
- Removed all dark theme CSS variables and `@custom-variant dark` directive
- Added sticky note CSS custom properties: `--note-bg`, `--note-text`, `--note-border`, etc.
- Set `html, body` background to transparent (Tauri window transparency)

### Styles (`src/styles/editor.css`)
- Scrollbar thumb: dark-on-light (`rgba(0,0,0,0.12)`)
- Code block background: `rgba(0,0,0,0.05)` with rounded corners
- Heading colors: H1 blue, H2 green, H3 teal, H4 brown, H5 teal, H6 purple
- Inline formatting: bold orange, italic teal, code purple, link blue
- Blockquote: brown border with muted italic text
- Added `.note-pushpin` CSS (red radial-gradient circle with metallic shaft)
- Added `.note-fold-corner` CSS (diagonal gradient triangle at bottom-right)

### App Container (`src/App.tsx`)
- Root div uses yellow gradient background (`#FFF9C4 → #FFE082`)
- Added pushpin decoration element at top-left
- Added folded corner element at bottom-right
- Removed dark mode class references

### Titlebar (`src/components/Titlebar.tsx`)
- Removed macOS traffic light buttons (yellow/green circles)
- Kept: close button (red, subtle), drag region, filename, pin toggle, outline toggle
- Background: semi-transparent white overlay
- Text and icons: warm brown from CSS variables

### Editor (`src/components/Editor.tsx`)
- Renamed theme from `blueTopazTheme`/`blueTopazHighlight` to `stickyNoteTheme`/`stickyNoteHighlight`
- Changed `{ dark: true }` to `{ dark: false }` for light mode
- All syntax colors adjusted for readability on yellow background
- Caret and selection colors use warm browns

### Supporting Components
- **WordCount**: Yellow background popup with warm brown text
- **OutlinePanel**: Semi-transparent yellow background, warm text colors, hover effects via CSS vars
- **SearchBar**: Yellow background with subtle input fields, blue case-sensitive toggle

### Store (`src/stores/appStore.ts`)
- Default theme changed from `"dark"` to `"light"`

### Tests
- Updated `appStore.test.ts` to expect `"light"` as default theme

## Files Changed

| File | Action |
|------|--------|
| `src/styles/index.css` | Rewritten — sticky note CSS vars |
| `src/styles/editor.css` | Rewritten — light theme + pushpin/corner CSS |
| `src/App.tsx` | Modified — yellow gradient, pushpin, fold corner |
| `src/components/Titlebar.tsx` | Modified — simplified, warm colors |
| `src/components/Editor.tsx` | Modified — light CM6 theme |
| `src/components/WordCount.tsx` | Modified — yellow popup |
| `src/components/OutlinePanel.tsx` | Modified — yellow panel |
| `src/components/SearchBar.tsx` | Modified — light theme |
| `src/stores/appStore.ts` | Modified — default "light" |
| `tests/stores/appStore.test.ts` | Modified — expect "light" |

## Verification

- TypeScript: `npx tsc --noEmit` — passes (0 errors)
- Tests: `npx vitest run` — 77/77 passing
- All changes committed on `feat/sticky-note-style`, merged to master via fast-forward
