export function normalizeRobotsTxt(configuredValue, siteUrl) {
  const officialSitemap = `Sitemap: ${String(siteUrl || '').replace(/\/$/, '')}/sitemap_index.xml`
  const configured = String(configuredValue || '').trim()
  const fallbackRules = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
  ]
  const sourceLines = configured ? configured.split(/\r?\n/) : fallbackRules
  const filteredLines = sourceLines.filter(
    (line) => !/^\s*(?:sitemap|host)\s*:/i.test(line)
  )
  const hasUserAgent = filteredLines.some((line) =>
    /^\s*user-agent\s*:/i.test(line)
  )
  const rules = hasUserAgent ? filteredLines : fallbackRules

  while (rules.length > 0 && !String(rules[rules.length - 1]).trim()) {
    rules.pop()
  }

  return [...rules, '', officialSitemap].join('\n')
}
