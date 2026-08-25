import test from 'node:test'
import assert from 'node:assert/strict'
import { selectRandomPosts } from '../lib/latestNewsSelection.js'

function makePosts(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    title: `Post ${index + 1}`,
  }))
}

test('random post selection excludes supplied post ids and avoids duplicates', () => {
  const selected = selectRandomPosts(makePosts(30), 5, [1, 2, 3, 4, 5], () => 0.25)
  const ids = selected.map((post) => post.id)
  const uniqueIds = new Set(ids)

  assert.equal(selected.length, 5)
  assert.equal(uniqueIds.size, selected.length)
  assert.ok(ids.every((id) => id > 5))
})
