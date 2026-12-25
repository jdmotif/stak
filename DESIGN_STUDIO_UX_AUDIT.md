# STAK Design Studio: usability audit

December 2026. What a beginner ran into, what changed, how it was tested and what is still open. All of it was found and checked in the running studio, by clicking through it and by reading the code behind what failed.

## What was wrong

| Problem | Why it hurt | Now |
| --- | --- | --- |
| A new layer was a small plus in a row of twelve unnamed icons | Nobody found it, and painting could land on another layer | A blue New layer button. The new layer is selected, named, visible and ready to draw on |
| The five daily tools stood between 20 others | Searching instead of designing | Essentials shows the daily tools, Advanced all of them. Artwork is never touched by the switch |
| Icons without names in the layer panel, cut off words such as "Remove background" | Guessing | Every button has a name, and most have help with one sentence and its key |
| Removing a background needed a mode, two sliders and knowledge of tolerance | Most people stopped there | One click. The studio looks at the picture, picks the way, and shows the result and two or three others |
| No contour tool. Strokes were hidden in the effects list | The most common job in apparel had no door | Contour next to the artwork, any number of them, with ten presets |
| Nothing near the artwork told what to do next | Dead end after an upload | Quick actions next to what is selected, a menu on right click or long press, a start screen with six short steps |
| The search only knew the names of tools | "Remove white" found nothing | It knows everyday words, and effects by name |
| Erasing a picture was refused | Looked broken | It says why and offers a mask or a paint copy |
| Export asked for formats | Designers think in uses | It asks what the file is for, checks it and offers repairs |
| The color picker was the plain one of the browser | Different on every device | One picker of our own with the colors of the artwork and the garment |
| The save status could say saved when only this browser had it | Risk of lost work | It says where the work is |
| On phones, panels hid the artwork and long rows ran off the screen | Hard to work with | Panels in three heights, tools within reach of the thumb, a layout for a phone held sideways |

## Found by doing six real jobs

The six jobs (logo, vintage hoodie, motorsport jacket, layers and masks, phone, print file) were done only with clicks, taps and keys on what can be seen. They turned up what single tests had missed. All of this is repaired and covered by design-flows-qa.mjs:

- The first letters were lost, or taken for shortcuts, when somebody typed right after clicking with the text tool.
- A double click did not rename a layer that was not selected before.
- Text near the middle grew off the artboard. It now grows from its middle.
- A halftone kept half clear parts half clear, which no printer can print. The dots are now solid and smaller. Print Check read small dots as see-through and said "102%".
- A halftone on dark artwork could make it vanish, and it ran before effects that change tones. It now looks at the artwork and takes the right place in the list.
- Some effects silently replaced the ones that were there. They now add up. Ready-made looks still take the place of others, and say so before you press Add.
- Wear was as strong on a small logo as on a full print and could erase it. It now follows the size of the artwork.
- Speed lines made words unreadable.
- A new picture could land hidden below other layers.
- Artwork in the color of the preview ground looked like an empty window. The window now says so and offers another ground.
- The mockup on a phone showed the empty front when the print is on the back.
- The quick actions were cut off in Split, and the switch to Advanced at 900 pixels high.
- Print Check warned about the edge of the artboard although the artwork was far from it, and offered a contour to artwork that has one.
- The background window was too wide for a phone, two buttons there were both called Edit, and advice stayed after it was followed.
- Searching for "speed lines" found nothing.

## Found by the first real photo

A photo of a person came out with grey specks, a dark rim and a checkered gap next to the head after white was filled in. The remover left faint crumbs, and Fill stopped at them and at the closed gap. The edge now gets a second look and is swept clean. Fill colors an empty place behind the artwork, up to under its edge, and offers to color the whole background. The Remove background window can keep a color behind the cutout, gaps included. Compared before and after on ten photos of people, and tried on eight more pictures of people and garments. A poster of letters on a texture is still too hard to do automatically, and the window says it is not sure.

## Found during the refinement

| Problem | What changed |
| --- | --- |
| A white bolt in a blue badge vanished with the white background | The remover reads the areas first. A white area enclosed by another color belongs to the drawing |
| Several contours were hard to follow | They are a list that can be reordered and switched off, with corner styles and presets of your own |
| The same command stood in several places | One toolbar in groups, properties for the chosen kind of layer, a floating bar that can be moved, pinned or turned off |
| Numbers had to be typed | Pull a number sideways, or use the arrow keys |
| Preparing a print meant six tools | Smart Print Prep leads through six steps and works on a copy |
| The print size typed there counted a white margin that was then cut off | The size belongs to the cleaned artwork |
| On phones the controls covered the artwork | Focus mode, a panel that remembers its height, messages at the bottom |
| Texts said click and right-click on a phone | The words follow the hand or the mouse |
| Nothing could be done during an export | Files are made in the background |
| Distressed took away about three quarters of thin lettering | It starts gentler, and Intensity can still go up |

