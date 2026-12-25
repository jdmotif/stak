# Third party code

What STAK Design Studio and the rest of STAK use, checked against the installed packages on 2026-12-25. License texts are in each package (node_modules/{name}/LICENSE) and important comments are kept in the built files. This list is a record, not legal advice.

Phase 1 of STAK Design Studio added no new package.

## In the browser

| Package | Version | License | Source | Used for | Changes |
| --- | --- | --- | --- | --- | --- |
| three | 0.188.0 | MIT | https://github.com/mrdoob/three.js | 3D garments and the home page | none |
| fflate | 0.8.4 | MIT | https://github.com/101arrowz/fflate | PNG and ZIP files, packing the undo history | none |
| dompurify | 3.5.2 | MPL-2.0 or Apache-2.0, used under Apache-2.0 | https://github.com/cure53/DOMPurify | Cleaning SVG files | none |
| lenis | 1.3.32 | MIT | https://github.com/darkroomengineering/lenis | Smooth scrolling on the site | none |

lottie-web 5.13.0 (MIT, https://github.com/airbnb/lottie-web) and lucide 1.94.0 (ISC, https://github.com/lucide-icons/lucide) are listed in package.json from an earlier tool. No page of the site loads them.

## On the server

| Package | Version | License | Source | Used for | Changes |
| --- | --- | --- | --- | --- | --- |
| @fastify/busboy | 3.2.7 | MIT | https://github.com/fastify/busboy | Uploads | none |
| pg | 8.23.1 | MIT | https://github.com/brianc/node-postgres | Database | none |
| sharp | 0.35.6 | Apache-2.0, with libvips under LGPL-3.0-or-later | https://github.com/lovell/sharp | Checking and resizing pictures | none |

## Building and testing

| Package | Version | License | Source |
| --- | --- | --- | --- |
| esbuild | 0.28.2 | MIT | https://github.com/evanw/esbuild |
| @playwright/test | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright |
| prettier | 3.10.3 | MIT | https://github.com/prettier/prettier |
| typescript | 7.1.2 | Apache-2.0 | https://github.com/microsoft/TypeScript |
| meshoptimizer | 1.3.0 | MIT | https://github.com/zeux/meshoptimizer |
| three-mesh-bvh | 0.10.1 | MIT | https://github.com/gkjohnson/three-mesh-bvh |

Fonts are in THIRD_PARTY_ASSETS.md.

## Read, not used

PhotoCraft, https://github.com/storytold/photocraft, commit 8514f6e448e083b0949ae4d168fb1434e7eb3578, MIT or Apache-2.0. Read as an engineering reference. No code, icon, brush, text or layout of it is in STAK, so there is nothing to attribute. Its name and logo are not covered by its code license. DESIGN_STUDIO_ARCHITECTURE.md says which general ideas helped.
