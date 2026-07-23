import { getSiteSettings } from '@/lib/cms'
import { SITE_CONFIG } from '@/lib/constants'
import { normalizeRobotsTxt } from '@/lib/robots'

export async function GET() {
  const settings = await getSiteSettings()
  const body = normalizeRobotsTxt(settings?.robotsTxt, SITE_CONFIG.siteUrl)

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
    },
  })
}
