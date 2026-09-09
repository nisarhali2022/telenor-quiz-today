# Telenor Quiz Project Structure

Last updated: 2026-08-30

## 1. Top-Level Structure

```text
telenor-quiz/
|-- app/                 Next.js App Router pages, route handlers, metadata
|-- components/          Layout, home, posts, widgets, ads, legal, UI
|-- lib/                 CMS client, SEO, sitemap, dates, helpers, constants
|-- public/              Static assets served by Next.js
|-- scripts/             CMS/media audit utilities
|-- styles/              Global Tailwind/CSS
|-- test/                Node test suite
|-- next.config.js       Images, headers, CSP, build-time CMS redirects
|-- vercel.json          Cron schedules
```

There is no `lib/wordpress.js` or WordPress admin quiz route in the current
runtime code.

## 2. Route Map

| URL | File | Main data source | Output |
| --- | --- | --- | --- |
| `/` | `app/page.jsx` | `getHomeTemplate`, `getCurrentQuiz`, `getLatestPostCards`; shared Sidebar post/category reads | CMS homepage, quiz, Latest News, and responsive sidebar |
| `/blog` | `app/blog/page.jsx` | `getPosts` | Blog archive |
| `/search?q=...` | `app/search/page.jsx` | `searchPosts` | Search results |
| `/<slug>` | `app/[slug]/page.jsx` | category lookup, then CMS page/template lookup | Category archive or page |
| `/<category>/<post>` | `app/[slug]/[post_slug]/page.jsx` | `getPostBySlug`, related posts | Article detail |
| `/author/<slug>` | `app/author/[slug]/page.jsx` | `getAuthorBySlug`, author posts | Author profile |
| `/about-us` | `app/about-us/page.jsx` | CMS template/page | About page |
| `/contact-us` | `app/contact-us/page.jsx` | CMS template/page | Contact page/details |
| `/privacy-policy` | `app/privacy-policy/page.jsx` | CMS legal renderer | Privacy policy |
| `/terms-of-service` | `app/terms-of-service/page.jsx` | CMS legal renderer | Terms |
| `/disclaimer` | `app/disclaimer/page.jsx` | CMS legal renderer | Disclaimer |
| `/editorial-policy` | `app/editorial-policy/page.jsx` | CMS legal renderer | Editorial policy |
| `/corrections-policy` | `app/corrections-policy/page.jsx` | CMS legal renderer | Corrections policy |
| `/ads.txt` | `app/ads.txt/route.js` | CMS AdSense settings | AdSense seller file or 404 when disabled |
| `/robots.txt` | `app/robots.txt/route.js` | static route logic | Robots rules |
| `/sitemap_index.xml` | `app/sitemap_index.xml/route.js` | `lib/sitemap.js` | Sitemap index |
| `/post-sitemap.xml` | `app/post-sitemap.xml/route.js` | CMS content index | Posts sitemap |
| `/page-sitemap.xml` | `app/page-sitemap.xml/route.js` | CMS content index | Pages/templates/authors sitemap |
| `/category-sitemap.xml` | `app/category-sitemap.xml/route.js` | CMS content index | Categories sitemap |
| `/api/revalidate` | `app/api/revalidate/route.js` | Next cache API | CMS webhook revalidation |
| `/api/cron/midnight` | `app/api/cron/midnight/route.js` | Next cache API | Visible date refresh |
| `/api/cron/seo-refresh` | `app/api/cron/seo-refresh/route.js` | Next cache API | Three-hour SEO date refresh |

Redirect aliases:

- `/about` -> `/about-us`
- `/contact` -> `/contact-us`
- `/privacy` -> `/privacy-policy`
- `/sitemap.xml` -> `/sitemap_index.xml`
- legacy home slug `/telenor-quiz-today` -> `/`

## 3. Data Layer

### `lib/cms/index.js`

