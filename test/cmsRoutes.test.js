import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeCmsRevalidationPayload, verifyCmsRevalidationSecret } from '../lib/cms/revalidation.js'
import { isExcludedRedirectPath, normalizeRedirectPath } from '../lib/redirects.js'

test('CMS revalidation requires the configured request secret', () => {
  const request = { headers: new Headers({ 'x-cms-revalidation-secret': 'expected' }) }
  assert.equal(verifyCmsRevalidationSecret(request, 'expected'), true)
  assert.equal(verifyCmsRevalidationSecret(request, 'incorrect'), false)
})

test('CMS revalidation accepts absolute public paths only', () => {
  assert.deepEqual(normalizeCmsRevalidationPayload({ paths: ['/', '/blog', 'https://invalid'] }).paths, ['/', '/blog'])
})

test('redirect middleware uses a single exact public redirect RPC', async () => {
  const { readFile } = await import('node:fs/promises')
  const middleware = await readFile('middleware.js', 'utf8')
  const redirects = await readFile('lib/redirects.js', 'utf8')

  assert.match(middleware, /rpc\/get_public_redirect/)
  assert.match(middleware, /from_path: normalizeRedirectPath\(fromPath\)/)
  assert.doesNotMatch(middleware, /rpc\/list_public_redirects/)
  assert.match(middleware, /isExcludedRedirectPath/)
  assert.match(redirects, /robots\\\.txt/)
  assert.match(redirects, /ads\\\.txt/)
})

test('redirect middleware preserves public route exclusions and normalized paths', () => {
  for (const path of [
    '/api/revalidate',
    '/_next/static/chunk.js',
    '/robots.txt',
    '/ads.txt',
    '/sitemap_index.xml',
    '/post-sitemap.xml',
    '/page-sitemap.xml',
    '/category-sitemap.xml',
    '/favicon.ico',
    '/image.webp',
  ]) {
    assert.equal(isExcludedRedirectPath(path), true, `${path} must skip redirect RPC lookup`)
  }

  assert.equal(isExcludedRedirectPath('/blog'), false)
  assert.equal(normalizeRedirectPath('/about/'), '/about')
  assert.equal(normalizeRedirectPath('//invalid'), '/')
})
