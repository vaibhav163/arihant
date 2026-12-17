# Arihant Group Projects — Authorized Channel Partner (React)

A lead-capture showcase website for **Arihant Group** (Arihant Buildcon
Pvt. Ltd.) projects in Delhi NCR: 12 named projects across Greater Noida
(5), Ghaziabad (5), Noida (1) and Faridabad (1), with project detail pages,
city landing pages, enquiry forms, a lead popup and full SEO plumbing.
Domain: **not fixed yet** — the build uses the placeholder
`https://www.arihantprojectsales.com` (see `README-DEPLOY.md` for the one-line change).

This is an **authorized channel partner** website — it is not the official
Arihant Group website (arihantbuildcon.com).

## Stack

- Vite 5 + React 18 + react-router-dom 6 (SPA, clean URLs)
- Data pipeline: `tools/prep-data.py` builds `projects-data.json` from the
  verified official-site inventory and downloads/converts the official
  project images to WebP; `node tools/gen-data.mjs` then generates
  `src/data/projects.js`, `public/sitemap.xml`, `public/robots.txt`,
  `public/_headers`, `vercel.json` and the homepage ItemList in `index.html`.
- Forms send via EmailJS (shared channel-partner account, configured in
  `src/config.js`) with a WhatsApp fallback; contact number +91 87997 56026.

## Compliance notes

- Project facts are exactly as published on arihantbuildcon.com
  (researched 2026-11-26; audit copy in `research_notes/arihant-group/`).
- The official site publishes **no prices**, so every project shows
  "Price on Request". Third-party price quotes were deliberately not used.
- **Arihant South Winds' RERA is intentionally blank**: the builder's CMS
  prints Arihant One's UP-RERA number for this Faridabad (Haryana) project
  (a duplicate/wrong-state copy error), so the site shows a Haryana RERA
  re-verification note instead.
- Completed projects show no RERA number because the official site prints
  none for them; third-party RERA numbers were not used.
- The builder's unnamed "Coming Soon" CMS entry (an un-named Noida
  commercial placeholder) is excluded — it has no name, RERA or config.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```
