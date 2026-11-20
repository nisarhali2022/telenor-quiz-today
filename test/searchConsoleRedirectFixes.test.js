import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('terms of service forces index,follow ahead of CMS robots metadata', () => {
  const termsRoute = read('app/terms-of-service/page.jsx')
  const legalPage = read('components/legal/LegalPage.jsx')
  const sitemap = read('lib/sitemap.js')

  assert.match(termsRoute, /robots: \{ index: true, follow: true \}/)
  assert.match(
    legalPage,
    /robots: robotsOverride \|\| cmsMetadata\.robots \|\| \{ index: true, follow: true \}/
  )
  assert.doesNotMatch(
    sitemap,
    /NON_INDEXABLE_PAGE_PATHS[\s\S]*?'\/terms-of-service'/
  )
})

test('legacy author slug permanently redirects to the current author archive', () => {
  const legacyAuthorRoute = read('app/author/m-shabbar/page.jsx')
  const currentAuthorRoute = read('app/author/[slug]/page.jsx')

  assert.match(legacyAuthorRoute, /permanentRedirect\('\/author\/muhammad-shabbar'\)/)
  assert.match(currentAuthorRoute, /getAuthorBySlug\(slug\)/)
  assert.match(currentAuthorRoute, /<PostGrid[\s\S]*?posts=\{archive\.posts\}/)
})

test('deleted Search Console article URLs remain genuine not-found routes', () => {
  const postRoute = read('app/[slug]/[post_slug]/page.jsx')
  const nextConfig = read('next.config.js')
  const staticRedirects = read('lib/staticRedirects.cjs')
  const deletedSlugs = [
    'create-viral-ai-food-videos-on-tiktok-instagram-today',
    'new-zealand-vs-pakistan-live-score-21-feb-2026-ball-by-ball-update-icc-t20-world-cup',
  ]

  assert.match(postRoute, /if \(!post\) notFound\(\)/)
  for (const slug of deletedSlugs) {
    assert.doesNotMatch(nextConfig, new RegExp(slug))
    assert.doesNotMatch(staticRedirects, new RegExp(slug))
  }
})

test('old WordPress URLs reported as 404 in Search Console redirect to their replacements', () => {
  const config = readFileSync('next.config.js', 'utf8')

  assert.match(config, /source: '\/category\/:slug\/page\/:page\(\\\\d\+\)', destination: '\/:slug\?page=:page'/)
  assert.match(config, /source: '\/category\/:slug', destination: '\/:slug'/)
  assert.match(config, /source: '\/:section\/page\/:page\(\\\\d\+\)', destination: '\/:section\?page=:page'/)
  assert.match(config, /source: '\/author\/nisarhaligmail-com', destination: '\/author\/muhammad-shabbar'/)
  assert.match(config, /source: '\/uncategorized\/daily-quiz', destination: '\/'/)
  // CMS redirects come first so an editor's redirect always wins.
  assert.match(config, /return \[\.\.\.\(await getCmsBuildRedirects\(\)\), \.\.\.LEGACY_URL_REDIRECTS\]/)
})
