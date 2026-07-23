import crypto from 'node:crypto'

export function verifyCmsRevalidationSecret(request, expectedSecret) {
  const provided = request.headers.get('x-cms-revalidation-secret') || ''
  const expected = String(expectedSecret || '')
  const left = Buffer.from(provided)
  const right = Buffer.from(expected)
  return Boolean(expected) && left.length === right.length && crypto.timingSafeEqual(left, right)
}

export function normalizeCmsRevalidationPayload(payload = {}) {
  const normalizedPaths = []
  const seenPaths = new Set()

  for (const value of Array.isArray(payload.paths) ? payload.paths : []) {
    const path = normalizeCmsRevalidationPath(value)
    if (!path || seenPaths.has(path)) continue
    seenPaths.add(path)
    normalizedPaths.push(path)
    if (normalizedPaths.length === 50) break
  }

  return {
    event: payload.event || null,
    paths: normalizedPaths,
    resourceType: payload.resourceType || null,
    resourceId: payload.resourceId || null,
  }
}

export function normalizeCmsRevalidationPath(value) {
  const path = typeof value === 'string' ? value.trim() : ''
  if (
    !path.startsWith('/') ||
    path.startsWith('//') ||
    /[?#\\]/.test(path) ||
    /(?:^|\/)\.{1,2}(?:\/|$)/.test(path)
  ) {
    return null
  }

  return path === '/' ? '/' : path.replace(/\/+$/, '') || '/'
}
