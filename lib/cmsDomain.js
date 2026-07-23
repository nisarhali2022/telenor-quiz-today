const LOCAL_OR_PREVIEW_HOSTS = new Set(['localhost', '127.0.0.1', '::1'])

export function normalizeCmsDomain(value) {
  const host = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]

  if (!host) return ''

  if (host.startsWith('[')) {
    const closingBracket = host.indexOf(']')
    if (closingBracket > 0) return host.slice(1, closingBracket)
  }

  if (host === '::1') return host

  return host
    .replace(/:\d+$/, '')
    .replace(/^www\./, '')
}

export function shouldUseConfiguredCmsDomain(host) {
  return !host || LOCAL_OR_PREVIEW_HOSTS.has(host) || host.endsWith('.vercel.app')
}

export function resolveCmsDomain(hostValue, configuredValue) {
  const host = normalizeCmsDomain(hostValue)
  const configuredDomain = normalizeCmsDomain(configuredValue)

  if (configuredDomain && shouldUseConfiguredCmsDomain(host)) {
    return configuredDomain
  }

  return host || configuredDomain
}

export function getConfiguredCmsDomain(configuredValue, siteUrl) {
  const configuredDomain = normalizeCmsDomain(configuredValue)
  const publicDomain = normalizeCmsDomain(siteUrl)

  if (!configuredDomain) {
    throw new Error('CMS_SITE_DOMAIN is required for public CMS reads.')
  }

  if (!publicDomain) {
    throw new Error('The public site URL must contain a valid hostname.')
  }

  if (configuredDomain !== publicDomain) {
    throw new Error(
      `CMS_SITE_DOMAIN must match the public site hostname (${publicDomain}).`
    )
  }

  return configuredDomain
}
