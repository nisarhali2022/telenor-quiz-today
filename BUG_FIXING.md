# Bug Fixing and Change Log

Last updated: 2026-08-30

## 1. Current Status

The public frontend has been migrated from WordPress runtime reads to Supabase
CMS RPC reads.

Current verification after pulling `origin/master`:

| Check | Result |
| --- | --- |
| Git state | Current working tree includes the URL-safety implementation |
| Current commit | `98b388b Migrate public site from WordPress to Supabase CMS` |
| `npm.cmd run test` | Passed: 86 tests |
| `npm.cmd run lint` | Passed |
| `npm.cmd run build` | Passed with network access for Google Fonts |

## 2. Major Completed Migration

### MIG-01: Runtime CMS moved from WordPress to Supabase

**Status:** Completed.

Removed:

- WordPress REST client.
- WordPress API URL config.
- WordPress quiz admin UI.
- WordPress quiz API.
- WordPress auth/session API.
- WordPress H1 cleanup scripts.

Added:

- Supabase CMS RPC client in `lib/cms/index.js`.
- CMS domain resolver.
- CMS revalidation helper.
- Validated build-time CMS redirects.
- Supabase media audit script.
- CMS-focused route tests.

**Impact:** Public frontend content now comes from Supabase CMS. WordPress can
remain as a rollback/archive system but is not a frontend runtime dependency.

### MIG-02: Homepage content moved to CMS template

**Status:** Completed.

The homepage now reads the CMS template key `home` through `getHomeTemplate()`.
The app still controls:

- Date token replacement.
- TOC anchor insertion.
- Quiz card rendering.
- Homepage layout (responsive article and restored shared sidebar).

The previous app-owned hardcoded homepage copy has been replaced by CMS-owned
HTML content.

### MIG-03: Quiz moved to CMS global quiz

**Status:** Completed.

The homepage now uses `getCurrentQuiz()` from Supabase CMS. The old
`/admin/quiz` route and `/api/quiz` route have been removed.

The quiz UI still has:

- Visible fallback when quiz data is missing.
- Blue card header.
- Bordered question box.
- 2x2 option grid.
- Green correct option marker.
- Green answer row.

## 3. Current Resolved Functional Issues

### FIX-01: Missing quiz fallback

**Status:** Resolved.

`QuizAnswerCards` renders a visible unavailable message when no quiz questions
are returned. The homepage no longer leaves an empty quiz area.

### FIX-02: Homepage Latest News restoration

**Status:** Resolved.

The homepage again fetches a maximum 30-post candidate pool and renders six
Latest News cards after the quiz. The two newest posts remain fixed and four
unique older posts come from an hourly CMS-tagged server selection. The large
lead card, two stacked cards, and three-card lower row collapse to one column
on mobile. The old CMS-authored Latest News heading and CTA remain filtered so
the React heading and `/blog` CTA appear only once.

### Homepage Latest News removal - 2026-08-25

Historical change, superseded by the Latest News restoration on 2026-08-30.
The removal temporarily eliminated the homepage post pool, heading, and grid.

### Homepage sidebar restored - 2026-08-28

Recent Posts, Popular Posts, and Categories are restored through the existing
Sidebar component, inside Suspense with a loading spinner. The homepage uses
the previous centered `max-w-7xl` container, flexible article, 320px desktop
sidebar, and 32px gap. Below `lg`, the sidebar follows the article. The sidebar
retains its cached post selection, responsive images, and `lg:top-28` sticky
offset. Header/footer, other routes, CMS content, quiz, TOC, FAQ schema, dates,
ads, and tracking are unchanged. Latest News is restored separately after the
quiz and does not alter the sidebar widgets.

Regression tests assert the restored responsive sidebar grid and Suspense
boundary, one sidebar instance, and all three widgets. The verification below
was recorded before Latest News was restored and remains historical.
Browser checks at 1440px confirmed an 864px article, 320px sidebar, and 32px
gap; at 768px and 375px the sidebar stacked below the article without horizontal
overflow. The sidebar contains five Recent Posts, five Popular Posts, and six
current categories. One link from each widget opened its expected local post
or category page, and those routes retained their sidebars. The homepage keeps
one H1, five quiz cards, 24 valid TOC anchors, four loaded CMS content images,
and no Latest News heading at that time. A TOC click reached its heading below the fixed
header. These checks used the local production build; deployment review remains
pending.

