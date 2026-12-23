# STAK local operation

Install Node 24 and Docker Desktop, and start Docker. Then run:

    npm ci
    npm run setup
    npm start

The local site listens at http://127.0.0.1:3111. Setup is only needed once and is safe to repeat. It creates .env, starts the accounts database in Docker and adds a test account:

- Email: test@stak.example
- Password: stak-test-1234

## Accounts

Designers sign up and log in with an email and password. The Postgres database defined in compose.yaml holds accounts and login sessions. Profiles, designs, listings and orders stay in files under data. Signing up keeps the profile already made in that browser. Logging in to an existing account does not merge a profile or orders made while logged out.

After a computer restart, run npm run setup again to start the database. docker compose stop pauses it and keeps the accounts. docker compose down -v deletes every account, so profiles they own can no longer be opened.

Without DATABASE_URL in .env, STAK runs without login and a browser cookie identifies each visitor. npm run test:accounts checks sign-up, login on a second browser and logout. It needs Edge, or set BROWSER to chrome.

There is no password reset or email verification yet, because STAK cannot send email. The test password is public and the database password is a local default. Use a separate database with its own password for any public site.

## Design

The interface uses #F5F5F7, #1D1D1F and #AAAAAA, with #007AFF for accents. They are set at the top of dist/style.css, and everything else is one of them at reduced opacity. node depth-qa.mjs fails if another color appears. Pictures always show in full color.

Every input type="color" opens the STAK picker in dist/color.js and dist/color.css, on the site and in Canvas. node color-qa.mjs tests it.

node make-assets.mjs redraws the generated pattern files and the barcode. The dist/cut-*.webp files are the sample garments with their backgrounds removed. Uploaded designs keep their own photos.

The home hero shows products in 3D. stage/index.js holds the code (three.js, MIT license) and npm run build:stage bundles it into dist/stage.js, which loads only on the home page. dist/15.glb to dist/19.glb are full 3D models, listed in models in dist/depth.js. Other sample products are raised from their dist/cut-*.webp picture. Without WebGL the hero shows the picture. Behind the product, dist/scene-0.webp to dist/scene-4.webp give each sample label its own place (scenes in dist/discovery.js, by artist number, with the matching light color). Uploaded designs get dist/street.webp. Samples 15 to 32, the 3D models and the five scenes were generated with Runway for STAK.

## Social features

Design pages have likes, reposts, comments, moodboards and collaboration requests. There is no feed. Every visitor can read, and reacting needs a login. Without DATABASE_URL the browser cookie identifies the person, as in the rest of STAK.

- dist/social-core.js holds every rule: who may do what, text cleaning, limits, notifications and analytics. social.mjs runs it on the server behind /api/social and keeps the rows in data/social.db (SQLite, built into Node). The prototype runs the same rules in memory through dist/social-demo.js, which the server never loads. It starts empty: no likes, reposts, saves, comments, boards, requests, notifications or analytics until the person makes some.
- The screens are dist/social.js (bar, reposts, notifications), dist/discussion.js, dist/boards.js and dist/requests.js, styled in dist/social.css.
- Designers can't like or repost their own work, and each person counts once. Analytics leave out the designer's own activity and show counts only. Total saves count people, not boards.
- The bookmark on cards saves to a private board called Saved designs. Someone who is logged out saves in their browser, and those saves move to the account at login. The browser keeps a copy under stakSavedBackup.
- Private boards return 404 to everyone else. Public boards have a link under /boards and are not indexed by search engines.
- A request's contact email is visible only to the designer it was sent to, and no longer after it is withdrawn or declined. Requests to sample labels are refused because nobody would read them.
- npm run reports lists reported comments. Add remove or keep and the comment's id to act on one. This works while STAK runs.
- Limits per person: 80 reactions and 6 comments a minute, 5 requests an hour. They reset when the server restarts. Add a limit per IP address at the reverse proxy before going public, because anyone can create several accounts.

Run node social-qa.mjs (npm run test:social) for the automated checks. Back up data/social.db with the rest of data. If STAK is running, copy social.db-wal and social.db-shm along with it.

## Business inquiries

The contact form appends one JSON record per submission in data/inquiries.jsonl. Read this file privately on the server. No notification email is sent. The prototype never submits. Keep data outside the public directory and exclude it from version control.

## Public launch

Use the Node server behind an HTTPS reverse proxy with persistent storage for data. The old static-only hosting configuration cannot run SEO routes, uploads or contact submissions. Set SITE_URL to the final HTTPS origin and PORT to the loopback port before starting. Check /robots.txt and /sitemap.xml against the final domain. The sitemap only includes populated categories, uploaded designs and their designers alongside the home, directory and contact pages.

Set up public moderation, abuse controls and a privacy and retention policy before accepting public submissions. Add password reset and email verification before onboarding designers. Profiles made without an account still depend on a browser cookie.

Run node qa.mjs with Edge installed for isolated browser and SEO checks. Run node prototype-qa.mjs against the running preview to verify the demo.

## STAK Assets demo

