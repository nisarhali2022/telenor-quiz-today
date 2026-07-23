import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeCmsRevalidationPayload,
  verifyCmsRevalidationSecret,
} from '../lib/cms/revalidation.js'
import redirectHelpers from '../lib/staticRedirects.cjs'

const {
  collectPublicContentPaths,
  createStaticRedirects,
  normalizeDestination,
} = redirectHelpers

test('CMS revalidation requires the configured request secret', () => {
  const request = { headers: new Headers({ 'x-cms-revalidation-secret': 'expected' }) }
  assert.equal(verifyCmsRevalidationSecret(request, 'expected'), true)
  assert.equal(verifyCmsRevalidationSecret(request, 'incorrect'), false)
})

test('CMS revalidation accepts absolute public paths only', () => {
  assert.deepEqual(
    normalizeCmsRevalidationPayload({
      paths: [
        '/',
        '/blog/',
        '/blog',
        '//external',
        '/post?preview=1',
        '/post#section',
        '/../api',
        'https://invalid',
      ],
    }).paths,
    ['/', '/blog']
  )
})

test('CMS redirects are compiled at build time without request middleware', async () => {
  const { readFile } = await import('node:fs/promises')
  const nextConfig = await readFile('next.config.js', 'utf8')
  const redirects = await readFile('lib/staticRedirects.cjs', 'utf8')

  assert.match(nextConfig, /async redirects\(\)/)
  assert.match(nextConfig, /fetchCmsStaticRedirects/)
  assert.match(redirects, /list_public_redirects/)
  await assert.rejects(() => readFile('middleware.js', 'utf8'), /ENOENT/)
})

test('build redirects accept only internal destinations and preserve status', () => {
  const livePaths = collectPublicContentPaths({
    pages: [{ path: '/published-page', sitemapInclude: true }],
  })
  const redirects = createStaticRedirects(
    [
      {
        from_path: '/old-page/',
        to_url: 'https://www.telenorquiztoday.com.pk/new-page/',
        redirect_type: 301,
      },
      {
        from_path: '/temporary',
        to_url: '/replacement?source=old',
        redirect_type: 302,
      },
    ],
    'telenorquiztoday.com.pk',
    livePaths
  )

  assert.deepEqual(redirects, [
    {
      source: '/old-page',
      destination: '/new-page',
      statusCode: 301,
    },
    {
      source: '/temporary',
      destination: '/replacement?source=old',
      statusCode: 302,
    },
  ])
  assert.equal(
    normalizeDestination(
      'http://telenorquiztoday.com.pk/internal/',
      'telenorquiztoday.com.pk'
    ),
    '/internal'
  )
  assert.throws(
    () =>
      normalizeDestination(
        'https://teleanswertoday.pk/article',
        'telenorquiztoday.com.pk'
      ),
    /must stay on telenorquiztoday\.com\.pk/
  )

  assert.deepEqual(
    createStaticRedirects(
      [
        {
          from_path: '/privacy',
          to_url: '/privacy-policy',
          redirect_type: 301,
        },
      ],
      'telenorquiztoday.com.pk',
      livePaths
    ),
    [
      {
        source: '/privacy',
        destination: '/privacy-policy',
        statusCode: 301,
      },
    ]
  )
  assert.throws(
    () =>
      createStaticRedirects(
        [
          {
            from_path: '/privacy',
            to_url: '/external-looking-page',
            redirect_type: 301,
          },
        ],
        'telenorquiztoday.com.pk',
        livePaths
      ),
    /may only redirect to \/privacy-policy/
  )
})

test('build redirects reject live routes, application routes, loops, and chains', () => {
  const livePaths = collectPublicContentPaths({
    posts: [
      {
        slug: 'published-post',
        categorySlug: 'telecom',
        sitemapInclude: true,
      },
    ],
  })

  assert.throws(
    () =>
      createStaticRedirects(
        [{ from_path: '/telecom/published-post', to_url: '/', redirect_type: 301 }],
        'telenorquiztoday.com.pk',
        livePaths
      ),
    /collides with a published route/
  )
  assert.throws(
    () =>
      createStaticRedirects(
        [{ from_path: '/robots.txt', to_url: '/', redirect_type: 301 }],
        'telenorquiztoday.com.pk',
        livePaths
      ),
    /owned by the application/
  )
  assert.throws(
    () =>
      createStaticRedirects(
        [{ from_path: '/same', to_url: '/same', redirect_type: 301 }],
        'telenorquiztoday.com.pk',
        livePaths
      ),
    /loop detected/
  )
  assert.throws(
    () =>
      createStaticRedirects(
        [
          { from_path: '/first', to_url: '/second', redirect_type: 301 },
          { from_path: '/second', to_url: '/third', redirect_type: 301 },
        ],
        'telenorquiztoday.com.pk',
        livePaths
      ),
    /chain or cycle detected/
  )
})
