# STAK

## Private cloud workspace

[Create a GitHub Codespace](https://codespaces.new/jdmotif/stak) once. On later visits, [resume the same workspace](https://github.com/codespaces) from your phone or desktop.

1. Let setup finish. In **Ports**, open **STAK preview** (3111) in a separate browser tab. Keep the port private. If startup was interrupted, run `bash .devcontainer/start.sh` in the workspace terminal.
2. Create a STAK account in that preview. Use the same STAK account and preview address on both devices. Wait for Studio to save before switching devices. Drafts stored only in another browser stay there.
3. Commit and push code changes separately. The workspace has its own PostgreSQL database and project files under the ignored `data/` directory. They are never included in a normal Git push. Keep separate backups before deleting or replacing a workspace.

This development preview runs while the codespace is active. Check [GitHub usage limits](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces) and [retention settings](https://github.com/settings/codespaces). For permanent hosting, follow the production checklist below.

## Local operation

Install Node 24 and Docker Desktop, and start Docker. Then run:

    npm ci
    npm run setup
    npm start

The local site listens at http://127.0.0.1:3111. Setup is only needed once and is safe to repeat. It creates .env, starts the accounts database in Docker and adds a test account:

- Email: test@stak.example
- Password: stak-test-1234

## Accounts

Designers sign up and log in with an email and password. The Postgres database defined in compose.yaml holds accounts and login sessions. Profiles, designs and shared files stay in files under data. Signing up asks for the password twice. Uploading designs, sharing files and editing a profile or portfolio need an account. Signing up keeps a profile that was made in that browser before accounts were required. Logging in to an existing account does not merge a profile made while logged out.

After a computer restart, run npm run setup again to start the database. docker compose stop pauses it and keeps the accounts. docker compose down -v deletes every account, so profiles they own can no longer be opened.

The account page (#account) changes the profile picture, full name, country, city, email and password, and logs out this or other devices. The full name and email are never public. An admin can see them. Country and city also show on the designer profile, if there is one. The picture is public, cropped to 512 px and stored in data next to the designs. A new email or password needs the current password, with eight tries per 15 minutes. A new password logs out every other device. A changed email is not verified, so the page can only trust what was typed.

Delete account, at the bottom of the account page, asks for the password and removes everything at once: profile, address, designs, files, pictures, mockups, likes, ratings, comments, boards, shortlists, briefs, applications, requests, then the login. There is no waiting period and no copy. What other people wrote stays: replies keep their place under a removed comment, and requests sent to the person show as closed. Reports the person sent stay open without their id. Anonymous visit counts and contact messages in data/inquiries.jsonl stay too. The only admin can't delete their account. A copy of data or the database made earlier still holds everything, so decide how long to keep backups. erase.mjs does the work. A new feature that keeps something about people has to be cleared there too. npm run test:delete checks that nothing is left.

Without DATABASE_URL in .env, STAK runs without login and a browser cookie identifies each visitor. npm run test:accounts checks sign-up, login on a second browser, the account page and logout. It needs Edge, or set BROWSER to chrome.

There is no password reset or email verification yet, because STAK cannot send email. The test password is public and the database password is a local default. Use a separate database with its own password for any public site.

## Limits and protection

limits.mjs holds every limit. They count in memory and start again when STAK restarts.

- Per internet connection: 30 failed logins in 15 minutes for all emails together, 10 new accounts, 20 reports and 10 contact messages an hour. A new cookie or email doesn't get around them.
- Per person: 8 login tries per email in 15 minutes, 40 designs an hour and 500 in total, 20 shared files a day and 5 GB in total, 200 portfolio images.
- Uploads stop while less than 1 GB of disk space is free, so they can't take down the site or the database.
- No other website can show STAK inside its own page. If you ever want an embed, change the two frame headers in server.mjs.

On a public address (an https SITE_URL) STAK refuses to start without DATABASE_URL, and it reads the visitor's address from the last entry of X-Forwarded-For. The reverse proxy must add that entry (proxy_add_x_forwarded_for in nginx), otherwise all visitors share one limit. npm run test:security runs the checks and needs the accounts database.

## Admin area

An admin sees Admin in the menu (#admin). To make one, run:

    npm run admin you@example.com

If the email has an account, it becomes an admin. If not, the command prints a private link to choose a password. Nothing about who is an admin is in the code, and the test account is refused because its password is public. The admin area needs the accounts database.

- Users: search, open someone, suspend or reactivate. Suspending logs the person out, refuses new logins and hides their profile, portfolio, designs, assets and comments. Reactivating brings everything back. Admin accounts can't be suspended.
- Content: hide, show again or remove designs, assets and briefs, and remove comments. An open brief with a picture can also be featured on the briefs page. A hidden brief is visible to its brand and to admins. A hidden design or asset is visible only to its owner, and its picture and file stop loading for everyone else.
- Reports: designs, assets, profiles and briefs have a Report button that works without an account. A brand can also report an application it received, and only then can an admin read that application. Reported comments show here too, as well as in npm run reports.
- Add a designer: the admin makes the profile and uploads designs for a designer who agreed to it. The page is public right away. A private link then lets the designer choose an email and password and take over. It works once, for 30 days, and a new link turns off the old one. STAK cannot send email, so copy the link and send it yourself. After the designer takes over, the admin can moderate the page but no longer edit it.

admin.mjs answers /api/admin and gives everyone else a 404. moderation.mjs keeps hidden items, suspensions and reports in data/moderation.json. Unused private links are in the claims table, as digests. node admin-qa.mjs (npm run test:admin) runs the checks.

## Design

The interface uses #F5F5F7, #1D1D1F and #AAAAAA, with #007AFF for accents. They are set at the top of dist/style.css, and everything else is one of them at reduced opacity. node depth-qa.mjs fails if another color appears. Pictures always show in full color.

Every input type="color" opens the STAK picker in dist/color.js and dist/color.css, on the site. node color-qa.mjs tests it.

node make-assets.mjs redraws the generated pattern files and the barcode. The dist/cut-*.webp files are the sample garments with their backgrounds removed. Uploaded designs keep their own photos.

The home hero shows products in 3D. stage/index.js holds the code (three.js, MIT license) and npm run build:stage bundles it into dist/stage.js, which loads only on the home page. dist/15.glb to dist/19.glb are full 3D models, listed in models in dist/depth.js. Other sample products are raised from their dist/cut-*.webp picture. Without WebGL the hero shows the picture. Behind the product, dist/scene-0.webp to dist/scene-4.webp give each sample label its own place (scenes in dist/discovery.js, by artist number, with the matching light color). Uploaded designs get dist/street.webp. Samples 15 to 32, the 3D models and the five scenes were generated with Runway for STAK.

## Protecting designers' work

- Watermark: off by default. A designer turns it on in the upload box, or later on the design's page. watermarkSVG in dist/protect.js draws it. The original in data is never changed. While the watermark is on, pictureFile in designs.mjs answers every request for the picture, the designer's own included, with a marked copy from data/marked. Those copies are made when first asked for and can be deleted at any time. A new label name makes new ones.
- Turning the watermark on does not reach copies that people or search engines saved before.
- Uploaded designs show "© year name. All rights reserved." under their pictures. It is also in the page's structured data. Samples don't show it.
- The promise never to train AI on uploads is aiPromise in dist/guide.js. The FAQ, the About page and the upload box all use that text. It is a commitment to designers, so change it only on purpose, and don't pass uploads to a service that trains on them.

node protect-qa.mjs (npm run test:protect) runs the checks.

## Profile addresses and social links

Each designer has a short address made from their name, such as /riotsupply, and can change it under Edit profile. /designers/<id> and a designer's earlier addresses (the last ten) open the same page. Addresses are kept in data/studio.json. dist/address.js holds the rules and the words nobody can take. Add the name of any new top-level page there.

Share on a profile, or Share my page in the studio, copies the link and makes a 1080 × 1920 picture for Instagram Stories in the browser (dist/share.js). The picture shows the full web address only when SITE_URL is HTTPS.

dist/networks.js holds the platforms, their logos and what a profile link looks like on each. A username or link is turned into the address of that profile when it is saved, on the server too. Posts, searches and links that forward elsewhere are refused, and a platform's logo only shows on a link to a profile there. Other HTTPS sites show a globe and their domain. npm run test:profiles runs the checks.

## Social features

Design pages have likes, reposts, comments, moodboards and collaboration requests. There is no feed. Every visitor can read, and reacting needs a login. Without DATABASE_URL the browser cookie identifies the person, as in the rest of STAK.

- dist/social-core.js holds every rule: who may do what, text cleaning, limits, notifications and analytics. social.mjs runs it on the server behind /api/social and keeps the rows in data/social.db (SQLite, built into Node). The prototype runs the same rules in memory through dist/social-demo.js, which the server never loads. It starts empty: no likes, reposts, saves, comments, boards, requests, notifications or analytics until the person makes some.
- The screens are dist/social.js (bar, reposts, notifications), dist/discussion.js, dist/boards.js and dist/requests.js, styled in dist/social.css.
- Designers can't like or repost their own work, and each person counts once. Analytics leave out the designer's own activity and show counts only. Total saves count people, not boards.
- The bookmark on cards saves to a private board called Saved designs. Someone who is logged out saves in their browser, and those saves move to the account at login. The browser keeps a copy under stakSavedBackup.
- Private boards return 404 to everyone else. Public boards have a link under /boards and are not indexed by search engines.
- A request's contact email is visible only to the designer it was sent to, and no longer after it is withdrawn or declined. A request is about one design, or only names the designer when it starts from a portfolio. Requests to sample labels are refused because nobody would read them.
- npm run reports lists reported comments. Add remove or keep and the comment's id to act on one. This works while STAK runs.
- Limits per person: 80 reactions and 6 comments a minute, 5 requests an hour. They reset when the server restarts. New accounts are limited per connection (limits.mjs).

Run node social-qa.mjs (npm run test:social) for the automated checks. Back up data/social.db with the rest of data. If STAK is running, copy social.db-wal and social.db-shm along with it.

## Hiring

STAK connects brands with apparel graphic designers, so hiring is one press away: Find a Designer and Post a Brief in the home banner, a hiring section under it, Post a brief in the bar and Request collaboration on every portfolio and design page.

- dist/availability.js holds the three states: available, limited and unavailable. Designers switch them in My Studio (PATCH /api/profile) or under Edit profile. Someone who never chose one shows none. A profile from before the three states counts as available if its old box was ticked, and as not chosen if it was empty. The Available Now tab in the directory includes limited, and its filter lists the two apart.
- Samples never show an availability, sit under their own heading in the directory and carry a note before the request button. On the real site that button explains this and offers a brief instead. In the prototype it opens a demonstration form.
- Post a brief leads in the bar. For designers Upload leads. On phones the bar has room for one of them and the menu holds both.
- The hiring screens are in dist/hiring.js and dist/hiring.css. Any button marked data-brief opens the brief form at #post-brief.

node hiring-qa.mjs (npm run test:hiring) runs the checks, at ten screen widths.

## Designer directory

/designers is where brands look for a designer. dist/talent.js holds every rule: which specialties, apparel and services exist, what search matches, the filters, tabs, orders and Designers to Watch. The browser, the server and the prototype all use that file.

- dist/directory.js draws the page and quick view, dist/shortlists.js the follow and save buttons and the private shortlists on the Saved page, dist/directory-studio.js the card settings in My Studio, and dist/directory.css the look.
- The address holds the search and filters (/designers?style=gothic&open=available-for-work), so a link and the Back button bring them back. Only filters that a published designer matches are offered.
- Designers choose specialties, apparel, services, how they work and up to four designs for their card (PATCH /api/profile). Without a choice, the styles and garments of their published designs fill the card. Services, remote work and commissions show only when the designer turned them on.
- Recommended weighs recent uploads, availability, engagement, completeness and a turn that changes every day, and keeps one of every four places for a new or rarely seen designer. Trending counts people, not clicks, over 14 days. New Talent joined in the last 60 days. The weights are at the top of the Recommended section in talent.js.
- directory.mjs collects the numbers. Follower counts are public. Saves, views and trending leave the server only as a place between 0 and 1.
- Designers to Watch shows three real designers with three designs and a bio, changes every week and alternates new and established ones. With fewer than three it stays hidden. An admin can pick someone on their page under Admin, Users, and picks come first.
- The Verified mark comes only from data/verified.json, a list of artist ids that the operator keeps by hand.
- Samples follow under their own heading until twelve designers have joined. They can't be hired on the real site.
- Uploaded pictures have smaller copies (?w=360 and ?w=720), made on first use in data/marked.
- The server renders the cards with links to every portfolio and applies the same filters. Filtered addresses point search engines to /designers. For a landing page such as Gothic designers, add a route in seo.mjs that calls directoryHTML with fixed filters, its own title and text, and add it to the sitemap once enough designers match.

Follows, shortlists and saved designers are rows in data/social.db (kinds follow, talent and talentItem). Card settings and admin picks are in data/studio.json. Older data needs no migration.

npm run test:directory runs the checks.

## For designers page

/for-designers invites designers to join. dist/join.js holds the text and dist/join.css the look. Only promise there what STAK does, and change it when a feature changes. The desktop bar shows For Designers to people without a profile or account, and My Studio to everyone else. The phone menu always has My Studio, and the footer has both. The home page adds one line under the hiring section for the same people. node join-qa.mjs runs the checks.

## Updates and open tabs

Every page carries a version made from the files in dist (siteVersion in seo.mjs). An open tab asks /api/version every 45 seconds and when someone comes back to it. If the files changed, dist/update.js reloads the page and returns to the same place, search and filters. It waits while a window or menu is open, or while someone is filling in a form. The prototype never reloads. node update-qa.mjs runs the checks.

## Briefs

/briefs is where brands post paid projects and designers find them. Anyone can read open briefs. Posting, saving and applying need a login, and applying needs at least one design on STAK. STAK handles no money: a budget is only information. A real site starts with no briefs, and none are made up.

For designers

- Tabs for all briefs, For You, new ones, ones that close soon, saved briefs, My Applications and My Briefs. Search, filters, sorting and the tab are part of the address, so a view can be shared and the Back button returns to it.
- For You compares specialties, services, apparel, published designs, saved briefs, earlier applications and a budget preference with each brief, and says why it fits. The rules are in match in dist/brief-core.js. How known a designer is plays no part.
- An application holds a proposal, one to six own designs, a price, a delivery time and a contact email. It can be changed until the brand opens it, and withdrawn at any time. Withdrawing takes its text and email away from the brand. Designers never see who else applied, only how many did.

For brands

- The form has seven steps, checks each one, and can save a draft. An unfinished form also stays in that browser. The last step shows the page as designers will see it.
- A brief is new for 3 days, closing soon in its last 3 days, and expires when its deadline day has ended everywhere on earth. The brand can also set it to in review, designer selected or closed. Waiting applicants hear about it.
- Applicants can be sorted, shortlisted, written to, accepted and declined. The brand writes first, then both can. My Studio sums it up for both sides.
- Invite designers from the brief, the directory or a portfolio, up to 30 per brief and once per designer. Designers who are unavailable, turned invitations off or muted the brand can't be invited, and samples can't either.

What the numbers mean: a view counts again after 30 minutes, a visitor is one person or browser, and neither includes the brand. Conversion is the share of visitors who applied. The brand sees counts and never who looked.

Notifications are inside STAK only. There are no emails. Reminders (a saved brief closes soon, an own brief ends, new briefs that fit) are made when someone opens STAK, so nothing runs in the background. Matches come once a day at most. Each kind can be turned off under Preferences on the briefs page.

Limits: 5 briefs, 20 applications, 10 invitations and 30 messages an hour, 20 open briefs, 20 drafts, 60 pictures an hour and 300 in total per person. STAK does not check who a brand is. Briefs have a Report button, and an admin can hide, remove or feature them. Featured can't be bought.

Data: the rows are in data/social.db, in the same table as the other social features, under brief, briefReply, briefSave, briefSeen, briefInvite, briefMute, briefPref, briefAlert and briefFile. Briefs and replies from before 2026-12-24 stay as they are and are read in the new shape (modern in dist/brief-core.js), so there is no migration to run. Pictures are in data/briefs, made anew as WebP without their metadata. Those that no brief uses are deleted after a week.

Search engines: a brief lives at /briefs/its-title-1a2b3c4d. Older addresses lead there. An open brief with at least 120 characters of description is indexed and in the sitemap. Closed, hidden and filtered pages are not. Landing pages, such as briefs for one style, are not built. To add them, give each one its own path and text in dist/pages.js, reuse browse in dist/brief-core.js for the list, and only publish one while it has several open briefs.

The prototype shows twelve example briefs from fictional brands (dist/brief-demo.js), each marked as an example. They exist only there and never reach the real site.

Files: dist/brief-core.js has the fields, checks, statuses, filters and matching, dist/brief-store.js what people may do, and brief-files.mjs the pictures. The screens are dist/briefs.js (the list), brief-page.js (one brief and applying), brief-form.js (the seven steps), brief-manage.js (applicants, invitations, My Studio, home page) and briefs.css. node briefs-qa.mjs (npm run test:briefs) runs the checks.

## Campaigns

Brands publish what they made with a design at /campaigns: photos, a short story and the designers who drew the prints. People tap a print in a photo to see the artwork and who drew it, and Work with this designer opens a request to that designer. Publishing is free and there are no paid places.

A brand fills in one page (#post-campaign) with a live preview. Drafts save by themselves. Photos come from the brand's own shoot or from the Design Studio, where Publish a campaign sends the model photos over, labeled as AI. A brief with a chosen designer fills in the brand, the story and the cover, and shows that designer's work first when you name a print. Briefs hold no finished photos, so those are added here. Campaign photos may show people, which other pages may not, and the brand has to confirm that everyone in them agreed.

The first campaign of a brand waits for an admin. Only the brand and admins see it and its photos until then. The number next to Admin in the menu counts the ones that wait. An admin lets it go live or sends it back with a note. After the first yes, the brand's next campaigns are live at once. Admins can hide or remove a campaign, and every campaign has a Report button.

Designers decide about their own name. When a campaign is live, each designer gets a question. Until they say yes, their name shows without the artwork or a link. No takes the name off at once, also later, and the brand can't put the same design back. A designer who is not on STAK gets a private link from the brand and puts an own design in place of the typed name. A campaign without any designer left is only visible to its brand. Confirmed campaigns also show on the designer's portfolio under Seen in campaigns. Sample designs can't be used, because nobody could confirm them.

Limits: 12 photos and 12 prints for each campaign. Pictures count toward the same limits as pictures for briefs. Video and pages for brands are not built.

Data: the rows are in data/social.db under campaign, campaignCredit and campaignTrust. Photos are in data/briefs with the pictures of briefs. Deleting an account removes its campaigns, and its designs and names from the campaigns of others.

Search engines: a campaign lives at /campaigns/its-title-1a2b3c4d. It is in the sitemap while everyone can see it. The prototype shows seven example campaigns from fictional brands (dist/campaign-demo.js), each marked as an example. They never reach the real site.

Files: dist/campaign-core.js has the fields and checks, dist/campaign-store.js what people may do. The screens are dist/campaigns.js (the list, the page, the answers), campaign-form.js (the form) and campaigns.css. node campaigns-qa.mjs (npm run test:campaigns) runs the checks.

## Business inquiries

The contact form appends one JSON record per submission in data/inquiries.jsonl. Read this file privately on the server. No notification email is sent. The prototype never submits. Keep data outside the public directory and exclude it from version control.

## Public launch

### Before opening traffic

1. Run `npm run test:launch` and `npm run test:site` from a local checkout. They use isolated copies, and the second needs Edge. Run the account, deletion, admin and security suites against a disposable test database only.
2. Use Node 24, a dedicated Postgres database and persistent storage for `data`. Back up both together and test restoring them. Never copy a local test database or run `npm run setup` on a public host.
3. Set `NODE_ENV=production`, `SITE_URL` to the final HTTPS origin without a path, `DATABASE_URL` to the database connection string and `PORT` to the local listener port. Keep secrets outside version control.
4. Start with `npm start` behind a reverse proxy on the same host. Keep general traffic closed during setup. The proxy must terminate HTTPS, preserve the public host and append the client address to X-Forwarded-For. Provision an administrator as described above.
5. Run `npm run check:launch` on that host with the same environment. It checks settings, storage, the accounts database, administrator, local setup account, server readiness and sitemap origin. It exits with a nonzero status on a blocker. It does not configure hosting or change accounts.
6. Monitor `GET /api/health` for HTTP 200. A 503 indicates a problem with the configured accounts database, data directory or upload space. Results are reused for five seconds. Local previews can run without accounts, so a successful health check alone does not establish launch readiness.
7. From the public URL, verify HTTPS, robots.txt, sitemap.xml, sign-in, a test upload, campaign moderation, a hiring request and contact delivery. The sitemap includes public campaigns and open briefs. Personal campaign feeds and prototype pages opt out of indexing.

### Outstanding before public signup

Implement email verification and password recovery. Publish privacy and retention policies that cover analytics, browser preferences, campaign interactions, contact records and backups. Assign responsibility for moderation and the inquiry inbox. Confirm rights for production sample artwork and model images. These decisions and features are outside the automated checks.

## STAK Assets

STAK Assets is hidden for now, so STAK stays about finding and hiring designers. The code and every file in data/market are kept. assetsOpen in dist/market.js is the switch: set it to true and restart to bring everything back.

While it is hidden there are no links to it, /assets and its pages lead to the home page, sharing files is refused, and only the owner and an admin can still download a file. An admin still sees the files under Content. The general texts (footer, FAQ, page descriptions) no longer mention files either and would need a line again. node hidden-assets-qa.mjs (npm run test:assets) checks this. qa.mjs, security-qa.mjs and upload-qa.mjs turn the switch on in their own copy, so the hidden code stays tested. The checks that run against a started site skip the asset steps while it is hidden.

When it is on, designers share files here and every file is free to download. STAK has no payments, prices or subscriptions. They were a demo, removed in one change so it can be reverted. Files that were saved with a price keep it in data/market/listings.json (cents), together with their old demo orders. Only their owner can open them, and an admin in the admin area. data/demo-plans.json from the old Premium demo is no longer read.

Uploaded originals and previews persist in data/market. Originals can be up to 500 MB (maxOriginalBytes in dist/market.js) and are written to disk as they arrive. A reverse proxy needs a request limit above that, such as client_max_body_size 510m in nginx. node upload-qa.mjs tests large files and needs about 1.5 GB of free disk space. In /?prototype#assets all edits are in memory until refresh.

Before going public, add file scanning. Real payments would need authenticated purchases, provider-verified payment and seller payouts.

## STAK Design Studio

### Custom model photos

Open /tools/design-studio/project/new?sample=ronin&model=nova to try the local photoshoot. All 46 people have two poses. Pick a person, a pose, a shirt color and a background color, or enter a six-digit HEX value. Original restores the photographed shirt or place. The pose and the colors stay when you switch to somebody else, and the colors last for the current editor session. A star keeps a photo under Favorites in this browser. Campaign opens four matching photos: both poses of the person on screen, the current one first, and both poses of a partner (pairs in mockup/campaign.js).

The 92 AI-generated photos are prepared assets. No generation request runs when a designer uses them. Each photo has its own print area in mockup/models.js and a shirt outline with soft edges in dist/mockup-shirt-{id}.webp, which loads when somebody picks a color. mockup/shirt-color.js keeps the folds of the photo and changes the cloth. The background works the same way: dist/mockup-cutout-{id}.webp says what is the person, hair included, and mockup/background.js paints a plain studio backdrop behind them, also for photos taken in a street or a shop. If a photo changes, measure the print area, make the outlines again with mockup/prepare/shirt.py and mockup/prepare/cutout.py, rebuild the studio and refresh the worn previews. Second poses are marked studio (Nova and Kai aside), so they stay out of the home page and the introduction. Check these flows with node mockup-qa.mjs photoshoot people shown.

### Studio workflow

Once called Mockup Studio. Designers draw artwork on artboards and see it on a 3D garment at the same time. DESIGN_STUDIO_ARCHITECTURE.md explains how it works, DESIGN_STUDIO_ROADMAP.md what is built and what its limits are, and THIRD_PARTY_NOTICES.md and THIRD_PARTY_ASSETS.md where code and assets come from.

/tools/design-studio introduces the studio, /tools/design-studio/projects lists somebody's projects and /tools/design-studio/project/{id} is the editor. Old /tools/mockup-studio addresses lead there. The code keeps the names mockup and mockups, because saved data uses them. It is free, exports have no watermark, and projects are private. Only the introduction is in the sitemap. /project/new?model={id} opens the studio with that model, also together with ?template=.

- dist/mockups.js and mockups.css: the introduction, the project list, the My Studio section and the Tools menu. They are part of the normal site and small.
- dist/worn.js and dist/worn-*.webp: the models on the home page (Your design. On a model.) and in the introduction. Each model has one photo and a small print per sample design that lies on top, so changing the design loads about 25 KB. mockup/prepare/worn.mjs makes them with the studio's own code. wornFirst in mockups.js picks the five on the home page and what they wear.
- design/ and design-core.mjs: the drawing table with its layers, brushes, commands and panels, and the rules of an artboard. dist/design-studio.css is its look.
- design-fx.mjs: the effects a layer can wear and their limits. The sums are in design/fx.js.
- design/lazy/: readers and writers for PSD, TIFF, PDF and .stak, and the model that finds a subject. They are built as files of their own and load when somebody needs them. dist/subject-engine.js, .wasm and dist/subject-model.tflite are copied by hand from @mediapipe/tasks-vision 0.10.21. Read THIRD_PARTY_NOTICES.md before updating that package.
- design/queue.js, away.js and lazy/export.js: files that are made in the background, from the project as it was when they were asked for. dist/design-export.js is the worker that draws them.
- reviews.mjs, review/page.js and dist/review.css: private review links for clients at /review/{key}. The pictures are in data/reviews and erase.mjs removes them with the account.
- mockup/: the garment side of the editor and what both sides share (three.js). npm run build:mockup turns it into dist/mockup.js (the editor), dist/mockup-view.js (the live preview on the introduction) and dist/mockup-store.js (saved projects). Run it after every change in mockup/ or design/ and commit the result. No other page loads these files.
- mockup-core.mjs: what a project may hold, with every limit. The editor and the server clean each project with the same function.
- mockups.mjs: /api/mockups and /api/mockup-art. Projects are in data/mockups. Every read and write checks the owner, and originals never get a public address. erase.mjs removes them with the account.

With an account, projects save on STAK. Without one they stay in the browser (IndexedDB) and the editor says so. A project that was open in two places asks which version to keep.

How a print reaches the garment: each garment is split into panels (front, back, sleeves, hood, pocket; legs and back pockets on trousers). Every panel has its own flat coordinates in centimeters, so 30 cm in the editor is 30 cm of fabric. The layers of a panel are drawn on one canvas (mockup/surface.js) and that canvas is part of the fabric's material, with separate maps for height, roughness and metal. The print follows the folds and takes the same light as the cloth. Print effects are a visual simulation, not a production proof.

Adding things:

- Garment: make a model in which each component has its own plain color. Add its size, colors and direction to garments in mockup/prepare/garment.mjs, and run node mockup/prepare/garment.mjs name raw.glb dist/mockup-name.glb. It finds the pieces, closes gaps, flattens every panel and reports how much each one stretches. More than 5% on a printed panel is worth a closer look. Then name its panels and parts in garmentParts (mockup-core.mjs) and describe it in mockup/garments.js. The raw models are large and not in the repository.
- Product built from measurements (caps, tote bag, jeans, shorts, tracksuit): node mockup/prepare/cap.mjs cap or dadcap, tote.mjs, trousers.mjs jeans, shorts, jorts or trackpants, or jacket.mjs trackjacket. set.mjs puts a jacket and pants together as one product. The numbers at the top of each script are centimeters, and the shared tools are in mockup/prepare/pieces.mjs. Clothes fall into place around a body in mockup/prepare/hang.mjs, which works out the folds from the weight and stiffness of the cloth. These need no Runway. A new one also needs its parts in garmentParts (mockup-core.mjs), its areas, places and cameras in mockup/garments.js, a picture in mockup/prepare/pictures.mjs and a line in mockupGarments (dist/mockups.js). node mockup-qa.mjs goods then checks it.
- Model (Models in the editor): one line for each pose in models in mockup/models.js (the same series for the same person), two pictures made by node mockup/prepare/model.mjs id photo.png, the shirt outline made by python3 mockup/prepare/shirt.py id --models folder and the outline of the person made by python3 mockup/prepare/cutout.py id --model file (each file says what it needs). To swap a person, run it with the same id and a new upright 4:5 photo of somebody in a blank garment, then measure the corners of the print (quad) on a copy that is 1000 pixels wide. The folds, light and weave are read from the photo. People are shown in the studio, on its introduction and in one section of the home page, and nowhere else. Say near them that they are made with AI. After adding or swapping a model, run node mockup/prepare/worn.mjs id for the pictures of those two places.
- 3D person (In 3D in the Models panel): a body and a detailed head made from pictures of one model, in people in mockup/people.js and persons in mockup-core.mjs. Keep the working files in a folder outside the project: raw/body.glb, raw/head.glb and in/head-front.png, -left, -back and -right. mockup/prepare/person.mjs cuts the shirt out of the body and garment.mjs turns it into dist/mockup-person-name-tee.glb. Then, in this order, head-pose.mjs (needs a few points marked by hand on each side photo), head-align.mjs once per photo, head-place.mjs, head-paint.mjs and head-join.mjs. Each file says how to run it. head-join.mjs also writes the smaller pictures for phones and grows the short hair as strands. Each person is about 5 MB, 4 MB on phones, and loads only when chosen.
- Pose of a 3D person: its numbers under the person in mockup/prepare/poses.mjs, its name in poses of the person (mockup/people.js) and in bodyPoses (mockup-core.mjs). Then run drape.mjs folder person pose, which lets the shirt fall around the pose in about half a minute, garment.mjs worn with the shirt-pose.bin it wrote, into dist/mockup-person-name-pose-tee.glb, and head-join.mjs with the person and the pose. Print positions come from the scan, so they are the same in every pose. A pose adds about 3 MB and shares the pictures. open is the scan itself.
- Print area or placement: areas and places in mockup/garments.js, in centimeters from the middle of the panel, x to the viewer's right and y up.
- Fabric or finish: the name in fabrics or finishes (mockup-core.mjs) and its look in mockup/fabric.js.
- Print effect: the name in effects (mockup-core.mjs), its look and controls in mockup/effects.js.
- Template: mockup/templates.js. Then run node mockup/prepare/pictures.mjs to make its picture, which also renews the pictures of the introduction.
- Export size or format: sizes and kinds in mockup/export.js. The largest side is limited in the same file.
- Upload format: formats and accept in mockup/art.js, and the matching check in mockups.mjs.
- Effect on a layer: its name, group and numbers in design-fx.mjs, its sums in design/fx.js. Write lengths for an artboard of 4500 pixels.
- Look (several effects together): design/looks.js.
- Design to start from: design/library.js, with its picture in dist/design-template-{id}.webp. Invent every brand name in it.
- Font: a woff2 file in dist, its line in mockup/type.js and its license in dist/font-licenses.txt.

Never rename an id that is already in use, because saved projects contain it.

The T-shirt and hoodie were generated with Runway for STAK and then rebuilt by the script above. The other products are built by code. The sample artwork is made for pictures of about 150 DPI, not for printing. Without WebGL the editor opens in 2D, where exports are not available.

node design-qa.mjs (npm run test:design) checks the drawing side. Its parts are whole, stack, tools, files, sizes, areas, masks, paths, letters, reuse, effects, colors, print, wear, formats, vault, retouch, cutouts, review, library, essentials, backdrops, contours, prepare, firststeps, dots, lettering, onshirt, purposes, deliveries, pocket, prep, contrast, placing, tracing, hands, queue, workspace and variants. Parts of both scripts can run at the same time when each gets its own port, such as QA_PORT=3201.

node design-flows-qa.mjs (npm run test:flows) does six whole jobs of a designer only with clicks and keys. DESIGN_STUDIO_UX_AUDIT.md says what the redesign changed and what its limits are. npm run test:accept does six more jobs with files that are hard to handle, npm run test:cutout checks background removal on pictures with a known answer, and design-perf.mjs measures speed next to an older version. DESIGN_STUDIO_REFINEMENT_REPORT.md has the results.

Every suite ends through qa-kit.mjs: it closes the browser and the server and removes only the test folder it made itself. A cleanup that fails makes the suite fail.

node mockup-qa.mjs (npm run test:mockup) checks the rules, the storage and the whole way from an upload to a published design, at ten screen widths. It also puts a design on every model and checks where it lands. Name a part to run only that one: whole, sizes, rest, people, live (the 3D person), shown (the models on the home page and in the introduction) or goods (every other product, QA_GARMENTS=cap,tote for only some). npm run test:delete checks that a deleted account leaves no mockups.

## Portfolio editor

In the interface a designer's page is called a portfolio. The code, the saved data and the #store addresses keep the older name storefront.

Open My Studio → Edit portfolio. In /?prototype#studio the sample resets on refresh. In /#studio create a profile first. Drafts, uploaded WebP files and published settings persist under data/themes and belong to the person’s account. Publish updates the profile and #store/<slug>. Restore previous version loads the last publication into the editor for review before republishing. Unused uploads are retained locally. Back up data/themes with the rest of data.

Choose a portfolio layout, cover design and collection under Brand. Advanced settings remain available for individual sections. The standalone Canvas editor is retired.
