import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('AdSense uses one global library script', () => {
  const layout = read('app/layout.jsx')

  assert.equal(
    (layout.match(/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g) || [])
      .length,
    1
  )
  for (const component of [
    'components/ads/AdBanner.jsx',
    'components/ads/AdInFeed.jsx',
    'components/ads/AdInArticle.jsx',
    'components/ads/AdMultiplex.jsx',
  ]) {
    assert.doesNotMatch(read(component), /pagead2\.googlesyndication\.com/)
  }
})

test('each manual ad format emits its required AdSense attributes', () => {
  const constants = read('lib/constants.js')
  const unit = read('components/ads/AdSenseUnit.jsx')
  const banner = read('components/ads/AdBanner.jsx')
  const inFeed = read('components/ads/AdInFeed.jsx')
  const inArticle = read('components/ads/AdInArticle.jsx')
  const multiplex = read('components/ads/AdMultiplex.jsx')

  assert.match(constants, /DISPLAY:\s*'4404658448'/)
  assert.match(constants, /IN_FEED:\s*'2662030738'/)
  assert.match(constants, /IN_ARTICLE:\s*'4213795873'/)
  assert.match(constants, /MULTIPLEX:\s*'1587632539'/)
  assert.match(unit, /data-ad-layout=\{layout\}/)
  assert.match(unit, /data-ad-layout-key=\{layoutKey\}/)
  assert.match(unit, /data-full-width-responsive=\{fullWidthResponsive/)
  assert.match(banner, /format="auto"/)
  assert.match(banner, /fullWidthResponsive/)
  assert.match(inFeed, /format="fluid"/)
  assert.match(inFeed, /layoutKey="-7j\+et-x-1e\+6a"/)
  assert.match(inArticle, /layout="in-article"/)
  assert.match(inArticle, /textAlign: 'center'/)
  assert.match(multiplex, /format="autorelaxed"/)
})

test('manual ad wrappers honor CMS settings and collapse unfilled units', () => {
  for (const component of [
    'components/ads/AdBanner.jsx',
    'components/ads/AdInFeed.jsx',
    'components/ads/AdInArticle.jsx',
    'components/ads/AdMultiplex.jsx',
  ]) {
    const source = read(component)
    assert.match(source, /useAdSenseSettings/)
    assert.match(source, /enabled === true/)
    assert.match(source, /if \(!isConfigured\) return null/)
  }

  assert.match(read('components/ads/LazyAdSenseUnit.jsx'), /rootMargin = '300px 0px'/)
  assert.match(read('components/ads/AdBanner.jsx'), /eager = position === 'top'/)
  assert.match(read('components/ads/AdInFeed.jsx'), /data-collapse-unfilled="true"/)
  assert.match(read('components/ads/AdMultiplex.jsx'), /data-collapse-unfilled="true"/)
})

test('homepage and archive routes use balanced placements', () => {
  const home = read('app/page.jsx')
  const blog = read('app/blog/page.jsx')
  const category = read('app/[slug]/page.jsx')
  const author = read('app/author/[slug]/page.jsx')
  const postGrid = read('components/posts/PostGrid.jsx')
  const categoryLayout = read('components/posts/CategoryArchiveLayout.jsx')

  assert.ok(home.indexOf('<QuizAnswerCards') < home.indexOf('<AdBanner position="mid"'))
  assert.ok(home.indexOf('<AdBanner position="mid"') < home.indexOf('<LatestNewsGrid'))
  assert.equal((home.match(/<AdBanner\b/g) || []).length, 1)
  assert.match(blog, /<AdBanner position="top"/)
  assert.match(blog, /inFeedAd=\{<AdInFeed/)
  assert.match(category, /<AdBanner position="top"/)
  assert.match(category, /inFeedAd=/)
  assert.match(author, /inFeedAd=/)
  assert.match(postGrid, /posts\.length >= 5 && index === 3/)
  assert.match(categoryLayout, /currentPage === 1 && feedPosts\.length > 0/)
  assert.match(categoryLayout, /currentPage > 1/)
  assert.match(categoryLayout, /feedPosts\.length >= 5/)
})

test('article routes use conditional in-article and end multiplex placements', () => {
  const article = read('app/[slug]/[post_slug]/page.jsx')

  assert.match(article, /afterParagraph: 3/)
  assert.match(article, /minParagraphs: 4/)
  assert.match(article, /adInsertion\.inserted \? <AdInArticle \/>/)
  assert.ok(article.indexOf('<AdMultiplex') > article.indexOf('Related Posts'))
  assert.equal((article.match(/<AdInArticle\b/g) || []).length, 1)
  assert.equal((article.match(/<AdMultiplex\b/g) || []).length, 1)
  assert.doesNotMatch(article, /AdBanner|after-content/)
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
      /AdBanner|AdInFeed|AdInArticle|AdMultiplex/,
      path
    )
  }
})
