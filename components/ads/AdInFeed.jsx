'use client'

import AdImage from './AdImage'

// Image ad (300x250 display unit) shown between post cards in archives.
export default function AdInFeed({ placementKey = 'archive-feed' }) {
  return <AdImage className="my-2" placementKey={`in-feed-${placementKey}`} />
}
