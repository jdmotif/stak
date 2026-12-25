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
| fill | a color, gradient, pattern or texture over the whole artboard | yes |
| group | nothing, others name it as parent | yes |

| path | points with handles, fill, outline | yes |
| linked | the id of another artboard of the project (reusable artwork) | yes |
| adjust | a change of color for the layers below | yes |

Every layer can also have a mask, a clip to the layer below, a bend (warp) and a list of effects (fx). All of them are numbers or files next to the layer, so the layer itself never changes. A project from an earlier phase simply does not have these fields.

Limits: 16 artboards, 200 layers each, 12,000 pixels per side and 64 megapixels. sizeProblem() answers before any memory is used. Units (inch, centimeter, millimeter) are converted with the artboard's PPI; pixels are what is saved.

## Rendering and compositing

design/painter.js draws an artboard through a view matrix into a Canvas 2D context, and only the part that was asked for. The table, the garment, thumbnails, the eyedropper, merging and every export use this one function.

- Blending: the 16 standard modes, done by the browser's own compositing. design-qa.mjs compares results with calculated numbers.
- Groups: a group set to Pass through with full opacity draws its layers straight onto the artboard. Any other group is drawn on its own transparent sheet first and then blended as one.
- Color is 8 bits per channel in sRGB. There is no CMYK, no color management and no 16 bit mode, and the interface says so when exporting.
- Pictures are scaled in halves when they are drawn much smaller, so fine lines do not flicker.

design/surface.js holds painted pixels in tiles of 256 × 256. Tiles never change after a stroke ends: a new stroke copies only the tiles it touches and shares the rest with the older states. Tiles that only the history needs are packed (deflate) in short turns of about 10 ms. When all paint together passes 600 MB (160 MB on small devices) the oldest undo steps are dropped.

design/brush.js turns pointer positions into evenly spaced dabs in a buffer per tile, then lays the buffer over the layer once with the stroke's opacity. That is why a stroke never gets darker where it crosses itself. There are 21 brushes. Their tips are calculated, there are no brush pictures.

## Tools and commands

- design/desk.js is the table: three canvases on top of each other (paper, artwork, selection lines), the pointer, zoom, frames and snapping. Pointer Events cover mouse, pen and touch. Two fingers always move the view and cancel a stroke that had just begun.
- design/edit.js has every change to an artboard (add, move, group, order, align, merge). Each goes through State.edit, so each is one undo step.
- design/commands.js is one list of all actions with name, shortcut and when they apply. The keyboard, the search box (Ctrl or Cmd + K) and the list of shortcuts read it. A shortcut can't exist without a working action.
- design/panels.js and design/dialogs.js are the interface. design/space.js connects them, remembers the workspace in this browser and saves paint.

Adding a tool: its pointer behavior in desk.js (down, drag, up), its options in the bar of panels.js, its entry in commands.js and a step in design-qa.mjs.

Adding a layer type: its fields in cleanDesignLayer, its frame and drawing in painter.js, its panel in panels.js.

## Effects

design-fx.mjs lists every effect with its group and the numbers it takes, and the server cleans projects with the same list. design/fx.js holds the sums. A layer's effects run on a sheet of its own, in the order of the list, each with its own opacity and blend mode, and the finished sheet is kept until something about the layer changes. Lengths are written for an artboard of 4500 pixels and scaled, so a small view and the print file look the same.

design/gpu.js runs the long blurs on the graphics card with WebGL 2 and has the same sums in JavaScript for computers without one. Without a graphics card, sheets above 8 megapixels are blurred at a smaller size and enlarged.

design/looks.js holds ready-made looks and design/library.js the designs to start from. Both are only lists of ordinary layers and effects.

## Production

- design/preflight.js measures (thin lines, see-through edges, number of inks, resolution) and design/check.js shows it for one way of printing. The limits are starting values that the designer can change, not rules.
- design/plates.js splits artwork into one plate per ink, in strips, so a print sized film never has to be in memory at once. design/separate.js is its window.
- design/produce.js draws the artwork at its printed size and packs the ZIP. design/png.js writes PNG files strip by strip and stores the resolution in them.
- design/ways.js proposes colorways with inks that can be read on each garment. A colorway keeps its own list of ink changes, the artwork stays one.

## Files of other programs

design/bring.js is the one window for opening PSD, SVG, PDF and TIFF. It reads the file, shows the result next to a list of what is different, and adds nothing until the designer agrees. design/psd.js, svg-in.js and vector-out.js translate. The readers are in design/lazy and are built as separate files, so nobody loads them who does not open such a file.

