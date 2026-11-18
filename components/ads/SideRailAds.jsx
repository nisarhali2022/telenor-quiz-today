import AdImage from './AdImage'

// 160x600 rails beside the content column. Hidden (display: none) on screens
// too narrow to fit them, so the lazy unit never loads there.
// - default: beside the 1280px (max-w-7xl) column, shown from 1660px
// - narrow:  beside the 700px homepage column, shown from 1100px
const LAYOUTS = {
  wide: { offset: 'calc(50% - 640px - 180px)', visibleClass: 'min-[1660px]:block' },
  narrow: { offset: 'calc(50% - 350px - 180px)', visibleClass: 'min-[1100px]:block' },
}

export default function SideRailAds({ placementKey = 'page', narrow = false }) {
  const { offset, visibleClass } = narrow ? LAYOUTS.narrow : LAYOUTS.wide

  return (
    <>
      <div
        className={`fixed top-28 z-10 hidden ${visibleClass}`}
        style={{ left: offset }}
      >
        <AdImage width={160} height={600} placementKey={`rail-left-${placementKey}`} />
      </div>
      <div
        className={`fixed top-28 z-10 hidden ${visibleClass}`}
        style={{ right: offset }}
      >
        <AdImage width={160} height={600} placementKey={`rail-right-${placementKey}`} />
      </div>
    </>
  )
}
