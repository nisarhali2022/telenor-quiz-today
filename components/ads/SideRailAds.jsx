import AdImage from './AdImage'

// Left/right rails beside the content column, sized to the screen:
// the widest rail that fits is shown, smaller screens get none. Rails that are
// hidden (display: none) never load, so phones and tablets make no requests.
// Rails are position: fixed outside the content, so they never shift the page.
//
// Space needed = content width + 2 x (rail width + 20px gap).
const RAIL_TIERS = {
  // Homepage: 700px content column.
  narrow: [
    // 1100px - 1359px: 160x600 (most laptops, incl. 1280px)
    { width: 160, offset: 'calc(50% - 350px - 180px)', visibleClass: 'min-[1100px]:block min-[1360px]:hidden' },
    // 1360px and wider: 300x600 (1366px laptops and up)
    { width: 300, offset: 'calc(50% - 350px - 320px)', visibleClass: 'min-[1360px]:block' },
  ],
  // Other pages: 1280px (max-w-7xl) content column.
  wide: [
    { width: 160, offset: 'calc(50% - 640px - 180px)', visibleClass: 'min-[1660px]:block min-[1940px]:hidden' },
    { width: 300, offset: 'calc(50% - 640px - 320px)', visibleClass: 'min-[1940px]:block' },
  ],
}

export default function SideRailAds({ placementKey = 'page', narrow = false }) {
  const tiers = narrow ? RAIL_TIERS.narrow : RAIL_TIERS.wide

  return tiers.flatMap(({ width, offset, visibleClass }) =>
    ['left', 'right'].map((side) => (
      <div
        key={`${side}-${width}`}
        className={`fixed top-28 z-10 hidden ${visibleClass}`}
        style={{ [side]: offset }}
      >
        <AdImage
          width={width}
          height={600}
          placementKey={`rail-${side}-${width}-${placementKey}`}
        />
      </div>
    ))
  )
}
