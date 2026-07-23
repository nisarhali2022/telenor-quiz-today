import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildMetadata,
  canonicalPath,
  getCmsMetadata,
  getPageMetadataOverride,
  isInvalidArchivePage,
  parseCmsRobotsMeta,
  parsePageNumber,
  resolveCanonicalUrl,
} from '../lib/seo.js'

test('canonicalPath preserves query values and pagination', () => {
  assert.equal(canonicalPath('/blog', 1), '/blog')
  assert.equal(canonicalPath('/blog', 2), '/blog?page=2')
  assert.equal(
    canonicalPath('/search', 3, { q: 'daily quiz' }),
    '/search?q=daily+quiz&page=3'
  )
})

test('parsePageNumber accepts only positive safe integers', () => {
  assert.equal(parsePageNumber(undefined), 1)
  assert.equal(parsePageNumber('2'), 2)
  assert.equal(parsePageNumber('0'), null)
  assert.equal(parsePageNumber('-1'), null)
  assert.equal(parsePageNumber('1.5'), null)
})

test('archive validation rejects invalid and out-of-range pages', () => {
  assert.equal(isInvalidArchivePage({ totalPages: 2 }, 2), false)
  assert.equal(isInvalidArchivePage({ totalPages: 2 }, 3), true)
  assert.equal(isInvalidArchivePage({ invalidPage: true }, 2), true)
})

test('trust page metadata overrides provide clean titles and descriptions', () => {
  const terms = getPageMetadataOverride('terms-of-service')
  const disclaimer = getPageMetadataOverride('disclaimer')

  assert.equal(terms.title, 'Terms of Service')
  assert.match(terms.description, /acceptable use/i)
  assert.equal(terms.type, 'website')

  assert.equal(disclaimer.title, 'Disclaimer')
  assert.match(disclaimer.description, /no affiliation with Telenor Pakistan/i)
  assert.equal(disclaimer.type, 'website')
})

test('buildMetadata applies corrected titles and descriptions to Open Graph', () => {
  const override = getPageMetadataOverride('disclaimer')
  const metadata = buildMetadata({
    ...override,
    path: '/disclaimer',
  })

  assert.equal(metadata.title, 'Disclaimer')
  assert.equal(metadata.description, override.description)
  assert.equal(metadata.openGraph.title, 'Disclaimer')
  assert.equal(metadata.openGraph.description, override.description)
  assert.equal(
    metadata.openGraph.url,
    'https://telenorquiztoday.com.pk/disclaimer'
  )
  assert.equal(metadata.twitter.title, 'Disclaimer')
  assert.equal(metadata.twitter.description, override.description)
})

test('CMS canonical and robots overrides are applied only when valid', () => {
  assert.deepEqual(parseCmsRobotsMeta('noindex,follow'), {
    index: false,
    follow: true,
  })
  assert.equal(parseCmsRobotsMeta('not-valid'), undefined)
  assert.equal(
    resolveCanonicalUrl('/about-us/', '/about'),
    'https://telenorquiztoday.com.pk/about-us'
  )
  assert.equal(
    resolveCanonicalUrl(
      'http://www.telenorquiztoday.com.pk/telecom/',
      '/fallback'
    ),
    'https://telenorquiztoday.com.pk/telecom'
  )
  assert.equal(
    resolveCanonicalUrl(
      'https://teleanswertoday.pk/telecom',
      '/fallback'
    ),
    'https://telenorquiztoday.com.pk/fallback'
  )
  assert.equal(
    resolveCanonicalUrl(
      'https://wp.telenorquiztoday.com.pk/page',
      '/fallback'
    ),
    'https://telenorquiztoday.com.pk/fallback'
  )
  assert.equal(
    resolveCanonicalUrl('https://localhost:3000/page', '/fallback'),
    'https://telenorquiztoday.com.pk/fallback'
  )

  const cmsMetadata = getCmsMetadata({
    cms: {
      seo: {
        canonicalUrl: '/canonical-page',
        robotsMeta: 'index,nofollow',
        ogImage: { url: 'https://cdn.example.com/social.webp' },
      },
    },
  })
  const metadata = buildMetadata({
    title: 'CMS page',
    description: 'CMS description',
    path: '/fallback',
    image: cmsMetadata.image,
    canonicalUrl: cmsMetadata.canonicalUrl,
    robots: cmsMetadata.robots,
  })

  assert.equal(metadata.alternates.canonical, 'https://telenorquiztoday.com.pk/canonical-page')
  assert.equal(metadata.openGraph.url, metadata.alternates.canonical)
  assert.equal(metadata.openGraph.images[0].url, 'https://cdn.example.com/social.webp')
  assert.deepEqual(metadata.robots, { index: true, follow: false })
})

test('empty canonical overrides retain the generated public URL and index,follow default', () => {
  const cmsMetadata = getCmsMetadata({
    cms: { seo: { canonicalUrl: '', robotsMeta: 'index,follow' } },
  })
  const metadata = buildMetadata({
    title: 'Generated canonical page',
    description: 'A generated canonical URL is used when the CMS override is empty.',
    path: '/generated-page',
    canonicalUrl: cmsMetadata.canonicalUrl,
    robots: cmsMetadata.robots,
  })

  assert.equal(metadata.alternates.canonical, 'https://telenorquiztoday.com.pk/generated-page')
  assert.deepEqual(metadata.robots, { index: true, follow: true })
})
