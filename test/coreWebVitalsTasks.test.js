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

test('homepage defers only the CMS content after Latest News', () => {
  const source = read('app/page.jsx')

  assert.match(
    source,
    /className="article-content homepage-content render-deferred mt-8"[\s\S]*afterContent\.html/
  )
  assert.match(source, /<LatestNewsGrid/)
  assert.doesNotMatch(source, /<LatestNewsGrid[^>]*className="[^"]*render-deferred/)
})

test('homepage root preserves the responsive article and sidebar grid', () => {
  const source = read('app/page.jsx')

  assert.match(source, /return \(\s*<>/)
  assert.match(source, /<article className="min-w-0">/)
  assert.match(source, /<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">/)
  assert.match(source, /grid grid-cols-1 lg:grid-cols-\[minmax\(0,1fr\)_320px\] gap-8/)
  assert.doesNotMatch(source, /max-w-\[900px\]/)
})
