import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function read(path) {
  return readFileSync(path, 'utf8')
}

test('homepage metadata and manual-content layout use the requested focus', () => {
  const page = read('app/page.jsx')

  assert.match(page, /Telenor Quiz Today \$\{seoDateLabel\} - Latest My Telenor Answer Today/)
  assert.match(page, /const homeHtml = formatCmsTemplate\(homeContent\.heroText, visibleDateLabel\)/)
  assert.match(page, /const normalizedHomeHtml = normalizeCmsContentLinks\(homeHtml\)/)
  assert.match(page, /splitHomeContentAtQuizHeading\(normalizedHomeHtml\)/)
  assert.match(page, /<QuizAnswerCards questions=\{quiz\?\.questions \|\| \[\]\} \/>/)
  assert.match(page, /heading=\{LATEST_NEWS_HEADING\}/)
  assert.doesNotMatch(page, /Quick Answer - Today Telenor Answer/)
  assert.match(page, /Get all correct Telenor Quiz Today \$\{seoDateLabel\}/)
})

test('homepage info sections use restored f54 section set', () => {
  const sections = read('components/home/QuizInfoSections.jsx')

  assert.match(sections, /What is the Telenor Daily Quiz\?/)
  assert.match(sections, /How to Find the Correct My Telenor Quiz Answers Today Instantly\?/)
  assert.match(sections, /How to Play the Telenor Quiz Today and Win Free MBs\?/)
  assert.match(sections, /Why People Love the Daily Telenor Quiz\?/)
  assert.match(sections, /Who Can Join the Today Telenor Quiz Answer\?/)
  assert.match(sections, /Rewards You Can Get from My Telenor Today Answer/)
  assert.match(sections, /Common Problems and How to Fix Them/)
  assert.match(sections, /Proven Tips to Boost Your Success/)
})

test('fallback FAQs use restored f54 questions', () => {
  const faq = read('components/home/FaqSection.jsx')

  assert.match(faq, /What is the today my Telenor question and answer 2026\?/)
  assert.match(faq, /How many MBs can I win from the Telenor quiz today\?/)
  assert.match(faq, /How often do Telenor quiz answers update\?/)
  assert.match(faq, /Can non-Telenor users participate in the quiz\?/)
  assert.match(faq, /How many times can I play the Telenor quiz each day\?/)
  assert.match(faq, /Where can I find today Telenor question answer\?/)
})
