# Core Web Vitals Optimization Tracker

Created: 2026-07-24

Site: `https://telenorquiztoday.com.pk`

Repository: `D:\telenor\telenor-quiz`

## Purpose

This tracker records Core Web Vitals optimization work for Telenor Quiz Today.
It is based on this repository's current Next.js, Supabase CMS, Vercel, image,
and caching implementation.

Results and completion statuses from other websites must not be copied into
this file. A task is complete only after it has been implemented, verified,
deployed, measured on the production domain, and reviewed for regressions.

## Working Agreement

The site owner approved one bundled local implementation and one deployment
for Tasks 6, 1, 2, 3, and 8. Production results therefore measure the combined
release and cannot be reliably attributed to individual tasks.

Status values:

```text
Planned
Approved
In Progress
Implemented Locally
Deployed
Monitoring
Complete
Blocked
```

## Current Architecture

| Area | Current implementation |
| --- | --- |
| Framework | Next.js 15 App Router |
| UI runtime | React 19 |
| CMS | Supabase REST RPC through `lib/cms/index.js` |
| Hosting | Vercel |
| CMS caching | Next.js fetch cache, 300-second revalidation, and CMS cache tags |
| Page caching | Route-level revalidation, including one-hour homepage revalidation |
| Homepage layout | Centered max-w-7xl article/sidebar grid; 320px desktop sidebar, stacked below article on smaller screens |
| CMS media | Direct public Supabase Storage URLs |
| Image safety | Remote CMS images bypass Vercel `/_next/image` to avoid previous 402 responses |
| Revalidation | Signed CMS webhook plus protected scheduled refresh routes |

### Homepage sidebar restoration - 2026-08-28

The earlier sidebar-free 900px layout is superseded. The homepage again mounts
the shared Sidebar inside Suspense with its existing loading spinner. The
centered `max-w-7xl` grid uses a flexible article, 320px sidebar, and 32px gap at
`lg`; smaller screens stack the sidebar below the article. Responsive gutters
remain 16px/24px/32px at mobile/`sm`/`lg`. Cached post/category reads, five Recent
Posts, five server-selected Popular Posts, and Categories return to the homepage.
Latest News was restored separately on 2026-08-30; CMS content, quiz, TOC,
deferred content, SEO, ads, analytics, and other routes remain unchanged. The
sidebar restoration verification passed: 104 tests, lint, production build, and
`git diff --check`. Browser checks at 1440px, 768px, and 375px confirmed desktop
columns, mobile/tablet stacking, and no horizontal overflow. Representative
links from all three widgets worked, and the tested TOC target remained below
the fixed header. Status: `Implemented Locally`. Deployment and production CWV
review remain pending; the baseline below is historical, not a measurement of
this restoration.

### Homepage Latest News restoration - 2026-08-30

The homepage again requests up to 30 newest-first post candidates. A one-hour
CMS-tagged server selector keeps the two newest posts fixed and chooses four
unique older posts. The six-card magazine layout uses one large lead card, two
stacked cards, and three lower cards on desktop, with a single-column mobile
layout. The section is rendered after the quiz and before deferred CMS content;
its heading and anchor are present once in the TOC. The stale CMS-authored
Latest News heading and CTA remain suppressed. Status: `Implemented Locally`.
Production Core Web Vitals and bandwidth impact remain unmeasured.

## Production Baseline

The latest documented mobile PageSpeed run was recorded on 2026-07-20.

| Metric | Current result | Target | Status |
| --- | ---: | ---: | --- |
| Performance | 83 | 90+ | Needs improvement |
| FCP | 1.0s | <= 1.8s | Meets target |
| LCP | 3.2s | <= 2.5s | Fails target |
| TBT | 400ms | <= 200ms | Needs improvement |
| INP | 189ms | <= 200ms | Meets target |
| CLS | 0.04 | <= 0.1 | Meets target |
| TTFB | 1.2s | <= 0.8s | Needs improvement |

SEO, accessibility, and best-practices scores were documented as 100. LCP is
the primary failing Core Web Vitals metric. A new baseline must be recorded if
the production deployment changes before Task 6 begins.

## Locked Decisions

- Preserve all server-rendered homepage content and heading hierarchy.
- Preserve quiz data, quiz fallback behavior, CMS ownership, and signed
  revalidation.
- Preserve metadata, schema, canonicals, robots rules, and XML sitemap output.
- Keep the existing non-www production domain.
- Do not route Supabase CMS images through Vercel `/_next/image`.
- Keep original CMS media URLs for metadata, schema, and image sitemaps.
- Do not hide, shorten, or delete useful homepage content for a lab score.
- AdSense strategy and analytics behavior are outside the retained tasks in
  this tracker.

