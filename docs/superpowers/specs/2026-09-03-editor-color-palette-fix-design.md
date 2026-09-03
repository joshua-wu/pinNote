# Editor Color Palette Fix Design

**Date:** 2026-09-03

## Context

The reported screenshot is rendered by a stale release bundle from 2026-06-10.
That bundle predates the source-level non-green palette change merged on
2026-07-09 and still contains the old `#2E7D32` list color.

Rebuilding alone is insufficient. CodeMirror applies the `tags.list` highlight
to the complete list-item range, so assigning any accent color to `tags.list`
recolors prose rather than only the Markdown marker. The current source replaces
green with muted brown, but preserves this incorrect semantic scope. The bright
pink block cursor is a second source: `@replit/codemirror-emacs` injects a
highest-precedence `#ff9696` fat-cursor theme that the application's normal
`.cm-cursor` rules do not override.

## Goals

- Make list prose use the primary warm-brown text color.
- Keep list markers visually distinct without coloring the entire sentence.
- Make the Emacs block cursor and selection belong to the sticky-note palette.
- Prevent regressions with behavior-oriented tests.
- Rebuild and relaunch the application so the running bundle matches source.

## Non-Goals

- Redesigning the yellow sticky-note background.
- Recoloring macOS traffic-light window controls.
- Adding a dark theme or repairing the existing unused theme toggle.
- Performing a broad WCAG pass over every syntax-highlight color.

## Design

### List semantics

Remove the color declaration from the `tags.list` highlight specification.
CodeMirror may continue to classify the whole list item as `tags.list`, but that
classification will no longer override the editor's inherited primary text
color. Rendered bullet widgets retain a muted-brown marker color through the
existing `.cm-bullet-widget` rule.

### Cursor and selection

Promote editor interaction colors to CSS custom properties alongside the other
sticky-note theme tokens. Override both focused and unfocused Emacs
`.cm-fat-cursor` states from the CodeMirror theme so the dependency's pink
cursor cannot leak into the application. Use a dark warm-brown cursor treatment
that remains visible on both ends of the yellow gradient. Increase the selection
surface opacity enough to be readily visible without reducing selected-text
legibility.

### Test boundary

The palette configuration will expose stable, serializable values used by the
CodeMirror theme. Tests will assert that:

1. `tags.list` has no explicit color and therefore cannot recolor list prose.
2. The old dependency pink is absent from application editor theme values.
3. The cursor and selection values match the approved warm palette.
4. The existing no-green syntax-palette guard remains green.

The complete Vitest suite and production frontend build must pass. A Tauri
release build will then package the current assets, and the relaunched process
must point to that rebuilt bundle.

## Risks and Mitigations

- **Dependency style precedence:** the Emacs extension uses highest-precedence
  styles. Target the exact `.cm-fat-cursor` selectors and verify computed styles
  in the rendered editor.
- **Raw Markdown marker appearance:** when the cursor exposes Markdown syntax,
  the marker may inherit body text rather than the widget color. This is accepted
  because it is an editing state and avoids recoloring the whole line.
- **Stale executable:** verify bundle timestamps and the running executable path
  after relaunch, not merely the source or `dist/` output.

## Rollback

The fix is isolated to editor palette configuration, theme tokens, tests, and
documentation. Reverting the feature commits restores the previous behavior; no
data migration or persisted configuration change is involved.
