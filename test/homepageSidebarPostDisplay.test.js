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
  assert.match(source, /<LatestNewsGrid[\s\S]*posts=\{selectedNewsPosts\}[\s\S]*limit=\{6\}[\s\S]*heading=\{LATEST_NEWS_HEADING\}/)
  assert.match(source, /removeInitialDuplicateLatestNews\(afterHtml\)/)
})

test('homepage Latest News uses a lead, two stacked cards, and three bottom cards', () => {
  const source = read('components/home/LatestNewsGrid.jsx')

  assert.match(source, /const leadPost = visiblePosts\[0\]/)
  assert.match(source, /const sidePosts = visiblePosts\.slice\(1, 3\)/)
  assert.match(source, /const bottomPosts = visiblePosts\.slice\(3, 6\)/)
  assert.match(source, /className="lg:col-span-2"/)
  assert.match(source, /lg:grid-rows-2/)
  assert.match(source, /lg:grid-cols-3/)
  assert.match(source, /href="\/blog"/)
})

test('homepage restores the shared sidebar after the article inside Suspense', () => {
  const source = read('app/page.jsx')

  assert.doesNotMatch(
    source,
    /getLatestPosts|getCategories|getCachedPopularPosts/
  )
  assert.match(source, /import Sidebar from '@\/components\/layout\/Sidebar'/)
  assert.match(source, /import \{ Fragment, Suspense \} from 'react'/)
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
  assert.match(cachedSelections, /getCachedLatestNewsPosts/)
})
