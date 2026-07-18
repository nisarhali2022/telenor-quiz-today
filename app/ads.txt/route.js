import { getSiteSettings } from '@/lib/cms'

export async function GET() {
  const adsense = (await getSiteSettings())?.adsense || {}
  const adsTxt = adsense.enabled === true
    ? String(adsense.adsTxt || '').trim()
    : ''

  return new Response(adsTxt, {
    status: adsTxt ? 200 : 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
    },
  })
}
