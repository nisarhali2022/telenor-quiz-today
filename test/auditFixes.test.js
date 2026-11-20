import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('special CMS pages strip body h1 blocks before rendering content', () => {
  const about = read('app/about-us/page.jsx')
  const legalPage = read('components/legal/LegalPage.jsx')

  assert.match(about, /removeContentH1Blocks/)
  assert.match(legalPage, /removeContentH1Blocks/)
})

test('contact page uses a stable descriptive meta description', () => {
  const contact = read('app/contact-us/page.jsx')

  assert.match(contact, /questions, corrections, feedback, and support/)
  assert.doesNotMatch(contact, /truncateText\(page\.excerpt/)
})

test('sidebar offset matches fixed header spacing and old search block is removed', () => {
  const sidebar = read('components/layout/Sidebar.jsx')

  assert.match(sidebar, /lg:top-28/)
  assert.doesNotMatch(sidebar, /SearchWidget/)
})

test('dead footer and sidebar search files are removed', () => {
  assert.equal(existsSync('components/layout/FooterRecentPosts.jsx'), false)
  assert.equal(existsSync('components/widgets/SearchWidget.jsx'), false)
  assert.equal(existsSync('hooks/useSearch.js'), false)
})

test('ad slots are static literal values', () => {
  const constants = read('lib/constants.js')

  assert.doesNotMatch(constants, /NEXT_PUBLIC_AD_SLOT_/)
  assert.doesNotMatch(constants, /process\.env\[['"]NEXT_PUBLIC_AD_SLOT_/)
  assert.match(constants, /DISPLAY:\s*'4404658448'/)
  assert.match(constants, /IN_FEED:\s*'2662030738'/)
  assert.match(constants, /IN_ARTICLE:\s*'4213795873'/)
  assert.match(constants, /MULTIPLEX:\s*'9344075264'/)
})

test('adsense is controlled centrally by public CMS settings', () => {
  const layout = read('app/layout.jsx')
  const adBanner = read('components/ads/AdBanner.jsx')
  const adInArticle = read('components/ads/AdInArticle.jsx')

  assert.match(layout, /getSiteSettings/)
  assert.match(layout, /adsense\.enabled === true/)
  assert.match(adBanner, /useAdSenseSettings/)
  assert.match(read('components/ads/AdImage.jsx'), /useAdSenseSettings/)
  assert.match(adInArticle, /import AdImage from '\.\/AdImage'/)
  assert.match(adBanner, /^'use client'/)
  assert.match(adInArticle, /^'use client'/)
})

test('ad spots keep their reserved space when AdSense has no ad', () => {
  const adSenseUnit = read('components/ads/AdSenseUnit.jsx')
  const globals = read('styles/globals.css')

  // Unfilled spots are filled with a house promo, never collapsed or hidden.
  assert.doesNotMatch(adSenseUnit, /collapseUnfilled/)
  assert.doesNotMatch(globals, /data-ad-status="unfilled"|data-ad-container-status/)
  for (const component of [
    'components/ads/AdBanner.jsx',
    'components/ads/AdImage.jsx',
    'components/ads/AdMultiplex.jsx',
  ]) {
    const source = read(component)
    assert.doesNotMatch(source, /data-collapse-unfilled/, component)
    // aria-label on a plain div is flagged by Lighthouse (prohibited ARIA).
    assert.doesNotMatch(source, /aria-label=/, component)
  }
})

test('next image config allows all image quality values used by components', () => {
  const config = read('next.config.js')
  const latestNewsGrid = read('components/home/LatestNewsGrid.jsx')
  const postCard = read('components/posts/PostCard.jsx')
  const featuredImage = read('components/posts/FeaturedImage.jsx')

  assert.match(config, /qualities:\s*\[60,\s*70,\s*75\]/)
  assert.match(latestNewsGrid, /quality=\{60\}/)
  assert.match(postCard, /quality=\{60\}/)
  assert.match(featuredImage, /quality = 70/)
})

test('CMS media images use Supabase transformations without Vercel image proxying', () => {
  const latestNewsGrid = read('components/home/LatestNewsGrid.jsx')
  const featuredImage = read('components/posts/FeaturedImage.jsx')
  const recentPosts = read('components/widgets/RecentPosts.jsx')
  const supabaseImage = read('components/ui/SupabaseImage.jsx')
  const utils = read('lib/utils.js')
  const loader = read('lib/supabaseImage.js')

  assert.match(utils, /export function isCmsMediaUrl/)
  assert.match(utils, /hostname\.endsWith\('\.supabase\.co'\)/)
  assert.match(utils, /\/storage\/v1\/object\/public\/cms-media\//)
  assert.match(loader, /\/storage\/v1\/render\/image\/public\/cms-media\//)
  assert.match(supabaseImage, /getSupabaseImageSrcSet/)
  assert.match(supabaseImage, /supabaseImageLoader/)
  assert.match(latestNewsGrid, /<SupabaseImage/)
  assert.match(featuredImage, /<SupabaseImage/)
  assert.match(recentPosts, /<SupabaseImage/)
  assert.doesNotMatch(latestNewsGrid, /unoptimized=/)
  assert.doesNotMatch(featuredImage, /unoptimized=/)
  assert.doesNotMatch(recentPosts, /unoptimized=/)
})

test('adsense script uses native script tag to avoid Next data-nscript warning', () => {
  const layout = read('app/layout.jsx')

  assert.match(layout, /<script\s+[\s\S]*pagead2\.googlesyndication\.com/)
  assert.doesNotMatch(
    layout,
    /<Script\b[^>]*pagead2\.googlesyndication\.com[^>]*>/
  )
})
