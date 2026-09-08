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
}) {
  const { enabled, publisherId } = useAdSenseSettings()
  const resolvedSlot = slot || AD_POSITIONS[position] || AD_SLOTS.DISPLAY
  const collapseUnfilled = position !== 'top'
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(resolvedSlot)

  if (!isConfigured) return null

  return (
    <div
      className={`my-6 min-h-[250px] w-full overflow-hidden sm:min-h-[120px] ${className}`}
      aria-label="Advertisement"
      data-ad-container
      data-collapse-unfilled={collapseUnfilled ? 'true' : 'false'}
    >
      <LazyAdSenseUnit
        slot={resolvedSlot}
        format="auto"
        fullWidthResponsive
        eager={eager}
        placementKey={`banner-${position}-${resolvedSlot}`}
      />
    </div>
  )
}
