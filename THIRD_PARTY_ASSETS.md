# Assets: fonts, icons, brushes, pictures and models

Where everything that is not code comes from. It is a record of what is known, not a legal clearance. Rows marked **Check** need somebody to confirm the terms before STAK goes public.

## Fonts

All files are in dist/*.woff2, their license texts in dist/font-licenses.txt.

| Font | License | Source | Note |
| --- | --- | --- | --- |
| Archivo | OFL 1.1 | https://github.com/Omnibus-Type/Archivo | |
| STAK Display | OFL 1.1 | Made from Archivo | A condensed bold instance of Archivo under another name |
| JetBrains Mono | OFL 1.1 | https://github.com/JetBrains/JetBrainsMono | |
| League Gothic | OFL 1.1 | https://github.com/theleagueof/league-gothic | |
| Bebas Neue | OFL 1.1 | https://github.com/dharmatype/Bebas-Neue | |
| Anton, Oswald, Inter, Playfair Display, Space Grotesk, Graduate, Racing Sans One, UnifrakturCook | OFL 1.1 | https://github.com/fontsource/font-files | Installed as @fontsource packages |
| Caveat Brush, Pirata One, New Rocker, Rye, Holtwood One SC, Alfa Slab One, Black Ops One, Saira Stencil One, Faster One, Dela Gothic One, Rubik Glitch, Monoton, Bungee Shade | OFL 1.1 | https://github.com/fontsource/font-files | Added in Phase 2, installed as @fontsource packages |
| Cinzel (variable), Italiana, Marcellus, Sedgwick Ave Display, Rubik Wet Paint, Rubik Spray Paint | OFL 1.1 | https://github.com/fontsource/font-files | Added with the 2026 redesign, installed as @fontsource packages |
| Permanent Marker | Apache 2.0 | https://github.com/fontsource/font-files | Font Diner, Inc. |

The OFL allows using these fonts in artwork that is sold. It does not allow selling the font files by themselves.

## Made for STAK Design Studio

| Asset | Where | Origin |
| --- | --- | --- |
| Icons of the editor | mockup/ui.js | Drawn as short paths for STAK |
| Brush tips (21 brushes) | design/brush.js | Calculated, no picture files |
| Shapes, with Burst, Ring, Bolt and Sigil | design/shapes.js, mockup/raster.js | Drawn by code for STAK |
| Checkered paper, guides, brush ring | design/desk.js | Drawn by code |
| Fabric weave, grain and backdrops of the mockups | mockup/noise.js, fabric.js, backdrop.js | Calculated |
| Effects, looks, patterns and textures | design-fx.mjs, design/fx.js, looks.js | Calculated |
| Fifteen apparel designs | design/library.js, dist/design-template-*.webp | Made for STAK from shapes, paths and the fonts above. Every brand name, place and number in them is invented |

## Model for finding the subject

| Asset | Where | Source | License |
| --- | --- | --- | --- |
| MagicTouch | dist/subject-model.tflite | Google, MediaPipe Interactive Segmenter. sha256 e24338a717c1b7ad8d159666677ef400babb7f33b8ad60c4d96db4ecf694cd25 | Apache-2.0 |

It runs on the designer's computer. No picture is sent anywhere.

Since the redesign the same model also removes busy backgrounds by itself: the studio asks it at up to 11 points of the picture. Models looked at and not used: U²-Net small (the license of the repository does not say that it covers the weights), BiRefNet (224 MB), ISNet (178 MB), MODNet (portraits only) and BRIA RMBG (not for commercial use).

## Already in the Mockup Studio

| Asset | Where | Origin | Status |
| --- | --- | --- | --- |
| T-shirt and hoodie | dist/mockup-tee.glb, mockup-hoodie.glb | Generated with Runway for STAK, rebuilt by mockup/prepare/garment.mjs | **Check** the Runway plan's terms for commercial use |
| Caps, tote bag, jeans, shorts, tracksuit | dist/mockup-*.glb | Built from measurements by the scripts in mockup/prepare | Made for STAK |
| Models (people) and the 3D person | dist/mockup-model-*.webp, mockup-person-*.glb, worn-*.webp | Generated with Runway for STAK. Nobody is a real person | **Check** as above. The site says that they are made with AI |
| Sample artwork and templates | dist/mockup-art-*.webp | Generated for STAK | **Check** as above. Not meant for printing |
| Sample designs, hero scenes and 3D products of the site | dist/*.webp, 15.glb to 19.glb | Generated with Runway for STAK | **Check** as above |

## What people bring

Pictures that somebody imports stay theirs and private. The upload form asks them to confirm the rights when they publish. STAK can't check the license of an imported picture or of words set as a logo.
