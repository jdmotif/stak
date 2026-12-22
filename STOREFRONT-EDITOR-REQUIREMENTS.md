# STAK storefront editor requirements

**Status** — Proposed for implementation. All styling controls are included in Free. Pricing, license eligibility and checkout behavior remain unchanged.

**Goal** — A creator can style their storefront once, customize individual sections and publish a consistent experience across screen sizes.

## 1. Scope and inheritance

As a creator, I want to know exactly which parts of my storefront a change will affect.

- Open **My Studio → Customize storefront**. Default to **Global styles**. Show the current scope above every group of controls.
- Global styles apply to this creator’s entire storefront, including newly added sections. The shared STAK navigation, footer, checkout and other creators’ pages keep their existing styles.
- Selecting a section in the preview opens **Section styles** for that section. Use stable IDs for the hero, profile, featured collection, design grid and digital asset shop.
- Resolve each property in order from section override to storefront global to STAK default. Mark each field **Inherited** or **Custom**. A value of zero is a valid override.
- **Use global** clears a single override. **Reset section** clears all style overrides for that section without deleting content.
- **Apply globally** copies the selected group’s current values into global styles. Show the affected sections before confirming. Keep other explicit overrides by default. Offer a separate, unchecked **Replace existing overrides** option limited to that group. Make the operation undoable.
- **Acceptance test** — Change the global button color, customize only the shop button radius, then change the global color again. The shop receives the new color and keeps its radius. Resetting the radius restores inheritance.

## 2. Buttons

As a creator, I want consistent primary and secondary actions that match my brand.

| Property | Proposed controls |
|---|---|
| Colors | Background, label and border color pickers with editable hex values. Allow transparent fill and border. |
| Padding | Horizontal 0–64 px and vertical 0–32 px, with sliders and numeric inputs. |
| Border radius | 0–48 px, with Square, Soft and Pill shortcuts. Pill remains fully rounded at every height. |
| Hover | Independent background, label and border colors. Unset hover values follow the normal state. |

**Acceptance criteria**

- Primary and secondary buttons have independent settings. Links rendered as buttons use the same style roles.
- A state selector previews Normal, Hover and Keyboard focus without requiring a mouse. Keyboard focus remains visible. Tap actions work without hover.
- Changing radius removes conflicting corner clipping. Long labels wrap without clipping or overlapping adjacent controls. Maintain at least a 44 × 44 px interactive area.
- Styling cannot change the destination, disabled state, price or permissions of an action.

## 3. Logos

As a creator, I want to upload a brand mark and position it without distorting it.

- Accept PNG, JPEG and WebP up to 5 MB each. Validate file contents, dimensions and size before accepting. Keep the existing logo on failed replacement and explain how to fix the error.
- Offer Upload, Replace, Remove and Reset. Removing a logo falls back to the creator’s initials. Preserve transparency and aspect ratio by default.
- Provide width presets of 48, 96 and 160 px and a custom range of 24–320 px. Height adjusts automatically. Cap the displayed width at the available container width.
- Offer left, center and right alignment within the logo region. Allow a mobile width and alignment override. Do not move unrelated text or controls.
- Support an accessible brand label, defaulting to the designer name. Treat the logo as decorative when adjacent text already provides the same accessible name.
- **Acceptance test** — Upload a wide transparent mark, set it to 160 px left on desktop and 96 px centered on mobile, save and reload. The same image remains visible, uncropped and correctly aligned in both views.

## 4. Typography

As a creator, I want a readable type system that works across my storefront.

- Provide independent settings for display titles, section headings, body text and button labels. Preserve the existing Display, Editorial and Modern combinations as one-click starting points.
- Offer a curated, licensed family picker with a live sample, supported weights only and a defined fallback stack. If a family lacks the chosen weight, select the closest available weight and show the change.
- Provide Small, Medium and Large presets. Suggested desktop/mobile sizes in pixels are below. Store scalable values and respect browser zoom.

