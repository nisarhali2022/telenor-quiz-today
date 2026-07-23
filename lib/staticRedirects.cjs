class RedirectValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'RedirectValidationError'
  }
}

const APP_OWNED_PATHS = new Set([
  '/',
  '/about',
  '/about-us',
  '/ads.txt',
  '/blog',
  '/category-sitemap.xml',
  '/contact',
  '/contact-us',
  '/corrections-policy',
  '/disclaimer',
  '/editorial-policy',
  '/page-sitemap.xml',
  '/post-sitemap.xml',
  '/privacy',
  '/privacy-policy',
  '/robots.txt',
  '/search',
  '/sitemap.xml',
  '/sitemap_index.xml',
  '/telenor-quiz-today',
  '/terms-of-service',
])

const APP_ALIAS_REDIRECTS = new Map([
  ['/about', '/about-us'],
  ['/contact', '/contact-us'],
  ['/privacy', '/privacy-policy'],
  ['/telenor-quiz-today', '/'],
])

const SYSTEM_PATH_PATTERN =
  /^\/(?:api|_next)(?:\/|$)|^\/(?:favicon\.ico|robots\.txt|ads\.txt|sitemap(?:_index)?\.xml|(?:post|page|category)-sitemap\.xml)$/i
const PUBLIC_ASSET_PATTERN =
  /\.(?:avif|css|gif|ico|jpe?g|js|json|map|png|svg|txt|webmanifest|webp|woff2?|xml)$/i

function normalizeDomain(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .replace(/:\d+$/, '')
    .replace(/^www\./, '')
}

function normalizePathname(pathname) {
  return pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/'
}

