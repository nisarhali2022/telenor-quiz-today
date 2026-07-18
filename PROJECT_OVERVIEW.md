# Telenor Quiz Project Overview

Last updated: 2026-07-19

## 1. Purpose

This repository contains the public Next.js website for
`https://telenorquiztoday.com.pk`. The site publishes daily Telenor quiz
answers, telecom/news articles, category archives, legal/trust pages, author
profiles, XML sitemaps, robots rules, Google tracking, and optional AdSense
placements.

The public frontend has been migrated from WordPress runtime reads to a
Supabase-backed CMS. WordPress is no longer a runtime dependency for the
frontend code that was pulled into this local project.

## 2. Current Technology

| Area | Current implementation |
| --- | --- |
| Framework | Next.js 15 App Router |
| UI | React 19 |
| Styling | Tailwind CSS 3 plus custom global article/homepage CSS |
| CMS/data | Supabase REST RPC functions through `lib/cms/index.js` |
| Rendering | Dynamic server rendering with Next fetch caching and CMS tags |
| Images | Local public assets plus Supabase-hosted media patterns |
| SEO | Shared metadata builder, CMS SEO overrides, JSON-LD, sitemaps |
| Ads | AdSense code is present, controlled by CMS site settings |
| Analytics | Google Analytics static ID in layout |
| Language | JavaScript and JSX |

## 3. What Changed From WordPress

Removed runtime surfaces:

- `lib/wordpress.js`
- `lib/wordpressConfig.js`
- `/admin/quiz`
- `/api/quiz`
- `/api/admin/session`
- WordPress maintenance scripts

Current runtime surfaces:

- `lib/cms/index.js` reads public CMS data from Supabase RPC functions.
- `lib/cms/revalidation.js` validates CMS webhook revalidation.
- `middleware.js` resolves public redirects from Supabase.
- `app/api/revalidate/route.js` handles CMS-triggered path revalidation.
- `app/api/cron/midnight/route.js` and `app/api/cron/seo-refresh/route.js`
  refresh homepage/date sitemap paths.

The slug `daily-quiz` still appears as a content slug to exclude from normal
post archives. That does not mean WordPress is still used.

## 4. Main Features

- CMS-managed homepage template content with `{date}` token replacement.
- Current quiz loaded from Supabase CMS with a visible fallback when missing.
- Homepage table of contents generated from editor-authored H1-H4 headings.
- Latest News section loads a 30-post pool, keeps the two newest posts fixed,
  and randomizes the remaining four cards client-side.
- Blog, category, author, and search archives.
- Canonical `/<category>/<post>` article routes.
- Legal/trust pages rendered by the shared legal page component.
- Contact page shows CMS content and public contact details; it does not use a
  non-working mailto form.
- Split XML sitemaps:
  - `/sitemap_index.xml`
  - `/post-sitemap.xml`
  - `/page-sitemap.xml`
  - `/category-sitemap.xml`
- `/sitemap.xml` redirects to `/sitemap_index.xml`.
- `robots.txt` is served from a route handler.
- Google Analytics and Search Console verification remain active.
- AdSense script and units load only when the CMS site settings enable
  AdSense and provide a valid publisher ID.
- Fixed desktop/mobile header with global anchor offsets.
- 16px readable text baseline; quiz question/options use the current 15px card
  design.

## 5. Runtime Data Flow

```text
Browser request
  -> Next.js App Router route
  -> lib/cms/index.js
  -> Supabase REST RPC
  -> adapted CMS objects shaped for existing UI helpers
  -> route JSX/components
  -> HTML response
```

The CMS client intentionally adapts Supabase records into WordPress-like
objects where useful (`title.rendered`, `content.rendered`, `_embedded`) so the
existing UI components can stay stable while the backend changed.

## 6. Core Flows

### Homepage

`app/page.jsx` loads in parallel:

```text
getHomeTemplate()
getCurrentQuiz()
getLatestPostCards(30)
```

The homepage:

1. Reads CMS template key `home`.
2. Replaces `{date}` with the visible Karachi date.
3. Splits editor content at the "Today Telenor Answer" heading.
4. Builds a TOC from the editor headings plus the Latest News heading.
5. Renders quiz cards from `getCurrentQuiz()`.
6. Renders six Latest News cards.
7. Renders the remaining CMS homepage content.

SEO metadata uses the six-hour-ahead SEO Karachi date, while visible homepage
content uses the actual current Karachi date.

### Posts and Categories

- `app/[slug]/page.jsx` first attempts to resolve a category archive.
- If no category matches, it resolves a CMS page/template for the slug.
- `app/[slug]/[post_slug]/page.jsx` renders article pages.
- Wrong category prefixes redirect to the canonical article URL.
- Blog/category/search/archive queries exclude `daily-quiz`.

### Revalidation

CMS updates should call:

```text
POST /api/revalidate
x-cms-revalidation-secret: CMS_REVALIDATION_SECRET
```

The payload can include paths. If no paths are supplied, the route revalidates:

```text
/
/blog
/sitemap_index.xml
```

It also revalidates the shared `cms` cache tag.

Cron routes use `CRON_SECRET` and refresh homepage/date sitemap paths.

## 7. Environment Variables

Required for the current Supabase CMS frontend:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL used for public RPC reads |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key for CMS RPC reads |
| `CMS_SITE_DOMAIN` | CMS site/domain to resolve on local and preview hosts |
| `CMS_REVALIDATION_SECRET` | Protects CMS webhook revalidation |
| `CRON_SECRET` | Protects scheduled date refresh endpoints |

Current public/static configuration remains in `lib/constants.js`:

- Public site URL.
- Navigation links.
- Google Analytics ID.
- Search Console verification token.
- AdSense fallback publisher ID and slot constants.
- Local logo, favicon, and Open Graph image paths.

Obsolete runtime variables from the old WordPress frontend:

- `WORDPRESS_API_URL`
- `NEXT_PUBLIC_WORDPRESS_API_URL`
- `WP_ADMIN_USER`
- `WP_ADMIN_PASS`
- `REVALIDATE_SECRET`

These may still exist locally for history, but the current public frontend does
not use them.

## 8. Deployment Model

```text
https://telenorquiztoday.com.pk
  -> Vercel
  -> Next.js public frontend
  -> Supabase CMS RPC

Supabase
  -> posts, pages, templates, categories, authors, media, redirects, settings,
     and global quiz data
```

WordPress can be retained only as a rollback/archive system. It is not required
by the current deployed frontend runtime.

## 9. Current Verification

Verified locally after pulling `98b388b` on 2026-07-19:

| Check | Result |
| --- | --- |
| Git sync | `master` aligned with `origin/master` |
| `npm.cmd run test` | Passed: 79 tests |
| `npm.cmd run lint` | Passed |
| `npm.cmd run build` | Passed after allowing network access for Google Fonts |
| Runtime backend scan | Supabase CMS code active; WordPress runtime files removed |

## 10. Remaining Work

1. Update production Vercel environment variables to include the current
   Supabase CMS keys.
2. Confirm the CMS website domain is `telenorquiztoday.com.pk`.
3. Confirm the CMS revalidation webhook points to
   `https://telenorquiztoday.com.pk/api/revalidate`.
4. Rotate `CMS_REVALIDATION_SECRET` and `CRON_SECRET` if pasted/shared outside
   private deployment settings.
5. Re-run PageSpeed and Search Console checks after the Supabase-backed site is
   live on the production domain.