A .stak file is a ZIP with project.json and the files it names (design/pack.js). Reading one checks sizes and names and cleans the project with the rules of the server. design/vault.js keeps earlier versions of a project.

## Retouching, backgrounds and outlines

- design/retouch.js works on paint layers through the same tiles and history as the brush. Clone, repair and the others can read all layers and write to an empty one.
- design/cutout.js makes a mask, never a hole. By color it only needs design/cut.js. By subject it runs a small model (MagicTouch) with MediaPipe on the designer's computer. The files come from STAK's own address. The package is held at 0.10.21, because the newer line we looked at (1.x) contains a usage report to Google. Read it before moving to another version.
- design/outline.js turns pixels into curves: flat color areas, rings around them (marching squares), corners, and Bezier curves fitted with Philip Schneider's method (Graphics Gems, 1990), written new for STAK.

## Private review links

reviews.mjs keeps them in data/reviews. A link has a random key of 32 characters and only opens what the designer picked: finished pictures, drawn again on the server as WebP with at most 2400 pixels. The project, its files and the designer's other work can't be reached from it. The page is not for search engines, sends no referrer and has limits on notes and uploads. The designer can close a link, give it a new address or remove it, and erase.mjs removes all of them with the account. The client's page is review/page.js and does not load the editor.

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

Effects, measured the same way at 4500 × 5400. The first drawing is at screen size, later ones come from the kept sheet, the last column is the full print file.

| Effects on a layer | First drawing | Kept | Full size |
| --- | --- | --- | --- |
| Chrome, stroke and glow | 459 | 0.7 | 6,347 |
| Worn ink, cracks and grain | 123 | 0.2 | 1,439 |
| Halftone | 69 | 0.4 | 937 |
| Extrusion and shadow | 189 | 0.3 | 3,489 |

The slowest at full size without a graphics card: lens blur 24 to 36 seconds, reduce noise 10 and motion blur 8 to 9. They have not been measured with a real graphics card.

The first run showed one pause of about 0.9 seconds on the two largest sizes: the small picture for the project list was made in the middle of a stroke. It now waits until the pointer is up. The largest size was measured again after that change. JavaScript memory was 21 to 48 MB, without the pictures the browser itself holds.

## The redesign: which file does what

There is still one editor and one painter. The simple tools are doors to the same layers, masks and effects that the detailed panels show.

| Part | Files | How it works |
| --- | --- | --- |
| Background removal | design/cutout.js, backdrop.js, cut.js, bench.js | backdrop.js looks at the picture and plans the way: an even color is removed by color, anything else asks the subject model at up to 11 points. The result is a mask, plus the effect "pure" that takes the old color out of soft edges |
| Contour | design/contour.js, contours.js | An effect of its own kind. It is measured as a distance from the edge of the artwork, so any number can go around each other |
| Clean Artwork, Recolor | design/clean.js, tidy.js, recolor.js, swap.js | Effects that come first in the list (isEarly). Taking them off gives the original back |
| Stickers and patches | design/patch.js | A group with ordinary layers |
| Halftone, effects | design/halftone.js, effects.js | Windows on the effects of design-fx.mjs. New dots go after effects that change tones and before wear and outlines. Half clear parts become smaller, solid dots |
| Preview in all these windows | design/bench.js | Before, After and Compare, zoom, the ground below, and a message when the artwork can't be seen on that ground |
| Quick actions, menus, search | design/quick.js, handy.js, menu.js, hub.js, words.js | They call the commands of commands.js. words.js has the sentence and the everyday words of each |
| First steps, help on buttons | design/guide.js, mockup/tips.js | tips.js reads the ordinary title of a button |
| Text and fonts, masks, crop | design/letters.js, masks.js, crop.js, part.js, ruler.js | |
| On the garment | design/onbody.js, cloth.js | The garment color behind the artwork is only on the screen. It is never in a file |
| Export by purpose | design/deliver.js, produce.js, check.js | Each purpose sets up an export that already existed. check.js offers repairs |
| Color picker | mockup/picker.js | One picker for the drawing and the garment side |
| Phones and tablets | design/phone.js | Moves the same panels into a sheet with three heights |

Settings of the workspace (mode, pins, presets) are kept in this browser under stak.design. They are never part of a project. New fields of a project are optional, so older projects open as before and stay in their format until something new is used.

One difference can show in older projects: a halftone on artwork that is half clear is now printed as solid, smaller dots. Before, the dots were half clear, which no printer can print.