## Execution Order

1. Task 6: Add Responsive Supabase Image Variants.
2. Task 1: Defer Below-the-Fold Rendering.
3. Task 2: Convert TOC to Native Disclosure.
4. Task 3: Move Sidebar Popular Posts Selection to Server Cache.
5. Task 8: Reduce Homepage DOM and Style Cost.

The excluded tasks from the source tracker are intentionally not reproduced in
this project-specific tracker.

## Task 1: Defer Below-the-Fold Rendering

Status: `Implemented Locally`

Priority: `High`

### Current Evidence

- `styles/globals.css` already defines `.render-deferred` with
  `content-visibility: auto`.
- The current homepage's CMS-authored content after the quiz is rendered by
  `app/page.jsx` without that class.
- Older `QuizInfoSections` code is not the current source of the CMS homepage
  body and must not be used as evidence that this task is complete.
- The sidebar already uses deferred rendering independently.

### Required Changes

- Apply deferred rendering to the actual CMS content rendered after the quiz.
- Keep the content in server-rendered HTML. Do not lazy-fetch or remove it.
- Preserve all heading IDs, TOC links, fixed-header offsets, and direct URL
  fragments.
- Keep ad containers outside content wrappers when their viewport loading must
  remain independent.
- Use an intrinsic-size estimate that prevents large jumps while lower content
  becomes visible.

### Expected Impact

- Reduce initial style and layout work on the long homepage.
- Improve mobile TBT and interaction readiness.
- Leave SEO content, quiz behavior, and visible wording unchanged.

### Acceptance Criteria

- Lower homepage content remains present in page source.
- TOC links reveal and scroll to every deferred heading correctly.
- Scrolling produces no obvious layout jump.
- Homepage quiz, sidebar, ads, metadata, and schema are unchanged.
- Automated checks and production measurement pass.

### Implementation Record

```text
Status: Implemented Locally
Approval date: 2026-07-24
Implementation date: 2026-07-24
Files changed: app/page.jsx, test/coreWebVitalsTasks.test.js
Tests added: Deferred post-news CMS content placement
Test result: 93/93 tests passed; lint passed; production build passed
Deployment date:
Before Lighthouse metrics: Performance 83; FCP 1.0s; LCP 3.2s; TBT 400ms;
  INP 189ms; CLS 0.04; TTFB 1.2s
After Lighthouse metrics:
Observed regressions: None in local automated verification
Final status: Implemented Locally; deployment measurement pending
Notes: Included in one bundled release, so its production impact cannot be
  isolated from Tasks 2, 3, 6, and 8.
```

## Task 2: Convert TOC to Native Disclosure

Status: `Implemented Locally`

Priority: `Medium`

### Current Evidence

- `components/posts/TableOfContents.jsx` is a Client Component.
- It uses `useState`, an `onClick` handler, and conditional rendering for the
  expanded list.
- The TOC therefore requires client JavaScript and hydration for behavior that
  browsers support natively.

### Required Changes

- Replace the stateful button implementation with semantic `<details>` and
  `<summary>`.
- Preserve the current collapsed default and the `defaultExpanded` option.
- Preserve the full TOC list, hierarchy indentation, clean anchor IDs,
  accessibility labels, and fixed-header anchor offsets.
- Keep "Table of Contents" as non-heading text.
- Remove the client directive and React state from the TOC component.

### Expected Impact

- Remove a small client hydration cost.
- Improve keyboard and assistive-technology behavior through native
  disclosure semantics.
- Provide a small TBT and INP improvement without changing content.

### Acceptance Criteria

- The TOC works before client JavaScript executes.
- Mouse, touch, keyboard, and screen-reader disclosure behavior remains valid.
- Every anchor points to an existing page heading.
- The default collapsed state and optional expanded state both work.
- Direct hash navigation still stops below the fixed header.

### Implementation Record

```text
Status: Implemented Locally
Approval date: 2026-07-24
Implementation date: 2026-07-24
Files changed: components/posts/TableOfContents.jsx,
  test/coreWebVitalsTasks.test.js
Tests added: Native details/summary and no client state
Test result: 93/93 tests passed; lint passed; production build passed
Deployment date:
Before route JavaScript: Not separately recorded for bundled release
After route JavaScript: Homepage First Load JS 111kB
Before Lighthouse metrics: Performance 83; LCP 3.2s; TBT 400ms
After Lighthouse metrics:
Observed regressions: None in local automated verification
Final status: Implemented Locally; deployment measurement pending
Notes: TOC now renders as native disclosure in the server bundle.
```

## Task 3: Move Sidebar Popular Posts Selection to Server Cache

