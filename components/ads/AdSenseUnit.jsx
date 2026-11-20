'use client'

import { useEffect, useRef } from 'react'
import { useAdSenseSettings } from './AdSenseProvider'

// After this long, if Google's ad library never loaded at all, the script was
// blocked (ad blocker, DNS filter) or failed. A slow-but-loaded library is
// left alone so a real ad can still arrive on slow mobile connections.
const BLOCKED_TIMEOUT_MS = 8000

function isAdLibraryLoaded() {
  return window.adsbygoogle?.loaded === true
}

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
  onUnfilled,
}) {
  const adRef = useRef(null)
  const onUnfilledRef = useRef(onUnfilled)
  const { publisherId } = useAdSenseSettings()

  useEffect(() => {
    onUnfilledRef.current = onUnfilled
  }, [onUnfilled])

  useEffect(() => {
    const adElement = adRef.current
    if (!adElement) return

    let reported = false
    const report = (reason) => {
      if (reported) return
      reported = true
      onUnfilledRef.current?.(reason)
    }

    // Google sets data-ad-status="unfilled" when it has no ad for this spot.
    const checkStatus = () => {
      if (adElement.dataset.adStatus === 'unfilled') report('unfilled')
    }
    const observer = new MutationObserver(checkStatus)
    observer.observe(adElement, {
      attributes: true,
      attributeFilter: ['data-ad-status'],
    })

    const blockedTimer = window.setTimeout(() => {
      if (!adElement.dataset.adsbygoogleStatus && !isAdLibraryLoaded()) {
        report('blocked')
      }
    }, BLOCKED_TIMEOUT_MS)

    // Ad blockers usually make the library request fail right away.
    const adScript = document.querySelector('script[src*="adsbygoogle.js"]')
    const onScriptError = () => report('blocked')
    adScript?.addEventListener('error', onScriptError)

    const alreadyHandled =
      adElement.dataset.adsbygoogleStatus ||
      adElement.dataset.adStatus ||
      adElement.dataset.adPushed

    if (!alreadyHandled) {
      adElement.dataset.adPushed = 'true'
      try {
        ;(window.adsbygoogle = window.adsbygoogle || []).push({})
      } catch (error) {
        if (!isDuplicateAdPushError(error)) {
          console.warn('AdSense push failed', error)
        }
      }
    }

    checkStatus()

    return () => {
      observer.disconnect()
      window.clearTimeout(blockedTimer)
      adScript?.removeEventListener('error', onScriptError)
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
