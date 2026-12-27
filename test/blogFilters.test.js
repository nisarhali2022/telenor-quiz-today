import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { BLOG_FILTERS } from '../lib/constants.js'

const page = readFileSync('app/blog/page.jsx', 'utf8')

test('the blog offers Telenor, Global, Tech and Telecom filters', () => {
  assert.deepEqual(BLOG_FILTERS, [
    { label: 'Telenor', slug: 'telenor' },
    { label: 'Global', slug: 'global' },
    { label: 'Tech', slug: 'tech' },
    { label: 'Telecom', slug: 'telecom' },
  ])
  assert.match(page, /<BlogFilters active=\{filter\?\.slug \|\| null\} \/>/)
  assert.match(page, /categorySlug: filter\?\.slug/)
})

test('a blog filter survives paging and keeps the category page canonical', () => {
  assert.match(page, /basePath="\/blog"\s+query=\{query\}/)
  assert.match(page, /path: filter \? `\/\$\{filter\.slug\}` : '\/blog'/)
})
