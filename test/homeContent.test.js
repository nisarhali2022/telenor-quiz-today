import test from 'node:test'
import assert from 'node:assert/strict'
import {
  prepareHomeContent,
  removeInitialDuplicateLatestNews,
  splitHomeContentAtQuizHeading,
} from '../lib/homeContent.js'

test('manual Home content is split around the Today Telenor Answer heading', () => {
  const content = '<h1>Manual title</h1><p>Intro text</p><h2>Today Telenor Answer 16 July 2026</h2><p>Manual content after the quiz.</p>'
  const result = splitHomeContentAtQuizHeading(content)

  assert.equal(result.foundQuizHeading, true)
  assert.equal(result.beforeHtml, '<h1>Manual title</h1><p>Intro text</p>')
  assert.equal(result.quizHeadingHtml, '<h2>Today Telenor Answer 16 July 2026</h2>')
  assert.equal(result.afterHtml, '<p>Manual content after the quiz.</p>')
})

test('manual Home content without a quiz heading remains unchanged before the dynamic content', () => {
  const content = '<h1>Manual title</h1><p>Intro text</p>'
  const result = splitHomeContentAtQuizHeading(content)

  assert.equal(result.foundQuizHeading, false)
  assert.equal(result.beforeHtml, content)
  assert.equal(result.quizHeadingHtml, '')
  assert.equal(result.afterHtml, '')
})

test('editor headings receive stable unique anchors for the homepage table of contents', () => {
  const result = prepareHomeContent('<h1>My Home</h1><h2>Latest News</h2><h2>Latest News</h2>')

  assert.deepEqual(result.headings, [
    { id: 'My-Home', level: 1, text: 'My Home' },
    { id: 'Latest-News', level: 2, text: 'Latest News' },
    { id: 'Latest-News-2', level: 2, text: 'Latest News' },
  ])
  assert.equal(
    result.html,
    '<h1 id="My-Home">My Home</h1><h2 id="Latest-News">Latest News</h2><h2 id="Latest-News-2">Latest News</h2>'
  )
})

test('the old leading Latest News heading and link are not rendered twice', () => {
  const content = '<p><br></p><h2>Latest News</h2><p>👉 Explore Today Top News &amp; Blog – Click Here</p><h2>What is the Telenor Daily Quiz?</h2>'

  assert.equal(
    removeInitialDuplicateLatestNews(content),
    '<h2>What is the Telenor Daily Quiz?</h2>'
  )
})

test('a regular Latest News heading elsewhere in editor content remains untouched', () => {
  const content = '<h2>What is the Telenor Daily Quiz?</h2><h2>Latest News</h2>'

  assert.equal(removeInitialDuplicateLatestNews(content), content)
})