Status: `Implemented Locally`

Priority: `Medium`

### Current Evidence

- The homepage Latest News grid was restored on 2026-08-30 using a one-hour
  CMS-tagged server cache and no client hydration.
- Popular Posts uses a one-hour CMS-tagged server cache.
- Recent Posts renders the newest five posts on the server.

### Required Changes

- Keep Recent Posts as the newest five posts.
- Select Popular Posts on the server and keep the selection stable until its
  cache regenerates.
- Refresh the server selection through the existing CMS cache tag and signed
  revalidation flow.
- Keep the post widgets free of client-only randomization effects.

### Expected Impact

- Reduce client hydration and first-party JavaScript.
- Prevent sidebar cards from changing immediately after hydration.
- Improve visual stability and make cached responses deterministic.

### Acceptance Criteria

- Recent Posts always contains the newest five posts.
- Popular Posts contains unique server-selected posts.
- Repeated requests during the same cache period return the same selections.
- A CMS revalidation can refresh the cached selections.
- Short post pools render without duplicate or missing-key errors.

### Implementation Record

```text
Status: Implemented Locally
Approval date: 2026-07-24
Implementation date: 2026-07-24
Files changed: lib/cachedPostSelections.js, app/page.jsx,
  components/layout/Sidebar.jsx, Latest News/Recent/Popular components,
  related tests
Tests added: Server-only widgets, tagged caches, fixed newest posts, unique
  rotating selections, and short pools
Test result: 93/93 tests passed; lint passed; production build passed
Deployment date:
Before route JavaScript: Not separately recorded for bundled release
After route JavaScript: Homepage First Load JS 111kB
Before Lighthouse metrics: Performance 83; LCP 3.2s; TBT 400ms
After Lighthouse metrics:
Observed regressions: None in local automated verification
Final status: Implemented Locally; deployment measurement pending
Notes: The homepage Latest News cache was restored on 2026-08-30. Popular Posts
  retains its one-hour CMS-tagged cache, and Recent Posts remains newest-first.
```

## Task 6: Add Responsive Supabase Image Variants

Status: `Implemented Locally`

Priority: `Highest`

### Current Evidence

- Remote CMS images are loaded directly from Supabase Storage with
  `unoptimized={true}`.
- This avoids the Vercel `/_next/image` endpoint that previously returned
  `402 Payment Required`.
- The CMS adapter currently exposes the original image URL but does not expose
  responsive variants through `media_details.sizes`.
- A public Supabase Image Transformation test reduced one sampled image from
  125.5 KB to 21.4 KB at 320px width.
- The current mobile LCP of 3.2s is above the 2.5s target.

### Required Variants

| Usage | Approximate width | Intended delivery |
| --- | ---: | --- |
| Sidebar thumbnail | 160px | Small responsive thumbnail |
| Desktop card | 400px | Archive and related-post cards |
| Mobile card | 640px | Full-width mobile cards |
| Article featured image | 1200px | Main article/page image |

### Required Changes

- Add a shared Supabase Image Transformation URL builder for public CMS media.
- Use transformed responsive URLs for card, sidebar, and featured-image
  rendering.
- Provide appropriate `srcset` and `sizes` behavior so the browser selects the
  smallest suitable variant.
- Preserve lazy loading for below-the-fold images.
- Keep intrinsic dimensions or aspect-ratio containers to protect CLS.
- Preserve original media URLs for Open Graph, Twitter metadata, JSON-LD, and
  image sitemap entries.
- Keep local logo, favicon, step images, and other local assets on normal
  Next.js image behavior.
- Do not restore Vercel optimization for Supabase CMS images.

### Expected Impact

- Reduce image transfer on the homepage, cards, sidebars, and article pages.
- Improve mobile LCP and image rendering time.
- Avoid Vercel image optimization quota and 402 failures.

### Acceptance Criteria

- CMS card and sidebar requests use Supabase transformation URLs at suitable
  widths.
- Article featured images receive responsive variants without lowering desktop
  quality.
- Metadata, schema, and sitemaps retain original canonical media URLs.
- No CMS image request uses `/_next/image`.
- No CMS image returns a 402 response.
- Images render correctly on mobile, tablet, and desktop without CLS
  regression.

### Implementation Record

