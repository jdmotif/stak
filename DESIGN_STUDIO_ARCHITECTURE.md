# STAK Design Studio: architecture

STAK Design Studio is the former Mockup Studio with a drawing table added. A project now holds artboards (the artwork) next to the garment (the mockup). Design shows the table, Mockup shows the garment and Split shows both.

## Assessment before Phase 1

What was there on main (8279a09): plain ES modules without a framework, one esbuild bundle per page, three.js for the garments, a Canvas 2D rasterizer that draws the print of each garment panel, a project format cleaned by the same function in the browser and on the server, private storage with an owner check on every request, undo by whole project states, and IndexedDB for people without an account.

What that meant for the design:

- The print pipeline already takes "any picture" for a print layer, so an artboard could become one more picture source. Garments, fabrics, print effects, models and mockup exports did not have to change.
- Undo by whole states works for artwork too, as long as painted pixels are not copied into each state. They are kept outside the project and named by id.
- No existing project needed a migration. A project without artboards is still saved in format 1, byte for byte the same fields. Artboards add a designs list and format 2.
- PhotoCraft (github.com/storytold/photocraft, commit 8514f6e448e083b0949ae4d168fb1434e7eb3578, MIT or Apache-2.0) was read as an engineering reference. It is a Rust desktop program (egui and wgpu), so none of its code would run here and none was copied. Four general ideas fit STAK: an engine that knows nothing about the interface, unchanging snapshots that share 256 pixel tiles, one compositor for the screen and the export, and redrawing only the damaged part.

Main risks and what was done about them: memory at 4500 × 5400 (tiles, packed history with a budget), differences between the editor and the printed file (one painter for everything), and slow 3D updates while drawing (a smaller sheet per artboard that redraws only the changed box).

## Document model

design-core.mjs holds the rules and limits. mockup-core.mjs calls it, so the server and the editor accept exactly the same documents.

    project
      art      { id: name, type, w, h, paint?, ox?, oy? }     files, private to the owner
      designs  [ { id, name, w, h, ppi, background, layers } ]   the artboards
      layers   [ { type: 'design', design: id, panel, x, y, w, h, ... } ]   what is on the garment
      garment, colorways, scene ...                         as before

An artboard's layers go from bottom to top. Each has an id, name, visibility, two locks, opacity, blend mode, color tag, a parent (its group) and, except for groups, a matrix m that leads from the layer's own middle to the artboard.

| Type | What it holds | Stays editable |
| --- | --- | --- |
| image | the id of an uploaded picture | yes, the original file is never changed |
| paint | the id of a PNG with the painted part, and where it starts (ox, oy) | pixels |
| text | words, font, size, spacing, path, outline, shadow | yes |
| shape | kind, size, corner, fill, outline | yes |
| fill | one color over the whole artboard | yes |
| group | nothing, others name it as parent | yes |

Limits: 16 artboards, 200 layers each, 12,000 pixels per side and 64 megapixels. sizeProblem() answers before any memory is used. Units (inch, centimeter, millimeter) are converted with the artboard's PPI; pixels are what is saved.

## Rendering and compositing

design/painter.js draws an artboard through a view matrix into a Canvas 2D context, and only the part that was asked for. The table, the garment, thumbnails, the eyedropper, merging and every export use this one function.

- Blending: the 16 standard modes, done by the browser's own compositing. design-qa.mjs compares results with calculated numbers.
- Groups: a group set to Pass through with full opacity draws its layers straight onto the artboard. Any other group is drawn on its own transparent sheet first and then blended as one.
- Color is 8 bits per channel in sRGB. There is no CMYK, no color management and no 16 bit mode, and the interface says so when exporting.
- Pictures are scaled in halves when they are drawn much smaller, so fine lines do not flicker.

design/surface.js holds painted pixels in tiles of 256 × 256. Tiles never change after a stroke ends: a new stroke copies only the tiles it touches and shares the rest with the older states. Tiles that only the history needs are packed (deflate) in short turns of about 10 ms. When all paint together passes 600 MB (160 MB on small devices) the oldest undo steps are dropped.

design/brush.js turns pointer positions into evenly spaced dabs in a buffer per tile, then lays the buffer over the layer once with the stroke's opacity. That is why a stroke never gets darker where it crosses itself. Five brushes: Round, Airbrush, Ink, Spray and Dry ink. Their tips are calculated, there are no brush pictures.

## Tools and commands

