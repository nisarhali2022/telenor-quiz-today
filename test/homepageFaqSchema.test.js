import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildHomepageFaqSchema,
  extractVisibleHomepageFaqs,
} from '../lib/homeFaqs.js'

function faqPair(question, answer) {
  return `<p><strong>Q: ${question}</strong></p><p>A: ${answer}</p>`
}

test('visible homepage FAQ pairs produce matching FAQPage schema', () => {
  const html = [
    '<h2>FAQs - My Telenor Answers Today</h2>',
    faqPair('What is Telenor Quiz Today?', 'It is a daily quiz.'),
    faqPair('Can I win MBs?', 'Yes, rewards may include free MBs.'),
  ].join('')
  const faqs = extractVisibleHomepageFaqs(html)
  const schema = buildHomepageFaqSchema(
    faqs,
    'https://telenorquiztoday.com.pk'
  )

  assert.deepEqual(faqs, [
    {
      question: 'What is Telenor Quiz Today?',
      answer: 'It is a daily quiz.',
    },
    {
      question: 'Can I win MBs?',
      answer: 'Yes, rewards may include free MBs.',
    },
  ])
  assert.equal(schema['@type'], 'FAQPage')
  assert.equal(
    schema['@id'],
    'https://telenorquiztoday.com.pk/#webpage'
  )
  assert.equal(schema.mainEntity.length, 2)
  assert.equal(schema.mainEntity[0].name, faqs[0].question)
  assert.equal(
    schema.mainEntity[0].acceptedAnswer.text,
    faqs[0].answer
  )
})

test('FAQ extraction decodes entities and caps output at six pairs', () => {
  const html = [
    '<h2>FAQs</h2>',
    ...Array.from({ length: 8 }, (_, index) =>
      faqPair(
        `Question ${index + 1} &amp; details?`,
        `Answer ${index + 1} &amp; guidance.`
      )
    ),
  ].join('')
  const faqs = extractVisibleHomepageFaqs(html)

  assert.equal(faqs.length, 6)
  assert.equal(faqs[0].question, 'Question 1 & details?')
  assert.equal(faqs[0].answer, 'Answer 1 & guidance.')
})

test('FAQ extraction rejects duplicates, hidden pairs, and missing answers', () => {
  const html = [
    '<h2>FAQs</h2>',
    faqPair('Valid question?', 'Valid answer.'),
    faqPair('VALID QUESTION?', 'Duplicate answer.'),
    '<p hidden><strong>Q: Hidden question?</strong></p>',
    '<p>A: Hidden answer.</p>',
    '<p><strong>Q: Missing answer?</strong></p>',
    '<p>This is not an answer.</p>',
    '<h2>Next section</h2>',
    faqPair('Outside FAQ section?', 'Must not be included.'),
  ].join('')
  const faqs = extractVisibleHomepageFaqs(html)

  assert.deepEqual(faqs, [
    { question: 'Valid question?', answer: 'Valid answer.' },
  ])
})

test('missing FAQ content produces neither items nor schema', () => {
  assert.deepEqual(
    extractVisibleHomepageFaqs('<h2>Regular section</h2><p>Content</p>'),
    []
  )
  assert.equal(
    buildHomepageFaqSchema([], 'https://telenorquiztoday.com.pk'),
    null
  )
})

test('homepage emits FAQ schema from the same rendered CMS content block', () => {
  const source = readFileSync('app/page.jsx', 'utf8')

  assert.match(
    source,
    /extractVisibleHomepageFaqs\(afterContent\.html\)/
  )
  assert.match(
    source,
    /buildHomepageFaqSchema\(visibleFaqs, homeCanonical\)/
  )
  assert.match(source, /serializeJsonLd\(homepageSchema\)/)
  assert.match(source, /serializeJsonLd\(faqSchema\)/)
  assert.doesNotMatch(source, /<FaqSection/)
})
