# Handoff: Koastra KOA-PMBA-400 Interactive Course Explorer

## Task for Claude Code

Publish this single-file site to GitHub so students get a clickable link.

1. Create (or use) a public repo, e.g. `koastra/koa-pmba-400-outline`.
2. Copy `koastra-course-explorer.html` into the repo root as `index.html`.
3. Commit and push to `main`.
4. Enable GitHub Pages: Settings → Pages → Source: "Deploy from a branch" → branch `main`, folder `/ (root)`.
5. The shareable student link will be `https://<owner>.github.io/<repo>/`. (Optionally map a custom domain like `course.koastra.com.au` via a CNAME record.)

No build step is needed — the file is fully self-contained (fonts, logos, styles, JS all inlined). Do not modify the HTML; deploy as-is.

## Overview
Interactive, Koastra-branded course outline for KOA-PMBA-400 (PM + BA for AI-native delivery, 80h: 30h AI / 50h core, 8 weeks, 4 live projects). Four tabs (Overview, AI Track, Core, Live Projects), expandable module accordions with student progress ticks (localStorage), search, expand/collapse all, animated flow diagrams, Enrol (mailto) + WhatsApp buttons, print-to-PDF layout with page breaks per section.

## About the design file
`koastra-course-explorer.html` is the production artifact itself — a self-contained HTML page intended to be hosted directly. This is a deploy task, not a re-implementation task.

## Notes
- WhatsApp button (`https://wa.me/61412887657`) and Enrol (`mailto:sandeep@koastra.com.au`) work once hosted; they are blocked only inside the design-tool preview sandbox.
- Brand: navy #263773, orange #F4520C, paper #F4F1EA; fonts Archivo + IBM Plex Mono (Google Fonts, inlined).
- Contact: Sandeep Kumar · CEO · sandeep@koastra.com.au · +61 412 887 657 · Perth, Australia · ABN 80 696 094 345.
