'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Shown in an ad spot when Google has no ad or the ad script is blocked, so
// the reserved space is never left empty. It promotes the site's own sections
// and is clearly site content, not styled to look like a Google ad.
const PROMOS = [
  {
    title: "Today's Telenor Quiz Answers",
    text: 'All 5 answers, updated every day.',
    cta: 'See answers',
    href: '/',
  },
  {
    title: 'Latest Telecom News',
    text: 'Jazz, Zong, Telenor and Ufone updates.',
    cta: 'Read news',
    href: '/telecom',
  },
  {
    title: 'Telenor Codes & Offers',
    text: 'Packages, codes and tips for Telenor users.',
    cta: 'Explore',
    href: '/telenor',
  },
  {
    title: 'Tech News & Guides',
    text: 'Phones, apps and how-to guides.',
    cta: 'Read more',
    href: '/tech',
  },
  {
    title: 'Read Our Blog',
    text: 'News, updates and helpful articles.',
    cta: 'Visit blog',
    href: '/blog',
  },
]

function pickPromo(placementKey, pathname) {
  const options = PROMOS.filter((promo) => promo.href !== pathname)
  let hash = 0
  for (const char of String(placementKey || '')) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return options[hash % options.length]
}

export default function HouseAd({ width, height, placementKey }) {
  const pathname = usePathname()
  const promo = pickPromo(placementKey, pathname)
  // Short banners (468x60, 728x90, 320x100) lay out in a row; boxes stack.
  const isRow = height && width && height <= 100

  return (
    <Link
      href={promo.href}
      // Several promos can be on screen; don't prefetch each target page.
      prefetch={false}
      className={`flex overflow-hidden rounded-lg border border-border bg-surface px-4 text-text-primary no-underline transition-colors hover:border-accent ${
        isRow
          ? 'flex-row items-center justify-between gap-3 py-2'
          : 'flex-col items-center justify-center gap-2 py-4 text-center'
      }`}
      style={{
        width: width ? `${width}px` : '100%',
        maxWidth: '100%',
        height: height ? `${height}px` : '100%',
        minHeight: height ? undefined : '200px',
      }}
      data-house-ad
    >
      <span className={isRow ? 'min-w-0' : ''}>
        <span className="block font-heading text-[15px] font-bold leading-snug">
          {promo.title}
        </span>
        {!isRow || width >= 468 ? (
          <span className="mt-0.5 block text-[13px] leading-snug text-text-secondary">
            {promo.text}
          </span>
        ) : null}
      </span>
      <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-white">
        {promo.cta}
      </span>
    </Link>
  )
}
