const EXCLUDED_PATHS = /^(?:\/api(?:\/|$)|\/_next(?:\/|$)|\/favicon\.ico$|\/robots\.txt$|\/ads\.txt$|\/sitemap(?:_index)?\.xml$|\/(?:post|page|category)-sitemap\.xml$)/i

export function normalizeRedirectPath(pathname) {
  const path = String(pathname || '').trim()
  if (
    !path.startsWith('/') ||
    path.startsWith('//') ||
    /[?#\\]/.test(path)
  ) {
    return null
  }
  return path === '/' ? '/' : path.replace(/\/+$/, '') || '/'
}

export function isExcludedRedirectPath(pathname) {
  return EXCLUDED_PATHS.test(pathname) || /\.[a-z0-9]+$/i.test(pathname)
}

export function getActiveRedirectSourcePaths(records = []) {
  const sources = new Set()
  for (const record of Array.isArray(records) ? records : []) {
    const source = normalizeRedirectPath(
      record?.from_path || record?.fromPath
    )
    if (source) sources.add(source)
  }
  return sources
}
