import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('homepage metadata reads CMS template content', () => {
  const source = readFileSync('app/page.jsx', 'utf8')
  assert.match(source, /getHomeTemplate/)
  assert.match(source, /formatCmsTemplate/)
})

test('the homepage renders the daily quiz and six Latest News cards', () => {
  const source = readFileSync('app/page.jsx', 'utf8')
  assert.match(source, /<QuizAnswerCards questions=\{quiz\?\.questions \|\| \[\]\} \/>/)
  assert.match(source, /getLatestPostCards\(30\)/)
  assert.match(source, /<LatestNewsGrid[\s\S]*limit=\{6\}/)
  assert.doesNotMatch(source, /useLegacyHomeFallback/)
})

test('the CMS rich-text field includes a linked table of contents before the quiz heading', () => {
  const source = readFileSync('app/page.jsx', 'utf8')
  assert.match(source, /const homeHtml = formatCmsTemplate\(homeContent\.heroText, visibleDateLabel\)/)
  assert.match(source, /const normalizedHomeHtml = normalizeCmsContentLinks\(homeHtml\)/)
  assert.match(source, /splitHomeContentAtQuizHeading\(normalizedHomeHtml\)/)
  assert.match(source, /prepareHomeContent\(beforeHtml, usedAnchorIds\)/)
  assert.match(source, /<TableOfContents toc=\{toc\} \/>/)
  assert.match(source, /dangerouslySetInnerHTML=\{\{ __html: quizHeadingContent\.html \}\}/)
  assert.match(source, /splitContentForAds\(afterContent\.html/)
  assert.match(source, /dangerouslySetInnerHTML=\{\{ __html: chunk \}\}/)
})

test('homepage SEO and JSON-LD use the same CMS canonical and date-aware content', () => {
  const source = readFileSync('app/page.jsx', 'utf8')

  assert.match(source, /canonicalUrl: cmsMetadata\.canonicalUrl/)
  assert.match(source, /const homeCanonical = resolveCanonicalUrl\(homeCmsMetadata\.canonicalUrl, '\/'\)/)
  assert.match(source, /url: homeCanonical/)
})

test('post Article JSON-LD resolves the same optional CMS canonical URL as metadata', () => {
  const source = readFileSync('app/[slug]/[post_slug]/page.jsx', 'utf8')

  assert.match(source, /const canonicalPostUrl = resolveCanonicalUrl\(/)
  assert.match(source, /'@id': `\$\{canonicalPostUrl\}#article`/)
  assert.match(source, /mainEntityOfPage: \{ '@type': 'WebPage', '@id': canonicalPostUrl \}/)
})
