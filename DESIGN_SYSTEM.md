# Human Archive — Design System

Extracted directly from `/reference/human-archive/Human Archive /www.humanarchive.ai/` (`site-v2.css`, `nav.css`, `home-sections.css`, `blog.css`, `cursor.css`, `index.html`, `contact.html`, `nav.js`, `hero-blocks.js`, `blog-posts.js`).

> **Architecture Note:** The Human Archive site uses a base layer (`nav.css`, `home-sections.css`, `blog.css`, and inline page `<style>`) overridden by `site-v2.css` ("archive index" layer), which is loaded last. All active design values below reflect the final rendered `site-v2.css` + `nav.css` + `blog.css` cascade, with legacy fallbacks noted where relevant.

---

## 1. Colors

Human Archive is a **light-mode-only** editorial/technical interface ("cool neutral paper, ink, one signal red taken from the capture REC light"). There are no `prefers-color-scheme: dark` rules.

| Token | Hex / Value | Usage | Source |
| :--- | :--- | :--- | :--- |
| `--paper` | `#f5f5f2` | Primary page & sticky header background *(legacy fallback in `home-sections.css`/`index.html`: `#fbf8f0`)* | `site-v2.css:8`, `nav.css:14` |
| `--card` | `#fcfcfa` | Elevated surface for `.doc .note`, `.ops-card`, `.ops-label` *(legacy fallback: `#fffdf8`)* | `site-v2.css:9` |
| `--ink` | `#111111` | Primary text, primary buttons, top/bottom ledger anchor rules, focus outlines *(nav/legacy uses `#000000`)* | `site-v2.css:10` |
| `--ink-2` | `rgba(17, 17, 17, 0.64)` | Secondary text: `.hero-sub`, `.doc .lede`, `.blog-desc`, `.ops-card-status` *(legacy: `rgba(0,0,0,0.62)`)* | `site-v2.css:11` |
| `--ink-3` | `rgba(17, 17, 17, 0.44)` | Muted text: eyebrows, `.index-count`, `.blog-date`, `.press h2`, form labels, placeholders, footer text | `site-v2.css:12` |
| `--rule` | `rgba(17, 17, 17, 0.14)` | Hairline horizontal dividers, header/footer borders, row separators | `site-v2.css:13`, `nav.css:15` |
| `--rule-subtle` | `rgba(0, 0, 0, 0.08)` | Mobile nav drawer row separators | `nav.css:139` |
| `--rule-strong` | `rgba(17, 17, 17, 0.28)` | Default bottom border on text inputs and border on textareas | `site-v2.css:471,478` |
| `--rule-hover` | `rgba(17, 17, 17, 0.50)` | Input/textarea border on `:hover` | `site-v2.css:486` |
| `--wash` | `rgba(17, 17, 17, 0.03)` | Subtle row hover background on `.blog-entry:hover` | `site-v2.css:14` |
| `--accent` | `#c2412d` | Signal red: `.blog-id`, `.verb` hover/underline, `.doc .note` left border, input focus underline/shadow, `.submit-btn:hover`, `::selection`, active pointer gripper cursor | `site-v2.css:15,452,490,503` |
| `--accent-expanding` | `#c2412d` | Alias for `--accent` on map pins & legend | `site-v2.css:16` |
| `--on-accent` | `#ffffff` | Text color on `--accent` backgrounds (`.submit-btn:hover`, `::selection`) | `site-v2.css:505`, `cursor.css:27` |
| `--grid-line` | `rgba(0, 0, 0, 0.035)` | Subtle background gridlines on `.ops-map` | `home-sections.css:150` |

### Gradients & Masks
- **No background gradients** are used on surfaces, buttons, or cards.
- **Mask gradient only:** `.hero-blocks` canvas uses `-webkit-mask-image: linear-gradient(to bottom, #000 70%, transparent)` (`site-v2.css:399-400`) to softly fade the interactive dot grid before the next section.

---

## 2. Typography

