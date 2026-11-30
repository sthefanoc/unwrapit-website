# Launch checklist: Webflow → Next.js

Same domain (`www.unwrapit.com`), same URLs. The goal is a switch Google barely notices.
Do the steps in order. Don't move to launch day until everything in "Before launch" is ticked.

The safety net is `pnpm check:launch`. It requests every URL Google knows from Webflow (219 sitemap URLs plus
44 redirect sources) and every URL in the new sitemap. It fails on anything that isn't a 200 page or a single
permanent redirect to one.

```bash
pnpm check:launch https://<preview-or-local-url>          # before launch
pnpm check:launch https://www.unwrapit.com --production   # after the DNS switch
```

---

## 1. Before launch (T-7 to T-2 days)

### Baseline: save what "normal" looks like
- [ ] Verify a **Domain property** for `unwrapit.com` in Google Search Console with a DNS TXT record, if one doesn't exist yet.
- [ ] In Search Console → Performance, set the last 3 months, then export **Pages** and **Queries** (CSV). This is the comparison baseline.
- [ ] Search Console → Links → **Top linked pages**: export it. Any linked URL that isn't in Webflow's sitemap must be added to `redirects.ts`, or it will 404.
- [ ] Do the same in Bing Webmaster Tools (import from Search Console takes a minute).
- [ ] Note the current PageSpeed Insights scores for `/`, `/pricing` and the top 3 pages from the export.

### Content parity
- [ ] **Publish the two news posts that are drafts in Sanity but live on Webflow.** Without this they will 404:
  - `Co-Founder, Linsay interviewed on the Made It Happen Podcast` (`/news/linsay-joins-the-made-it-happen-podcast`)
  - `Unwrapit = Superhero Status!` (`/news/unwrapit-featured-in-event-industry-news`)

  (The seed now gets this right for future imports. Your existing Sanity dataset still needs the two clicks.)
- [ ] In the Studio, look through the remaining **drafts**. They're Webflow items that weren't live. Publish only the ones that should be.
- [ ] **Content freeze on Webflow** from now on. Anything edited in Webflow after the export must be redone in Sanity. Check Webflow's CMS "last updated" dates against the export.
- [ ] Have a French-speaking reviewer read at least the home page, `/fr-ca/pricing`, the use-case pages and the forms. French pages with a translated title get indexed, so their quality matters.
- [ ] Spot-check 10 pages side by side (Webflow vs new): headings, page title, meta description, images, alt text.

### Hosting (Vercel)
- [ ] Create the Vercel project with root directory `web` and Node 24.
- [ ] Set the production environment variables (see `.env.example`):
  `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_REVALIDATE_SECRET`,
  `NEXT_PUBLIC_SITE_URL=https://www.unwrapit.com`, `RESEND_API_KEY`, `FORMS_FROM_EMAIL`.
  Leave `SITE_INDEXING` **empty** in production.
- [ ] Deploy to production on the `*.vercel.app` URL. It is crawlable, but every page's canonical already points to
  `www.unwrapit.com` and nothing links to it, so Google won't treat it as a competing copy. Don't share the URL publicly.
- [ ] Run `pnpm check:launch https://<project>.vercel.app`. It must show **0 failed**.

### Integrations
- [ ] **Sanity**: add `https://www.unwrapit.com` to CORS origins (credentials allowed). Add the revalidate webhook (README → Publishing and caching). Invite the content editors.
- [ ] **Resend**: verify the `unwrapit.com` sending domain (Resend gives DKIM/SPF records to add to DNS). Without it, form emails won't arrive.
- [ ] In the Studio → Forms & recipients, check that each form emails the right people.
- [ ] **Webflow forms**: list every integration Webflow handled (Zapier, HubSpot, Slack notifications). Rebuild the ones you still need. Download the Webflow form submission history as a backup.
- [ ] Studio → Site settings: confirm GTM (`GTM-NGK6JTD`), Plausible domain and Crisp ID.
- [ ] In GTM, check whether any tags fire on Webflow-specific triggers (CSS classes, form IDs). Update them for the new markup.