- design/desk.js is the table: three canvases on top of each other (paper, artwork, selection lines), the pointer, zoom, frames and snapping. Pointer Events cover mouse, pen and touch. Two fingers always move the view and cancel a stroke that had just begun.
- design/edit.js has every change to an artboard (add, move, group, order, align, merge). Each goes through State.edit, so each is one undo step.
- design/commands.js is one list of all actions with name, shortcut and when they apply. The keyboard, the search box (Ctrl or Cmd + K) and the list of shortcuts read it. A shortcut can't exist without a working action.
- design/panels.js and design/dialogs.js are the interface. design/space.js connects them, remembers the workspace in this browser and saves paint.

Adding a tool: its pointer behavior in desk.js (down, drag, up), its options in the bar of panels.js, its entry in commands.js and a step in design-qa.mjs.

Adding a layer type: its fields in cleanDesignLayer, its frame and drawing in painter.js, its panel in panels.js.

## The link to the 3D garment

A print layer of type design points to an artboard. design/sheets.js keeps one canvas per artboard, up to 2048 pixels on its long side (1024 on small devices, 4096 while a mockup is exported).

1. A change to the project or a piece of a stroke marks the changed box of the sheet.
2. While drawing, the garment panel asks again after a short pause that grows with the time the last update took (16 to 400 ms). It asks for the sheet, which redraws only that box.
3. mockup/raster.js draws the sheet into the panel like any uploaded picture, and the texture goes to the graphics card.

Every sheet has a stamp that counts up. The stamp is part of the key that decides if a garment panel must be drawn again, so turning the garment costs nothing and never touches the artwork.

One artboard can be on the garment more than once, and each side can have its own. Moving to another garment uses the placement rules that uploaded artwork already had.

## Saving and privacy

- Projects are private. /api/mockups and /api/mockup-art answer 404 to anybody but the owner. Artwork never gets a public address and nothing is sent to another service.
- Paint layers are saved as PNG files of only the painted area, before the project that names them. The server checks that they are pictures, limits their size and removes files a saved project no longer names.
- Without an account everything stays in the browser (IndexedDB), and the editor says so.
- SVG files are cleaned with DOMPurify, scripts and outside links are removed, and they are used only as pictures.
- Publishing sends finished pictures to the existing upload form. The person still checks and publishes there. The artwork is not included.
- Deleting an account removes projects, uploads and paint files together, because they are in the same store.

## Addresses

/tools/design-studio is the introduction, /tools/design-studio/projects the list and /tools/design-studio/project/{id} the editor. Everything under /tools/mockup-studio is redirected (301) with its ids and query. In the code, the files in mockup/ and the names mockups and /api/mockups are kept, because saved data and other features use them.

## Speed

Measured on 2026-12-25 in headless Chromium at 1440 × 900 on a cloud machine with 4 processor cores and no graphics card (3D is calculated in software, so a normal computer is faster). Each artboard had a full size picture with a lot of detail, text, a shape in Multiply and a paint layer. Milliseconds, the middle value of repeated runs.

| Artboard | Import the picture | Redraw all | Work per brush step | Time between frames while drawing | Longest frame | End of stroke | Undo | Transparent PNG |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1080 × 1080 | 37 | 6 | 0.7 | 16.7 | 20 | 8 | 1.4 | 219 |
| 2048 × 2048 | 93 | 8 | 1.4 | 16.5 | 24 | 14 | 1.8 | 667 |
| 3600 × 4500 | 245 | 5 | 4.4 | 16.4 | see below | 22 | 1.4 | 2,721 |
| 4500 × 5400 | 450 | 5 | 5.7 | 16.8 | 33 | 33 | 1.3 | 4,916 |

The brush is Round. The Dry ink brush at 450 pixels took about 33 ms per step, measured while other tests kept the machine busy.

The first run showed one pause of about 0.9 seconds on the two largest sizes: the small picture for the project list was made in the middle of a stroke. It now waits until the pointer is up. The largest size was measured again after that change. JavaScript memory was 21 to 48 MB, without the pictures the browser itself holds.

## Tests

node design-qa.mjs (npm run test:design) checks the rules and then works through the studio in a browser. Parts: whole (blank artboard to published mockup), stack (layers, groups, blending, transforming, history), tools (brush, eraser, text, shapes), files (older projects, SVG, project files, exports) and sizes (eight screen widths, touch). node mockup-qa.mjs still checks everything on the mockup side.
