import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import {
  getHomepageFreshnessSummary,
  HOMEPAGE_FRESHNESS_PATHS,
  isAuthorizedCronRequest,
} from '../lib/homepageFreshness.js'

test('homepage keeps visible Karachi dates separate from five-hour-ahead SEO dates', () => {
  const seoSwitch = new Date('2026-07-16T14:00:00Z') // 19:00 PKT
  assert.deepEqual(getHomepageFreshnessSummary(seoSwitch), {
    visibleKarachiDate: '2026-07-16',
    seoKarachiDate: '2026-07-17',
    timestamp: '2026-07-16T14:00:00.000Z',
  })
})

test('homepage HTML uses the visible date while SEO metadata remains five hours ahead', () => {
  const page = readFileSync('app/page.jsx', 'utf8')

  assert.match(page, /const visibleDateLabel = getKarachiDateLabel\(\)/)
  assert.match(page, /const seoDateLabel = getSeoKarachiDateLabel\(\)/)
  assert.match(page, /formatCmsTemplate\(homeContent\.heroText, visibleDateLabel\)/)
  assert.match(page, /formatCmsTemplate\(home\?\.seo\?\.title, seoDateLabel\)/)
  assert.match(page, /dateModified: getSeoKarachiDayStartISO\(\)/)
})

test('only the homepage sitemap uses the SEO freshness date', () => {
  const sitemap = readFileSync('lib/sitemap.js', 'utf8')

  assert.match(sitemap, /item\.path === '\/' \? getSeoKarachiDayStartISO\(\) : item\.updatedAt/)
})

test('both protected homepage cron routes revalidate the same paths', () => {
  const midnight = readFileSync('app/api/cron/midnight/route.js', 'utf8')
  const seoRefresh = readFileSync('app/api/cron/seo-refresh/route.js', 'utf8')
  const vercel = readFileSync('vercel.json', 'utf8')
  const cronConfiguration = JSON.parse(vercel).crons
  const request = { headers: new Headers({ authorization: 'Bearer correct-secret' }) }

  assert.deepEqual(HOMEPAGE_FRESHNESS_PATHS, ['/', '/sitemap_index.xml', '/page-sitemap.xml'])
  assert.equal(isAuthorizedCronRequest(request, 'correct-secret'), true)
  assert.equal(isAuthorizedCronRequest(request, 'wrong-secret'), false)
  assert.match(midnight, /midnight-visible-date/)
  assert.match(seoRefresh, /seo-date-refresh/)
  assert.match(vercel, /"path": "\/api\/cron\/seo-refresh"/)
  assert.match(vercel, /"path": "\/api\/cron\/midnight"/)
  assert.deepEqual(cronConfiguration, [
    { path: '/api/cron/seo-refresh', schedule: '0 14 * * *' },
    { path: '/api/cron/midnight', schedule: '0 19 * * *' },
  ])
})

test('from 19:00 PKT the main heading shows the SEO date with a midnight notice', async () => {
  const { applyEarlySeoDateHeading } = await import('../lib/homeContent.js')
  const html =
    '<h1 id="x"><strong>Telenor Quiz Today 16 December 2026 - Latest</strong></h1>' +
    '<p>Intro</p><h2>Today Telenor Answer 16 December 2026</h2>'

  const early = applyEarlySeoDateHeading(html, {
    visibleDateLabel: '16 December 2026',
    seoDateLabel: '17 December 2026',
  })
  assert.match(early, /^<h1 id="x"><strong>Telenor Quiz Today 17 December 2026 - Latest<\/strong><\/h1>/)
  assert.match(
    early,
    /<\/h1><p class="homepage-date-notice"><strong>17 December 2026 answers will be updated at 12:00 AM \(Pakistan time\)\.<\/strong><\/p><p>Intro<\/p>/
  )
  // Only the main heading changes; the quiz section keeps today's date.
  assert.match(early, /<h2>Today Telenor Answer 16 December 2026<\/h2>$/)
  assert.doesNotMatch(early, /answers below are for/i)

  // Same day (00:00–19:00 PKT): nothing changes, no notice.
  assert.equal(
    applyEarlySeoDateHeading(html, {
      visibleDateLabel: '16 December 2026',
      seoDateLabel: '16 December 2026',
    }),
    html
  )
})

test('homepage applies the early heading only to content before the quiz', () => {
  const page = readFileSync('app/page.jsx', 'utf8')

  assert.match(
    page,
    /prepareHomeContent\(\s*applyEarlySeoDateHeading\(beforeHtml, \{ visibleDateLabel, seoDateLabel \}\),/
  )
  assert.match(page, /const quizHeadingContent = prepareHomeContent\(quizHeadingHtml, usedAnchorIds\)/)
})