## The refinement: which file does what

| Area | Files | How it works |
| --- | --- | --- |
| Reading artwork before cutting it | design/reading.js, cutter.js, cutout.js | See below |
| Heavy sums away from the page | design/work.js, jobs.js, lazy/worker.js | One worker takes plain numbers and gives plain numbers. Without workers the same code runs in the page |
| Files away from the page | design/queue.js, away.js, filed.js, lazy/export.js | See below |
| Smart Print Prep | design/prep.js, weak.js, autocut.js, frame.js | Six steps. It works on a copy and makes a new artboard. The original stays |
| Garment contrast | design/contrast.js | Measures how far the colors of the artwork are from the cloth. A garment color can be left out on purpose |
| Placing | design/arrange.js | Lining up to the artboard, the selection, a chosen layer or the print area, and exact distances |
| One window for size | design/resize.js | Artboard, picture and print size. Enlarging says that it adds no detail |
| Outlines from pictures | design/tracer.js, outline.js | Eight starting points, holes, merged colors, a cut path as a layer of its own |
| Contours as a set | design/contour.js, contours.js | Distance rings from one map, corner styles, own presets |
| Fingers and pens | mockup/hand.js, design/touch.js, pen.js, focus.js | Words that fit the hand, who draws and who moves the view, pressure, focus mode |

### How the background is found

1. The picture is made small and cut into connected areas of one color. For each area the size, the solidity, what lies around it and whether it touches the border are written down.
2. From that the kind of picture follows: already clear, logo or flat artwork, illustration or texture, or photo. Only these kinds are shown, because only these are measured. No percentage is shown.
3. The background color is the one that rules the border. Areas of that color are taken out when they are connected with the border, or when they are a real opening (the inside of an O). An area of the same color that lies inside a filled shape of another color stays, because it is part of the drawing. That is what keeps a white bolt in a blue badge.
4. Photos go to the MediaPipe model that was already there. It runs in the browser. Its edge is looked at a second time at full size.
5. Other results are offered next to the best one, and every area can be put back or taken out by hand.
6. The result is a mask. A clear picture and a separate layer are choices. A mask that was there is never dropped without asking.

### Files in the background

A project is never changed in place, so an export only has to hold on to the project of that moment. frozen() in design/queue.js gives an export its own painter, its own picture list and its own garment sheets. Everything the designer does after that belongs to a newer project.

A single artboard of more than 2 million pixels is drawn by a worker with an OffscreenCanvas. The worker runs the same painter and the same PNG writer, and design-qa.mjs (part queue) compares the pixels with those of the page. The page does the work itself when the browser has no OffscreenCanvas, when a font can't be loaded in the worker, or when the pictures together are larger than 240 megapixels (60 on small devices).

Garment pictures need the graphics card that also draws the view on screen. While they are made, a still picture stands in for the view, drawing goes on, and the picture is made in pieces whose size follows the speed of the computer.

## Tests

node design-flows-qa.mjs does six whole jobs only with clicks, taps and keys on what can be seen: logo, vintage, motorsport, layers, phone and print. node design-perf.mjs measures speed against a running server (STUDIO=http://127.0.0.1:3000 node design-perf.mjs WIDTH HEIGHT LAYERS ROUNDS). With BASE=http://… it does the same in an older version, turn by turn, and prints both.

node design-cutout-qa.mjs (npm run test:cutout) tries background removal on eighteen pictures made by design-fixtures.mjs, where the right answer is known to the pixel. node design-flows-qa.mjs badge borders prepared shirt pocket heavy (npm run test:accept) does the six acceptance jobs of the refinement through the visible interface. qa-kit.mjs closes browsers and servers and then removes only the folder the test made itself. If that fails, the test says so and fails.


node design-qa.mjs (npm run test:design) checks the rules and then works through the studio in a browser. Parts: whole (blank artboard to published mockup), stack (layers, groups, blending, transforming, history), tools (brush, eraser, text, shapes), files (older projects, SVG, project files, exports), sizes (eight screen widths, touch), areas, masks, paths, letters and reuse (Phase 2), effects and colors (Phase 3), print and wear (Phase 4), formats and vault (Phase 5), retouch, cutouts, review and library (Phase 6), and for the redesign essentials, backdrops, contours, prepare, firststeps, dots, lettering, onshirt, purposes, deliveries and pocket (phones), and for the refinement prep, contrast, placing, tracing, hands (fingers and pens, simulated) and queue (exports in the background). node mockup-qa.mjs still checks everything on the mockup side.