DESIGN_STUDIO_REFINEMENT_REPORT.md has the details and the measurements.

## How the two main tools work

**Background removal.** The edges and colors of the picture decide. An even color goes by color, with or without the closed-in areas. Anything else is given to a small model that finds the subject. It is asked at up to 11 points, one after the other, about a quarter of a second each without a graphics card. The model works on a small copy, so it then looks a second time at squares around the edge, where it sees about twice as much. Vague pixels are decided by color, loose crumbs go, and pinholes close. The result is a mask and an effect that takes the old color out of soft edges, so the original always stays. The model (MagicTouch, Apache-2.0) and its engine (MediaPipe, Apache-2.0) were in the studio already. They run on the designer's computer. No artwork is sent anywhere and nothing new was installed for it.

**Contour.** It is an effect, not a drawing. The distance of every pixel to the edge of the artwork is calculated, and each contour takes the next ring outside, in the middle or inside. That is why it follows text while it is typed, why several fit around each other, and why each can be changed or taken off later. It can become a layer of its own, or a path for cutting that never mixes with the visible print.

## Tested

- Automatic: design-qa.mjs (31 parts), design-flows-qa.mjs (6 jobs), mockup-qa.mjs and the other suites of STAK.
- Sizes, on every test run: 320, 375, 390, 430, 768, 1024, 1440 and 1920 pixels wide, and a phone of 390 × 844 upright and on its side. Nothing sticks out and the page never scrolls sideways. Sizes from 320 × 568 up to 1366 wide were also looked at by hand.
- Touch, measured at 390 × 844, 844 × 390 and 768 × 1024 on the main screens: buttons are 40 pixels or more, except New artboard and Only the artwork (40 × 34), Design, Split and Mockup on a phone held sideways (32 high), and the grip of the panel (22 high, as wide as the screen).
- Accessibility: axe-core (WCAG 2.2 A and AA rules) over 13 screens and windows of the studio, no findings left. That is not a full review with a screen reader.
- Background removal pictures: black on white, white on black, white and black inside the logo, thin lines, a color gradient, many colors, worn artwork, three photographs with people or garments, artwork that is already clear and artwork that is half clear.

## Speed

The comparison with the newer version is in DESIGN_STUDIO_REFINEMENT_REPORT.md. These are the numbers of the redesign. Measured with design-perf.mjs on 2026-12-25 in headless Chromium on a cloud machine without a graphics card. A normal computer should be faster. Milliseconds.

| | 1080 × 1080, 5 layers | 2048 × 2048, 15 | 3600 × 4500, 15 | 4500 × 5400, 30 |
| --- | --- | --- | --- | --- |
| Open the studio | 821 | 729 | 690 | 718 |
| Import a picture as wide as the artboard | 172 | 205 | 372 | 505 |
| Brush, middle and slowest step | 1.5 / 15 | 2.0 / 31 | 2.1 / 31 | 2.5 / 66 |
| Moving a layer, middle and slowest step | 9 / 12 | 15 / 19 | 6 / 9 | 7 / 12 |
| Add a contour | 184 | 191 | 146 | 130 |
| Remove a background, window to result | 1,472 | 1,846 | 1,693 | 1,761 |
| Save a transparent PNG | 369 | 887 | 2,052 | 3,214 |
| Garment follows a change | 75 | 56 | 81 | 104 |
| Memory of the scripts, MB | 31 | 35 | 35 | 36 |

The first new layer took 579 ms because the brush textures were made at that moment. They are now made shortly after the start: 192 ms, and 63 ms for the next one.

## Where it works

| | |
| --- | --- |
| Chrome, Edge and others made from Chromium | Tested in Chromium |
| Firefox 162 | Import, background removal, contour, brush, effects, garment in 2D and export work. That machine had no WebGL in Firefox, so 3D was not tested |
| Safari on Mac, iPhone and iPad | Not tested. We had none |
| Real phones and tablets | Not tested. Phone sizes and touch were simulated |

## Still open

- Hair, fur, smoke, glass and see-through fabric need a touch by hand after the automatic removal. A shadow under a product often stays.
- "Convert to Vector" gives flat areas of color. It is not made for photos.
- Files are sRGB. Print Check, inks and separations help to prepare a file and don't replace the printer's own check.
- Letters in a font of your own only show on computers that have that font added.
- Large pictures of the garment still use the graphics card of the window. They are made in pieces now, and the 3D view stands still meanwhile. Without a graphics card a pause of about a second can remain.
- A halftone on half clear artwork in a project from before looks different, see DESIGN_STUDIO_ARCHITECTURE.md.
- Layouts sideways on a phone leave little room for the panels.

## What we would do next

1. Watch five designers do the six jobs on their own computers and phones. No test replaces that.
2. Try Safari, an iPad with a pencil and a cheap Android phone.
3. Draw large garment pictures in the background, so the studio keeps reacting.
4. A tool for hair and soft edges in background removal.
5. Let designers share their contour, halftone and text presets with a team.
