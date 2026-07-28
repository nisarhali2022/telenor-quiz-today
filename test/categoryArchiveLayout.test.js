import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { splitCategoryArchivePosts } from '../lib/categoryArchive.js'

function makePosts(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    slug: `post-${index + 1}`,
  }))
}

test('category page one splits posts into featured, highlights, and feed', () => {
  const posts = makePosts(10)
  const result = splitCategoryArchivePosts(posts, 1)

  assert.equal(result.featuredPost.id, 1)
  assert.deepEqual(result.highlightPosts.map((post) => post.id), [2, 3, 4])
  assert.deepEqual(result.feedPosts.map((post) => post.id), [5, 6, 7, 8, 9, 10])

  const renderedIds = [
    result.featuredPost,
    ...result.highlightPosts,
    ...result.feedPosts,
  ].map((post) => post.id)
  assert.equal(new Set(renderedIds).size, posts.length)
})

test('later category pages use only the vertical feed', () => {
  const posts = makePosts(10)
  const result = splitCategoryArchivePosts(posts, 2)

  assert.equal(result.featuredPost, null)
  assert.deepEqual(result.highlightPosts, [])
  assert.deepEqual(result.feedPosts, posts)
})

test('short category archives render all available posts safely', () => {
  const empty = splitCategoryArchivePosts([], 1)
  assert.equal(empty.featuredPost, null)
  assert.deepEqual(empty.highlightPosts, [])
  assert.deepEqual(empty.feedPosts, [])

  const posts = makePosts(3)
  const short = splitCategoryArchivePosts(posts, 1)
  assert.equal(short.featuredPost.id, 1)
  assert.deepEqual(short.highlightPosts.map((post) => post.id), [2, 3])
  assert.deepEqual(short.feedPosts, [])
})

test('category route uses its dedicated layout without changing shared grids', () => {
  const categoryRoute = readFileSync('app/[slug]/page.jsx', 'utf8')
  const categoryLayout = readFileSync(
    'components/posts/CategoryArchiveLayout.jsx',
    'utf8'
  )
  const blogRoute = readFileSync('app/blog/page.jsx', 'utf8')
  const searchRoute = readFileSync('app/search/page.jsx', 'utf8')
  const authorRoute = readFileSync('app/author/[slug]/page.jsx', 'utf8')

  assert.match(categoryRoute, /<CategoryArchiveLayout/)
  assert.match(categoryRoute, /currentPage=\{currentPage\}/)
  assert.match(categoryLayout, /priority/)
  assert.match(categoryLayout, /md:grid-cols-3/)
  assert.match(categoryLayout, /grid-cols-\[120px_minmax\(0,1fr\)\]/)
  assert.match(blogRoute, /<PostGrid/)
  assert.match(searchRoute, /<PostGrid/)
  assert.match(authorRoute, /<PostGrid/)
})
