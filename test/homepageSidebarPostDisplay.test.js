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
  assert.match(source, /<LatestNewsGrid posts=\{newsPosts \|\| \[\]\} limit=\{6\}/)
})

test('sidebar keeps the five newest posts separate from rotating Popular Posts', () => {
  const source = read('components/layout/Sidebar.jsx')

  assert.match(source, /const POST_CANDIDATE_LIMIT = 30/)
  assert.match(source, /const RECENT_POST_LIMIT = 5/)
  assert.match(source, /postCandidates\.slice\(0, RECENT_POST_LIMIT\)/)
  assert.match(source, /postCandidates\.slice\(RECENT_POST_LIMIT\)/)
  assert.match(source, />Popular Posts</)
})

test('Popular Posts randomizes only after client hydration', () => {
  const source = read('components/widgets/PopularPosts.jsx')

  assert.match(source, /^'use client';/)
  assert.match(source, /useEffect\(/)
  assert.match(source, /selectRandomPosts\(posts, limit\)/)
})
