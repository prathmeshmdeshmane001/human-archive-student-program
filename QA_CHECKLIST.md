# QA & Launch Checklist — Human Archive Campus Partnership Network

## 1. What Was Built
- **Design System & Tokens:** [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), [tokens.css](tokens.css)
- **Structure & Content Plans:** [STRUCTURE_MAP.md](STRUCTURE_MAP.md), [CONTENT_PLAN.md](CONTENT_PLAN.md)
- **Production Site:**
  - [index.html](index.html) — 11-section Campus Partnership Network page following the Nutanix Student Programs flow, styled 100% in Human Archive's archive-index design language.
  - [styles/main.css](styles/main.css) — Token-driven responsive stylesheet (`1440px`, `1024px`, `768px`, `375px`).
  - [styles/cursor.css](styles/cursor.css) & `assets/cursor/` — Human Archive UMI gripper cursor and signal-red selection.
  - [scripts/hero-blocks.js](scripts/hero-blocks.js) — Interactive hero dot-grid canvas.
  - [scripts/main.js](scripts/main.js) — Mobile menu drawer, hero verb tap toggle, rotating CTA verb, single-open FAQ accordion, scroll reveals, and 11-field application form validation + mock submit handler.
- **QA Screenshots:** Saved in `/qa-screenshots/` (desktop `1440x900` hero/mid/bottom, mobile `375x812` hero/menu-open, form validation errors, form submitted confirmation, and Human Archive reference comparison).

---

## 2. Browser QA Results (Verified on `http://localhost:8765/index.html`)
- **Visual & Design Parity:** Confirmed `#f5f5f2` paper, `#fcfcfa` card, `#111111` ink, `#c2412d` signal red, `Schibsted Grotesk` + `JetBrains Mono` (`200 OK` `.woff2`), `0px` radii, and ruled-ledger borders match Human Archive's `site-v2.css`.
- **Zero Nutanix Leakage:** `0` matches for `nutanix` in rendered text, HTML, and CSS comments.
- **Responsive Breakpoints (`1440x900`, `1024x768`, `768x1024`, `375x812`):** `0` horizontal overflow at all widths; mobile hamburger drawer opens and closes cleanly.
- **Interactive Controls:** Single-open FAQ accordion verified; empty form submit triggers inline `.is-invalid` errors on all 11 required fields; valid submission displays `#form-status` confirmation.
- **Console Fix Applied:** Replaced `height="auto"` on the `#program` schematic `<svg>` with `width="360" height="220" style="width: 100%; height: auto;"` to eliminate the `<svg> attribute height` console warning.

---

## 3. `[PLACEHOLDER]` Items to Replace Before Launch
1. **Network Impact Stats (`#network` in `index.html`):**
   - `Partner orgs`: `[PLACEHOLDER: 15+]`
   - `Campuses & cities`: `[PLACEHOLDER: 10+]`
   - `Student builders`: `[PLACEHOLDER: 1,200+]`
2. **Campus / Org Logo Wall (`#network` in `index.html`):**
   - `[PLACEHOLDER — Partner Org 01]` through `[PLACEHOLDER — Partner Org 06]` and their `[PLACEHOLDER — City]` labels.
3. **Partner Quote (`#network` in `index.html`):**
   - `[PLACEHOLDER — Quote from a student organization lead...]` and `[PLACEHOLDER — Lead Name, Role, Org Name, College]`.
4. **Sponsorship Grant Range (`#faq` item 4 in `index.html`):**
   - `[PLACEHOLDER: typical grant range]`.
5. **Form Backend Integration (`scripts/main.js`):**
   - Replace the mock `console.log` handler at the `TODO` comment in `initApplicationForm()` with your Google Sheets Web App, Airtable API, or backend `POST` endpoint.

---

## 4. Design Decisions Where Human Archive Reference Was Ambiguous
1. **Header Logo Asset:** `nav.js` in the Human Archive mirror referenced `/assets/logo-human-archive.png`, which was absent from the mirrored `assets/` folder. Used a crisp `Schibsted Grotesk` wordmark with an `8px` `--ha-accent` signal-red dot; drop in `logo-human-archive.png` if you have the PNG.
2. **Primary Nav CTA Button:** Human Archive's main navbar only has text links (`Blog`, `Join Human Archive`). Added a compact `.ha-btn--primary.ha-btn--sm` button (`Apply as a Campus Partner`) in the navbar to match the Nutanix conversion flow while using Human Archive's exact `.submit-btn` styling.
3. **FAQ Accordion & Final CTA Banner:** Neither component exists on Human Archive's current pages. Derived both strictly from existing Human Archive primitives: ruled ledger rows (`1px solid var(--ha-ink)` top + `1px solid var(--ha-rule)` dividers) for the FAQ accordion, and `.doc .note` (`--ha-card` surface + `2px solid var(--ha-accent)` left border) + `.submit-btn` for the CTA banner.
4. **Benefits & Step Grids:** Rendered as sharp-cornered, `1px`-ruled grids rather than Nutanix's rounded photo cards/marquee, preserving Human Archive's "ruled ledgers instead of cards" rule from `site-v2.css`.