### Homepage sidebar removal and centered layout - 2026-08-28

Historical change, superseded by the sidebar restoration above. The following
verification describes the earlier sidebar-free layout, not the current one.

Recent Posts, Popular Posts, and Categories are no longer rendered on the
homepage at any screen size. The sidebar grid and its Suspense/loading
fallback were removed, along with their unused imports. Sidebar-specific
post/category reads no longer run as part of homepage rendering.

The homepage article is centered with a 900px maximum width and responsive
outer gutters: 16px on mobile, 24px from `sm`, and 32px from `lg`. Shared
sidebars on other routes, header/footer widths, CMS content, quiz cards, TOC,
FAQ schema, SEO dates, ads, analytics, and revalidation are unchanged.

Regression coverage checks the centered layout, removed homepage sidebar
dependencies, and retained sidebars on blog, category, and article routes.
Author pages keep their existing sidebar-free layout.

Local verification on 2026-08-28: all 104 tests, lint, production build, and
`git diff --check` passed. Browser checks at 1440px, 768px, and 375px confirmed
a centered 900px desktop article, responsive gutters, and no horizontal
overflow. All 24 TOC links have matching IDs; a TOC click and direct hash
navigation reached the Steps section below the fixed header. All four CMS
images loaded and fit the mobile column. The blog still rendered its sidebar.
No homepage tables were present in the current CMS content for browser testing.
These checks used the local production build; deployment review remains pending.

### FIX-03: Sidebar post behavior

**Status:** Resolved.

Sidebar Recent Posts and Popular Posts are separated. Popular Posts randomizes
through an hourly CMS-tagged server cache, while Recent Posts keeps the newest
posts. The widgets no longer reshuffle after hydration.

### FIX-04: Canonical post route

**Status:** Resolved.

Article routes use `/<category>/<post>`. Wrong category prefixes permanently
redirect to the canonical category/post URL.

### FIX-05: Fixed header and anchor offsets

**Status:** Resolved.

The header is fixed on desktop and mobile. Global scroll offsets prevent TOC
and hash links from landing under the header.

### FIX-06: Body H1 cleanup

**Status:** Resolved.

CMS-rendered article/page content removes body H1 blocks while keeping the
Next.js page-level H1 as the single primary heading.

### FIX-07: Sitemap structure

**Status:** Resolved.

The app publishes split CMS-backed sitemaps:

- `/sitemap_index.xml`
- `/post-sitemap.xml`
- `/page-sitemap.xml`
- `/category-sitemap.xml`

`/sitemap.xml` redirects to `/sitemap_index.xml`.

### FIX-08: CMS revalidation

**Status:** Resolved.

`POST /api/revalidate` validates `x-cms-revalidation-secret`, revalidates
provided public paths or safe defaults, and revalidates the `cms` tag.

### FIX-09: Date freshness

**Status:** Resolved.

Homepage visible dates use the current Karachi date. Homepage SEO metadata and
sitemap freshness use the three-hour-ahead SEO date. Cron endpoints refresh the
same homepage/sitemap paths for both modes.

### FIX-10: AdSense safety

**Status:** Resolved.

AdSense code remains in the project, but it loads only when CMS site settings
enable ads and provide a valid publisher ID. Ad units do not render when
disabled, so no blank ad gaps appear. Separate Display, In-feed, In-article,
and Multiplex slots now provide placement-level reporting. Lower units load
around `300px` before the viewport and collapse only after Google reports them
as unfilled. Article ads require enough usable surrounding paragraphs.

The RPM baseline is intentionally limited to one homepage Display unit and one
In-article unit on eligible articles, followed by the existing bottom
Multiplex. Regression tests lock this density so a second unit cannot be added
accidentally during the 14-day measurement period.

### FIX-10A: CMS guide-link navigation

**Status:** Resolved in the public renderer.

CMS-authored first-party URLs, including links in `Popular Telenor Guides`, are
normalized to root-relative paths and no longer open new tabs. External links
retain their configured target and relationship attributes. The guide text and
destination list remain controlled by the CMS.

### FIX-11: Google Fonts build dependency

**Status:** Known environment behavior.

`next/font` needs network access during a fresh production build to fetch
Inter. In the restricted sandbox, the first build failed with `EACCES`; the
build passed after network access was allowed.

### FIX-12: Supabase grid images hidden by Vercel image optimizer 402

**Status:** Resolved.

