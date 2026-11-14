'use client'

import LazyAdSenseUnit from './LazyAdSenseUnit'
import { AD_SLOTS, hasConfiguredAdSlot } from '@/lib/constants'
import { useAdSenseSettings } from './AdSenseProvider'

// Fixed-size display unit. Fixed sizes (300x250, 160x600, ...) favour image
// creatives over the text/native look of fluid in-article or in-feed units.
export default function AdImage({
  width = 300,
  height = 250,
  slot = AD_SLOTS.DISPLAY,
  placementKey,
  eager = false,
  className = '',
}) {
  const { enabled, publisherId } = useAdSenseSettings()
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(slot)

  if (!isConfigured) return null

  return (
    <div
      className={`ad-image clear-both flex max-w-full flex-col items-center overflow-hidden ${className}`}
      aria-label="Advertisement"
      data-ad-container
      data-collapse-unfilled="true"
    >
      <span className="ad-label mb-1 text-[11px] uppercase tracking-wide text-text-secondary">
        Advertisement
      </span>
      <div style={{ width: `${width}px`, maxWidth: '100%', minHeight: `${height}px` }}>
        <LazyAdSenseUnit
          slot={slot}
          format={null}
          eager={eager}
          style={{ display: 'inline-block', width: `${width}px`, height: `${height}px` }}
          placementKey={placementKey || `image-${width}x${height}-${slot}`}
        />
      </div>
    </div>
  )
}
