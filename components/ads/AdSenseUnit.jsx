'use client'

import { useEffect, useRef } from 'react'
import { useAdSenseSettings } from './AdSenseProvider'

function isDuplicateAdPushError(error) {
  return /already have ads/i.test(String(error?.message || error))
}

export default function AdSenseUnit({
  slot,
  format = 'auto',
  layout,
  layoutKey,
  fullWidthResponsive = false,
  style,
  className = '',
  placementKey,
}) {
  const adRef = useRef(null)
  const { publisherId } = useAdSenseSettings()

  useEffect(() => {
    const adElement = adRef.current
    if (!adElement) return

    // Ad spots keep their reserved space even when Google has no ad to show.
    if (
      adElement.dataset.adsbygoogleStatus ||
      adElement.dataset.adStatus ||
      adElement.dataset.adPushed
    ) {
      return
    }

    adElement.dataset.adPushed = 'true'

    try {
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch (error) {
      if (!isDuplicateAdPushError(error)) {
        console.warn('AdSense push failed', error)
      }
    }
  }, [])

  return (
    <div className={className}>
      <ins
        ref={adRef}
        key={placementKey}
        className="adsbygoogle"
        style={{ display: 'block', ...style }}
        data-ad-client={publisherId}
        data-ad-slot={slot}
        data-ad-format={format || undefined}
        data-ad-layout={layout}
        data-ad-layout-key={layoutKey}
        data-full-width-responsive={fullWidthResponsive ? 'true' : undefined}
        data-ad-placement={placementKey}
      />
    </div>
  )
}
