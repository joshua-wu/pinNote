# 10 - UI Polish: Emoji Pin, Code Border, Icon Center

**Date:** 2026-06-09

## Summary

Three visual polish items for the sticky note style: replace the SVG pin icon with a 📌 emoji toggle, add a bordered box around inline code, and move the pushpin back to the center of the app icon.

## Changes

### 1. Titlebar Pin Toggle (`src/components/Titlebar.tsx`)
- Replaced SVG pin icon with 📌 emoji
- Unpinned: emoji at 50% opacity, normal orientation
- Pinned: emoji at full opacity, rotated -45deg with slight scale-up and drop shadow
- Click handler unchanged (toggles always-on-top)

### 2. Inline Code Border (`src/styles/editor.css`, `src/components/Editor.tsx`)
- `.cm-rendered-code`: added `border: 1px solid rgba(0,0,0,0.18)`, increased padding to `0.15em 0.4em`, border-radius to `4px`
- `tags.monospace` in HighlightStyle: added background for raw syntax layer consistency

### 3. App Icon Centered Pushpin (`src-tauri/icons/*`)
- SVG pushpin group moved from `translate(130, 115)` to `translate(380, 115)` — centered on the note
- All icon sizes regenerated: 32x32, 128x128, 256x256 PNGs, .icns, .ico

### 4. Dynamic App Icon — Assessment
- **Not feasible**: macOS dock icon is the app bundle icon; runtime changes require native Objective-C bridging
- Tauri v2 `window.setIcon()` only sets window-level icon (ignored by macOS dock)
- Text would be illegible at dock icon sizes (48-64px)
- Skipped per feasibility assessment

## Verification

- TypeScript: 0 errors
- Tests: 77/77 passing
- All changes committed on `feat/ui-polish`, merged to master via fast-forward