| Role | Small | Medium | Large |
|---|---|---|---|
| Display | 48 / 32 | 72 / 44 | 96 / 56 |
| Section heading | 24 / 22 | 32 / 26 | 40 / 32 |
| Body | 16 / 16 | 18 / 16 | 20 / 18 |
| Button | 14 / 14 | 16 / 16 | 18 / 16 |

- **Acceptance test** — Changing the heading family leaves body and button styles unchanged. At 320 px and 200% zoom, long names and labels remain readable. Blocking the selected font still renders all text using the fallback.

## 5. Page and section backgrounds

As a creator, I want a global page background and distinct treatments for selected sections.

| Mode | Required controls |
|---|---|
| Solid | Color picker and hex input. |
| Linear gradient | Start and end colors, direction presets and a custom angle from 0–360 degrees. |
| Image | Upload, replace, remove, fallback color, Cover or Contain fit, and horizontal and vertical focal points from 0–100%. |
| Overlay | Separate color and opacity from 0–100%, available in every mode. |

**Acceptance criteria**

- Paint the global background once across the storefront. Inheriting sections remain transparent so images and gradients continue across boundaries.
- An explicit section background replaces the global treatment within its bounds. A section may override only the overlay while preserving the underlying global background. Render one effective overlay per region, without stacking opacity.
- Overlay layers sit behind text, logos and controls. At 0% the overlay disappears. At 100% the overlay is opaque while foreground elements remain unchanged and interactive.
- Image backgrounds accept the same file types and limits as logos. Preview focal points on desktop and mobile. If loading fails, use the configured fallback color.
- **Acceptance test** — Set a global gradient, add a hero photo with 45% black overlay and give the shop a solid background. Editing the global gradient changes only inheriting sections. Resetting the hero reveals the continuous gradient.

## 6. Preview, save and publish

As a creator, I want to experiment privately, save once and publish when ready.

- Keep **Save draft**, **Publish**, **Undo** and **Redo** available while editing. Show Unsaved changes, Saving, Saved or Save failed. Warn before leaving with unsaved edits.
- Update the live preview without a page reload. Provide phone, tablet and desktop previews using the same rendering code as the published storefront.
- **Save draft** persists all global settings, section overrides and media references together. Reopening the editor restores the draft. Visitors continue seeing the last published version.
- **Publish** validates and saves the complete current draft in one action. Update the public storefront only after every upload and the full settings write succeed. Offer restoration of the previous published version.
- Keep edits available for retry on network or validation failure. A stale revision must prompt the creator to reload or reconcile changes before overwriting another edit.
- The resettable prototype must label session-only changes clearly. Persistent draft and publish behavior is required for the regular application.
- **Acceptance test** — Save a draft, reload the editor and open the public storefront in a second browser. Confirm only the editor sees the draft. Publish and refresh the second browser. Confirm the full theme appears together.

## 7. Engineering and release checks

- Store a versioned theme per creator with global values, sparse overrides keyed by section ID, responsive overrides and revision IDs. Keep draft and published revisions separate. Store durable media IDs instead of temporary browser object URLs.
- Extend the existing storefront settings for accent, type preset, logo, banner and vertical position. Preserve existing addresses, taglines, collections and profile content. Missing fields use current defaults.
- Scope approved CSS variables to the storefront root. Validate colors, numbers, enums, media ownership and editor authorization on the server. Never accept arbitrary CSS, HTML or script from a theme.
- Check normal and hover text contrast against the effective background. Flag ratios below 4.5:1 for normal text or 3:1 for large text. For photographs and gradients, provide a manual legibility check and overlay preview.
- Verify keyboard navigation, visible focus, touch controls, long text and layout at 320, 390, 768, 1024 and 1440 px. No horizontal page scroll or inaccessible save controls.
- Test inheritance, zero values, upload failure, draft isolation, concurrent edits, publishing, rollback and cross-creator access. Confirm that Free creators can customize and publish without encountering a Premium prompt.
