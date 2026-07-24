import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getSupabaseImageSrcSet,
  supabaseImageLoader,
} from '../lib/supabaseImage.js'

const CMS_IMAGE =
  'https://project.supabase.co/storage/v1/object/public/cms-media/websites/site/media/photo.webp'

test('Supabase image loader creates a direct transformed CMS URL', () => {
  const result = new URL(
    supabaseImageLoader({ src: CMS_IMAGE, width: 640, quality: 60 })
  )

  assert.equal(result.origin, 'https://project.supabase.co')
  assert.equal(
    result.pathname,
    '/storage/v1/render/image/public/cms-media/websites/site/media/photo.webp'
  )
  assert.equal(result.searchParams.get('width'), '640')
  assert.equal(result.searchParams.get('quality'), '60')
  assert.equal(result.searchParams.get('resize'), 'contain')
})

test('Supabase image loader clamps supported transformation values', () => {
  const result = new URL(
    supabaseImageLoader({ src: CMS_IMAGE, width: 9000, quality: 5 })
  )

  assert.equal(result.searchParams.get('width'), '2500')
  assert.equal(result.searchParams.get('quality'), '20')
})

test('Supabase image source set is sorted and removes duplicate widths', () => {
  const result = getSupabaseImageSrcSet(CMS_IMAGE, [640, 320, 640], 60)

  assert.match(result, /width=320[^,]* 320w/)
  assert.match(result, /width=640[^,]* 640w/)
  assert.equal((result.match(/ 640w/g) || []).length, 1)
  assert.ok(result.indexOf(' 320w') < result.indexOf(' 640w'))
})

test('Supabase image loader leaves non-CMS and malformed sources unchanged', () => {
  const external = 'https://example.com/image.webp'

  assert.equal(
    supabaseImageLoader({ src: external, width: 640, quality: 60 }),
    external
  )
  assert.equal(
    supabaseImageLoader({ src: '/assets/logo.webp', width: 320, quality: 75 }),
    '/assets/logo.webp'
  )
})
