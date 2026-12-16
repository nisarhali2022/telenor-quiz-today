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

const FIRST_H1_PATTERN = /<h1\b[^>]*>[\s\S]*?<\/h1>/i

/**
 * From 19:00 PKT the title, schema and sitemap already show tomorrow's date
 * (the SEO date) while the page still shows today's answers. Google rewrites
 * a title that disagrees with the page heading, so in that window the main
 * <h1> shows the SEO date too, followed by a short notice that the new
 * answers arrive at midnight.
 * Outside that window (both dates equal) the HTML is returned unchanged.
 */
export function applyEarlySeoDateHeading(value, { visibleDateLabel, seoDateLabel }) {
  const html = String(value || '')
  if (!visibleDateLabel || !seoDateLabel || visibleDateLabel === seoDateLabel) {
    return html
  }

  const match = FIRST_H1_PATTERN.exec(html)
  if (!match || match.index === undefined || !match[0].includes(visibleDateLabel)) {
    return html
  }

  const heading = match[0].replaceAll(visibleDateLabel, seoDateLabel)
  const notice =
    '<p class="homepage-date-notice">' +
    `<strong>${seoDateLabel} answers will be updated at 12:00 AM (Pakistan time).</strong>` +
    '</p>'

  return (
    html.slice(0, match.index) +
    heading +
    notice +
    html.slice(match.index + match[0].length)
  )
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
 * The public page renders the actual six-card Latest News section in that spot.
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