The marketplace uses USD and simulated orders. No money changes hands. Use test files only. In the regular local app, uploaded originals, previews and order records persist in data/market. A browser cookie identifies the seller or buyer. Unlisting keeps existing buyers’ access. In /?prototype#assets all edits and orders are in memory until refresh.

Keep this demo local. Before going public, replace demo grants with authenticated purchases and provider-verified payment fulfillment. Add account recovery, file scanning, moderation, upload quotas and seller payout onboarding.

## Free storefront editor

Open My Studio → Customize storefront. In /?prototype#studio the sample resets on refresh. In /#studio create a profile first. Drafts, uploaded WebP files and published settings persist under data/themes and belong to the browser’s creator cookie. Publish updates the profile and #store/<slug>. Restore previous version loads the last publication into the editor for review before republishing. Unused uploads are retained locally. Back up data/themes with the rest of data.

## STAK Canvas

Open [Canvas](http://127.0.0.1:3111/canvas.html) directly or use **My Studio → Visual page builder**. Canvas runs independently of the storefront theme editor. No account or premium plan is needed.

- The first launch opens a fully editable streetwear example. Choose the project name in the toolbar and **Blank project** to start from scratch. Use the same menu to rename, duplicate, save a snapshot or import a project.
- Drag elements onto the page or click a tile. The center of a container accepts children. Its top and bottom edges insert siblings. Shift-click selects more layers. Double-click a heading or paragraph to type. Use Freeform for absolute placement. Hold Alt to bypass snapping.
- The base style applies to all sizes. Choose tablet, phone or another smaller width to create overrides. The plus beside the viewport dimensions adds a breakpoint. Clear a value to resume inheritance. Use the Layers tab to select hidden elements.
- Media accepts local images, video and WOFF fonts. Click a file to insert it or replace the selected media. Asset details include folders, default alt text and palette extraction. Use only material licensed for redistribution. Replace the sample work, contact details and links before sharing.
- Create a component from a selection. Use **Update master** to promote instance overrides, or **Edit master content** to edit the source tree and then apply it. Component JSON files can be moved between projects through the Components panel.
- The timeline shows animated layers and their trigger, delay and duration. Preview runs the same motion code as downloaded pages. Form submissions are disabled in preview. Configure an HTTPS form endpoint in Content before publishing.

### Storage and delivery

Canvas saves projects, snapshots and media to IndexedDB on this browser and origin. Closing a tab retains saved data. Clearing site data removes it. History is session-only. Use editable JSON as a portable backup before moving browsers or computers. Project JSON contains all uploaded media, including unused assets. Avoid editing the same project in multiple tabs.

Standalone HTML embeds assets and uses hash navigation for internal pages. For static hosting choose ZIP, extract it, and serve the folder containing index.html. Set a site URL in Settings to emit canonical URLs and sitemap.xml. Use the ZIP for separately crawlable pages. Include the bundled font license file. ZIP includes media referenced by the project and its component definitions. Check drafts and components before sharing.

There is no preconfigured external host. Publish can download a ZIP or explicitly POST it to a user-provided HTTPS endpoint that accepts application/zip and allows the editor origin. No credentials are sent. A successful response only confirms endpoint acceptance. Verify deployment with the host. This does not change the creator's STAK storefront.

### Engineering

Use Node 24, npm ci, npm run build:canvas, then npm start. The build prepares licensed Google Fonts and the shape-only animation player, type-checks canvas/ and bundles the browser code into dist/canvas.js. Run npm run test:canvas against port 3111. The default browser is Edge. Set BROWSER to chrome for Chrome.

The existing Node static server already serves flat HTML, CSS, JS and WOFF2 files. Native TypeScript DOM controls and browser storage keep this workspace separate from the catalog and checkout. No authentication, cloud storage or new database service is involved.

- model.ts defines the version 1 document tree, undo snapshots, element defaults, nesting and breakpoint cascade. app.ts coordinates commands, selection, drag targets and frame lifecycle. ui.ts builds shared controls.
- store.ts stores binary data separately from the editable tree. assets.ts validates local files, converts large raster images when compression helps and constructs editable template trees. Content hashes deduplicate files. Object URLs are released when switching projects.
- render.ts generates semantic markup and scoped styles for all three rendering modes. The editing frame disables scripts. The preview frame runs scripts without same-origin access. DOMPurify limits custom markup to a safe subset. Scripts and arbitrary embed code are intentionally excluded.
- runtime.ts provides portable interactions and animations. motion.ts embeds the light canvas Lottie player only when needed. export.ts packages pages, media, SEO files and editable project data.

### Release limits

This is a local-first builder release. Template choices share layout families. Google Fonts is a curated offline set. Lottie accepts self-contained shape and solid layers. SVG is sanitized and editable as markup. The inspector mixes visual controls with CSS-value fields for advanced effects. The timeline controls preset animations, without a keyframe graph. Component masters cannot contain nested instances. The accessibility audit provides checks for common issues and does not guarantee conformance.

Large projects still redraw the active page and store bounded full-document undo snapshots. There is no layer virtualization, cloud sync, conflict resolution or hosted deployment service. Stress testing large media libraries, independent accessibility review, and Firefox, Safari and real touch-device testing remain before a broad launch.
