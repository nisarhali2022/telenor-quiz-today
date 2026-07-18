import { createHomepageAnchorId } from './homeAnchors.js'

const QUIZ_HEADING_PATTERN = /<h([1-6])\b[^>]*>\s*Today\s+Telenor\s+Answer(?:\s+[^<]*)?\s*<\/h\1>/i
const HEADING_PATTERN = /<h([1-4])\b([^>]*)>([\s\S]*?)<\/h\1>/gi
const ID_ATTRIBUTE_PATTERN = /\bid\s*=\s*(["'])(.*?)\1/i
const LEADING_LATEST_NEWS_HEADING_PATTERN = /^(?:\s|<p\b[^>]*>\s*(?:<br\s*\/?>)?\s*<\/p>)*<h([1-6])\b[^>]*>\s*Latest\s+News\s*<\/h\1>/i
const LEADING_PARAGRAPH_PATTERN = /^\s*<p\b[^>]*>([\s\S]*?)<\/p>/i

function getHeadingText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function getUniqueAnchorId(baseId, usedIds) {
  const safeBaseId = baseId || 'section'
  let candidate = safeBaseId
  let suffix = 2

  while (usedIds.has(candidate)) {
    candidate = `${safeBaseId}-${suffix}`
    suffix += 1
  }

  usedIds.add(candidate)
  return candidate
}

export function splitHomeContentAtQuizHeading(value) {
  const html = String(value || '')
  const match = QUIZ_HEADING_PATTERN.exec(html)

  if (!match || match.index === undefined) {
    return {
      beforeHtml: html,
      quizHeadingHtml: '',
      afterHtml: '',
      foundQuizHeading: false,
    }
  }

  const headingStart = match.index
  const headingEnd = headingStart + match[0].length
  return {
    beforeHtml: html.slice(0, headingStart),
    quizHeadingHtml: match[0],
    afterHtml: html.slice(headingEnd),
    foundQuizHeading: true,
  }
}

/**
 * Adds stable anchors to editor-authored headings and returns the matching TOC data.
 * The same Set can be passed to multiple content blocks to prevent duplicate anchors.
 */
export function prepareHomeContent(value, usedAnchorIds = new Set()) {
  const headings = []
  const html = String(value || '')

  const htmlWithAnchors = html.replace(
    HEADING_PATTERN,
    (fullMatch, level, attributes, innerHtml) => {
      const text = getHeadingText(innerHtml)
      if (!text) return fullMatch

      const existingId = String(attributes || '').match(ID_ATTRIBUTE_PATTERN)?.[2]
      const id = getUniqueAnchorId(
        existingId || createHomepageAnchorId(text),
        usedAnchorIds
      )
      const attributesWithId = existingId
        ? String(attributes).replace(ID_ATTRIBUTE_PATTERN, `id="${id}"`)
        : `${attributes} id="${id}"`

      headings.push({ id, level: Number(level), text })
      return `<h${level}${attributesWithId}>${innerHtml}</h${level}>`
    }
  )

  return { headings, html: htmlWithAnchors }
}

/**
 * The imported homepage includes an old Latest News heading and link.
 * The public page now renders the actual six-card Latest News section in that spot.
 */
export function removeInitialDuplicateLatestNews(value) {
  const html = String(value || '')
  const headingMatch = html.match(LEADING_LATEST_NEWS_HEADING_PATTERN)

  if (!headingMatch) return html

  const remainingHtml = html.slice(headingMatch[0].length)
  const leadingParagraphMatch = remainingHtml.match(LEADING_PARAGRAPH_PATTERN)
  if (!leadingParagraphMatch) return remainingHtml

  const paragraphText = getHeadingText(leadingParagraphMatch[1])
  if (!/Explore\s+Today\s+Top\s+News\s*(?:&|and)\s*Blog/i.test(paragraphText)) {
    return remainingHtml
  }

  return remainingHtml.slice(leadingParagraphMatch[0].length)
}
