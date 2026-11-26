# Nutanix Student Programs — Structure & Flow Map

Audited from `/reference/nutanix-student-program/Nutanix Careers website /careers.nutanix.com/en/student-programs/index.html`.
This document captures **only** the section order, layout patterns, navigation, user flow, and interactive behaviors—no Nutanix branding, copy, colors, typography, or assets are carried over.

---

## 1. Page Section Order & Layout Patterns

| Order | Section | HTML Class / Landmark | Purpose | Layout Pattern |
| :--- | :--- | :--- | :--- | :--- |
| **0** | **Global Header & Nav** | `<header class="header">` | Brand anchor, site navigation, utility actions | Sticky top bar with logo + offcanvas hamburger drawer (8 top-level items, 3 expandable dropdowns) + utility icons/search. |
| **1** | **Hero Banner** | `section.hero.hero-image.hero-default` | Immediate value proposition & page identity | Full-width hero with `<h1>` headline, short `<p class="lead">` subtitle/eyebrow, and visual backdrop. |
| **2** | **Program Intro / About** | `section.section-image` | Explain what the program is, who it's for, and drive to primary action | **2-column split (reversed on desktop: visual left `col-lg-6`, text right `col-lg-5`)**: heading, short paragraph, primary CTA button, and stacked media (`card-stack`). |
| **3** | **Tracks / Teams Carousel** | `section.section-features.columns-2` | Showcase the core tracks/pillars students can join | **Section intro (`col-md-8`) + horizontal 2-column card carousel** with play/pause/prev/next controls; each item has media, `<h2>` title, and short description. |
| **4** | **Testimonials / Social Proof** | `section.section-testimonials` | Build trust via real student/alumni voices | **2-column split (`col-xl-7` featured quote + portrait, `col-xl-5` next-slide preview carousel)** with play/pause/prev/next controls (5 slides). |
| **5** | **Stories / Updates Grid** | `section.section-blogs` | Highlight announcements, profiles, and scholarships/programs | **Header row (title left, "View all" CTA right) + 3-column card grid** (`col-12 col-md-6 col-lg-4`) with category label, quote/image, title, excerpt, and "Read more" link. |
| **6** | **Benefits / Perks Marquee** | `section.section-awards#Featured-benefits` | Communicate what participants get at a glance | **Container-width heading + full-bleed horizontal scrolling marquee** (5 items) with pause/play control. |
| **7** | **Culture / Community Spotlight** | `section.section-image` | Show day-to-day culture and community ethos | **2-column split (same pattern as Section 2)**: strapline, heading, short paragraph, external/secondary CTA button, and 3-item `card-stack`. |
| **8** | **FAQ Accordion** | `section.section-faq` | Answer eligibility, process, timeline, and campus questions | **Section intro (strapline + heading) + single-column collapsible accordion** (10 Q&A items, Schema.org `FAQPage` markup). |
| **9** | **Final CTA Banner** | `section.talent-community-banner` | Capture leads/applicants who haven't clicked earlier CTAs | **Full-width banner** with 3-item image stack, strapline, display heading with rotating action verbs, subheadline, and primary CTA button. |
| **10** | **Global Footer** | `<footer class="footer">` | Brand closure, social links, sitemap, legal | Multi-column footer with logo, social links, collapsible link groups (mobile), and legal/copyright row. |

---

## 2. User Flow & Conversion Path

1. **Top-of-Funnel (Hero -> About):** User lands on the Hero (`H1` + program label), then immediately sees Section 2 ("About") with the **first primary CTA** ("View all Student Opportunities").
2. **Mid-Funnel Exploration (Tracks -> Proof -> Stories -> Benefits -> Culture):**
   - Users explore the **4 core tracks** (Carousel in Section 3).
   - Validate via **peer/alumni testimonials** (Section 4) and **3 featured stories/announcements** (Section 5, each linking to a detail page, plus a "View all" CTA).
   - Scan **5 key benefits** in the marquee (Section 6) and **community culture** (Section 7, secondary CTA).
3. **Objection Handling (FAQ):** Section 8 resolves practical questions (eligibility, regional/India process, timelines, application steps).
4. **Bottom-of-Funnel Capture (Final CTA Banner):** Section 9 presents a high-contrast closing CTA ("Join our Talent Community") leading to the **signup/application form**.
   - *Adaptation note for Phase 3:* Since the Nutanix page links out to an external ATS/CRM form, our Human Archive page will anchor the primary CTAs directly to the on-page **Application Form** (`#apply`) at the bottom of the funnel (plus smooth-scroll nav link).

---

## 3. Navigation Items & Sub-pages

- **Offcanvas / Main Nav (8 items):** Home, Jobs, Life at [Brand] (dropdown: Visit, Culture), Teams (dropdown: 10 sub-pages), Locations (dropdown: 4 regions including India), Student Programs (active), Employee Stories, How We Hire & FAQs.
- **Navbar Utility Bar:** Logo (home link), Student Programs shortcut icon, Job search input, Saved jobs counter.
- **Sub-pages referenced:** Jobs listing (`/jobs/`), Employee Stories (`/employee-stories/`), Individual story pages, External Talent Community signup form.

---

## 4. Interactive Behaviors

1. **Offcanvas Mobile/Hamburger Menu & Dropdowns:** Toggle button (`aria-expanded`) opens sidebar drawer; dropdown buttons expand nested `<ul>` lists.
2. **Carousels (Sections 3 & 4):** Prev/Next buttons + Play/Pause autoplay toggle with dynamic tooltip labels (`Start Carousel` / `Pause Carousel`). Testimonial carousel syncs the active slide into the large `col-xl-7` featured hero quote.
3. **Marquee (Section 6):** Continuous horizontal track with a dedicated Play/Pause toggle button (`Start Marquee` / `Pause Marquee`).
4. **FAQ Accordion (Section 8):** Bootstrap-style single-open accordion (`data-bs-parent`), `aria-expanded` state toggling, only one item open at a time.
5. **Rotating Words (Section 9):** `.rotating-words-inner` cycles through 3 action verbs (`build`, `dream`, `innovate`) while keeping full phrase in `.visually-hidden` for screen readers.
6. **Footer Accordions:** Link group headings act as collapsible buttons on mobile (`d-lg-none`) and static headings on desktop (`d-lg-block`).
