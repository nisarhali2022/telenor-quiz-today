# SEO Analysis

Last updated: 2026-08-30

## 1. Current Audit Scope

This analysis reflects the current Supabase-backed Next.js codebase after
pulling commit `98b388b`.

The old WordPress runtime architecture is no longer current. Historical SEO
issues caused by WordPress REST calls, WordPress admin quiz writes, or
WordPress content parsing should be treated as closed unless they also apply to
the Supabase CMS adapter.

## 2. Current SEO Strengths

- Public canonical domain is `https://telenorquiztoday.com.pk`.
- Root layout uses `lang="en-PK"`.
- Shared metadata builder handles title, description, canonical, Open Graph,
  Twitter, robots, and CMS metadata overrides.
- CMS canonical overrides are restricted to the official apex/www hostname and
  normalize to HTTPS, non-www, and no trailing slash.
- Homepage metadata supports CMS SEO templates and `{date}` replacement.
- Homepage WebPage JSON-LD uses the SEO date and canonical URL.
- Root layout emits Organization and WebSite JSON-LD.
- Article pages render Article JSON-LD with CMS content data.
- Breadcrumbs include JSON-LD.
- Dynamic content body H1 blocks are removed so templates keep one visible H1.
- Search pages are noindex/follow.
- Sitemaps are split by content type and generated from CMS content index.
- `robots.txt` points to the sitemap index.
- `/sitemap.xml` redirects to `/sitemap_index.xml`.
- Old fixed-page aliases normalize to canonical sitemap paths.
- Non-indexable CMS paths such as `/telenor-quiz-today` are excluded from
  sitemap output.
- Active redirect sources and the private `daily-quiz` record are excluded from
  sitemap output.
- CMS redirects are compiled at build time and cannot point to another domain.
- CMS robots output always contains one official non-www sitemap declaration.
- A single app-owned Latest News H2 and matching TOC entry appear after the
  quiz. The stale CMS-authored heading and CTA are removed to prevent duplicate
  headings and links.
- Editor headings receive stable unique anchors for TOC links.

## 3. Current Technical SEO Architecture

### Metadata

`lib/seo.js` centralizes:

- Canonical URL generation.
- CMS title/description extraction.
- CMS canonical override validation.
- CMS robots override validation.
- Open Graph and Twitter fields.
- Trust page metadata fallbacks.

### Homepage date strategy

The homepage has two date modes:

- Visible content date: current Karachi date.
- SEO date: Karachi date with a five-hour lead (switches at 19:00 PKT).

The SEO date is used for metadata, WebPage JSON-LD, homepage sitemap lastmod,
and sitemap index freshness. Visible content date changes at midnight Karachi
time.

### Sitemaps

`lib/sitemap.js` uses `getContentIndex()` from Supabase CMS and renders:

- Posts as `/<category>/<post>`.
- Templates and pages as canonical page paths.
- Authors as `/author/<slug>`.
- Categories from CMS category paths.

The sitemap origin is fixed to `SITE_CONFIG.siteUrl`, so local/preview hosts do
not leak into production sitemap URLs.

Redirect sources are removed from sitemap output. Redirect records are
validated against the public content index during deployment, so a redirect
cannot silently replace a published page, post, category, author, or fixed
application route.

## 4. AEO and Content Structure

Current AEO strengths:

- Homepage quiz answers appear near the top of the page.
- CMS homepage content can contain direct-answer sections and FAQs.
- The quiz fallback prevents empty answer sections.
- TOC links make long content scannable.
- Legal/trust pages exist.
- Author pages exist.

Recommended AEO improvements:

1. Keep the first 150-250 words of homepage CMS content direct and
   answer-focused.
2. Use concise H2/H3 headings matching user intent.
3. Keep FAQ answers short and self-contained.
4. Add or maintain clear answer-verification methodology in CMS content.
5. Add "last checked" only if it is automated and accurate.
6. Avoid repetitive exact-match keyword stuffing.

## 5. Performance SEO

Current performance positives:

- Next.js route-specific JS remains small.
- `next/font` self-hosts Inter after build.
- Header/menu client behavior is small and isolated.
- Long homepage content uses CSS/content styling designed for readability.
- The homepage restores the shared Recent Posts, Popular Posts, and Categories
  sidebar in a responsive `max-w-7xl` article/sidebar grid. Its server-rendered
  links and hourly CMS-tagged Popular Posts selection require no widget client
  hydration. Suspense preserves the existing loading fallback. The sidebar
  appears beneath the article below `lg`. Latest News is server-rendered from a
  30-post pool with the two newest posts fixed and four unique older posts
  cached for one hour. This change leaves homepage copy, metadata, FAQ schema,
  dates, ads, and analytics unchanged and is not a demonstrated fix for the
  Search Console traffic decline.
- Images use local assets and Supabase remote image patterns.
- AdSense is CMS-controlled and does not load when disabled.
- Manual ads use separate Display, In-feed, In-article, and Multiplex units.
  Search, trust pages, admin routes, and the sidebar remain ad-free. Article
  In-article ads require at least four usable paragraphs and appear after the
  third; Multiplex appears after related content.