function normalizeSourcePath(value) {
  const source = String(value || '').trim()
  if (
    !source ||
    !source.startsWith('/') ||
    source.startsWith('//') ||
    /[?#\\]/.test(source)
  ) {
    throw new RedirectValidationError(
      `Invalid redirect source: ${source || '(empty)'}`
    )
  }

  const normalized = normalizePathname(source)
  if (
    (APP_OWNED_PATHS.has(normalized) ||
      SYSTEM_PATH_PATTERN.test(normalized)) &&
    !APP_ALIAS_REDIRECTS.has(normalized)
  ) {
    throw new RedirectValidationError(
      `Redirect source is owned by the application: ${normalized}`
    )
  }

  if (PUBLIC_ASSET_PATTERN.test(normalized)) {
    throw new RedirectValidationError(
      `Redirect source cannot be a public asset: ${normalized}`
    )
  }

  return normalized
}

function normalizeDestination(value, domain) {
  const destination = String(value || '').trim()
  const normalizedDomain = normalizeDomain(domain)
  if (!destination || destination.startsWith('//')) {
    throw new RedirectValidationError(
      `Invalid redirect destination: ${destination || '(empty)'}`
    )
  }

  let url
  try {
    url = destination.startsWith('/')
      ? new URL(destination, `https://${normalizedDomain}`)
      : new URL(destination)
  } catch {
    throw new RedirectValidationError(
      `Invalid redirect destination: ${destination}`
    )
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    normalizeDomain(url.hostname) !== normalizedDomain ||
    url.username ||
    url.password ||
    url.port
  ) {
    throw new RedirectValidationError(
      `Redirect destination must stay on ${normalizedDomain}: ${destination}`
    )
  }

  const pathname = normalizePathname(url.pathname)
  if (SYSTEM_PATH_PATTERN.test(pathname)) {
    throw new RedirectValidationError(
      `Redirect destination cannot be a system route: ${pathname}`
    )
  }

  return `${pathname}${url.search}`
}

function normalizeRedirectType(value) {
  const redirectType = Number(value)
  if (redirectType !== 301 && redirectType !== 302) {
    throw new RedirectValidationError(
      `Unsupported redirect type: ${value}`
    )
  }
  return redirectType
}

function addContentPath(paths, value) {
  const path = String(value || '').trim()
  if (!path || !path.startsWith('/') || path.startsWith('//')) return
  paths.add(normalizePathname(path.split(/[?#]/)[0]))
}

function collectPublicContentPaths(index = {}) {
  const paths = new Set(APP_OWNED_PATHS)

  for (const item of [
    ...(index.templates || []),
    ...(index.pages || []),
    ...(index.categories || []),
    ...(index.authors || []),
  ]) {
    addContentPath(paths, item?.path)
  }

  for (const post of index.posts || []) {
    if (post?.categorySlug && post?.slug) {
      addContentPath(paths, `/${post.categorySlug}/${post.slug}`)
    }
  }

  return paths
}

function createStaticRedirects(records, domain, publicContentPaths = new Set()) {
  const normalizedDomain = normalizeDomain(domain)
  if (!normalizedDomain) {
    throw new RedirectValidationError(
      'CMS_SITE_DOMAIN is required to build CMS redirects.'
    )
  }

  const normalizedRecords = []
  const recordsBySource = new Map()

  for (const record of Array.isArray(records) ? records : []) {
    const source = normalizeSourcePath(record?.from_path || record?.fromPath)
    const destination = normalizeDestination(
      record?.to_url || record?.toUrl,
      normalizedDomain
    )
    const statusCode = normalizeRedirectType(
      record?.redirect_type ?? record?.redirectType
    )
    const destinationPath = destination.split('?')[0]
    const approvedAliasDestination = APP_ALIAS_REDIRECTS.get(source)

    if (
      approvedAliasDestination &&
      destination !== approvedAliasDestination
    ) {
      throw new RedirectValidationError(
        `Application alias ${source} may only redirect to ${approvedAliasDestination}.`
      )
    }

    if (source === destinationPath) {
      throw new RedirectValidationError(
        `Redirect loop detected for ${source}`
      )
    }
    if (recordsBySource.has(source)) {
      throw new RedirectValidationError(
        `Duplicate redirect source: ${source}`
      )
    }
    if (publicContentPaths.has(source) && !approvedAliasDestination) {
      throw new RedirectValidationError(
        `Redirect source collides with a published route: ${source}`
      )
    }

    const normalizedRecord = {
      source,
      destination,
      destinationPath,
      statusCode,
    }
    recordsBySource.set(source, normalizedRecord)
    normalizedRecords.push(normalizedRecord)
  }

  for (const record of normalizedRecords) {
    if (recordsBySource.has(record.destinationPath)) {
      throw new RedirectValidationError(
        `Redirect chain or cycle detected: ${record.source} -> ${record.destinationPath}`
      )
    }
  }

  return normalizedRecords.map(({ source, destination, statusCode }) => ({
    source,
    destination,
    statusCode,
  }))
}

async function fetchRpc({
  functionName,
  body,
  supabaseUrl,
  supabaseAnonKey,
  fetchImpl,
}) {
  const response = await fetchImpl(
    `${supabaseUrl}/rest/v1/rpc/${functionName}`,
    {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    }
  )

  if (!response.ok) {
    throw new Error(
      `CMS ${functionName} feed failed with ${response.status}.`
    )
  }

  return response.json()
}

async function fetchCmsStaticRedirects({
  domain,
  supabaseUrl,
  supabaseAnonKey,
  fetchImpl = fetch,
}) {
  const normalizedDomain = normalizeDomain(domain)
  const normalizedUrl = String(supabaseUrl || '').replace(/\/$/, '')
  const key = String(supabaseAnonKey || '')
  if (!normalizedDomain || !normalizedUrl || !key) {
    throw new Error(
      'CMS_SITE_DOMAIN, NEXT_PUBLIC_SUPABASE_URL, and NEXT_PUBLIC_SUPABASE_ANON_KEY are required to build CMS redirects.'
    )
  }

  const [records, contentIndex] = await Promise.all([
    fetchRpc({
      functionName: 'list_public_redirects',
      body: { domain: normalizedDomain },
      supabaseUrl: normalizedUrl,
      supabaseAnonKey: key,
      fetchImpl,
    }),
    fetchRpc({
      functionName: 'list_public_content_index',
      body: { domain: normalizedDomain },
      supabaseUrl: normalizedUrl,
      supabaseAnonKey: key,
      fetchImpl,
    }),
  ])

  if (!Array.isArray(records) || !contentIndex || typeof contentIndex !== 'object') {
    throw new Error('CMS redirect or content feed returned an invalid response.')
  }

  return createStaticRedirects(
    records,
    normalizedDomain,
    collectPublicContentPaths(contentIndex)
  )
}

module.exports = {
  APP_ALIAS_REDIRECTS,
  APP_OWNED_PATHS,
  RedirectValidationError,
  collectPublicContentPaths,
  createStaticRedirects,
  fetchCmsStaticRedirects,
  normalizeDestination,
  normalizeRedirectType,
  normalizeSourcePath,
}
