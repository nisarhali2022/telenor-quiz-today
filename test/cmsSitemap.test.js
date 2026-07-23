import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalizeRobotsTxt } from '../lib/robots.js'

test('sitemap and robots endpoints use CMS content but one fixed public origin', () => {
  const sitemap = readFileSync('lib/sitemap.js', 'utf8')
  const postSitemapRoute = readFileSync('app/post-sitemap.xml/route.js', 'utf8')
  const sitemapIndexRoute = readFileSync('app/sitemap_index.xml/route.js', 'utf8')
  const robotsRoute = readFileSync('app/robots.txt/route.js', 'utf8')

  assert.match(sitemap, /getContentIndex/)
  assert.match(sitemap, /import \{ SITE_CONFIG \} from '\.\/constants'/)
  assert.match(sitemap, /export function getSitemapOrigin\(\)/)
  assert.match(sitemap, /return SITE_CONFIG\.siteUrl/)
  assert.doesNotMatch(sitemap, /getCmsDomain/)
  assert.match(postSitemapRoute, /getSitemapOrigin/)
  assert.doesNotMatch(postSitemapRoute, /SITE_CONFIG/)
  assert.match(sitemapIndexRoute, /SITE_CONFIG\.siteUrl/)
  assert.doesNotMatch(sitemapIndexRoute, /getCmsDomain/)
  assert.match(robotsRoute, /getSiteSettings/)
  assert.match(robotsRoute, /SITE_CONFIG\.siteUrl/)
  assert.doesNotMatch(robotsRoute, /getCmsDomain/)
  const adsTxtRoute = readFileSync('app/ads.txt/route.js', 'utf8')
  assert.match(adsTxtRoute, /adsTxt/)
  assert.match(adsTxtRoute, /adsense\.enabled === true/)
})

test('sitemaps normalize fixed-page aliases and exclude non-indexable CMS paths', () => {
  const sitemap = readFileSync('lib/sitemap.js', 'utf8')

  assert.match(sitemap, /\['\/about', '\/about-us'\]/)
  assert.match(sitemap, /\['\/contact', '\/contact-us'\]/)
  assert.match(sitemap, /\['\/privacy', '\/privacy-policy'\]/)
  assert.match(sitemap, /'\/404-page'/)
  assert.match(sitemap, /'\/telenor-quiz-today'/)
  assert.match(sitemap, /post\.slug !== 'daily-quiz'/)
  assert.match(sitemap, /getActiveRedirectSourcePaths/)
  assert.match(sitemap, /dedupeSitemapItems/)
})

test('robots output preserves crawl rules and forces one official sitemap', () => {
  const result = normalizeRobotsTxt(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /private/',
      'Host: wp.telenorquiztoday.com.pk',
      'Sitemap: https://wp.telenorquiztoday.com.pk/sitemap.xml',
      'Sitemap: https://example.com/sitemap.xml',
    ].join('\n'),
    'https://telenorquiztoday.com.pk'
  )

  assert.match(result, /Disallow: \/private\//)
  assert.doesNotMatch(result, /^Host:/m)
  assert.doesNotMatch(result, /wp\.telenorquiztoday\.com\.pk/)
  assert.equal((result.match(/^Sitemap:/gm) || []).length, 1)
  assert.match(
    result,
    /Sitemap: https:\/\/telenorquiztoday\.com\.pk\/sitemap_index\.xml/
  )
})
