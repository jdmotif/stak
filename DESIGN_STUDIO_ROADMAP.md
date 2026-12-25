# STAK Design Studio: roadmap

## Phase 1, done

- New name and addresses, old links redirected
- Design, Split and Mockup, with a line between the halves that can be moved and is remembered
- New artboards from starting sizes or an own size in px, in, cm or mm, transparent or with a color
- Import of PNG, JPG, WebP and SVG, by button, drop or paste
- Layers: pictures, paint, text, shapes, color fills and groups; order by dragging, opacity, 16 blend modes, locks, color tags
- Move, resize, turn, flip, align, snapping, exact numbers
- Text that stays editable: 14 fonts, spacing, lines, arc, wave and circle, outline, shadow
- Ten shapes, five brushes, eraser, eyedropper, color picker, pen pressure
- Undo, redo and a history list
- Private saving, project files, copies
- Export of artwork (transparent PNG, PNG with background, JPG, WebP, ZIP) and of mockups
- Artboards on every garment, live while drawing, front and back independent
- Phones and tablets with touch
- Search over all actions (Ctrl or Cmd + K) and shortcuts

## Phase 2, recommended next

1. Clipping masks and layer masks, the biggest gap for streetwear artwork
2. Lasso, rectangle and magic selection with cut, copy and fill, and cropping
3. Effects that stay editable: halftone, grain, distress, outline, shadow, glow, gradient map
4. Levels, hue and saturation as layers
5. Artwork templates, made for STAK

## Later

- Even spacing between layers (distribute)
- Pen tool with editable curves
- Warp and perspective
- Gradients and patterns as fills
- Brush import and own brushes
- Rulers, guides and grids to place by hand
- Reading simple PSD files. Only once it is tested with real files, with a list of what is lost
- Print checks: thin lines, half transparent pixels, number of colors
- Working together on one project

## Not planned without a separate decision

Payments or paid features, AI services that receive artwork, CMYK claims, STAK Assets (still hidden) and a gang sheet builder.

## Known limits

- Colors are sRGB with 8 bits per channel. A printer that needs CMYK converts the file.
- Placement on the garment is a visual preview, not a production proof. The starting sizes are not printing rules.
- Text becomes pixels in the export. There is no SVG or PDF export.
- An undo step from before the project was opened is gone. The history lives as long as the tab is open.
- Safari and Firefox need a check on real devices. The automatic tests run in Chromium.
