'use client'

import LazyAdSenseUnit from './LazyAdSenseUnit'
import {
  AD_SLOTS,
  hasConfiguredAdSlot,
} from '@/lib/constants'
import { useAdSenseSettings } from './AdSenseProvider'

export default function AdInArticle() {
  const { enabled, publisherId } = useAdSenseSettings()
  const isConfigured =
    enabled === true &&
    publisherId &&
    !publisherId.includes('XXXX') &&
    hasConfiguredAdSlot(AD_SLOTS.IN_ARTICLE)

  if (!isConfigured) return null

  return (
    <div
      className="my-8 min-h-[250px] clear-both"
      aria-label="Advertisement"
      data-ad-container
      data-collapse-unfilled="true"
    >
      <LazyAdSenseUnit
        slot={AD_SLOTS.IN_ARTICLE}
        format="fluid"
        layout="in-article"
        style={{ textAlign: 'center' }}
        placementKey={`in-article-${AD_SLOTS.IN_ARTICLE}`}
      />
    </div>
  )
}
