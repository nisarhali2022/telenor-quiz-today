import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8')
}

test('homepage does not fetch or render the retired Latest News cards', () => {
  const source = read('app/page.jsx')

  assert.doesNotMatch(
    source,
    /getLatestPostCards|getCachedLatestNewsPosts|LatestNewsGrid|LATEST_NEWS_HEADING/
  )
  assert.match(source, /removeInitialDuplicateLatestNews\(afterHtml\)/)
})

test('homepage restores the shared sidebar after the article inside Suspense', () => {
  const source = read('app/page.jsx')

  assert.doesNotMatch(
    source,
    /getLatestPosts|getCategories|getCachedPopularPosts/
  )
  assert.match(source, /import Sidebar from '@\/components\/layout\/Sidebar'/)
  assert.match(source, /import \{ Suspense \} from 'react'/)
  assert.match(source, /<\/article>\s*<Suspense fallback=\{<LoadingSpinner size="lg" className="py-10" \/>\}>\s*<Sidebar \/>\s*<\/Suspense>/)
  assert.equal((source.match(/<Sidebar\b/g) || []).length, 1)
  assert.match(source, /getHomeTemplate\(\)/)
  assert.match(source, /getCurrentQuiz\(\)/)
})

test('other page types retain their shared sidebar', () => {
  for (const route of [
    'app/blog/page.jsx',
    'app/[slug]/page.jsx',
    'app/[slug]/[post_slug]/page.jsx',
  ]) {
    assert.match(read(route), /<Sidebar\b/, route)
  }
})

test('shared sidebar keeps the five newest posts separate from rotating Popular Posts', () => {
  const source = read('components/layout/Sidebar.jsx')

  assert.match(source, /const POST_CANDIDATE_LIMIT = 30/)
  assert.match(source, /const RECENT_POST_LIMIT = 5/)
  assert.match(source, /postCandidates\.slice\(0, RECENT_POST_LIMIT\)/)
  assert.match(source, /postCandidates\.slice\(RECENT_POST_LIMIT\)/)
  assert.match(source, /getCachedPopularPosts\(/)
  assert.match(source, /<PopularPosts posts=\{popularPosts\} \/>/)
  assert.match(source, />Popular Posts</)
  assert.match(source, />Recent Posts</)
  assert.match(source, />Categories</)
  assert.match(source, /<CategoryList categories=\{categories\} \/>/)
  assert.match(source, /lg:sticky lg:top-28/)
})

test('post widgets render server-selected posts without client hydration', () => {
  const recentPosts = read('components/widgets/RecentPosts.jsx')
  const popularPosts = read('components/widgets/PopularPosts.jsx')
  const cachedSelections = read('lib/cachedPostSelections.js')

  for (const source of [recentPosts, popularPosts]) {
    assert.doesNotMatch(source, /['"]use client['"]/)
    assert.doesNotMatch(source, /useEffect|useState/)
  }
  assert.match(cachedSelections, /unstable_cache/)
  assert.match(cachedSelections, /tags: \['cms', 'sidebar-post-selection'\]/)
  assert.doesNotMatch(cachedSelections, /latest-news-selection|getCachedLatestNewsPosts/)
})
