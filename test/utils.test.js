import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateReadingTime,
  injectAdAfterParagraph,
  isCmsMediaUrl,
  normalizeCmsContentLinks,
  optimizeContentImages,
  removeContentH1Blocks,
} from '../lib/utils.js'

test('article ads are inserted after the third usable paragraph', () => {
  const html = [
    '<p>First paragraph.</p>',
    '<p hidden>Hidden paragraph.</p>',
    '<p>Second paragraph.</p>',
    '<p><strong>Third paragraph.</strong></p>',
    '<p>Fourth paragraph.</p>',
  ].join('')
  const result = injectAdAfterParagraph(html, '<!--AD-->', {
    afterParagraph: 3,
    minParagraphs: 4,
  })

  assert.equal(result.inserted, true)
  assert.match(result.html, /Third paragraph\.<\/strong><\/p><!--AD--><p>Fourth/)
})

test('article ads are skipped when surrounding content is too short', () => {
  const html = '<p>One.</p><p>Two.</p><p>Three.</p>'
  const result = injectAdAfterParagraph(html, '<!--AD-->', {
    afterParagraph: 3,
    minParagraphs: 4,
  })

  assert.deepEqual(result, { html, inserted: false })
})

test('published CMS reading time is used when archive cards omit the article body', () => {
  assert.equal(calculateReadingTime('', 4), '4 min read')
  assert.equal(calculateReadingTime('<p>Only a few words.</p>', 2), '2 min read')
})

test('reading time falls back to article word count when no CMS value is supplied', () => {
  const html = `<p>${Array.from({ length: 401 }, () => 'word').join(' ')}</p>`
  assert.equal(calculateReadingTime(html), '3 min read')
})

test('body images preserve supplied responsive markup', () => {
  const html =
    '<img src="https://example.com/photo.jpg" width="900" height="600" ' +
    'srcset="photo-450.jpg 450w, photo-900.jpg 900w" sizes="50vw">'
  const result = optimizeContentImages(html)

  assert.match(result, /loading="lazy"/)
  assert.match(result, /decoding="async"/)
  assert.match(result, /width="900"/)
  assert.match(result, /height="600"/)
  assert.equal((result.match(/\bsrcset=/g) || []).length, 1)
  assert.equal((result.match(/\bsizes=/g) || []).length, 1)
})

test('body images infer dimensions from sized CMS media filenames', () => {
  const result = optimizeContentImages(
    '<img src="https://example.com/photo-683x1024.webp">'
  )

  assert.match(result, /width="683"/)
  assert.match(result, /height="1024"/)
  assert.match(result, /sizes="\(max-width: 768px\) 100vw, 768px"/)
  assert.doesNotMatch(result, /\/_next\/image\?url=/)
  assert.match(result, /src="https:\/\/example\.com\/photo-683x1024\.webp"/)
})

test('body images receive fallback dimensions without optimizer sources', () => {
  const result = optimizeContentImages(
    '<img src="https://example.com/photo.webp" alt="Example">'
  )

  assert.match(result, /width="800"/)
  assert.match(result, /height="450"/)
  assert.doesNotMatch(result, /\/_next\/image\?url=/)
  assert.match(result, /src="https:\/\/example\.com\/photo\.webp"/)
})

test('content h1 blocks are removed while lower headings remain', () => {
  const result = removeContentH1Blocks(
    '<h1 class="wp-block-heading">Post Title</h1><p>Intro</p><h2>Section</h2>'
  )

  assert.doesNotMatch(result, /<h1\b/i)
  assert.match(result, /<p>Intro<\/p>/)
  assert.match(result, /<h2>Section<\/h2>/)
})

test('gutenberg h1 heading comments are removed with the heading', () => {
  const result = removeContentH1Blocks(
    '<!-- wp:heading {"level":1} --><h1>Manual Title</h1><!-- /wp:heading --><p>Body</p>'
  )

  assert.doesNotMatch(result, /wp:heading/i)
  assert.doesNotMatch(result, /<h1\b/i)
  assert.match(result, /<p>Body<\/p>/)
})

test('CMS content HTML is preserved after server-side sanitization', () => {
  const html = '<p>CMS-managed content</p>'
  assert.equal(normalizeCmsContentLinks(html), html)
})

test('CMS content links normalize stale first-party URLs only', () => {
  const html = [
    '<a target="_blank" rel="noreferrer" href="https://www.telenorquiztoday.com.pk/telecom/post/">Public</a>',
    '<a target="_blank" rel="noopener noreferrer sponsored" href="https://telenorquiztoday.com.pk/telenor/guide/">Guide</a>',
    '<a href="http://localhost:3000/contact-us/">Local</a>',
    '<a href="https://wp.telenorquiztoday.com.pk/about-us/">Retired CMS</a>',
    '<a href="https://wp.telenorquiztoday.com.pk/wp-content/uploads/file.pdf">Media</a>',
    '<a target="_blank" rel="noopener noreferrer" href="https://teleanswertoday.pk/article">External</a>',
    '<a href="mailto:info@example.com">Email</a>',
    '<a href="#faqs">Hash</a>',
  ].join('')
  const result = normalizeCmsContentLinks(html)

  assert.match(result, /href="\/telecom\/post"/)
  assert.match(result, /href="\/telenor\/guide"/)
  assert.match(result, /rel="sponsored"/)
  assert.match(result, /href="\/contact-us"/)
  assert.match(result, /href="\/about-us"/)
  assert.match(
    result,
    /href="https:\/\/wp\.telenorquiztoday\.com\.pk\/wp-content\/uploads\/file\.pdf"/
  )
  assert.match(result, /href="https:\/\/teleanswertoday\.pk\/article"/)
  assert.match(result, /target="_blank" rel="noopener noreferrer" href="https:\/\/teleanswertoday\.pk\/article"/)
  assert.match(result, /href="mailto:info@example\.com"/)
  assert.match(result, /href="#faqs"/)
  assert.equal((result.match(/target="_blank"/g) || []).length, 1)
})

test('Supabase CMS media URLs are detected for direct image loading', () => {
  assert.equal(
    isCmsMediaUrl(
      'https://tqsapmnxfuifzybzmbdp.supabase.co/storage/v1/object/public/cms-media/websites/site/media/2026/07/Telecom-Q4.webp'
    ),
    true
  )
  assert.equal(isCmsMediaUrl('/assets/telenor-quiz-today-logo.webp'), false)
  assert.equal(
    isCmsMediaUrl('https://example.com/storage/v1/object/public/cms-media/a.webp'),
    false
  )
})