### Font Families & Loading
Loaded via Google Fonts in `<head>` (`index.html:16-18`, `contact.html:177-179`):
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Schibsted+Grotesk:wght@400;500;600;700&display=swap">
```
- `--sans`: `"Schibsted Grotesk", "Helvetica Neue", Arial, sans-serif` — UI, headings, body copy, buttons, nav links.
- `--mono`: `"JetBrains Mono", Menlo, Consolas, monospace` — Section labels, IDs, dates, counts, eyebrows, form field labels, footer links, arrow glyphs.

### Type Scale & Styles

| Element / Role | Font Family | Weight | Size | Line Height | Letter Spacing | Transform |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Wordmark (`.hero-title.hero-name`)** | `--sans` | `600` | `clamp(46px, 8.4vw, 104px)` | `0.95` | `-0.045em` | None |
| **Hero Title (`.hero-title`)** | `--sans` | `600` | `clamp(34px, 5.6vw, 72px)` | `1.02` | `-0.035em` | None |
| **Page Title (`.page-title`)** | `--sans` | `600` | `clamp(34px, 5vw, 60px)` | `1` | `-0.035em` | None |
| **Product / Display Row (`.product-title`)** | `--sans` | `600` | `clamp(36px, 5vw, 64px)` (mobile: `34px`) | `1` | `-0.035em` | None |
| **Hero Subtitle (`.hero-sub`)** | `--sans` | `400` | `clamp(22px, 2.5vw, 32px)` | `1.3` | `-0.01em` | None |
| **Stat Value (`.hero-stats dd`)** | `--sans` | `600` | `clamp(26px, 3vw, 38px)` | `1` | `-0.02em` | `tabular-nums` |
| **Press Name (`.press-name`)** | `--sans` | `600` | `clamp(18px, 1.9vw, 24px)` (mobile: `20px`) | `1.15` | `-0.02em` | None |
| **Blog Entry Title (`.blog-title`)** | `--sans` | `600` | `1.3rem` (`20.8px`; mobile `1.15rem`) | `1.25` | `-0.01em` | None |
| **Doc H3 (`.doc h3`)** | `--sans` | `600` | `21px` | `1.25` | `-0.015em` | None |
| **Doc Lede (`.doc .lede`)** | `--sans` | `400` | `20px` | `1.4` | `0` | None |
| **Role Link (`.doc ul.roles a`)** | `--sans` | `600` | `18px` (mobile `17px`) | `1.5` | `-0.01em` | None |
| **Body / Form Input / Doc P** | `--sans` | `400` | `16px` | `1.5` (`1.6` in `.doc`) | `0` | None |
| **Doc H4 (`.doc h4`)** | `--sans` | `600` | `16px` | `1.35` | `0` | None |
| **Button (`.submit-btn`)** | `--sans` | `600` | `15px` | `1.4` | `0` | None |
| **Nav Link (`.ha-nav-link`)** | `--sans` | `400` | `14px` | `1.5` (`21px` mobile) | `0` | None |
| **Section Head H2 (`.section-head h2`, `.index-head h2`)** | `--mono` | `500` | `12px` | `1.4` | `0.08em` | `uppercase` |
| **Eyebrow / Metadata (`.eyebrow`, `.index-count`, `.blog-id`, `.blog-date`, `.ha-footer-inner`)** | `--mono` | `400` | `12px` | `1.6` | `0.02em`–`0.06em` | `uppercase` on `.eyebrow`; `tabular-nums` on counts/dates |
| **Micro Label (`.field label`, `.hero-stats dt`, `.press h2`, `.note .label`)** | `--mono` | `400`–`500` | `11px` (mobile `10px` on `dt`) | `1.4` | `0.06em` | `uppercase` |

---

## 3. Spacing & Layout

- **Page Shell (`--shell`):** `1120px` max-width, centered (`margin: 0 auto`), horizontal padding `var(--gutter)` (`max(20px, env(safe-area-inset-left, 0px))`), bottom padding `96px`.
- **Content / Form Measure (`--measure`):** `640px` max-width inside `.doc` for prose and forms.
- **Header:** Sticky (`position: sticky; top: 0; z-index: 100`), height `76px` desktop / `64px` mobile, inner max-width `1120px`, nav link gap `28px` (`site-v2.css:51`).
- **Section Rhythm:**
  - Hero top padding: `clamp(56px, 10vw, 128px)`
  - Hero stats / press top margin: `clamp(40px, 6vw, 72px)`
  - Section head margin: `clamp(56px, 8vw, 104px) 0 20px`
  - Footer top margin: `72px`; inner padding `16px var(--gutter) 48px`
- **Grid Systems:**
  - `.hero-stats` & `.press`: `display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0;` with `padding-right: 16px` per column. (`.press` collapses to `1fr` at `<= 720px`).
  - `.blog-entry`: `grid-template-columns: 4.5rem minmax(0, 1fr) 6.5rem; gap: 0 1.5rem;` (collapses to 2-row grid `"id date" "body body"` at `<= 720px`).
- **Breakpoints:**
  - `720px` (`@media (max-width: 720px)`): Primary responsive breakpoint (nav drawer, single-column press, stacked blog entry meta, stacked role rows).
  - `600px` (`@media (max-width: 600px)`): Hides secondary `.ops-footer` hint.

---

## 4. Shapes, Borders & Shadows

- **Border Radius:** **Sharp (`0px`)** everywhere by default — buttons, inputs, textareas, notes, section containers, and ledger rows all have `border-radius: 0`.
  - *Exceptions:* `50%` on status indicator dots (`.live`, `.legend-dot`, `.ops-pin`), `999px` on `.ops-label` pill, `8px` on `.ops-card` floating popover.
- **Borders:**
  - Top anchor rule for major lists (`.product-list`, `.blog-list`, `h2.role-group`): `1px solid var(--ink)`
  - Internal row dividers & header/footer borders: `1px solid var(--rule)`
  - Note callout (`.doc .note`): `border: 0; border-left: 2px solid var(--accent);`
  - Text inputs: `border: 0; border-bottom: 1px solid rgba(17, 17, 17, 0.28);`
  - Textarea: `border: 1px solid rgba(17, 17, 17, 0.28);`
  - Primary button (`.submit-btn`): `1px solid var(--ink)`
- **Shadows & Blur:**
  - No glassmorphism or backdrop blur.
  - No box-shadows on cards or buttons, except:
    - Input focus: `box-shadow: 0 1px 0 0 var(--accent);`
    - Floating tooltip (`.ops-card`): `0 10px 30px -12px rgba(0, 0, 0, 0.25)`

---

## 5. Components

- **Navbar (`.ha-header`):** Sticky full-width bar on `--paper` with `1px solid var(--rule)` bottom border. Left: logo (`height: 30px` desktop, `24px` mobile). Right: flat sans links (`14px`, `opacity: 0.7`, `opacity: 1` on hover). Mobile (`<= 720px`): `36x36px` bordered hamburger button (`.ha-menu-toggle`) toggling a fixed slide-down drawer (`max-height: 0` -> `400px`).
- **Buttons (`.submit-btn`):** Solid `--ink` fill, `--paper` text, `1px solid var(--ink)` border, `padding: 12px 30px`, `font-weight: 600`, `font-size: 15px`, `border-radius: 0`. Hover/focus-visible transitions to `--accent` fill, `--accent` border, `#fff` text.
- **Ruled Ledger Rows (`.blog-entry`, `.product-row`, `ul.roles li`):** Human Archive replaces boxed cards with full-width horizontal rows separated by `1px solid var(--rule)` under a `1px solid var(--ink)` top rule. Hovering reveals a subtle `--wash` background, underlined title, and a `↗` (`\2197`) mono arrow sliding in (`translate(-4px, 4px)` -> `none`).
- **Callout / Note (`.doc .note`):** `--card` background, `2px solid var(--accent)` left border, `14px 18px` padding, uppercase `11px` mono `.label` above `15px` sans text.
- **Form Fields (`.contact-form .field`):** Stacked uppercase `11px` mono `<label>` above borderless bottom-ruled `<input>` (or full-bordered `<textarea>`). Focus turns bottom border `--accent` with a `1px` `--accent` bottom shadow.
- **Footer (`.ha-footer`):** `1px solid var(--rule)` top border, flex row (`justify-content: space-between`), `12px` `--mono` text in `--ink-3`, `·` (`&middot;`) separated links on the left, copyright on the right.
- **Derived Components (not present in HA reference, to be built strictly from HA primitives):**
  - *Accordions (FAQ):* Styled as ruled ledger rows (`border-top/bottom: 1px solid var(--rule)`), `18px` semibold sans question + mono `+`/`−` or `↗` indicator, `--wash` hover.
  - *CTA Banner:* Styled as a ruled container (`border-top: 1px solid var(--ink); border-bottom: 1px solid var(--rule)`) or `.doc .note`-inspired `--card` surface with `2px solid var(--accent)` left accent and `.submit-btn` CTA.

