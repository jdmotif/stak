# STAK Design Studio: refinement report

2026-12-25. Compared with main at 30855ef, the version before this work.

## In short

The studio kept its rendering, its file format, its accounts, its privacy rules and its review links. What was there got better at the things that failed on real artwork: removing a background without losing white details, building borders, preparing a print, working by finger, and saving large files without waiting. Nothing new was installed, and no artwork leaves the designer's computer for any of it. It is still free, without watermarks.

## Problems found and what changed

| Problem | Change |
| --- | --- |
| A white bolt in a blue badge vanished together with the white background | The remover first divides the picture into areas and looks at what surrounds each one. White that is enclosed by another color stays |
| A result was take it or leave it | Several results side by side, single areas can be put back or taken out, and a brush for the rest |
| A mask that was there could be replaced | The studio asks: combine, replace, or work on a copy |
| Several contours were hard to follow | One list with order, on and off, color, thickness, corner style and presets of your own, live on the artwork |
| Recoloring showed one version at a time | Up to eight colorways side by side, recolor by area or with a brush |
| The same command stood in several places | One toolbar in groups, properties per kind of layer, a floating bar that can be moved, pinned or turned off |
| Preparing a print took six tools | Smart Print Prep: six steps on a copy. The original artboard stays |
| The print size typed there counted a white margin that was cut off later, so the print came out narrower | The size belongs to the cleaned artwork. Found by an acceptance test |
| Dark artwork on a dark garment was noticed too late | A contrast check against the chosen garment color, as advice |
| Enlarging a picture looked like more quality | One window for artboard, picture and print size. It says that enlarging adds no detail |
| Outlines made from pictures had too many points | Eight starting points, merged colors, holes kept, cut path on a layer of its own |
| On a phone the controls covered the artwork | Focus mode, a panel that remembers its height, messages at the bottom, words that fit a finger |
| The studio stood still during an export, for up to 6 seconds on the test machine | Files are made in the background from the project as it was when they were asked for |
| The brush panel froze the page for 0.7 seconds the first time | Its samples are drawn when they are seen |
| Choosing a file could rarely do nothing, probably because the browser cleared the field away | The field is held on to. Found by the speed test |
| The Distressed effect removed about three quarters of thin lettering | It starts gentler. Found while making real designs |
| Test folders stayed behind on Windows | One shared ending closes the browser and the server, tries again while files are held, and reports a failure |

## How the background is decided

1. The picture is made small and cut into connected areas of one color. For each area the studio writes down its size, what surrounds it and whether it touches the border.
2. From this follows the kind of picture: already clear, logo or flat artwork, illustration or texture, or photo. Only these are shown, because only these are measured. No percentages are shown.
3. The color that rules the border is the background. Areas of it go when they are connected with the border or are a real opening, such as the inside of an O. An area inside a filled shape of another color stays.
4. A photo goes to the MediaPipe model that was already part of the studio. It runs in the browser. The edge is looked at a second time at full size.
5. When the studio is not sure, it says so and shows the other results.
6. The result is a mask. The original pixels stay, and the result only counts after Apply.

## Contours

A contour is still an effect, so it follows text while it is typed. All contours of a layer are rings in one map of distances, so they fit around each other without gaps. Corners can be round, sharp or cut. A cut path for a plotter is a separate thing and never mixes with visible borders.

## The interface

The toolbar has three groups that fold and can be resized. The right side shows what belongs to the chosen kind of layer. Layers have real thumbnails in three sizes. Numbers can be pulled sideways. The effect previews are larger. One color picker serves every color field.

## Phone, tablet and pen

Targets are at least 40 pixels on the main screens. Two fingers move and zoom the view, small layers move instead of being resized by accident, and a message can be swiped away. For a pen the studio can use pressure, tilt and its buttons, and can let only the pen draw. That depends on the pen, the tablet and the browser. **All of this was tried with simulated fingers and pens in Chromium. No real phone, tablet or pen was used, so support for a certain pen is not promised.**

## Files

New: design/arrange.js, autocut.js, away.js, colorways.js, contrast.js, cutter.js, filed.js, focus.js, folds.js, frame.js, jobs.js, pen.js, prep.js, queue.js, rail.js, reading.js, resize.js, touch.js, weak.js, work.js, design/lazy/bare.js, export.js, worker.js, mockup/hand.js, dist/design-export.js, dist/design-worker.js, qa-kit.mjs, design-fixtures.mjs, design-cutout-qa.mjs.

Changed: the other files in design/ and mockup/ that show these tools, design-core.mjs, design-fx.mjs, print-core.mjs, dist/design-studio.css, the built files in dist/, package.json (two test commands and the build), the test suites and the documents. DESIGN_STUDIO_ARCHITECTURE.md says which file does what.

## New dependencies and licenses

