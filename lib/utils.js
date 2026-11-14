import { CATEGORY_COLORS, SITE_CONFIG } from './constants'

export function formatDate(dateString) {
  if (!dateString) return ''
  try {
    return new Intl.DateTimeFormat('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateString))
  } catch {
    return dateString
  }
}

export function calculateReadingTime(htmlContent, suppliedMinutes = null) {
  const publishedMinutes = Number(suppliedMinutes)
  if (Number.isFinite(publishedMinutes) && publishedMinutes > 0) {
    return `${Math.max(1, Math.ceil(publishedMinutes))} min read`
  }

  if (!htmlContent) return '1 min read'
  const text = htmlContent.replace(/<[^>]+>/g, ' ')
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.ceil(words / 200)
  return `${Math.max(1, minutes)} min read`
}

export function stripHtml(html) {
  if (!html) return ''
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function removeContentH1Blocks(html) {
  if (!html) return ''

  return String(html)
    .replace(
      /<!--\s*wp:heading\s+\{[^}]*"level"\s*:\s*1[^}]*\}\s*-->\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*<!--\s*\/wp:heading\s*-->/gi,
      ''
    )
    .replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, '')
}

export function normalizeCmsContentLinks(html) {
  return String(html || '').replace(/<a\b[^>]*>/gi, (anchorTag) => {
    const hrefMatch = anchorTag.match(/\bhref\s*=\s*(["'])([^"']*)\1/i)
    if (!hrefMatch) return anchorTag

    const normalizedHref = normalizeCmsHref(hrefMatch[2])
    let normalizedTag = anchorTag.replace(
      hrefMatch[0],
      `href=${hrefMatch[1]}${normalizedHref}${hrefMatch[1]}`
    )

    if (!normalizedHref.startsWith('/') || normalizedHref.startsWith('//')) {
      return normalizedTag
    }

    normalizedTag = normalizedTag.replace(
      /\s+target\s*=\s*(["'])[^"']*\1/gi,
      ''
    )

    return normalizedTag.replace(
      /\s+rel\s*=\s*(["'])([^"']*)\1/gi,
      (attribute, quote, value) => {
        const retainedValues = value
          .split(/\s+/)
          .filter(Boolean)
          .filter((item) => !/^(?:noopener|noreferrer)$/i.test(item))

        return retainedValues.length > 0
          ? ` rel=${quote}${retainedValues.join(' ')}${quote}`
          : ''
      }
    )
  })
}

const PUBLIC_CONTENT_HOST = new URL(SITE_CONFIG.siteUrl).hostname
  .toLowerCase()
  .replace(/^www\./, '')
const RETIRED_CMS_HOSTS = new Set([`wp.${PUBLIC_CONTENT_HOST}`])
const LOCAL_CONTENT_HOSTS = new Set(['localhost', '127.0.0.1', '::1'])
const RETIRED_CMS_SYSTEM_PATHS =
  /^\/wp-(?:content|json|admin)(?:\/|$)|^\/wp-login\.php$/i

function normalizeInternalContentPath(url) {
  const pathname =
    url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '') || '/'
  return `${pathname}${url.search}${url.hash}`
}

function normalizeCmsHref(value) {
  const href = String(value || '').trim()
  if (
    !href ||
    href.startsWith('#') ||
    /^(?:mailto|tel|sms|data|javascript):/i.test(href) ||
    href.startsWith('//')
  ) {
    return value
  }

  if (href.startsWith('/')) {
    try {
      return normalizeInternalContentPath(
        new URL(href, SITE_CONFIG.siteUrl)
      )
    } catch {
      return value
    }
  }

  let url
  try {
    url = new URL(href)
  } catch {
    return value
  }

  const hostname = url.hostname
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
  const normalizedHostname = hostname.replace(/^www\./, '')
  const isPublicHost = normalizedHostname === PUBLIC_CONTENT_HOST
  const isLocalHost = LOCAL_CONTENT_HOSTS.has(hostname)
  const isRetiredCmsHost = RETIRED_CMS_HOSTS.has(hostname)

  if (
    (!isPublicHost && !isLocalHost && !isRetiredCmsHost) ||
    (isRetiredCmsHost && RETIRED_CMS_SYSTEM_PATHS.test(url.pathname))
  ) {
    return value
  }

  return normalizeInternalContentPath(url)
}

export function decodeHtmlEntities(text) {
  if (!text) return ''

  const decodeCodePoint = (value, radix, fallback) => {
    const codePoint = Number.parseInt(value, radix)
    return Number.isInteger(codePoint) &&
      codePoint >= 0 &&
      codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : fallback
  }
  const namedEntities = {
    nbsp: ' ',
    ndash: '–',
    mdash: '—',
    hellip: '…',
    lsquo: '‘',
    rsquo: '’',
    ldquo: '“',
    rdquo: '”',
  }

  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (entity, value) =>
      decodeCodePoint(value, 16, entity)
    )
    .replace(/&#([0-9]+);/g, (entity, value) =>
      decodeCodePoint(value, 10, entity)
    )
    .replace(
      /&(nbsp|ndash|mdash|hellip|lsquo|rsquo|ldquo|rdquo);/gi,
      (_, name) => namedEntities[name.toLowerCase()]
    )
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
}

export function toPlainText(value) {
  return stripHtml(decodeHtmlEntities(String(value || '')))
}

export function truncateText(text, maxLength = 120) {
  if (!text) return ''
  const clean = toPlainText(text)
  if (clean.length <= maxLength) return clean
  return clean.slice(0, maxLength).trim() + '…'
}

export function getCategoryColor(slug) {
  if (!slug) return CATEGORY_COLORS[0]
  const sum = slug.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return CATEGORY_COLORS[sum % CATEGORY_COLORS.length]
}

export function injectAdAfterParagraph(
  htmlContent,
  adHtml,
  { afterParagraph = 3, minParagraphs = afterParagraph + 1 } = {}
) {
  const html = String(htmlContent || '')
  if (!html || !adHtml || afterParagraph < 1) {
    return { html, inserted: false }
  }

  const paragraphs = [...html.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/gi)].filter(
    ([paragraph]) => {
      const openingTag = paragraph.match(/^<p\b[^>]*>/i)?.[0] || ''
      const isHidden =
        /\bhidden(?:\s|=|>)/i.test(openingTag) ||
        /\baria-hidden\s*=\s*["']true["']/i.test(openingTag) ||
        /\bstyle\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(
          openingTag
        )

      return !isHidden && toPlainText(paragraph).length > 0
    }
  )

  if (paragraphs.length < Math.max(afterParagraph, minParagraphs)) {
    return { html, inserted: false }
  }

  const target = paragraphs[afterParagraph - 1]
  const insertionIndex = target.index + target[0].length

  return {
    html: `${html.slice(0, insertionIndex)}${adHtml}${html.slice(insertionIndex)}`,
    inserted: true,
  }
}

const VOID_HTML_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'source', 'track', 'wbr',
])

// Returns the end offset of every non-empty <p> that sits at the top level of
// the HTML (not inside a list, table, details, div, ...). Splitting there keeps
// each resulting chunk well-formed.
function findTopLevelParagraphEnds(html) {
  const ends = []
  const tagPattern = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g
  let depth = 0
  let paragraphStart = -1

  for (const match of html.matchAll(tagPattern)) {
    if (match[0].startsWith('<!--')) continue
    const isClosing = match[1] === '/'
    const name = match[2].toLowerCase()

    if (isClosing) {
      depth = Math.max(0, depth - 1)
      if (name === 'p' && depth === 0 && paragraphStart >= 0) {
        const end = match.index + match[0].length
        if (toPlainText(html.slice(paragraphStart, end)).length > 0) ends.push(end)
        paragraphStart = -1
      }
      continue
    }

    if (match[3] === '/' || VOID_HTML_TAGS.has(name)) continue
    if (name === 'p' && depth === 0) paragraphStart = match.index
    depth++
  }

  return ends
}

// Splits HTML into chunks with an ad slot after every `every` top-level
// paragraphs, at most `max` slots, and never after the final paragraph.
export function splitContentForAds(htmlContent, { every = 3, max = 4 } = {}) {
  const html = String(htmlContent || '')
  if (!html || every < 1 || max < 1) return [html]

  const ends = findTopLevelParagraphEnds(html)
  const cutPoints = []
  for (let index = every - 1; index < ends.length - 1 && cutPoints.length < max; index += every) {
    cutPoints.push(ends[index])
  }

  const chunks = []
  let start = 0
  for (const cut of cutPoints) {
    chunks.push(html.slice(start, cut))
    start = cut
  }
  chunks.push(html.slice(start))
  return chunks
}

export function getExcerpt(post, maxLength = 120) {
  const excerpt = post?.excerpt?.rendered || post?.content?.rendered || ''
  return truncateText(excerpt, maxLength)
}

export function getFeaturedImageUrl(post, preferredSize = 'large') {
  const media = post?._embedded?.['wp:featuredmedia']?.[0]
  const sizes = media?.media_details?.sizes || {}
  return (
    sizes?.[preferredSize]?.source_url ||
    sizes?.large?.source_url ||
    sizes?.medium_large?.source_url ||
    media?.source_url ||
    null
  )
}

export function isCmsMediaUrl(url) {
  if (!url) return false

  try {
    const parsed = new URL(url)
    return (
      parsed.hostname.endsWith('.supabase.co') &&
      parsed.pathname.startsWith('/storage/v1/object/public/cms-media/')
    )
  } catch {
    return false
  }
}

export function getFeaturedImageAlt(post) {
  return toPlainText(
    post?._embedded?.['wp:featuredmedia']?.[0]?.alt_text ||
    post?.title?.rendered ||
    ''
  )
}

export function getPostAuthor(post) {
  return post?._embedded?.['author']?.[0] || null
}

export function getPostCategories(post) {
  return post?._embedded?.['wp:term']?.[0] || []
}

export function getFirstCategory(post) {
  const cats = getPostCategories(post)
  return cats.find((c) => c.taxonomy === 'category') || null
}

export function getAuthorPath(author) {
  const slug = author?.slug || String(author?.name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return slug ? `/author/${slug}` : '/about-us'
}

export function optimizeContentImages(html = '') {
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    let optimized = tag
    const source =
      getHtmlAttribute(optimized, 'src') ||
      getHtmlAttribute(optimized, 'data-src') ||
      ''
    const existingSrcset =
      getHtmlAttribute(optimized, 'srcset') ||
      getHtmlAttribute(optimized, 'data-srcset')
    const dimensions = getImageDimensions(optimized, source, existingSrcset)

    if (!/\bloading\s*=/i.test(optimized)) {
      optimized = optimized.replace('<img', '<img loading="lazy"')
    }
    if (!/\bdecoding\s*=/i.test(optimized)) {
      optimized = optimized.replace('<img', '<img decoding="async"')
    }
    if (!/\bwidth\s*=/i.test(optimized)) {
      optimized = optimized.replace(
        '<img',
        `<img width="${dimensions.width}"`
      )
    }
    if (!/\bheight\s*=/i.test(optimized)) {
      optimized = optimized.replace(
        '<img',
        `<img height="${dimensions.height}"`
      )
    }
    if (!/\bsizes\s*=/i.test(optimized)) {
      optimized = optimized.replace(
        '<img',
        '<img sizes="(max-width: 768px) 100vw, 768px"'
      )
    }
    return optimized
  })
}

function getHtmlAttribute(tag, name) {
  const match = tag.match(
    new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, 'i')
  )
  return match?.[1] || ''
}

function getImageDimensions(tag, source, srcset) {
  const width = Number.parseInt(getHtmlAttribute(tag, 'width'), 10)
  const height = Number.parseInt(getHtmlAttribute(tag, 'height'), 10)
  if (width > 0 && height > 0) return { width, height }

  const candidates = [source, ...(srcset || '').split(',')]
  for (const candidate of candidates) {
    const match = candidate.match(
      /-(\d+)x(\d+)(?=\.[a-z0-9]+(?:[?\s]|$))/i
    )
    if (match) {
      return {
        width: Number.parseInt(match[1], 10),
        height: Number.parseInt(match[2], 10),
      }
    }
  }

  return { width: 800, height: 450 }
}
