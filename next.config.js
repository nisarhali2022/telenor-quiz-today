const {
  RedirectValidationError,
  fetchCmsStaticRedirects,
} = require('./lib/staticRedirects.cjs')

function getSupabaseImagePattern() {
  const apiUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''

  if (!apiUrl) return null

  try {
    const { protocol, hostname } = new URL(apiUrl)

    return {
      protocol: protocol.replace(':', ''),
      hostname,
      pathname: '/storage/v1/object/public/cms-media/**',
    }
  } catch {
    return null
  }
}

const supabaseImagePattern = getSupabaseImagePattern()
const cspReportOnly = process.env.CSP_REPORT_ONLY === 'true'
const contentSecurityPolicyReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: https://*.supabase.co",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net",
  "connect-src 'self' https://*.supabase.co https://www.google-analytics.com https://region1.google-analytics.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
].join('; ')

// URL patterns from the old site that Google still crawls (Search Console: 404s).
// Each points to the page that replaced it; CMS redirects are checked first.
const LEGACY_URL_REDIRECTS = [
  // /category/telecom/page/2 -> /telecom?page=2
  { source: '/category/:slug/page/:page(\\d+)', destination: '/:slug?page=:page', permanent: true },
  // /category/telecom -> /telecom
  { source: '/category/:slug', destination: '/:slug', permanent: true },
  // /blog/page/2, /telecom/page/3 -> /blog?page=2, /telecom?page=3
  { source: '/:section/page/:page(\\d+)', destination: '/:section?page=:page', permanent: true },
  // Old author URL -> current author page
  { source: '/author/nisarhaligmail-com', destination: '/author/muhammad-shabbar', permanent: true },
  // The daily quiz now lives on the homepage
  { source: '/uncategorized', destination: '/', permanent: true },
  { source: '/uncategorized/daily-quiz', destination: '/', permanent: true },
]

async function getCmsBuildRedirects() {
  const settings = {
    domain: process.env.CMS_SITE_DOMAIN,
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }
  const hasConfiguration = Object.values(settings).every(Boolean)

  if (!hasConfiguration) {
    const message =
      'CMS redirect configuration is incomplete; CMS redirects are unavailable.'
    if (process.env.NODE_ENV === 'production') throw new Error(message)
    console.warn(message)
    return []
  }

  try {
    return await fetchCmsStaticRedirects(settings)
  } catch (error) {
    if (
      process.env.NODE_ENV === 'production' ||
      error instanceof RedirectValidationError
    ) {
      throw error
    }
    console.warn(`CMS redirects were skipped: ${error.message}`)
    return []
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  experimental: {
    // Put the (small, ~8 KB) CSS directly into the HTML instead of a separate
    // render-blocking request, so the first paint (FCP/LCP) happens sooner.
    inlineCss: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [320, 384, 420, 640, 750, 828, 1080, 1200],
    imageSizes: [32, 48, 64, 96, 128, 160, 256, 384],
    qualities: [60, 70, 75],
    minimumCacheTTL: 86400,
    remotePatterns: supabaseImagePattern ? [supabaseImagePattern] : [],
  },
   async headers() {
    return [
      {
        source: '/(.*)\\.(css|css\\.map)$',
        headers: [
          { key: 'Content-Type', value: 'text/css' },
        ],
      },

      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
          },
          // Opt-in only (CSP_REPORT_ONLY=true): reports policy violations
          // without blocking anything, so ads and analytics keep working.
          ...(cspReportOnly
            ? [{ key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicyReportOnly }]
            : []),
        ],
      },
      // Blog, category and author pages read ?page=N, so Next renders them per
      // request. Cache them at Vercel's CDN (the query string is part of the key).
      ...[
        '/blog',
        '/author/:slug',
        '/:slug((?!api$|admin$|search$|_next$)[^/.]+)',
      ].map((source) => ({
        source,
        headers: [
          {
            key: 'Vercel-CDN-Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=3600',
          },
        ],
      })),
    ]
  },
  async redirects() {
    return [...(await getCmsBuildRedirects()), ...LEGACY_URL_REDIRECTS]
  },
}

module.exports = nextConfig
