import test from 'node:test'
import assert from 'node:assert/strict'
import {
  selectLatestNewsPosts,
  selectRandomPosts,
} from '../lib/latestNewsSelection.js'

function makePosts(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    title: `Post ${index + 1}`,
  }))
}

test('latest news keeps the two newest posts first and fills the remaining four cards randomly', () => {
  const selected = selectLatestNewsPosts(makePosts(30), 6, () => 0.5)
  const ids = selected.map((post) => post.id)

  assert.equal(selected.length, 6)
  assert.equal(new Set(ids).size, selected.length)
  assert.deepEqual(ids.slice(0, 2), [1, 2])
  assert.ok(ids.slice(2).every((id) => id >= 3 && id <= 30))
})

test('latest news keeps its two newest cards fixed across different random selections', () => {
  const first = selectLatestNewsPosts(makePosts(30), 6, () => 0.1)
  const second = selectLatestNewsPosts(makePosts(30), 6, () => 0.9)

  assert.deepEqual(first.slice(0, 2).map((post) => post.id), [1, 2])
  assert.deepEqual(second.slice(0, 2).map((post) => post.id), [1, 2])
  assert.notDeepEqual(
    first.slice(2).map((post) => post.id),
    second.slice(2).map((post) => post.id)
  )
})

test('random post selection excludes supplied post ids and avoids duplicates', () => {
  const selected = selectRandomPosts(makePosts(30), 5, [1, 2, 3, 4, 5], () => 0.25)
  const ids = selected.map((post) => post.id)
  const uniqueIds = new Set(ids)

  assert.equal(selected.length, 5)
  assert.equal(uniqueIds.size, selected.length)
  assert.ok(ids.every((id) => id > 5))
})

test('latest news selection returns all available posts when fewer than limit exist', () => {
  const selected = selectLatestNewsPosts(makePosts(4), 6, () => 0.75)
  const ids = selected.map((post) => post.id)

  assert.equal(selected.length, 4)
  assert.equal(new Set(ids).size, selected.length)
})