### DNS preparation (T-2 days)
- [ ] At the DNS provider, lower the TTL of the `www` and apex records to **300 seconds**.
- [ ] Write down the current DNS records (screenshot). That's your rollback.
- [ ] **Leave MX, SPF/DKIM/DMARC TXT and verification records alone.** Only the website records change.

---

## 2. Launch day

Pick a quiet weekday morning, not a Friday. Allow two hours.

- [ ] Final `pnpm check:launch https://<project>.vercel.app`: 0 failed.
- [ ] In Vercel → Domains, add `www.unwrapit.com` (primary) and `unwrapit.com` (redirect to www, 308).
- [ ] Update DNS to the records Vercel shows: apex `A` record and `www` `CNAME`.
- [ ] Wait for Vercel to issue the SSL certificates (usually minutes).
- [ ] In Webflow, **don't delete the site**. Remove the custom domain from publishing only once the new site answers, and keep the Webflow plan for 30 days.
- [ ] Run `pnpm check:launch https://www.unwrapit.com --production`. It must show **0 failed**. This also checks that robots.txt
  allows crawling, the home page isn't `noindex`, GTM is present, and that http and the bare domain redirect to https://www.
- [ ] Smoke test by hand:
  - [ ] Submit every form (contact, demo, any others) and confirm the email arrives.
  - [ ] "Book a demo" opens Calendly.
  - [ ] Crisp chat appears.
  - [ ] GTM Tag Assistant shows the container firing. Plausible shows your visit in real time.
  - [ ] `/fr-ca` loads, and the language switcher works both ways.
  - [ ] `/studio` login works on the production domain. Publish a small edit and confirm it appears within a minute (webhook).
- [ ] Search Console → Sitemaps: submit `https://www.unwrapit.com/sitemap.xml`. Remove the old Webflow sitemap entry if it's listed separately.
- [ ] Search Console → URL Inspection: run **Test live URL**, then **Request indexing** for the home page and the top 10 pages from the baseline.
- [ ] Bing Webmaster Tools: submit the sitemap.
- [ ] Rich Results Test (search.google.com/test/rich-results) on one gift idea page, one FAQ page and one article.
- [ ] **Don't** use Search Console's "Change of address" tool. It's only for domain changes.

---

## 3. First week: check daily

- [ ] Search Console → Pages → **Not found (404)**: every old URL listed there needs a redirect in `redirects.ts`, deployed the same day.
- [ ] Vercel logs: filter on 404 responses and look for real URLs, such as old links from other sites or emails.
- [ ] Search Console → Settings → **Crawl stats**: a spike in crawling is normal. A spike in 5xx responses is not.
- [ ] Form emails are still arriving (send a test every couple of days).
- [ ] Analytics traffic is in line with the same weekdays the previous week. A sudden drop to near zero means tracking broke, not traffic.

## 4. Weeks 2 to 6: check weekly

- [ ] Compare Search Console clicks and impressions per page against the baseline export.
  Small dips of a few positions in weeks 1 to 4 are normal while Google re-processes the site.
- [ ] Investigate any page that's **down more than 30% in clicks for 2 weeks in a row**:
  run URL Inspection, compare its title, description and content with the Webflow version, and confirm the canonical is itself.
- [ ] Check Search Console → Experience → Core Web Vitals once data comes in (about 28 days). Compare with the PageSpeed baseline.
- [ ] Check that French pages are getting indexed (Pages report, filtered on `/fr-ca`).
- [ ] At week 6: if traffic is stable, cancel the Webflow plan, after exporting a final backup of the site and CMS.

---

## Rollback

Roll back if the site is down, forms can't be fixed within an hour, or `check:launch` shows widespread failures you can't fix fast.

1. Restore the old DNS records from the screenshot. The TTL is 300s, so it takes effect within minutes.
2. Re-publish Webflow to the custom domain.
3. A rollback within a day or two has no lasting SEO effect. Google simply sees the old site again.
