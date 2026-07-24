/* eslint-disable @next/next/no-img-element */

import {
  getSupabaseImageSrcSet,
  supabaseImageLoader,
} from '@/lib/supabaseImage'

export default function SupabaseImage({
  src,
  alt,
  widths,
  width,
  height,
  sizes,
  quality = 75,
  priority = false,
  fill = false,
  className = '',
}) {
  const responsiveWidths = widths?.length ? widths : [width]
  const fallbackWidth = Math.max(...responsiveWidths)
  const style = fill
    ? {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      }
    : undefined

  return (
    <img
      src={supabaseImageLoader({
        src,
        width: fallbackWidth,
        quality,
      })}
      srcSet={getSupabaseImageSrcSet(src, responsiveWidths, quality)}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
      style={style}
    />
  )
}
