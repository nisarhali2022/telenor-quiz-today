// Fixed banner sizes picked from the width actually available. Responsive
// ("auto" / full-width) units let Google stretch the box on phones (a 100px
// slot grew to 375px), which pushed the page down and caused layout shift.
// Every size is a standard IAB size and never wider than the space, because
// AdSense does not allow cropped ads.
export function pickBannerSize(availableWidth, variant) {
  if (availableWidth >= 728) return { width: 728, height: 90 }
  if (availableWidth >= 468) return { width: 468, height: 60 }
  if (variant === 'horizontal') {
    return availableWidth >= 320
      ? { width: 320, height: 100 }
      : { width: 300, height: 50 }
  }
  return { width: 300, height: 250 }
}
