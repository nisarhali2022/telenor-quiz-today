'use client'

import LazyAdSenseUnit from './LazyAdSenseUnit'
import {
  AD_POSITIONS,
  AD_SLOTS,
  hasConfiguredAdSlot,
} from '@/lib/constants'
import { useAdSenseSettings } from './AdSenseProvider'

export default function AdBanner({
  position = 'top',
  slot,
  className = '',
  eager = position === 'top',
  variant = 'responsive',
}) {
  const { enabled, publisherId } = useAdSenseSettings()
  const resolvedSlot = slot || AD_POSITIONS[position] || AD_SLOTS.DISPLAY
  const collapseUnfilled = position !== 'top'
  const isHorizontal = variant === 'horizontal'
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(resolvedSlot)

  if (!isConfigured) return null

  // Horizontal banners (top/bottom of page) reserve a short leaderboard-sized
  // space instead of the 250px box used by the in-page responsive banner.
  const sizeClass = isHorizontal
    ? 'min-h-[100px] sm:min-h-[90px]'
    : 'min-h-[250px] sm:min-h-[120px]'

  return (
    <div
      className={`my-6 w-full overflow-hidden ${sizeClass} ${className}`}
      aria-label="Advertisement"
      data-ad-container
      data-collapse-unfilled={collapseUnfilled ? 'true' : 'false'}
    >
      <LazyAdSenseUnit
        slot={resolvedSlot}
        format={isHorizontal ? 'horizontal' : 'auto'}
        fullWidthResponsive
        eager={eager}
        placementKey={`banner-${position}-${variant}-${resolvedSlot}`}
      />
    </div>
  )
}