None. package-lock.json is unchanged. The subject model (MagicTouch, Apache-2.0) and its engine (MediaPipe 0.10.21, Apache-2.0) were there before, see THIRD_PARTY_NOTICES.md. The icons, texts and test pictures were made for STAK. STAK has no connection with Adobe or any other maker of creative software.

## Speed, before and after

Measured with design-perf.mjs on 2026-12-25, old and new version turn by turn, the middle of three rounds (two at 1080). Headless Chromium on a cloud machine: Intel Xeon 2.60 GHz, 4 cores, 16 GB. **No graphics card: 3D ran in software**, so garment pictures are much slower than on a normal computer. Milliseconds, old → new. Differences under about 20%, or of a few milliseconds, are noise.

| | 1080 × 1080, 5 layers | 2048 × 2048, 15 layers | 3600 × 4500, 15 layers | 4500 × 5400, 30 layers |
| --- | --- | --- | --- | --- |
| Startup, until the first window | 1,013 → 954 (-6%) | 837 → 960 (+15%) | 831 → 897 (+8%) | 791 → 822 (+4%) |
| Import a picture as wide as the artboard | 214 → 193 (-10%) | 263 → 288 (+10%) | 479 → 433 (-10%) | 608 → 551 (-9%) |
| Import a second picture | 142 → 138 (-3%) | 206 → 196 (-5%) | 251 → 236 (-6%) | 336 → 309 (-8%) |
| Add the other layers | 201 → 238 (+18%) | 509 → 507 (+0%) | 336 → 423 (+26%) | 703 → 764 (+9%) |
| New empty layer | 605 → 86 (-86%) | 819 → 131 (-84%) | 640 → 248 (-61%) | 802 → 602 (-25%) |
| Duplicate a picture | 273 → 253 (-7%) | 1,052 → 424 (-60%) | 1,058 → 386 (-64%) | 550 → 527 (-4%) |
| Brush, one frame | 1.7 → 1.2 (-29%) | 2 → 2.2 (+10%) | 2.5 → 2.1 (-16%) | 2.5 → 2.6 (+4%) |
| Brush, slowest frame | 25 → 3 (-88%) | 3 → 7 (+133%) | 7 → 4 (-43%) | 5 → 5 (+0%) |
| Move a text, one frame | 13.9 → 12.9 (-7%) | 19.5 → 20.6 (+6%) | 9.6 → 10.9 (+14%) | 9.7 → 8.6 (-11%) |
| Move a text, slowest frame | 15 → 20 (+33%) | 22 → 29 (+32%) | 16 → 15 (-6%) | 13 → 14 (+8%) |
| Contour on a picture | 137 → 146 (+7%) | 137 → 194 (+42%) | 110 → 104 (-5%) | 108 → 100 (-7%) |
| Move a picture with a contour, one frame | 12 → 13.8 (+15%) | 16.1 → 17.6 (+9%) | 11.6 → 9.6 (-17%) | 9.8 → 9 (-8%) |
| Move a picture with a contour, slowest frame | 81 → 24 (-70%) | 19 → 27 (+42%) | 13 → 13 (+0%) | 97 → 13 (-87%) |
| Halftone on a picture | 85 → 112 (+32%) | 86 → 119 (+38%) | 103 → 100 (-3%) | 99 → 120 (+21%) |
| Paint on a mask, one frame | 0.6 → 1.2 (+100%) | 0.6 → 1.1 (+83%) | 0.6 → 1.2 (+100%) | 0.5 → 1.2 (+140%) |
| Paint on a mask, slowest frame | 2 → 4 (+100%) | 1 → 2 (+100%) | 1 → 2 (+100%) | 1 → 2 (+100%) |
| Undo 10 steps | 471 → 867 (+84%) | 660 → 771 (+17%) | 508 → 525 (+3%) | 433 → 552 (+27%) |
| Redo 10 steps | 642 → 660 (+3%) | 550 → 550 (+0%) | 557 → 507 (-9%) | 429 → 451 (+5%) |
| Remove the background, until the result | 1,064 → 1,208 (+14%) | 1,443 → 1,235 (-14%) | 1,329 → 1,154 (-13%) | 1,263 → 935 (-26%) |
| Remove the background, apply | 278 → 529 (+90%) | 427 → 908 (+113%) | 838 → 1,435 (+71%) | 1,131 → 1,861 (+65%) |
| Export a transparent PNG | 266 → 465 (+75%) | 1,017 → 1,334 (+31%) | 2,661 → 3,110 (+17%) | 4,292 → 4,160 (-3%) |
| Export a transparent PNG, longest freeze | 210 → 330 (+57%) | 709 → 16 (-98%) | 1,757 → 35 (-98%) | 3,067 → 16 (-99%) |
| Garment follows a change | 81 → 102 (+26%) | 70 → 84 (+20%) | 100 → 134 (+34%) | 120 → 123 (+2%) |
| Export a garment picture, 2048 px | 5,937 → 8,424 (+42%) | 6,289 → 8,894 (+41%) | 7,999 → 10,198 (+27%) | 8,695 → 9,879 (+14%) |
| Export a garment picture, 2048 px, longest freeze | 3,080 → 1,289 (-58%) | 3,651 → 1,183 (-68%) | 5,203 → 825 (-84%) | 6,092 → 739 (-88%) |
| Save the project | 14 → 21 (+50%) | 18 → 20 (+11%) | 23 → 18 (-22%) | 15 → 23 (+53%) |
| Page memory (JavaScript only), MB | 31 → 31 (+0%) | 36 → 36 (+0%) | 36 → 37 (+3%) | 38 → 38 (+0%) |
| Open the saved project, until it is drawn | 1,655 → 1,769 (+7%) | 1,872 → 1,814 (-3%) | 1,870 → 1,882 (+1%) | 2,130 → 1,997 (-6%) |

