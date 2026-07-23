import { SITE_CONFIG } from './constants'
import { toPlainText } from './utils'

const CATEGORY_DESCRIPTIONS = {
  telenor:
    'Telenor Pakistan news, service updates, packages, app guides, and practical information for mobile users.',
  telecom:
    'Telecom industry news, mobile network updates, consumer guidance, and regulatory developments.',
  global:
    'Important global news and developments in technology, media, business, and digital services.',
  tech:
    'Technology news, product updates, digital trends, and practical guides for everyday users.',
  jazz:
    'Jazz Pakistan news, packages, service updates, and useful information for mobile subscribers.',
}

const PAGE_METADATA_OVERRIDES = {
  'terms-of-service': {
    title: 'Terms of Service',
    description:
      'Read the Terms of Service for Telenor Quiz Today, including acceptable use, content limitations, user responsibilities, and platform rules.',
    type: 'website',
  },
  disclaimer: {
    title: 'Disclaimer',
    description:
      'Read the Telenor Quiz Today disclaimer about independent operation, informational content, reward guidance, and no affiliation with Telenor Pakistan.',
    type: 'website',
  },
}

export function canonicalPath(path = '/', page = 1, query = {}) {
  const normalizedPath =
    path === '/' ? '/' : `/${String(path).replace(/^\/+|\/+$/g, '')}`
  const params = new URLSearchParams()

  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') {
      params.set(key, String(value))
    }
  })

  if (page > 1) params.set('page', String(page))

  const queryString = params.toString()
  return queryString ? `${normalizedPath}?${queryString}` : normalizedPath
}

export function absoluteUrl(path = '/', page = 1, query = {}) {
  return `${SITE_CONFIG.siteUrl}${canonicalPath(path, page, query)}`
}

export function parsePageNumber(value) {
  if (value === undefined || value === null || value === '') return 1
  const raw = Array.isArray(value) ? value[0] : value
  if (!/^[1-9]\d*$/.test(String(raw))) return null

  const page = Number(raw)
  return Number.isSafeInteger(page) ? page : null
}

export function isInvalidArchivePage(result, currentPage) {
  return (
    result?.invalidPage === true ||
    (currentPage > 1 && (!result?.totalPages || currentPage > result.totalPages))
  )
}

export function getCategoryDescription(category) {
  const supplied = toPlainText(category?.description || '').trim()
  if (supplied) return supplied

  return (
    CATEGORY_DESCRIPTIONS[category?.slug] ||
    `Browse ${category?.name || 'category'} news, updates, and practical guides from ${SITE_CONFIG.name}.`
  )
}

export function getTagDescription(tag) {
  const supplied = toPlainText(tag?.description || '').trim()
  if (supplied) return supplied
  return `Browse articles and updates related to ${tag?.name || 'this topic'}.`
}

export function getPageMetadataOverride(slug) {
  return PAGE_METADATA_OVERRIDES[slug] || null
}

const CMS_ROBOTS_VALUES = new Set([
  'index,follow',
  'noindex,follow',
  'index,nofollow',
  'noindex,nofollow',
])

export function parseCmsRobotsMeta(value) {
  const robotsMeta = String(value || '').trim().toLowerCase()
  if (!CMS_ROBOTS_VALUES.has(robotsMeta)) return undefined

  const [indexDirective, followDirective] = robotsMeta.split(',')
  return {
    index: indexDirective === 'index',
    follow: followDirective === 'follow',
  }
}

export function getCmsMetadata(resource) {
  const seo = resource?.cms?.seo || resource?.seo || {}
  const yoast = resource?.yoast_head_json || {}

  return {
    canonicalUrl: seo.canonicalUrl || yoast.canonical || undefined,
    robots: parseCmsRobotsMeta(seo.robotsMeta || yoast.robots),
    image: seo.ogImage?.url || undefined,
  }
}

export function resolveCanonicalUrl(canonicalUrl, fallbackPath, page, query) {
  const fallback = absoluteUrl(fallbackPath, page, query)
  const value = String(canonicalUrl || '').trim()
  if (!value || value.startsWith('//')) return fallback

  try {
    const candidate = value.startsWith('/')
      ? new URL(value, SITE_CONFIG.siteUrl)
      : new URL(value)
    const publicUrl = new URL(SITE_CONFIG.siteUrl)
    const candidateHost = candidate.hostname.toLowerCase().replace(/^www\./, '')
    const publicHost = publicUrl.hostname.toLowerCase().replace(/^www\./, '')

    if (
      !['http:', 'https:'].includes(candidate.protocol) ||
      candidateHost !== publicHost ||
      candidate.username ||
      candidate.password ||
      candidate.port
    ) {
      return fallback
    }

    const pathname =
      candidate.pathname === '/'
        ? '/'
        : candidate.pathname.replace(/\/+$/, '') || '/'
    const normalized = new URL(SITE_CONFIG.siteUrl)
    normalized.pathname = pathname
    normalized.search = candidate.search
    normalized.hash = ''
    return normalized.toString()
  } catch {
    return fallback
  }
}

export function buildMetadata({
  title,
  description,
  path = '/',
  page = 1,
  query,
  type = 'website',
  image = `${SITE_CONFIG.siteUrl}${SITE_CONFIG.defaultOgImage}`,
  publishedTime,
  modifiedTime,
  robots,
  canonicalUrl,
  absoluteTitle = false,
}) {
  const canonical = resolveCanonicalUrl(canonicalUrl, path, page, query)
  const cleanTitle = toPlainText(title)
  const cleanDescription = toPlainText(description)
  const resolvedTitle = absoluteTitle ? { absolute: cleanTitle } : cleanTitle

  return {
    title: resolvedTitle,
    description: cleanDescription,
    alternates: { canonical },
    openGraph: {
      title: cleanTitle,
      description: cleanDescription,
      url: canonical,
      siteName: SITE_CONFIG.name,
      type,
      images: [{ url: image }],
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: cleanDescription,
      images: [image],
    },
    ...(robots && { robots }),
  }
}
