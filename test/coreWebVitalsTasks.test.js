import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('table of contents uses native disclosure without client state', () => {
  const source = read('components/posts/TableOfContents.jsx')

  assert.match(source, /<details className="group" open=\{defaultExpanded\}>/)
  assert.match(source, /<summary/)
  assert.match(source, /group-open:rotate-0/)
  assert.doesNotMatch(source, /['"]use client['"]|useState|onClick/)
})

test('homepage defers the CMS content after the quiz without a Latest News block', () => {
  const source = read('app/page.jsx')

  assert.match(
    source,
    /className="article-content homepage-content render-deferred mt-8"[\s\S]*afterContent\.html/
  )
  assert.doesNotMatch(
    source,
    /LatestNewsGrid|LATEST_NEWS_HEADING|getLatestPostCards/
  )
})

test('homepage root uses a fragment while preserving required layout containers', () => {
  const source = read('app/page.jsx')

  assert.match(source, /return \(\s*<>/)
  assert.match(source, /<article className="min-w-0">/)
  assert.match(source, /lg:grid-cols-\[minmax\(0,1fr\)_320px\]/)
})
