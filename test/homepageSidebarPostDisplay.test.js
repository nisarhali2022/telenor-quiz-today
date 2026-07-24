import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8')
}

test('homepage loads a 30-post pool and displays six Latest News cards', () => {
  const source = read('app/page.jsx')

  assert.match(source, /getLatestPostCards\(30\)/)
  assert.match(source, /getCachedLatestNewsPosts\(newsPosts \|\| \[\], 6\)/)
  assert.match(source, /<LatestNewsGrid posts=\{selectedNewsPosts\} limit=\{6\}/)
})

test('sidebar keeps the five newest posts separate from rotating Popular Posts', () => {
  const source = read('components/layout/Sidebar.jsx')

  assert.match(source, /const POST_CANDIDATE_LIMIT = 30/)
  assert.match(source, /const RECENT_POST_LIMIT = 5/)
  assert.match(source, /postCandidates\.slice\(0, RECENT_POST_LIMIT\)/)
  assert.match(source, /postCandidates\.slice\(RECENT_POST_LIMIT\)/)
  assert.match(source, /getCachedPopularPosts\(/)
  assert.match(source, /<PopularPosts posts=\{popularPosts\} \/>/)
  assert.match(source, />Popular Posts</)
})

test('post widgets render server-selected posts without client hydration', () => {
  const latestNews = read('components/home/LatestNewsGrid.jsx')
  const recentPosts = read('components/widgets/RecentPosts.jsx')
  const popularPosts = read('components/widgets/PopularPosts.jsx')
  const cachedSelections = read('lib/cachedPostSelections.js')

  for (const source of [latestNews, recentPosts, popularPosts]) {
    assert.doesNotMatch(source, /['"]use client['"]/)
    assert.doesNotMatch(source, /useEffect|useState/)
  }
  assert.match(cachedSelections, /unstable_cache/)
  assert.match(cachedSelections, /tags: \['cms', 'latest-news-selection'\]/)
  assert.match(cachedSelections, /tags: \['cms', 'sidebar-post-selection'\]/)
})
