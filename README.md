# unwrapit.com

Next.js 16 (App Router, TypeScript, Tailwind v4) + Sanity (embedded Studio at `/studio`).
Rebuilt from the Webflow site, so URLs, content and look are preserved.

## Quick start

Use Node 24 (`.nvmrc`). The seed tooling requires Node 22.22.2+, 24.15.0+, or 26+.

```bash
nvm install         # installs the Node 24 version selected by .nvmrc
nvm use             # activates it in the current terminal
pnpm install
pnpm seed:build      # turns the Webflow export + CMS CSVs into seed/production.ndjson
pnpm dev             # http://localhost:3000, offline preview mode until Sanity is configured
```

Without `NEXT_PUBLIC_SANITY_PROJECT_ID`, the site reads `seed/production.ndjson` with groq-js.
That means every page is browsable before anything is imported.

## Connect Sanity and import the content

1. Create a project at sanity.io/manage (dataset `production`). Then add:
   - CORS origins: `http://localhost:3000` and your production domain, both with **credentials allowed**.
   - An API token with **Editor** rights.
2. `cp .env.example .env.local` and fill in `NEXT_PUBLIC_SANITY_PROJECT_ID` and `SANITY_API_WRITE_TOKEN`.
3. Import everything (about 385 documents, plus about 610 images downloaded from Webflow's CDN and the export folder):

   ```bash
   nvm use
   pnpm seed:import
   ```

   Items that were drafts or had no live page on Webflow are imported as **drafts**.
   `--replace` makes the import re-runnable.
4. Open `/studio`.

If the seed build fails in Undici with `createZstdDecompress` / `reading 'bind'`,
check `node -v`: older Node versions (including Node 21) lack the required API.
Run `nvm use` from `web/` in the terminal where you run the import.

## Publishing and caching

All Sanity data is cached (`'use cache'` and `cacheTag('sanity')`), so pages are served as static HTML.
To make a publish show up within seconds, add a webhook in sanity.io/manage → API → Webhooks:

- URL: `https://www.unwrapit.com/api/revalidate`
- Triggers: create, update, delete. Projection: `{_type}`
- Secret: same value as `SANITY_REVALIDATE_SECRET`

Unknown URLs get a real HTTP 404 from `src/proxy.ts`. It checks against a list of known slugs, cached for 60s.

## Languages

- English URLs are unchanged (`/pricing`). French (Canada) lives under `/fr-ca/...`.
- Every text field in the Studio has **English** and **Français (Canada)** inputs. French falls back to English when empty.
- A French page is `noindex` with an English canonical until its title is translated.
  Once it has a French title, it gets `hreflang` alternates and appears in the sitemap.
- Screen-reader-only labels (aria-labels) live in `src/lib/ui-strings.ts`. Everything visible is in the Studio.

### Initial French (Canada) translation

The seed ships with a full Canadian French translation, stored as a translation memory in
`scripts/seed/i18n/fr-ca.json` (`{hash: {en, fr}}`, one entry per string or rich-text paragraph).
`pnpm seed:build` fills every `fr` field from it, so `pnpm seed:import` imports both languages.
After the import, editors change French directly in the Studio. The memory only matters for re-seeding.

If the English seed content changes, translate the new strings:

```bash
pnpm seed:build
pnpm seed:i18n status                 # what is missing
pnpm seed:i18n extract seed/i18n-work # chunk-NN.json files to translate into chunk-NN.fr.json ({id: french})
pnpm seed:i18n merge seed/i18n-work   # validates tags, *highlights* and {placeholders}, then saves
```

## Content model (Studio)

| Area | What editors control |
| --- | --- |
| Pages | Every static page is a list of reorderable sections: hero, text + image, FAQ, CTA, form, pricing, calculator, catalogue, listings, and more |
| Gifts | Gift categories and gift ideas, with gift lists, related categories, FAQs and CTAs |
| Use cases | Menu and home-card settings, plus their own page sections |
| Case studies, News, Corporate Gifting 101 | Articles, collections, authors |
| Reusable content | FAQs (tagged to pages), testimonials, partner logos, platform features |
| Forms & recipients | Fields, labels, success messages, **who receives each form's emails** |
| Navigation | Header menu and dropdowns, header buttons, footer links and badges |
| Template settings | Shared labels ("Read more", "Published", …) and the sections shown after every gift idea, case study, article, etc. |
| Site settings | SEO defaults, logo, company info, Experience Unwrapit modal, Calendly/GTM/Plausible/Crisp IDs, llms.txt summary |

Headings support `*asterisks*` to highlight words in the brand colour.

## SEO and LLM-friendliness

- Static HTML for every page, with one H1 per page and semantic landmarks.
- Per-page title and description, canonical, `hreflang`, Open Graph and Twitter cards.
- JSON-LD: Organization, WebSite, BreadcrumbList, FAQPage, Article/NewsArticle, Product (gift ideas), ItemList (gift categories), JobPosting.
- `sitemap.xml` and `robots.txt`. Preview deployments are `Disallow: /`, and AI crawlers are explicitly allowed in production.
- `/llms.txt` (site map for AI assistants) and `/llms-full.txt` (full text of pages, guides, FAQs and the catalogue).
- Webflow 301 redirects live in `redirects.ts`, with chains collapsed and mirrored for `/fr-ca`.
- Images use AVIF/WebP with responsive `srcset` and blur placeholders. Videos load only on click, and Calendly loads on demand.

## Forms

Forms use Server Actions (`src/app/actions/submit-form.ts`) and email the recipients configured on each form in the Studio, via Resend (`RESEND_API_KEY`).
Spam protection is a honeypot, a minimum fill time and per-IP throttling.
In development without a key, submissions are logged to the console.

## Project layout

```
scripts/seed/        Webflow → Sanity import (CSV + exported HTML → NDJSON)
src/app/(site)/[locale]/   public routes (English rewritten from /, French under /fr-ca)
src/app/(studio)/studio/   embedded Sanity Studio
src/components/sections/   one component per page-builder section
src/sanity/          schema, queries, client, offline dataset
src/proxy.ts         locale routing + 404s
redirects.ts         301s from Webflow
```