What this means:

- **Better:** the page no longer stands still during a large export. On the two print sizes the longest pause was 1.8 and 3.1 seconds and is now 0.02 to 0.04. During a garment picture it was 5 to 6 seconds and is now under 1 (about 1.2 on the smaller sizes). New layers and duplicates appear faster at most sizes, and moving a picture with contours no longer stutters.
- **Slower, on purpose:** a garment picture takes 14 to 42% longer in total, because it is made in small pieces so work can go on. A PNG takes up to 0.45 seconds longer because a worker has to be started. One under 2 megapixels is still made in the page, which takes less than half a second.
- **Slower, and open:** applying a removed background takes 0.25 to 0.75 seconds longer. The page stays usable meanwhile, and finding the background is faster on large artwork. Undo was slower in most runs, by 3 to 27% on the larger sizes and more at 1080. A separate check of 10 steps gave 17 against 15 ms per step. Painting on a mask went from 0.6 to 1.2 ms per frame, which nobody can see.
- **A little slower:** the garment follows a change after 84 to 134 ms instead of 70 to 120, and adding a halftone took up to 33 ms longer. Neither was looked into further.
- Loading, importing, saving and memory are about the same.

## Automated tests

Run on 2026-12-25 in the cloud with Chromium. A few speed repairs came after the full run, and the parts they touch were run again.

| Suite | Result |
| --- | --- |
| design-qa.mjs, 39 parts | All pass |
| design-flows-qa.mjs, 12 whole jobs with only clicks, taps and keys | All pass. The print job had to be told about the new places of two controls |
| design-cutout-qa.mjs, 18 pictures with a known answer | All pass |
| mockup-qa.mjs, all parts and all other garments | All pass. The garments were run one by one, because each takes about 40 seconds without a graphics card |
| Accounts, admin, briefs, deleting, directory, hidden assets, hiring, joining, profile, protection, security, updating, uploads, paid files off | All pass |
| Social | Passes with a waiting limit of 40 seconds. With its own limit of 6 seconds it stops on this slow machine, also in the version before |
| Phone pages, curation, storefront, asset layout, journey, search | All pass |

No assertion was removed to get a pass. The seven tests of the brief: 1 blue badge (job badge), 2 contours (borders), 3 Smart Print Prep (prepared), 4 garment photo (shirt), 5 phone at 390 pixels (pocket), 6 a print of 4500 × 5400 with at least 15 layers (heavy), 7 everything above.

## Looked at by hand

In screenshots from Chromium, on simulated screens:

- The seven jobs of the brief. The blue badge keeps its bolt and loses its background exactly as in the drawing it was made from. The photo of a shirt leaves only the print.
- Phone at 390 × 844 and tablet, with the panels open and in focus mode.
- Three apparel designs made only with the visible buttons and fields: a varsity hoodie with triple contours, a racing tee with speed lines, and a vintage tee from a picture with a removed background, halftone and distress. Making them led to the gentler Distressed effect.

## Known limits

- Not tested: Safari, a real phone, tablet or pen, a computer with a graphics card, and 3D in Firefox.
- Hair, fur, smoke, glass and see-through fabric need a touch by hand after the automatic removal. Lettering on a busy texture is often too hard, and the window says it is not sure.
- Worn edges on a group also eat into halftone dots inside it. Put the halftone on the artwork and the wear on the lettering, or lower the depth.
- Garment pictures need the graphics card of the window. The 3D view stands still while they are made.
- Very large files (more than 240 megapixels of pictures, 60 on small devices) are made in the page, not in the background.
- Files are sRGB. Contrast, sizes and print checks are advice and don't replace the check of the printer.

## What we would do next

1. Watch designers work on their own phones, and try an iPad with a pencil.
2. Try Safari.
3. Measure on a computer with a graphics card.