This is the public CMS client. It calls Supabase REST RPC functions using:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
CMS_SITE_DOMAIN
```

Important RPC wrappers:

| Helper | RPC/function | Used by |
| --- | --- | --- |
| `getPosts` | `list_public_posts_page` | Blog, category, search, author archives |
| `getPostBySlug` | `get_public_post` | Article pages |
| `getCategories` | `list_public_categories` | Archives, sidebar, sitemaps |
| `getAuthorBySlug` | `get_public_author` | Author pages |
| `getPageBySlug` | `get_public_page` or `get_public_template_content` | Static/dynamic pages |
| `getCurrentQuiz` | `cms_public_get_current_quiz` | Homepage quiz |
| `getHomeTemplate` | `get_public_template_content` with `home` | Homepage content/metadata |
| `getLatestPostCards` | `list_public_posts_page` | Homepage Latest News candidate pool |
| `getSiteSettings` | `get_public_site_settings` | Layout, AdSense settings |
| `getRedirects` | `list_public_redirects` | Sitemap redirect-source filtering |
| `getContentIndex` | `list_public_content_index` | Sitemaps |

The client adapts CMS records into UI-friendly objects with fields such as:

- `title.rendered`
- `content.rendered`
- `_embedded.author`
- `_embedded['wp:featuredmedia']`
- `_embedded['wp:term']`
- `yoast_head_json`

This adapter shape preserves existing rendering helpers while using Supabase as
the backend.

### `lib/cms/revalidation.js`

Validates `x-cms-revalidation-secret` and normalizes webhook payload paths.

### `lib/cmsDomain.js`

Validates the fixed `CMS_SITE_DOMAIN` against `SITE_CONFIG.siteUrl`. Public CMS
reads no longer derive the website from request headers.

### `lib/staticRedirects.cjs`

Loads CMS redirects and the public content index during the build. It accepts
only same-site destinations and rejects malformed records, external domains,
published-route collisions, duplicates, loops, chains, and unsafe application
routes. Approved aliases such as `/privacy` to `/privacy-policy` must match
their exact application-owned destination.

## 4. Homepage Components

| File | Responsibility |
| --- | --- |
| `app/page.jsx` | Loads home template, quiz, and news pool; renders article/sidebar grid, metadata, and JSON-LD |
| `lib/homeContent.js` | Splits CMS homepage HTML around quiz heading and adds TOC anchors |
| `components/home/LatestNewsGrid.jsx` | Six-card Latest News magazine layout |
| `components/home/QuizAnswerCards.jsx` | Quiz fallback and form-like answer cards |
| `components/posts/TableOfContents.jsx` | Native `details`/`summary` TOC |

Homepage content is CMS-owned, not hardcoded React section copy. The app still
controls the quiz card layout, Latest News cards, and TOC insertion. A stale
CMS-authored Latest News heading and CTA are filtered out so the React section
is not duplicated.

The homepage imports the shared Sidebar and renders it inside Suspense with
LoadingSpinner. A centered `max-w-7xl` container holds a one-column grid below
`lg`, then `minmax(0,1fr) 320px` columns with a 32px gap on desktop. The article
uses `min-w-0`; the sidebar follows it in document order and on smaller screens.
Outer gutters remain 16px/24px/32px at mobile/`sm`/`lg`. The root layout and
shared header/footer are unchanged. Latest News appears after the quiz and
before the remaining CMS content. It uses a 30-post newest-first pool, keeps
the two newest posts fixed, and chooses four unique older posts through a
one-hour CMS-tagged server cache.

## 5. Post and Archive Components

| File | Responsibility |
| --- | --- |
| `components/posts/PostGrid.jsx` | Archive grid |
| `components/posts/PostCard.jsx` | Linked article card |
| `components/posts/FeaturedImage.jsx` | CMS image or fallback |
| `components/posts/PostMeta.jsx` | Category, author, reading time |
| `components/posts/AuthorBox.jsx` | End-of-article author box |
| `components/navigation/Breadcrumbs.jsx` | Visual and JSON-LD breadcrumbs |
| `components/navigation/Pagination.jsx` | Search/blog/archive pagination |

Post routes enforce canonical category prefixes and use CMS SEO overrides when
valid.

## 6. Layout, Ads, and Tracking

`app/layout.jsx`:

- Fetches site settings from CMS.
- Emits Organization/WebSite JSON-LD.
- Renders fixed `Header`, root `<main id="main">`, and static `Footer`.
- Loads Google Analytics with `lazyOnload`.
- Loads AdSense only when CMS site settings enable it and provide a valid
  publisher ID.
- Wraps the app in `AdSenseProvider`.

The shared `components/layout/Sidebar.jsx` renders on the homepage and its
existing non-homepage routes. It fetches post candidates and categories and uses
`lib/cachedPostSelections.js` for hourly CMS-tagged Popular Posts selection.
Recent Posts shows the five newest candidates; Popular Posts uses the remaining
pool. The desktop sidebar keeps `lg:sticky lg:top-28` below the fixed header.

Ad components:

- `components/ads/AdSenseProvider.jsx` stores CMS ad settings in context.
- `AdBanner.jsx`, `AdInFeed.jsx`, `AdInArticle.jsx`, and `AdMultiplex.jsx`
  render nothing when ads are disabled.
- `AdSenseUnit.jsx` avoids duplicate `adsbygoogle.push()` calls.
- `LazyAdSenseUnit.jsx` lazy-loads lower placements with a `300px`
  IntersectionObserver margin; archive-top Display units remain eager.

Placement policy:

- Homepage Display appears after the quiz and before Latest News.
- Blog/category archive headers use Display; Blog, category, and author feeds
  use In-feed after four organic posts when enough posts exist.
- Articles use In-article after the third usable paragraph and Multiplex after
  sharing and related posts.
- Search, legal/trust pages, admin routes, and the sidebar remain ad-free.
- The production baseline contains no second homepage Display or second
  In-article unit. Ad density is reviewed after 14 days before expansion.

Homepage guide links remain CMS-owned. The existing `Popular Telenor Guides`
block is not duplicated in React. `normalizeCmsContentLinks()` converts its
first-party URLs to root-relative links and removes new-tab behavior from
internal links while preserving external-link attributes.

Supabase CMS media bypasses Vercel image optimization because the Vercel
`/_next/image` proxy returned 402 responses. `lib/supabaseImage.js` and
`components/ui/SupabaseImage.jsx` now generate direct Supabase Image
Transformation URLs and responsive `srcset` values. Local assets continue to
use `next/image`, while original CMS URLs remain available for SEO metadata,
schema, and sitemaps.

## 7. SEO and Sitemap Modules

| File | Responsibility |
| --- | --- |
| `lib/seo.js` | Metadata, strict same-site canonical URLs, CMS metadata overrides |
| `lib/schema.js` | Safe JSON-LD serialization |
| `lib/sitemap.js` | CMS sitemap items, redirect exclusions, XML rendering |
| `lib/date.js` | Karachi visible date and three-hour SEO date helpers |
| `lib/redirects.js` | Redirect-source path normalization for sitemaps |
| `lib/robots.js` | CMS robots rules with one official sitemap declaration |
| `lib/utils.js` | Text, dates, excerpts, CMS links, images, authors, categories |

The homepage sitemap `lastmod` uses the three-hour SEO freshness date. Other
content sitemap dates come from CMS `updatedAt` values.

## 8. API Contracts

### `POST /api/revalidate`

Required header:

```text
x-cms-revalidation-secret: CMS_REVALIDATION_SECRET
```

Optional JSON:

```json
{
  "event": "post.updated",
  "resourceType": "post",
  "resourceId": "abc",
  "paths": ["/", "/blog", "/sitemap_index.xml"]
}
```

If no paths are supplied, the route revalidates `/`, `/blog`, and
`/sitemap_index.xml`, then revalidates the `cms` tag. Supplied paths must be
normalized internal paths and are deduplicated and capped at 50.

Redirect records are not changed by this endpoint. A redirect update requires
a new deployment so `next.config.js` can validate and compile it.

### `GET /api/cron/midnight`

Requires:

```text
Authorization: Bearer CRON_SECRET
```

Refreshes homepage/date sitemap paths at midnight Karachi time.

### `GET /api/cron/seo-refresh`

Requires the same cron secret and refreshes the same paths for the three-hour
early SEO date update.

## 9. Environment

Current required runtime variables:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
CMS_SITE_DOMAIN
CMS_REVALIDATION_SECRET
CRON_SECRET
```

Public constants in `lib/constants.js` still include site URL, navigation,
Google IDs, and fallback ad slot constants.

## 10. Verification

Current local verification after the Supabase pull:

- `npm.cmd run test`: 86 tests passed.
- `npm.cmd run lint`: passed.
- `npm.cmd run build`: passed with live Supabase redirect/content validation.
- Git branch: `master`.
- Current commit: `98b388b Migrate public site from WordPress to Supabase CMS`.
