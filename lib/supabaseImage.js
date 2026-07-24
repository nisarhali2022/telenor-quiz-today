const CMS_OBJECT_PATH = '/storage/v1/object/public/cms-media/'
const CMS_RENDER_PATH = '/storage/v1/render/image/public/cms-media/'

function clampInteger(value, minimum, maximum, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(maximum, Math.max(minimum, Math.round(number)))
}

export function supabaseImageLoader({ src, width, quality }) {
  try {
    const source = new URL(src)
    if (
      !source.hostname.endsWith('.supabase.co') ||
      !source.pathname.startsWith(CMS_OBJECT_PATH)
    ) {
      return src
    }

    const transformed = new URL(source.origin)
    transformed.pathname = source.pathname.replace(
      CMS_OBJECT_PATH,
      CMS_RENDER_PATH
    )
    transformed.searchParams.set(
      'width',
      String(clampInteger(width, 1, 2500, 1200))
    )
    transformed.searchParams.set(
      'quality',
      String(clampInteger(quality, 20, 100, 75))
    )
    transformed.searchParams.set('resize', 'contain')

    return transformed.toString()
  } catch {
    return src
  }
}

export function getSupabaseImageSrcSet(src, widths, quality = 75) {
  const candidates = [...new Set(widths)]
    .map((width) => clampInteger(width, 1, 2500, null))
    .filter(Boolean)
    .sort((left, right) => left - right)

  return candidates
    .map(
      (width) =>
        `${supabaseImageLoader({ src, width, quality })} ${width}w`
    )
    .join(', ')
}
