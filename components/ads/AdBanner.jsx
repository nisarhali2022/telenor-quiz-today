'use client'

import { useEffect, useRef, useState } from 'react'
import AdImage from './AdImage'
import {
  AD_POSITIONS,
  AD_SLOTS,
  hasConfiguredAdSlot,
} from '@/lib/constants'
import { pickBannerSize } from '@/lib/adSizes'
import { useAdSenseSettings } from './AdSenseProvider'

// Reserved height = tallest size this banner can use at that screen size,
// plus the 21px "Advertisement" label, so it never grows after loading.
const RESERVED_HEIGHT = {
  horizontal: 'min-h-[121px]',
  responsive: 'min-h-[271px] md:min-h-[111px]',
}

export default function AdBanner({
  position = 'top',
  slot,
  className = '',
  eager = position === 'top',
  variant = 'responsive',
}) {
  const { enabled, publisherId } = useAdSenseSettings()
  const containerRef = useRef(null)
  const [size, setSize] = useState(null)
  const resolvedSlot = slot || AD_POSITIONS[position] || AD_SLOTS.DISPLAY
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(resolvedSlot)

  useEffect(() => {
    if (!isConfigured || !containerRef.current) return
    setSize(pickBannerSize(containerRef.current.clientWidth, variant))
  }, [isConfigured, variant])

  if (!isConfigured) return null

  return (
    <div
      ref={containerRef}
      className={`my-6 flex w-full justify-center overflow-hidden ${RESERVED_HEIGHT[variant] || RESERVED_HEIGHT.responsive} ${className}`}
    >
      {size ? (
        <AdImage
          width={size.width}
          height={size.height}
          slot={resolvedSlot}
          eager={eager}
          placementKey={`banner-${position}-${size.width}x${size.height}-${resolvedSlot}`}
        />
      ) : null}
    </div>
  )
}