- The RPM baseline uses one homepage Display and one eligible article
  In-article unit. Anchor and vignette choices are managed in the AdSense
  dashboard; automatic in-page and automatic Multiplex placements should stay
  disabled while manual placements are measured.
- The CMS-managed `Popular Telenor Guides` block supplies the homepage guide
  links. First-party links render as root-relative same-tab links, avoiding
  unnecessary internal navigation behavior without duplicating the section in
  application code.

Known performance caveats:

- A fresh build requires network access to fetch Google Fonts.
- Live Core Web Vitals must be measured after deploying the Supabase CMS site.
- If AdSense is enabled in CMS settings, ads can affect LCP, CLS, and INP.
- Restoring the homepage sidebar adds its markup, images, and cached CMS reads
  back to the page. Its production performance impact has not been measured.
- Restoring Latest News adds six linked cards, responsive images, and a separate
  cached CMS post read. Its production LCP and bandwidth impact must be measured.
- PageSpeed should be rerun after production deployment and after ad behavior
  stabilizes.

### Current mobile baseline - 2026-07-20

Production mobile PageSpeed recorded LCP `3.2 s`, TTFB `1.2 s`, and an overall
performance score of `83`; the Core Web Vitals assessment failed on LCP. INP
(`189 ms`) and CLS (`0.04`) are within Google's recommended thresholds.

Supabase media now uses direct Image Transformation URLs with responsive
`srcset` values after the Vercel optimizer was disabled to avoid 402 errors.
Original image URLs remain in metadata, schema, and sitemaps. The bundled local
pass also removed TOC hydration, moved randomized post selection to tagged
server caches, deferred long post-news homepage content, and removed one
render-only wrapper. Production PageSpeed measurement remains pending. The
approved ad tradeoff is unchanged: protect eager top placements, but defer
lower placements until roughly 300px before view.

## 6. Indexing and Crawl Checklist

After production deployment, verify:

| Check | Expected result |
| --- | --- |
| `/` | 200, one H1, non-www canonical |
| `/blog` | 200, canonical `/blog` |
| category URL | 200, canonical category path |
| article URL | 200, canonical `/<category>/<post>` |
| wrong article prefix | permanent redirect to canonical post URL |
| `/search?q=...` | noindex/follow |
| `/robots.txt` | public crawl rules and sitemap index |
| `/sitemap_index.xml` | sitemap index XML |
| `/post-sitemap.xml` | canonical post URLs |
| `/page-sitemap.xml` | pages/templates/authors |
| `/category-sitemap.xml` | category URLs |
| `/ads.txt` | Google seller line when AdSense is used |

## 7. Current SEO Risks

### RISK-01: Production parity

The source is now Supabase-backed. Production must point to the correct Vercel
deployment and have the correct Supabase env vars. Otherwise the live site can
serve stale or wrong data.

`CMS_SITE_DOMAIN` must exactly match the public hostname. This is validated by
the frontend instead of being inferred from incoming request headers.

### RISK-02: CMS content quality

The app now trusts CMS homepage/page/article content. SEO quality depends on:

- Strong titles and meta descriptions.
- One primary H1 per page.
- Useful internal links.
- Clean media alt text.
- Avoiding duplicate or thin pages.
- Correct CMS robots/canonical settings.

### RISK-03: Ads setting in CMS

AdSense is controlled by CMS site settings. If enabled too early or with bad
settings, it can affect performance or show blank/unfilled placements. If
disabled, ad code remains present but does not load.

### RISK-04: Secret exposure

`CMS_REVALIDATION_SECRET` and `CRON_SECRET` are server secrets. Rotate them if
they were pasted into any shared place.

## 8. Recommended Fix Order

1. Confirm Vercel production env vars for Supabase CMS.
2. Confirm CMS website domain is `telenorquiztoday.com.pk`.
3. Confirm CMS revalidation webhook updates homepage and sitemaps.
4. Deploy and verify routes, canonicals, robots, sitemaps, and JSON-LD.
5. Re-run PageSpeed mobile and desktop.
6. Verify Search Console sitemap submission and indexing.
7. Review CMS homepage and top article content for direct-answer quality.
8. Decide whether AdSense should remain disabled or be enabled in CMS settings.

## 9. Current Verification

Local verification on 2026-07-23:

- `npm.cmd run test`: 86 tests passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed with network access and live Supabase
  redirect/content validation.
- Static scan confirms active Supabase CMS files and removed WordPress runtime
  files.

## 10. References

- Google Search Central SEO Starter Guide:
  https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google Search Central sitemaps:
  https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview
- Google Search Central robots.txt:
  https://developers.google.com/search/docs/crawling-indexing/robots/intro
- Google structured data:
  https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data
- Core Web Vitals:
  https://web.dev/vitals/
- Next.js metadata:
  https://nextjs.org/docs/app/building-your-application/optimizing/metadata
