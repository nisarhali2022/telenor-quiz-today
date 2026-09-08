'use client'

import { AD_SLOTS, hasConfiguredAdSlot } from '@/lib/constants'
import LazyAdSenseUnit from './LazyAdSenseUnit'
import { useAdSenseSettings } from './AdSenseProvider'

export default function AdMultiplex({ placementKey = 'article-end' }) {
  const { enabled, publisherId } = useAdSenseSettings()
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(AD_SLOTS.MULTIPLEX)

  if (!isConfigured) return null

  return (
    <div
      className="my-8 min-h-[300px] w-full overflow-hidden"
      aria-label="Advertisement"
      data-ad-container
      data-collapse-unfilled="true"
    >
      <LazyAdSenseUnit
        slot={AD_SLOTS.MULTIPLEX}
        format="autorelaxed"
        placementKey={`multiplex-${placementKey}-${AD_SLOTS.MULTIPLEX}`}
      />
    </div>
  )
}
