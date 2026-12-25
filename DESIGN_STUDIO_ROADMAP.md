# STAK Design Studio: roadmap

The six phases of the plan and the redesign that followed. All of them are built and have tests.

## Phase 1, the editor

- New name and addresses, old links redirected
- Design, Split and Mockup, with a line between the halves that can be moved and is remembered
- Artboards from starting sizes or an own size in px, in, cm or mm, transparent or with a color
- Layers: pictures, paint, text, shapes, color fills and groups, with 16 blend modes, locks and color tags
- Move, resize, turn, flip, align, snapping, exact numbers
- Undo, redo and a history list. Private saving, project files, copies
- Artboards on every garment, live while drawing, front and back independent
- Phones and tablets with touch. Search over all actions (Ctrl or Cmd + K) and shortcuts

## Phase 2, professional editing

- Selections: rectangle, ellipse, lasso, by color, from a layer, soft edges
- Layer masks, path masks and clipping to the layer below
- Color changes as layers of their own
- Pen, paths that stay editable, joining and cutting of shapes, corner and mesh bending
- 21 brushes and own brushes, lettering with spacing, fills and paths, 13 more fonts
- Reusable artwork, snapshots, own shortcuts

## Phase 3, STAK effects

- Effects that stay editable: worn and cracked ink, halftone, chrome, glitch, engraving, shadows, strokes, extrusion and more
- 22 ready-made looks and own looks
- Pattern and texture layers
- Color Lab: mixing, harmonies, palettes, colors of the artwork, how it reads on every garment color

## Phase 4, apparel production

- Print Check for several ways of printing, with the places marked on the artwork
- Ink separation with films, order, underbase and a view on the garment
- Print files in one ZIP: artwork at its printed size, films, checks, garment pictures and a job sheet
- Colorway maker, garment map, measuring, several garments in one project

## Phase 5, files

- Opening PSD, SVG, PDF and TIFF, with a list of what is different before anything is added
- Saving PSD, SVG, PDF and .stak, the project file that holds everything
- Earlier versions of a project
- My projects with folders, favorites, templates, archive and bin

## Phase 6, advanced tools

- Retouch brushes: clone, repair, smudge, blur, sharpen, lighten, darken, color and pattern
- Remove background, by color or by clicking the subject, on the designer's own computer
- Picture to outlines
- Eleven filters for blur, sharpness and light, on the graphics card where there is one
- Private review links for clients: notes, approval, rounds side by side, presenting, PDF
- Fifteen apparel designs to start from

## The redesign for beginners

- Essentials and Advanced: a short row of tools for daily work, every tool one click away. Switching never changes artwork
- Quick actions next to what is selected, a menu on right click or long press, a Quick Actions window, a search that knows everyday words, and help on every button
- New layer always works and is always selected. Dragging, renaming by double click, and pictures as layers of their own
- One click background removal with a preview, edge repair and other suggestions. Clean Artwork, Recolor, contours in any number, stickers and patches
- Halftone studio, effects gallery, text and font library, ready-made lettering, masks with their own bar
- Preview on garment in one click, the garment color behind the artwork while drawing, export by purpose with checks and repairs, a client package
- New color picker, first steps in six parts, templates
- Phone and tablet layouts with panels in three heights, sideways too

## The refinement

- Background removal that reads the artwork first, keeps inner details, shows other results and works on its own for logos, illustrations and photos
- Contours as a set with corner styles, order and own presets. Recolor by area or brush, eight colorways side by side
- Smart Print Prep, garment contrast check, exact placing, trimming, one window for size and resolution, better outlines
- One clear place for every kind of action, larger previews, numbers that can be pulled, a color picker for everything
- Focus mode, messages at the bottom, words for fingers, pen settings, larger targets
- Exports in the background, no long freezes, a speed test against the version before

DESIGN_STUDIO_REFINEMENT_REPORT.md has the details. DESIGN_STUDIO_UX_AUDIT.md lists what was wrong, what changed, how it was tested and what remains.

## Not planned without a separate decision

Payments or paid features, services that receive artwork, CMYK claims, licensed color libraries, STAK Assets (still hidden) and a gang sheet builder. Several people drawing in one project at the same time would be a project of its own.

## Known limits

- Colors are sRGB with 8 bits per channel. A printer that needs CMYK converts the file. Ink colors on the screen are an approximation.
- Print Check and ink separation help to prepare a file. They are not a promise that it prints well. The printer decides, and a test print shows it.
- Placement on the garment is a visual preview, not a production proof.
- A PSD, SVG or PDF from another program can hold things STAK does not have. The window before opening lists them. Fonts that are not in the studio are replaced.
- In a PDF, SVG or PSD made by STAK, effects and masks that the format can't hold become pictures.
- An undo step from before the project was opened is gone. Saved versions stay.
- While garment pictures are made in the background, the 3D view shows a still picture.
- Pressure, tilt and pen buttons only work where the pen, the tablet and the browser pass them on. Nothing was tried with a real pen yet.
- Finding the subject needs a clear edge. Hair and see-through fabric need touching up on the mask.
- A review link on a local installation only opens on that computer.
- Safari, real phones and a computer with a real graphics card need a check on real devices. The automatic tests run in Chromium. The main steps were tried once in Firefox 162, without 3D.
