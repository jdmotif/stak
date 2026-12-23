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
