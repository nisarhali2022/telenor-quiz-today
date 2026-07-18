import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('JSON-LD uses absolute publisher logo URLs', () => {
  const layout = read('app/layout.jsx')
  const post = read('app/[slug]/[post_slug]/page.jsx')

  for (const source of [layout, post]) {
    assert.match(source, /absoluteUrl\(SITE_CONFIG\.logoUrl\)/)
    assert.doesNotMatch(source, /url: SITE_CONFIG\.logoUrl/)
  }
})

test('singular public CMS reads use request-level React cache wrappers', () => {
  const cms = read('lib/cms/index.js')

  for (const helper of [
    'getPostBySlugForDomain',
    'getCategoriesForDomain',
    'getAuthorBySlugForDomain',
    'getPageBySlugForDomain',
    'getCurrentQuizForDomain',
    'getHomeTemplateForDomain',
    'getSiteSettingsForDomain',
    'getContentIndexForDomain',
  ]) {
    assert.match(cms, new RegExp(`const ${helper} = cache\\(async`))
  }
})

test('security headers include policy defaults and an opt-in CSP report-only mode', () => {
  const config = read('next.config.js')

  assert.match(config, /Referrer-Policy/)
  assert.match(config, /strict-origin-when-cross-origin/)
  assert.match(config, /Permissions-Policy/)
  assert.match(config, /camera=\(\), geolocation=\(\), microphone=\(\), payment=\(\), usb=\(\)/)
  assert.match(config, /CSP_REPORT_ONLY/)
  assert.match(config, /Content-Security-Policy-Report-Only/)
})

test('CMS media audit script reports indexed images missing dimensions', () => {
  const path = 'scripts/audit-cms-media.mjs'
  assert.equal(existsSync(path), true)
  const source = read(path)

  assert.match(source, /list_public_content_index/)
  assert.match(source, /missingDimensions/)
  assert.match(source, /--strict/)
})
