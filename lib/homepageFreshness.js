import { getKarachiDateISO, getSeoKarachiDateISO } from './date'

export const HOMEPAGE_FRESHNESS_PATHS = [
  '/',
  '/sitemap_index.xml',
  '/page-sitemap.xml',
]

export function isAuthorizedCronRequest(request, cronSecret) {
  const authorization = request.headers.get('authorization')
  return Boolean(cronSecret) && authorization === `Bearer ${cronSecret}`
}

export function getHomepageFreshnessSummary(now = new Date()) {
  return {
    visibleKarachiDate: getKarachiDateISO(now),
    seoKarachiDate: getSeoKarachiDateISO(now),
    timestamp: now.toISOString(),
  }
}