```text
Status: Implemented Locally
Approval date: 2026-07-24
Implementation date: 2026-07-24
Files changed: lib/supabaseImage.js, components/ui/SupabaseImage.jsx,
  card/Recent Posts/FeaturedImage components, related tests
Tests added: URL conversion, clamping, responsive source sets, non-CMS safety,
  and component integration
Test result: 93/93 tests passed; lint passed; production build passed
Deployment date:
Sample original transfer size: 125.5 KB historical verified sample
Sample transformed transfer size: 21.4 KB historical sample at 320px
Before Lighthouse metrics: Performance 83; FCP 1.0s; LCP 3.2s; TBT 400ms;
  INP 189ms; CLS 0.04; TTFB 1.2s
After Lighthouse metrics:
Observed regressions: The first Next Image loader approach failed because
  Server Components cannot pass loader functions to Client Components. It was
  replaced with a server-rendered responsive CMS image component.
Final status: Implemented Locally; deployment measurement pending
Notes: Generated homepage output contains direct Supabase render/image/public
  src and srcset URLs. It does not use Vercel /_next/image for CMS media.
```

## Task 8: Reduce Homepage DOM and Style Cost

Status: `Implemented Locally`

Priority: `Low`

### Current Evidence

- The homepage contains some structural wrappers around the page, article,
  CMS content, quiz, and sidebar.
- Some wrappers are required for layout, typography,
  `dangerouslySetInnerHTML`, grid behavior, or deferred rendering.
- Removing content or collapsing sections would introduce SEO, TOC, and mobile
  usability risk disproportionate to the expected gain.

### Required Changes

- Audit the rendered homepage for wrappers with no styling, semantic, layout,
  or component-boundary purpose.
- Remove only wrappers proven to be render-only.
- Preserve CMS content containers required for homepage typography and HTML
  rendering.
- Preserve section boundaries needed by IDs, TOC anchors, ads, the quiz,
  sidebar layout, and deferred rendering.
- Do not hide, collapse, shorten, or delete informational content.

### Expected Impact

- Produce a small reduction in DOM and style calculation work.
- Improve maintainability without changing visible content.

### Acceptance Criteria

- Homepage wording and heading hierarchy remain unchanged.
- The TOC contains the same valid targets.
- Quiz, sidebar, ads, schema, metadata, and responsive layout are
  unchanged.
- No meaningful semantic or styling wrapper is removed.
- A DOM comparison confirms only approved render-only nodes were removed.

### Implementation Record

```text
Status: Implemented Locally
Approval date: 2026-07-24
Implementation date: 2026-07-24
Files changed: app/page.jsx, test/coreWebVitalsTasks.test.js
Tests added: Fragment root and required layout-container preservation
Test result: 93/93 tests passed; lint passed; production build passed
Deployment date:
Before DOM element count: Not recorded
After DOM element count: One render-only homepage root node removed
Before Lighthouse metrics: Performance 83; LCP 3.2s; TBT 400ms
After Lighthouse metrics:
Observed regressions: None in local automated verification
Final status: Implemented Locally; deployment measurement pending
Notes: No content, semantic section, grid, CMS HTML, quiz, news, or sidebar
  wrapper was removed.
```

## Local Verification Standard

Run after every implementation:

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
git diff --check
```

When a task changes CMS data flow or media delivery, also confirm:

- Required environment variables remain documented.
- CMS cache tags and signed revalidation still work.
- Canonical URLs and sitemap output remain on the official domain.
- No WordPress runtime dependency is reintroduced.

## Production Verification Standard

After deployment:

1. Confirm the production deployment completed successfully.
2. Confirm repeat cacheable requests return the expected Vercel cache status.
3. Run three mobile PageSpeed tests and record the middle result.
4. Run one desktop PageSpeed test.
5. Record Performance, FCP, LCP, TBT, INP when available, CLS, TTFB, and Speed
   Index.
6. Test the homepage on a real mobile device.
7. Verify quiz cards, TOC disclosure and anchors, sidebar posts,
   media, navigation, schema, sitemap output, and CMS revalidation.
8. Record any analytics, advertising, SEO, or layout regression.
9. Complete and review the task record before approving the next task.

## Field-Data Review

PageSpeed lab results can change immediately, but Chrome field data uses a
rolling collection window. Review Search Console Core Web Vitals and CrUX data
after enough production traffic has accumulated. Do not mark a field-data
problem fixed solely from one Lighthouse run.

Field targets:

```text
LCP: <= 2.5s
INP: <= 200ms
CLS: <= 0.1
FCP: <= 1.8s
TTFB: <= 0.8s
```

## Shared Result Template

Use this template if a task needs additional measurement detail:

```text
Status:
Approval date:
Implementation date:
Files changed:
Tests added:
Local test result:
Deployment date:
Before production metrics:
After mobile run 1:
After mobile run 2:
After mobile run 3:
Middle mobile result:
After desktop result:
Cache result:
Image transfer impact:
First-party JavaScript impact:
Analytics impact:
Advertising impact:
Observed regressions:
Final status:
Notes:
```
