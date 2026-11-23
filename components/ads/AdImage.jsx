'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import LazyAdSenseUnit from './LazyAdSenseUnit'
import HouseAd from './HouseAd'
import { AD_SLOTS, hasConfiguredAdSlot } from '@/lib/constants'
import { useAdSenseSettings } from './AdSenseProvider'

// Fixed-size display unit. Fixed sizes (300x250, 728x90, 160x600, ...) favour
// image creatives and keep the reserved box exactly the size of the ad, so the
// page never shifts. If Google has no ad, the ad script is blocked, or the ad
// would not fit (AdSense forbids cropped ads), the box shows a HouseAd promo.
export default function AdImage(props) {
  // A new page gets a new ad unit; otherwise the promo fallback from an
  // unfilled ad carries across client-side navigation.
  const pathname = usePathname()
  return <AdImageUnit key={pathname} {...props} />
}

function AdImageUnit({
  width = 300,
  height = 250,
  slot = AD_SLOTS.DISPLAY,
  placementKey,
  eager = false,
  className = '',
}) {
  const { enabled, publisherId } = useAdSenseSettings()
  const containerRef = useRef(null)
  const [availableWidth, setAvailableWidth] = useState(null)
  const [showHouseAd, setShowHouseAd] = useState(false)
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(slot)

  // Measure the space, and re-measure when it changes. A hidden spot (e.g. a
  // side rail on a small screen) is 0 wide: wait instead of deciding, so it
  // still loads a real ad if it becomes visible later.
  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const update = () => {
      const measuredWidth = element.clientWidth
      setAvailableWidth(measuredWidth > 0 ? measuredWidth : null)
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  if (!isConfigured) return null

  const key = placementKey || `image-${width}x${height}-${slot}`
  const measured = availableWidth !== null
  const fits = measured && availableWidth >= width
  const useHouseAd = showHouseAd || (measured && !fits)

  return (
    <div
      ref={containerRef}
      className={`ad-image clear-both flex w-full max-w-full flex-col items-center overflow-hidden ${className}`}
      data-ad-container
      data-ad-fallback={useHouseAd ? 'true' : undefined}
    >
      {/* Keeps the box height identical whether the ad or the promo shows. */}
      <span
        className={`ad-label mb-1 text-[11px] uppercase tracking-wide text-text-secondary ${
          useHouseAd ? 'invisible' : ''
        }`}
      >
        Advertisement
      </span>
      {/* New key when switching to the promo: Google's script sets height: 0
          on an unfilled ad's box, so the promo gets a fresh, untouched box. */}
      <div
        key={useHouseAd ? 'house' : 'ad'}
        style={{ width: `${width}px`, maxWidth: '100%', minHeight: `${height}px` }}
      >
        {useHouseAd ? (
          <HouseAd
            width={measured ? Math.min(width, availableWidth) : width}
            height={height}
            placementKey={key}
          />
        ) : fits ? (
          <LazyAdSenseUnit
            slot={slot}
            format={null}
            eager={eager}
            style={{ display: 'inline-block', width: `${width}px`, height: `${height}px` }}
            placementKey={key}
            onUnfilled={() => setShowHouseAd(true)}
          />
        ) : null}
      </div>
    </div>
  )
}
