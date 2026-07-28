import { toPlainText } from './utils.js'

const HEADING_PATTERN = /<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/gi
const PARAGRAPH_PATTERN = /<p\b([^>]*)>([\s\S]*?)<\/p>/gi
const HIDDEN_ATTRIBUTE_PATTERN =
  /\bhidden\b|\baria-hidden\s*=\s*["']?true\b|\bdisplay\s*:\s*none\b|\bvisibility\s*:\s*hidden\b/i
const MAX_HOMEPAGE_FAQS = 6

function findFaqSection(html) {
  const source = String(html || '')
  const headings = [...source.matchAll(HEADING_PATTERN)]
  const faqHeadingIndex = headings.findIndex((heading) =>
    /^FAQs?\b/i.test(toPlainText(heading[0]))
  )

  if (faqHeadingIndex === -1) return ''

  const faqHeading = headings[faqHeadingIndex]
  const faqLevel = Number(faqHeading[1])
  const contentStart = faqHeading.index + faqHeading[0].length
  const nextPeerHeading = headings
    .slice(faqHeadingIndex + 1)
    .find((heading) => Number(heading[1]) <= faqLevel)
  const contentEnd = nextPeerHeading?.index ?? source.length

  return source.slice(contentStart, contentEnd)
}

function isHiddenParagraph(attributes, innerHtml) {
  if (HIDDEN_ATTRIBUTE_PATTERN.test(attributes || '')) return true

  return [...String(innerHtml || '').matchAll(/<[^>]+>/g)].some((tag) =>
    HIDDEN_ATTRIBUTE_PATTERN.test(tag[0])
  )
}

export function extractVisibleHomepageFaqs(html, limit = MAX_HOMEPAGE_FAQS) {
  const faqSection = findFaqSection(html)
  if (!faqSection) return []

  const paragraphs = [...faqSection.matchAll(PARAGRAPH_PATTERN)].map(
    (paragraph) => ({
      hidden: isHiddenParagraph(paragraph[1], paragraph[2]),
      text: toPlainText(paragraph[2]),
    })
  )
  const safeLimit = Math.min(
    Math.max(Number.parseInt(limit, 10) || 0, 0),
    MAX_HOMEPAGE_FAQS
  )
  if (safeLimit === 0) return []

  const faqs = []
  const seenQuestions = new Set()

  for (let index = 0; index < paragraphs.length - 1; index += 1) {
    const questionParagraph = paragraphs[index]
    const answerParagraph = paragraphs[index + 1]
    const question = questionParagraph.text.match(/^Q:\s*(.+)$/i)?.[1]?.trim()
    const answer = answerParagraph.text.match(/^A:\s*(.+)$/i)?.[1]?.trim()

    if (
      !question ||
      !answer ||
      questionParagraph.hidden ||
      answerParagraph.hidden
    ) {
      continue
    }

    const normalizedQuestion = question.toLowerCase().replace(/\s+/g, ' ')
    if (seenQuestions.has(normalizedQuestion)) {
      index += 1
      continue
    }

    seenQuestions.add(normalizedQuestion)
    faqs.push({ question, answer })
    index += 1

    if (faqs.length === safeLimit) break
  }

  return faqs
}

export function buildHomepageFaqSchema(faqs, canonicalUrl) {
  if (!faqs?.length || !canonicalUrl) return null

  const canonical = String(canonicalUrl)
  const pageId = `${canonical.replace(/\/$/, '')}/#webpage`

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': pageId,
    url: canonical,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}
