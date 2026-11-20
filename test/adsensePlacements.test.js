import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { splitContentForAds } from '../lib/utils.js'
import { pickBannerSize } from '../lib/adSizes.js'

function read(path) {
  return readFileSync(path, 'utf8')
}

const AD_COMPONENTS = [
  'components/ads/AdBanner.jsx',
  'components/ads/AdImage.jsx',
  'components/ads/AdInFeed.jsx',
  'components/ads/AdInArticle.jsx',
  'components/ads/AdMultiplex.jsx',
  'components/ads/SideRailAds.jsx',
]

test('AdSense uses one global library script', () => {
  const layout = read('app/layout.jsx')

  assert.equal(
    (layout.match(/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g) || [])
      .length,
    1
  )
  for (const component of AD_COMPONENTS) {
    assert.doesNotMatch(read(component), /pagead2\.googlesyndication\.com/)
  }
})

test('each manual ad format emits its required AdSense attributes', () => {
  const constants = read('lib/constants.js')
  const unit = read('components/ads/AdSenseUnit.jsx')
  const banner = read('components/ads/AdBanner.jsx')
  const image = read('components/ads/AdImage.jsx')
  const multiplex = read('components/ads/AdMultiplex.jsx')

  assert.match(constants, /DISPLAY:\s*'4404658448'/)
  assert.match(constants, /MULTIPLEX:\s*'9344075264'/)
  assert.match(unit, /data-ad-format=\{format \|\| undefined\}/)
  assert.match(unit, /data-ad-layout=\{layout\}/)
  assert.match(unit, /data-full-width-responsive=\{fullWidthResponsive/)
  // Banners are fixed-size image units now; responsive/full-width units let
  // Google stretch the box on phones and caused layout shift.
  assert.match(banner, /<AdImage\b/)
  assert.doesNotMatch(banner, /fullWidthResponsive|format=/)
  // Image ads are fixed-size display units: no data-ad-format, explicit size.
  assert.match(image, /slot = AD_SLOTS\.DISPLAY/)
  assert.match(image, /format=\{null\}/)
  assert.match(image, /width: `\$\{width\}px`, height: `\$\{height\}px`/)
  assert.match(image, /Advertisement/)
  assert.match(multiplex, /format="autorelaxed"/)
})

test('text-style in-article and in-feed units are replaced by image ads', () => {
  for (const component of [
    'components/ads/AdInArticle.jsx',
    'components/ads/AdInFeed.jsx',
  ]) {
    const source = read(component)
    assert.match(source, /<AdImage\b/, component)
    assert.doesNotMatch(source, /format="fluid"|in-article|layoutKey/, component)
  }
})

test('manual ad wrappers honor CMS settings and reserve their space', () => {
  for (const component of [
    'components/ads/AdBanner.jsx',
    'components/ads/AdImage.jsx',
    'components/ads/AdMultiplex.jsx',
  ]) {
    const source = read(component)
    assert.match(source, /useAdSenseSettings/)
    assert.match(source, /enabled === true/)
    assert.match(source, /if \(!isConfigured\) return null/)
  }

  assert.match(read('components/ads/LazyAdSenseUnit.jsx'), /rootMargin = '300px 0px'/)
  assert.match(read('components/ads/AdBanner.jsx'), /eager = position === 'top'/)
  assert.match(read('components/ads/AdImage.jsx'), /minHeight: `\$\{height\}px`/)
  assert.match(read('components/ads/AdMultiplex.jsx'), /min-h-\[300px\]/)
  assert.match(read('components/ads/AdBanner.jsx'), /horizontal: 'min-h-\[121px\]'/)
  assert.match(read('components/ads/AdBanner.jsx'), /responsive: 'min-h-\[271px\] md:min-h-\[111px\]'/)
})

test('banners pick a fixed size that fits the available width', () => {
  assert.match(read('components/ads/AdBanner.jsx'), /pickBannerSize\(containerRef\.current\.clientWidth, variant\)/)

  assert.deepEqual(pickBannerSize(343, 'horizontal'), { width: 320, height: 100 })
  // Narrow space: the smaller 300x50 banner. If even that is wider than the
  // space, AdImage shows the promo instead of a cropped Google ad.
  assert.deepEqual(pickBannerSize(310, 'horizontal'), { width: 300, height: 50 })
  assert.match(read('components/ads/AdImage.jsx'), /const useHouseAd = showHouseAd \|\| \(measured && !fits\)/)
  assert.deepEqual(pickBannerSize(343, 'responsive'), { width: 300, height: 250 })
  assert.deepEqual(pickBannerSize(700, 'horizontal'), { width: 468, height: 60 })
  assert.deepEqual(pickBannerSize(1216, 'responsive'), { width: 728, height: 90 })
})

test('empty or blocked ad spots show a house promo instead of a blank box', () => {
  const unit = read('components/ads/AdSenseUnit.jsx')
  const house = read('components/ads/HouseAd.jsx')

  assert.match(unit, /dataset\.adStatus === 'unfilled'/)
  assert.match(unit, /report\('blocked'\)/)
  for (const component of ['components/ads/AdImage.jsx', 'components/ads/AdMultiplex.jsx']) {
    const source = read(component)
    assert.match(source, /onUnfilled=\{\(\) => setShowHouseAd\(true\)\}/, component)
    assert.match(source, /<HouseAd\b/, component)
  }
  // Internal links only, never made to look like a Google ad.
  assert.doesNotMatch(house, /adsbygoogle|https?:\/\//)
})

test('side rails only render on wide screens', () => {
  const rails = read('components/ads/SideRailAds.jsx')

  assert.match(rails, /className=\{`fixed top-28 z-10 hidden \$\{visibleClass\}`\}/)
  // Homepage (700px column): 160x600 on 1100-1359px, 300x600 from 1360px.
  assert.match(rails, /width: 160, offset: 'calc\(50% - 350px - 180px\)', visibleClass: 'min-\[1100px\]:block min-\[1360px\]:hidden'/)
  assert.match(rails, /width: 300, offset: 'calc\(50% - 350px - 320px\)', visibleClass: 'min-\[1360px\]:block'/)
  // Other pages (1280px column): 160x600 on 1660-1939px, 300x600 from 1940px.
  assert.match(rails, /visibleClass: 'min-\[1660px\]:block min-\[1940px\]:hidden'/)
  assert.match(rails, /visibleClass: 'min-\[1940px\]:block'/)
  assert.match(rails, /height=\{600\}/)
})

test('CSS is inlined into the HTML to avoid a render-blocking request', () => {
  assert.match(read('next.config.js'), /experimental: \{[\s\S]*inlineCss: true/)
})

test('homepage keeps ads in the top part only (down to the banner below the quiz)', () => {
  const home = read('app/page.jsx')
  const quiz = read('components/home/QuizAnswerCards.jsx')

  assert.ok(home.indexOf('<AdBanner position="top"') < home.indexOf('<QuizAnswerCards'))
  assert.ok(home.indexOf('<QuizAnswerCards') < home.indexOf('<AdBanner position="mid"'))
  assert.ok(home.indexOf('<AdBanner position="mid"') < home.indexOf('<LatestNewsGrid'))
  assert.equal((home.match(/<AdBanner\b/g) || []).length, 2)
  // Latest News and the long CMS text below it carry no ads.
  assert.doesNotMatch(home, /AdInArticle|splitContentForAds|position="bottom"/)
  assert.match(home, /<SideRailAds placementKey="home" narrow \/>/)

  assert.ok(home.indexOf('<AdImage className="my-5" placementKey="home-above-toc"') < home.indexOf('<TableOfContents'))
  assert.match(quiz, /return index % 2 === 0 && index < total - 1/)
  assert.match(quiz, /hasAdAfterQuestion\(i, questions\.length\)/)
})

test('archive routes keep in-feed ads and add bottom banners and rails', () => {
  const blog = read('app/blog/page.jsx')
  const category = read('app/[slug]/page.jsx')
  const author = read('app/author/[slug]/page.jsx')
  const postGrid = read('components/posts/PostGrid.jsx')
  const categoryLayout = read('components/posts/CategoryArchiveLayout.jsx')

  for (const source of [blog, category, author]) {
    assert.match(source, /<AdBanner position="top"/)
    assert.match(source, /<AdBanner position="bottom" variant="horizontal" \/>/)
    assert.match(source, /<SideRailAds\b/)
    assert.match(source, /inFeedAd=/)
  }
  assert.match(postGrid, /posts\.length >= 5 && index === 3/)
  assert.match(categoryLayout, /currentPage === 1 && feedPosts\.length > 0/)
  assert.match(categoryLayout, /currentPage > 1/)
  assert.match(categoryLayout, /feedPosts\.length >= 5/)
})

test('article routes place image ads every 3 paragraphs and keep the end multiplex', () => {
  const article = read('app/[slug]/[post_slug]/page.jsx')

  assert.match(article, /splitContentForAds\(modifiedHtml, \{ every: 3, max: 4 \}\)/)
  assert.match(article, /index > 0 \? \(\s*<AdInArticle/)
  assert.ok(article.indexOf('<AdBanner position="top"') < article.indexOf('<Breadcrumbs'))
  assert.ok(article.indexOf('<AdMultiplex') > article.indexOf('Related Posts'))
  assert.ok(article.indexOf('<AdBanner position="bottom"') > article.indexOf('<AdMultiplex'))
  assert.equal((article.match(/<AdMultiplex\b/g) || []).length, 1)
  assert.match(article, /<SideRailAds\b/)
})

test('search, sidebar, and trust pages remain free of manual units', () => {
  for (const path of [
    'app/search/page.jsx',
    'components/layout/Sidebar.jsx',
    'components/legal/LegalPage.jsx',
    'app/contact-us/page.jsx',
  ]) {
    assert.doesNotMatch(
      read(path),
      /AdBanner|AdImage|AdInFeed|AdInArticle|AdMultiplex|SideRailAds/,
      path
    )
  }
})

test('splitContentForAds cuts after every 3rd top-level paragraph, max 4', () => {
  const paragraphs = (count) =>
    Array.from({ length: count }, (_, i) => `<p>Paragraph ${i + 1}</p>`).join('')

  assert.equal(splitContentForAds(paragraphs(3)).length, 1)
  assert.equal(splitContentForAds(paragraphs(4)).length, 2)

  const chunks = splitContentForAds(paragraphs(7))
  assert.equal(chunks.length, 3)
  assert.equal(chunks[0], '<p>Paragraph 1</p><p>Paragraph 2</p><p>Paragraph 3</p>')
  assert.equal(chunks.join(''), paragraphs(7))

  assert.equal(splitContentForAds(paragraphs(40)).length, 5)
})

test('splitContentForAds ignores nested and empty paragraphs', () => {
  const html =
    '<p>One</p><ul><li><p>Nested</p></li></ul><p> </p><p>Two</p>' +
    '<details><summary>Q</summary><p>Inside</p></details><p>Three</p><p>Four</p>'
  const chunks = splitContentForAds(html)

  assert.equal(chunks.length, 2)
  assert.ok(chunks[0].endsWith('<p>Three</p>'))
  assert.equal(chunks.join(''), html)
  assert.deepEqual(splitContentForAds(''), [''])
})
