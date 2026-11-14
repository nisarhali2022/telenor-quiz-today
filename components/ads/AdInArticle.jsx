'use client'

import AdImage from './AdImage'

// In-content image ad (300x250 display unit) placed between paragraphs.
export default function AdInArticle({ placementKey = 'article' }) {
  return <AdImage className="my-8" placementKey={`in-content-${placementKey}`} />
}
