'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { AD_SLOTS, hasConfiguredAdSlot } from '@/lib/constants'
import LazyAdSenseUnit from './LazyAdSenseUnit'
import HouseAd from './HouseAd'
import { useAdSenseSettings } from './AdSenseProvider'

export default function AdMultiplex(props) {
  // A new page gets a new ad unit, so the promo fallback doesn't carry over.
  const pathname = usePathname()
  return <AdMultiplexUnit key={pathname} {...props} />
}

function AdMultiplexUnit({ placementKey = 'article-end' }) {
  const { enabled, publisherId } = useAdSenseSettings()
  const [showHouseAd, setShowHouseAd] = useState(false)
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(AD_SLOTS.MULTIPLEX)

  if (!isConfigured) return null

  const key = `multiplex-${placementKey}-${AD_SLOTS.MULTIPLEX}`

  return (
    // New key when switching to the promo: Google's script sets height: 0 on
    // an unfilled ad's boxes, so the promo gets a fresh, untouched box.
    <div
      key={showHouseAd ? 'house' : 'ad'}
      className="my-8 min-h-[300px] w-full overflow-hidden"
      data-ad-container
      data-ad-fallback={showHouseAd ? 'true' : undefined}
    >
      {showHouseAd ? (
        <HouseAd height={300} placementKey={key} />
      ) : (
        <LazyAdSenseUnit
          slot={AD_SLOTS.MULTIPLEX}
          format="autorelaxed"
          placementKey={key}
          onUnfilled={() => setShowHouseAd(true)}
        />
      )}
    </div>
  )
}