---

## 6. Graphics & Motion

- **Iconography:** Geometric, technical line/dot SVGs (`128x128` viewBox, `1.2px`–`5px` strokes, monochrome `--ink`), plus mono Unicode arrows (`↗`).
- **Custom Cursor (`cursor.css`):** UMI-style handheld gripper SVG (`32x32` data URI): open black gripper default, closed red (`#c2412d`) gripper on clickable elements and text fields.
- **Hero Interactive Canvas (`hero-blocks.js`):** `18px`-pitch grid of `1.8px` square dots (`rgba(17,17,17,0.09)`), swelling to `13px` squares (`rgba(17,17,17,0.20)`) under the pointer with `420ms` half-life exponential decay. Disabled when `prefers-reduced-motion: reduce`.
- **Transitions & Motion:**
  - Fast UI states (nav opacity, input border, button fill, row wash): `0.15s–0.2s ease`.
  - Arrow reveal & card fade: `0.18s–0.25s ease`.
  - Hero verb underline sweep (`.hero-sub .verb::after`): `0.55s cubic-bezier(0.2, 0.7, 0.2, 1)` (`scaleX(0)` -> `scaleX(1)`).
  - Geometric SVG hover (`.glyph-arm`, `.glyph-sim`): `0.6s–0.7s cubic-bezier(.2, .7, .2, 1)`.
  - `prefers-reduced-motion: reduce` disables all animations and transitions.

---

## 7. Tone of Voice

- **Direct & Technical:** Zero hype, zero marketing superlatives, zero exclamation marks. States what Human Archive is and does in plain, concrete engineering language.
- **Concise Headlines:** Wordmark or 2–4 word titles (`Human Archive`, `Get in Touch`).
- **Declarative Subheadings:** Single-sentence, lowercase-flowing descriptors (`is the global infrastructure layer to train, evaluate, and deploy Physical AI`).
- **Utility Labels:** 1–2 word uppercase mono section headers (`Blog`, `Global operations`, `Products`, `Featured in`).
- **Unembellished CTAs:** Plain action words (`Send`, `Join Human Archive`, `Blog`).
