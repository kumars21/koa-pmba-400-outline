# Koastra KOA-PMBA-400 Interactive Course Explorer

**Live student link: https://kumars21.github.io/koa-pmba-400-outline/**

Currently deployed: **v2.1 — 14 August 2026**.

## Overview
Interactive, Koastra-branded course outline for KOA-PMBA-400 (PM + BA for AI-native delivery, 40h: 20h AI track / 20h BA + PM core, 8 weeks, 4 live projects). Four tabs (Overview, AI Track, Core, Live Projects), expandable module accordions with student progress ticks (localStorage), search, expand/collapse all, animated flow diagrams, Enrol (mailto) + WhatsApp buttons, print-to-PDF layout with page breaks per section. Delivered in collaboration with Datavalley Inc., with a student-facing course-materials terms block in the footer.

`index.html` is the production artifact — a self-contained page (fonts, logos, styles, JS all inlined). No build step, no dependencies. Served by GitHub Pages from `main` / root.

## Responsive layer

The design tool exports a desktop-first page whose layout lives in **inline styles**, with no media queries. On a phone the header, hero and every multi-column grid were clipped. `responsive/overrides.css` is a stylesheet appended to the bundle that fixes this without touching the exported markup.

Because inline styles beat stylesheets, the overrides use `!important` plus attribute selectors that match the *rendered* `style` attribute (e.g. `[style*="grid-template-columns: repeat(4, 1fr)"]`).

What it does at `<=768px`:

- **Header** wraps — Koastra + Datavalley lockup on row 1, PDF/Enrol/WhatsApp on row 2, tabs on row 3 as a horizontally scrolling strip. All tap targets >= 44px.
- **Hero** H1 scales via `clamp(28px, 8.8vw, 40px)`; stat cards go 4-up → 2-up.
- **All multi-column grids** collapse to one column (`minmax(0, 1fr)`, which also kills min-content overflow).
- **The 5-step pipeline** stacks vertically — numbered chip and title on one line, blurb wrapping beneath.
- **Flow diagrams** (Record → Ship, Elicit → Release) wrap onto multiple rows so every node stays visible; the connector rails are hidden so they cannot dangle at a row end.
- **Module accordions** let the title take full width and push the hours/phase meta to its own line, which is what stops mid-word breaks like "AI-augment / ed". The done-tick keeps its 22px dot but gets a 44px hit area via an absolutely positioned `::after`.
- **Contact and footer** stack; the course-materials terms paragraphs read at full width.
- **Datavalley co-branding** (v2.1) pairs onto the header's first row, keeping the sticky bar to three rows / ~146px instead of four / 176px.
- **The collaboration card** (v2.1) is an `inline-flex` whose children are bare text runs — each run becomes its own anonymous flex item and collapses into a narrow column. It is switched to `display: block` so the sentence flows with the logo inline.
- **Core phase headers** wrap, so the `P1` badge cannot break across two lines and the alignment note (`IIBA / BABOK-ALIGNED`) drops to its own row.
- **Search row** puts the input on its own full-width line above the expand/collapse buttons, all at 44px.

Two gotchas worth knowing before editing it:

1. `sc-for` loops render as a `display: contents` wrapper, so loop items are **grandchildren** of their flex/grid parent. Selectors need the `:has(> [style*="display: contents"] > ...)` form.
2. The app sets `body { height: 900px }`. Using `overflow-x: hidden` on `html`/`body` makes body its own scroll container and collapses `documentElement.scrollHeight` to the viewport, breaking scrolling. Use `overflow-x: clip`.

### Rebuilding after a new design export

The page markup lives as a JSON-encoded string on the `<script type="__bundler/template">` line. `responsive/build.js` decodes it, appends the CSS to the last `<style>` block, and re-encodes (re-escaping `</script>`). It is idempotent and verifies the round-trip.

```sh
node responsive/build.js <fresh-export>.html index.html
```

**Re-exporting from the design tool overwrites the responsive layer — always re-run the build after an export.** `responsive/export-v2.1.html` is the unmodified v2.1 export currently deployed, kept so the layer can be rebuilt or diffed against the next one.

Two selector traps that have already bitten once each:

- `[style*="flex: 1 1 0"]` also matches a plain `flex: 1` spacer (it renders as `flex: 1 1 0%`). Pair it with a second condition.
- The two accordions invert their icon widths — outer (`18px 22px`) is tick 22px / toggle 20px, inner (`13px 18px`) is tick 20px / toggle 18px. A single `width: 20px` selector hits the toggle in one and the tick in the other.

### Verifying

`responsive/audit.js` drives headless Chrome, clicks through all four tabs, expands every accordion, and reports horizontal overflow, sub-12.5px text and sub-44px tap targets.

```sh
npm i puppeteer-core
node responsive/audit.js "$PWD/index.html" 320,360,390,768,1024,1280
```

Last run (v2.1): no horizontal overflow in any of 24 tab × width combinations (320 / 360 / 390 / 768 / 1024 / 1280). Layout geometry at 1280px is identical to the raw v2.1 export across all 322 elements — desktop is unchanged.

## Notes
- WhatsApp button (`https://wa.me/61412887657`) and Enrol (`mailto:sandeep@koastra.com.au`) work once hosted; they are blocked only inside the design-tool preview sandbox.
- Brand: navy #263773, orange #F4520C, paper #F4F1EA; fonts Archivo + IBM Plex Mono (Google Fonts, inlined).
- Contact: Sandeep Kumar · CEO · sandeep@koastra.com.au · +61 412 887 657 · Perth, Australia · ABN 80 696 094 345.
- Optionally map a custom domain like `course.koastra.com.au` via a CNAME record.
