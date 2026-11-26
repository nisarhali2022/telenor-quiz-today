import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

function read(filePath) {
  return readFileSync(filePath, 'utf8')
}

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return sourceFiles(full)
    return /\.(jsx?|cjs|mjs)$/.test(name) ? [full] : []
  })
}

const MANUAL_AD_MARKERS =
  /class(?:Name)?="adsbygoogle"|adsbygoogle\s*=|\.push\(\{\}\)|data-ad-slot|data-ad-client|AdBanner|AdImage|AdInArticle|AdInFeed|AdMultiplex|SideRailAds|HouseAd|AdSenseUnit|splitContentForAds|inFeedAd/

test('AdSense loads once from the layout so Google Auto ads can place ads', () => {
  const layout = read('app/layout.jsx')

  assert.equal(
    (layout.match(/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=/g) || [])
      .length,
    1
  )
  assert.match(layout, /\{hasAdSenseClient && \(/)
  assert.match(layout, /adsense\.enabled === true/)
  assert.match(layout, /crossOrigin="anonymous"/)
})

test('no page or component places a manual ad unit', () => {
  const files = [...sourceFiles('app'), ...sourceFiles('components'), ...sourceFiles('lib')]
  for (const file of files) {
    assert.doesNotMatch(read(file), MANUAL_AD_MARKERS, file)
  }
})

test('the manual ad components and helpers are gone', () => {
  for (const file of [
    'components/ads',
    'lib/adSizes.js',
    'components/ads/AdBanner.jsx',
    'components/ads/AdSenseUnit.jsx',
  ]) {
    assert.equal(existsSync(file), false, file)
  }

  const constants = read('lib/constants.js')
  assert.doesNotMatch(constants, /AD_SLOTS|AD_POSITIONS|hasConfiguredAdSlot/)
})

test('ads.txt still authorizes the AdSense publisher for Auto ads', () => {
  const adsTxtRoute = read('app/ads.txt/route.js')

  assert.match(adsTxtRoute, /adsense\.enabled === true/)
  assert.match(adsTxtRoute, /adsense\.adsTxt/)
})
