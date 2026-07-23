import { getContentIndex, getRedirects } from './cms'
import { SITE_CONFIG } from './constants'
import { getSeoKarachiDayStartISO } from './date'
import {
  getActiveRedirectSourcePaths,
  normalizeRedirectPath,
} from './redirects'

const CANONICAL_FIXED_PAGE_PATHS = new Map([
  ['/about', '/about-us'],
  ['/contact', '/contact-us'],
  ['/privacy', '/privacy-policy'],
])

const NON_INDEXABLE_PAGE_PATHS = new Set([
  '/404-page',
  '/telenor-quiz-today',
])

function escapeXml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function getSitemapOrigin() {
  return SITE_CONFIG.siteUrl
}

function isRedirectSource(redirectSources, path) {
  const normalizedPath = normalizeRedirectPath(path)
  return Boolean(normalizedPath && redirectSources.has(normalizedPath))
}

function toSitemapItem(origin, path, updatedAt = null, image = null) {
  return {
    loc: `${origin}${path === '/' ? '' : path}`,
    lastmod: updatedAt || null,
    images: image?.url ? [image.url] : [],
  }
}

export function normalizeSitemapPagePath(path) {
  const normalized = `/${String(path || '').replace(/^\/+|\/+$/g, '')}`
  const resolved = normalized === '/' ? '/' : CANONICAL_FIXED_PAGE_PATHS.get(normalized) || normalized
  return NON_INDEXABLE_PAGE_PATHS.has(resolved) ? null : resolved
}

export function dedupeSitemapItems(items) {
  const seen = new Set()
  return items.filter((item) => {
    if (!item?.loc || seen.has(item.loc)) return false
    seen.add(item.loc)
    return true
  })
}

export async function getSitemapPosts() {
  const [origin, index, redirects] = await Promise.all([
    getSitemapOrigin(),
    getContentIndex(),
    getRedirects(),
  ])
  const redirectSources = getActiveRedirectSourcePaths(redirects)
  return dedupeSitemapItems(
    (index.posts || [])
      .filter(
        (post) =>
          post.sitemapInclude !== false &&
          post.slug &&
          post.slug !== 'daily-quiz' &&
          post.categorySlug
      )
      .filter(
        (post) =>
          !isRedirectSource(
            redirectSources,
            `/${post.categorySlug}/${post.slug}`
          )
      )
      .map((post) => toSitemapItem(origin, `/${post.categorySlug}/${post.slug}`, post.updatedAt, post.image))
  )
}

export async function getSitemapPages() {
  const [origin, index, redirects] = await Promise.all([
    getSitemapOrigin(),
    getContentIndex(),
    getRedirects(),
  ])
  const redirectSources = getActiveRedirectSourcePaths(redirects)
  const templates = (index.templates || [])
    .filter((item) => item.sitemapInclude !== false && item.path)
    .map((item) => ({ ...item, path: normalizeSitemapPagePath(item.path) }))
    .filter(
      (item) =>
        item.path && !isRedirectSource(redirectSources, item.path)
    )
    .map((item) => toSitemapItem(
      origin,
      item.path,
      item.path === '/' ? getSeoKarachiDayStartISO() : item.updatedAt,
      item.image
    ))
  const pages = (index.pages || [])
    .filter((item) => item.sitemapInclude !== false && item.path)
    .map((item) => ({ ...item, path: normalizeSitemapPagePath(item.path) }))
    .filter(
      (item) =>
        item.path && !isRedirectSource(redirectSources, item.path)
    )
    .map((item) => toSitemapItem(origin, item.path, item.updatedAt, item.image))
  const authors = (index.authors || [])
    .filter(
      (item) =>
        item.sitemapInclude !== false &&
        item.path &&
        !isRedirectSource(redirectSources, item.path)
    )
    .map((item) => toSitemapItem(origin, item.path))
  return dedupeSitemapItems([...templates, ...pages, ...authors])
}

export async function getSitemapCategories() {
  const [origin, index, redirects] = await Promise.all([
    getSitemapOrigin(),
    getContentIndex(),
    getRedirects(),
  ])
  const redirectSources = getActiveRedirectSourcePaths(redirects)
  return dedupeSitemapItems((index.categories || [])
    .filter(
      (item) =>
        item.sitemapInclude !== false &&
        item.path &&
        !isRedirectSource(redirectSources, item.path)
    )
    .map((item) => toSitemapItem(origin, item.path))
  )
}

export function getLatestLastModified(items) {
  return items
    .map((item) => item.lastmod)
    .filter(Boolean)
    .sort((left, right) => new Date(right) - new Date(left))[0]
}

function renderLastModified(lastmod) {
  const date = lastmod ? new Date(lastmod) : null
  return date && !Number.isNaN(date.getTime()) ? `<lastmod>${date.toISOString()}</lastmod>` : ''
}

export function renderUrlSitemap(items) {
  const urls = items.map((item) => {
    const images = (item.images || [])
      .map((image) => `<image:image><image:loc>${escapeXml(image)}</image:loc></image:image>`)
      .join('')
    return `<url><loc>${escapeXml(item.loc)}</loc>${renderLastModified(item.lastmod)}${images}</url>`
  }).join('')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`
}

export function renderSitemapIndex(items) {
  const sitemaps = items
    .map((item) => `<sitemap><loc>${escapeXml(item.loc)}</loc>${renderLastModified(item.lastmod)}</sitemap>`)
    .join('')
  return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemaps}</sitemapindex>`
}

export function xmlResponse(xml) {
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
    },
  })
}