Some homepage Latest News and card/sidebar images loaded through
`/_next/image` and failed with `402 Payment Required` on Vercel image
optimization. Supabase CMS media URLs are now detected and rendered with
`unoptimized`, so public CMS images load directly from Supabase storage while
local/static assets can continue using normal Next image behavior.

### FIX-13: External CMS redirect destinations

**Status:** Resolved.

Request-time redirect middleware was removed. Production builds now load CMS
redirects once, accept only destinations on `telenorquiztoday.com.pk`, preserve
stored `301`/`302` status codes, and reject collisions, duplicate sources,
loops, chains, external destinations, and unsafe system routes.

### FIX-14: External or malformed CMS canonicals

**Status:** Resolved.

CMS canonical overrides now accept only relative URLs or apex/www URLs for the
official domain. Accepted URLs normalize to HTTPS, non-www, and no trailing
slash. Every other value falls back to the route-generated self-canonical.

### FIX-15: Request-host CMS website selection

**Status:** Resolved.

Public CMS reads now use validated `CMS_SITE_DOMAIN` only. Incoming `Host` and
`x-forwarded-host` values no longer select which Supabase website supplies
content.

### FIX-16: Stale CMS links, sitemap URLs, robots, and webhook paths

**Status:** Resolved.

Known first-party and localhost page links normalize to relative public paths
without changing genuine external links or media. Sitemaps exclude
`daily-quiz`, non-indexable aliases, and active redirect sources. CMS robots
rules are preserved but all sitemap declarations are replaced by one official
non-www sitemap index. Revalidation paths now reject external/malformed values,
deduplicate entries, and cap each request at 50 paths.

## 4. Current Open Items

### OPEN-01: Production environment update

Vercel production must have:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
CMS_SITE_DOMAIN
CMS_REVALIDATION_SECRET
CRON_SECRET
```

Old WordPress variables are no longer required by the public frontend.

### OPEN-02: CMS webhook configuration

The CMS website should send revalidation to:

```text
https://telenorquiztoday.com.pk/api/revalidate
```

with:

```text
x-cms-revalidation-secret: CMS_REVALIDATION_SECRET
```

CMS redirect changes require a Vercel deployment; the revalidation webhook
updates content caches but does not recompile redirects.

### OPEN-03: Secret rotation

If `CMS_REVALIDATION_SECRET` or `CRON_SECRET` were pasted into chat, tickets,
or screenshots, rotate them in Vercel and CMS settings.

### OPEN-04: Live SEO and performance validation

After deployment, verify:

- Home, category, post, page, search, author routes.
- Canonicals.
- Robots.
- Sitemaps.
- JSON-LD.
- Search Console indexing.
- PageSpeed mobile/desktop.
- AdSense disabled/enabled behavior from CMS settings.

### OPEN-05: Documentation drift

Historical Lighthouse and older issue docs may still mention WordPress as
history. Runtime docs now identify Supabase CMS as the current backend.

### PERF-01: Mobile LCP is above the Core Web Vitals target

**Observed 2026-07-20:** mobile PageSpeed reported Performance `83`, LCP
`3.2 s`, FCP `1.0 s`, TBT `400 ms`, INP `189 ms`, CLS `0.04`, and TTFB
`1.2 s`. Core Web Vitals therefore failed because of LCP, while INP and CLS
remain healthy.

**Primary causes:** oversized direct Supabase grid images, early lower-ad
loading with the previous `900px` observer margin, and third-party
AdSense/analytics work.

**Approved direction:** keep top ads eager for RPM, load lower ads around
`300px` before they enter view, and replace direct full-size CMS image delivery
with Supabase Image Transformation URLs. A public endpoint test reduced a
125.5 KB source image to 21.4 KB at 320px width.

**Status:** implemented locally as part of the bundled Core Web Vitals pass.
CMS card, sidebar, related-post, and featured images now use direct Supabase
transformation `srcset` URLs without Vercel `/_next/image`. The same pass
added deferred post-news homepage rendering, a native TOC, server-cached post
selection, and safe DOM cleanup. All 93 tests, lint, and the production build
passed. Production PageSpeed measurement is pending.

## 5. Definition of Done for Future Fixes

Every future fix should pass:

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
git diff --check
```

When changing CMS data flow, also verify:

- Required env vars are documented.
- CMS revalidation paths are correct.
- Sitemap output remains canonical.
- No WordPress runtime imports are reintroduced.
