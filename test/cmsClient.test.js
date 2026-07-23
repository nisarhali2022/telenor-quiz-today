import test from 'node:test'
import assert from 'node:assert/strict'
import { formatCmsTemplate } from '../lib/cms/index.js'
import {
  getConfiguredCmsDomain,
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

test('public CMS reads require one configured domain matching the site URL', () => {
  assert.equal(
    getConfiguredCmsDomain(
      'www.telenorquiztoday.com.pk',
      'https://telenorquiztoday.com.pk'
    ),
    'telenorquiztoday.com.pk'
  )
  assert.throws(
    () => getConfiguredCmsDomain('', 'https://telenorquiztoday.com.pk'),
    /CMS_SITE_DOMAIN is required/
  )
  assert.throws(
    () =>
      getConfiguredCmsDomain(
        'teleanswertoday.pk',
        'https://telenorquiztoday.com.pk'
      ),
    /must match the public site hostname/
  )
})

test('public CMS client no longer derives the website from request headers', async () => {
  const { readFile } = await import('node:fs/promises')
  const source = await readFile('lib/cms/index.js', 'utf8')

  assert.doesNotMatch(source, /next\/headers/)
  assert.doesNotMatch(source, /x-forwarded-host/)
  assert.match(source, /getConfiguredCmsDomain/)
})
