import { getSiteSettings } from '@/lib/cms'
import { SITE_CONFIG } from '@/lib/constants'

export async function GET() {
  const settings = await getSiteSettings()
  const configuredRobots = String(settings?.robotsTxt || '').trim()
  const body = configuredRobots || [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    `Sitemap: ${SITE_CONFIG.siteUrl}/sitemap_index.xml`,
  ].join('\n')

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
    },
  })
}
