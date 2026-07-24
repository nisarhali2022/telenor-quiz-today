import Image from 'next/image'
import {
  getFeaturedImageUrl,
  getFeaturedImageAlt,
  getCategoryColor,
  getFirstCategory,
  isCmsMediaUrl,
} from '@/lib/utils'
import SupabaseImage from '@/components/ui/SupabaseImage'

export default function FeaturedImage({
  post,
  priority = false,
  fill = false,
  className = '',
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 70vw, 800px',
  quality = 70,
}) {
  const src = getFeaturedImageUrl(post)
  const alt = getFeaturedImageAlt(post)
  const category = getFirstCategory(post)
  const fallbackColor = getCategoryColor(category?.slug || 'default')
  const cmsMedia = isCmsMediaUrl(src)

  if (!src) {
    return (
      <div className={`${fallbackColor} flex items-center justify-center w-full h-full min-h-[200px] ${className}`}>
        <span className="text-white font-heading font-bold text-base px-4 text-center opacity-90">
          Telenor Quiz Today
        </span>
      </div>
    )
  }

  if (fill) {
    if (cmsMedia) {
      return (
        <SupabaseImage
          src={src}
          alt={alt}
          fill
          width={1200}
          height={675}
          widths={[320, 400, 640, 800, 1200]}
          priority={priority}
          className={`object-cover ${className}`}
          sizes={sizes}
          quality={quality}
        />
      )
    }

    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        fetchPriority={priority ? 'high' : undefined}
        className={`object-cover ${className}`}
        sizes={sizes}
        quality={quality}
      />
    )
  }

  if (cmsMedia) {
    return (
      <SupabaseImage
        src={src}
        alt={alt}
        width={1200}
        height={675}
        widths={[640, 800, 1200]}
        priority={priority}
        className={`w-full h-auto object-cover ${className}`}
        sizes={sizes}
        quality={quality}
      />
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={450}
      priority={priority}
      fetchPriority={priority ? 'high' : undefined}
      className={`w-full h-auto object-cover ${className}`}
      sizes={sizes}
      quality={quality}
    />
  )
}
