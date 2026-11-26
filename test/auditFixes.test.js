import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('special CMS pages strip body h1 blocks before rendering content', () => {
  const about = read('app/about-us/page.jsx')
  const legalPage = read('components/legal/LegalPage.jsx')

  assert.match(about, /removeContentH1Blocks/)
  assert.match(legalPage, /removeContentH1Blocks/)
})

test('contact page uses a stable descriptive meta description', () => {
  const contact = read('app/contact-us/page.jsx')

  assert.match(contact, /questions, corrections, feedback, and support/)
  assert.doesNotMatch(contact, /truncateText\(page\.excerpt/)
})

test('sidebar offset matches fixed header spacing and old search block is removed', () => {
  const sidebar = read('components/layout/Sidebar.jsx')

  assert.match(sidebar, /lg:top-28/)
  assert.doesNotMatch(sidebar, /SearchWidget/)
})

test('dead footer and sidebar search files are removed', () => {
  assert.equal(existsSync('components/layout/FooterRecentPosts.jsx'), false)
  assert.equal(existsSync('components/widgets/SearchWidget.jsx'), false)
  assert.equal(existsSync('hooks/useSearch.js'), false)
})

test('adsense is controlled centrally by public CMS settings', () => {
  const layout = read('app/layout.jsx')

  assert.match(layout, /getSiteSettings/)
  assert.match(layout, /adsense\.enabled === true/)
  // Auto ads: no manual ad slot IDs are kept in code.
  assert.doesNotMatch(read('lib/constants.js'), /NEXT_PUBLIC_AD_SLOT_|AD_SLOTS/)
})

test('next image config allows all image quality values used by components', () => {
  const config = read('next.config.js')
  const latestNewsGrid = read('components/home/LatestNewsGrid.jsx')
  const postCard = read('components/posts/PostCard.jsx')
  const featuredImage = read('components/posts/FeaturedImage.jsx')

  assert.match(config, /qualities:\s*\[60,\s*70,\s*75\]/)
  assert.match(latestNewsGrid, /quality=\{60\}/)
  assert.match(postCard, /quality=\{60\}/)
  assert.match(featuredImage, /quality = 70/)
})

test('CMS media images use Supabase transformations without Vercel image proxying', () => {
  const latestNewsGrid = read('components/home/LatestNewsGrid.jsx')
  const featuredImage = read('components/posts/FeaturedImage.jsx')
  const recentPosts = read('components/widgets/RecentPosts.jsx')
  const supabaseImage = read('components/ui/SupabaseImage.jsx')
  const utils = read('lib/utils.js')
  const loader = read('lib/supabaseImage.js')

  assert.match(utils, /export function isCmsMediaUrl/)
  assert.match(utils, /hostname\.endsWith\('\.supabase\.co'\)/)
  assert.match(utils, /\/storage\/v1\/object\/public\/cms-media\//)
  assert.match(loader, /\/storage\/v1\/render\/image\/public\/cms-media\//)
  assert.match(supabaseImage, /getSupabaseImageSrcSet/)
  assert.match(supabaseImage, /supabaseImageLoader/)
  assert.match(latestNewsGrid, /<SupabaseImage/)
  assert.match(featuredImage, /<SupabaseImage/)
  assert.match(recentPosts, /<SupabaseImage/)
  assert.doesNotMatch(latestNewsGrid, /unoptimized=/)
  assert.doesNotMatch(featuredImage, /unoptimized=/)
  assert.doesNotMatch(recentPosts, /unoptimized=/)
})

test('adsense script uses native script tag to avoid Next data-nscript warning', () => {
  const layout = read('app/layout.jsx')

  assert.match(layout, /<script\s+[\s\S]*pagead2\.googlesyndication\.com/)
  assert.doesNotMatch(
    layout,
    /<Script\b[^>]*pagead2\.googlesyndication\.com[^>]*>/
  )
})
