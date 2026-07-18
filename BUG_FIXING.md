# Bug Fixing and Change Log

Last updated: 2026-07-19

## 1. Current Status

The public frontend has been migrated from WordPress runtime reads to Supabase
CMS RPC reads.

Current verification after pulling `origin/master`:

| Check | Result |
| --- | --- |
| Git state | `master` aligned with `origin/master` |
| Current commit | `98b388b Migrate public site from WordPress to Supabase CMS` |
| `npm.cmd run test` | Passed: 79 tests |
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
- CMS-driven redirects in middleware.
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
- Latest News rendering.
- Sidebar rendering.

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

### FIX-02: Homepage Latest News behavior

**Status:** Resolved.

Latest News loads a 30-post pool. The first two cards stay as the newest posts,
and four additional cards are selected from the remaining pool without
duplicates.

### FIX-03: Sidebar post behavior

**Status:** Resolved.

Sidebar Recent Posts and Popular Posts are separated. Popular Posts randomizes
client-side after hydration, while Recent Posts keeps the newest posts.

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
sitemap freshness use the six-hour-ahead SEO date. Cron endpoints refresh the
same homepage/sitemap paths for both modes.

### FIX-10: AdSense safety

**Status:** Resolved.

AdSense code remains in the project, but it loads only when CMS site settings
enable ads and provide a valid publisher ID. Ad units do not render when
disabled, so no blank ad gaps appear.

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
