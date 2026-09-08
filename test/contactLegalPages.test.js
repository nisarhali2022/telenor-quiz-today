import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('contact page retains CMS content and contact details without a non-working form', () => {
  const contact = read('app/contact-us/page.jsx')

  assert.match(contact, /page\.content\?\.rendered/)
  assert.match(contact, /Contact Details/)
  assert.doesNotMatch(contact, /ContactForm|<form\b|Submitted/i)
  assert.equal(existsSync('components/contact/ContactForm.jsx'), false)
})

test('all rendered pages remove the related pages panel', () => {
  const pageFiles = [
    'app/about-us/page.jsx',
    'app/contact-us/page.jsx',
    'app/privacy-policy/page.jsx',
    'app/editorial-policy/page.jsx',
    'app/corrections-policy/page.jsx',
    'app/[slug]/page.jsx',
  ]

  for (const file of pageFiles) {
    assert.doesNotMatch(read(file), /TrustPageLinks|Related pages/)
  }
  assert.equal(existsSync('components/navigation/TrustPageLinks.jsx'), false)
})

test('privacy, terms, disclaimer, editorial, and corrections pages use the same clean legal-page renderer', () => {
  const legalPage = read('components/legal/LegalPage.jsx')

  assert.match(legalPage, /Breadcrumbs/)
  assert.match(legalPage, /Last updated:/)
  assert.match(legalPage, /normalizeCmsContentLinks/)
  assert.doesNotMatch(legalPage, /Sidebar|AdBanner|AdInArticle|ShareButtons|TableOfContents|TrustPageLinks/)

  for (const route of [
    'app/privacy-policy/page.jsx',
    'app/terms-of-service/page.jsx',
    'app/disclaimer/page.jsx',
    'app/editorial-policy/page.jsx',
    'app/corrections-policy/page.jsx',
  ]) {
    assert.match(read(route), /LegalPage/)
    assert.match(read(route), /getLegalPageMetadata/)
  }
})

test('custom CMS pages use the clean legal-page layout while category archives retain their archive components', () => {
  const route = read('app/[slug]/page.jsx')

  assert.match(route, /showLastUpdated=\{false\}/)
  assert.match(route, /type: 'website'/)
  assert.doesNotMatch(route, /PostMeta|FeaturedImage|TableOfContents|AdInArticle|ShareButtons/)
  assert.match(route, /<CategoryArchiveLayout[\s\S]*?posts=\{posts\}/)
  assert.match(route, /<Sidebar \/>/)
})

test('legacy privacy URL permanently redirects to the canonical privacy-policy URL', () => {
  const privacyRedirect = read('app/privacy/page.jsx')

  assert.match(privacyRedirect, /permanentRedirect\('\/privacy-policy'\)/)
})
