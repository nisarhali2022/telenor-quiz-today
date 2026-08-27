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

test('homepage root preserves a centered responsive article without a sidebar grid', () => {
  const source = read('app/page.jsx')

  assert.match(source, /return \(\s*<>/)
  assert.match(source, /<article className="w-full max-w-\[900px\] mx-auto min-w-0">/)
  assert.match(source, /<div className="px-4 sm:px-6 lg:px-8 py-6">/)
  assert.doesNotMatch(source, /lg:grid-cols-|max-w-7xl/)
})
