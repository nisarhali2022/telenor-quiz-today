'use client'

import { AD_SLOTS, hasConfiguredAdSlot } from '@/lib/constants'
import LazyAdSenseUnit from './LazyAdSenseUnit'
import { useAdSenseSettings } from './AdSenseProvider'

export default function AdInFeed({ placementKey = 'archive-feed' }) {
  const { enabled, publisherId } = useAdSenseSettings()
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(AD_SLOTS.IN_FEED)

  if (!isConfigured) return null

  return (
    <div
      className="my-2 min-h-[280px] w-full overflow-hidden sm:min-h-[220px]"
      aria-label="Advertisement"
      data-ad-container
      data-collapse-unfilled="true"
    >
      <LazyAdSenseUnit
        slot={AD_SLOTS.IN_FEED}
        format="fluid"
        layoutKey="-7j+et-x-1e+6a"
        placementKey={`in-feed-${placementKey}-${AD_SLOTS.IN_FEED}`}
      />
    </div>
  )
}
