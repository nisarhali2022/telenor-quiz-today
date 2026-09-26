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
      // Static public assets: favicon, icons, images
      {
        source: '/(favicon\\.ico|favicon\\.png|apple-touch-icon\\.png|icon\\.png)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/assets/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Fonts (if served from /public/fonts)
      {
        source: '/(.*)\\.(woff2|woff|ttf|otf)$',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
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
        ],
      },
    ]
  },
  async redirects() {
    return getCmsBuildRedirects()
  },
}

module.exports = nextConfig
