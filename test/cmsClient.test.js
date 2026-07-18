import test from 'node:test'
import assert from 'node:assert/strict'
import { formatCmsTemplate } from '../lib/cms/index.js'
import {
  normalizeCmsDomain,
  resolveCmsDomain,
} from '../lib/cmsDomain.js'

test('CMS date templates replace only the supported date token', () => {
  assert.equal(formatCmsTemplate('Quiz Answers for {date}', '14 July 2026'), 'Quiz Answers for 14 July 2026')
  assert.equal(formatCmsTemplate('No dynamic value', '14 July 2026'), 'No dynamic value')
})

test('local and preview hosts resolve through CMS_SITE_DOMAIN', () => {
  const configuredDomain = 'test.telenorquiztoday.com.pk'

  assert.equal(resolveCmsDomain('localhost:3000', configuredDomain), configuredDomain)
  assert.equal(resolveCmsDomain('127.0.0.1:3000', configuredDomain), configuredDomain)
  assert.equal(resolveCmsDomain('[::1]:3000', configuredDomain), configuredDomain)
  assert.equal(resolveCmsDomain('preview-site.vercel.app', configuredDomain), configuredDomain)
  assert.equal(resolveCmsDomain('www.example.com', configuredDomain), 'example.com')
})

test('CMS domain normalization keeps loopback IPv6 and removes ports', () => {
  assert.equal(normalizeCmsDomain('https://test.telenorquiztoday.com.pk/path'), 'test.telenorquiztoday.com.pk')
  assert.equal(normalizeCmsDomain('127.0.0.1:3000'), '127.0.0.1')
  assert.equal(normalizeCmsDomain('[::1]:3000'), '::1')
})
