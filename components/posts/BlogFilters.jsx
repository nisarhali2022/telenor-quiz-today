import Link from 'next/link'
import { BLOG_FILTERS } from '@/lib/constants'

/** Topic buttons above the blog posts. `active` is a category slug or null. */
export default function BlogFilters({ active = null }) {
  const options = [{ label: 'All', slug: null }, ...BLOG_FILTERS]

  return (
    <nav aria-label="Filter posts by topic" className="mt-5 flex flex-wrap gap-2">
      {options.map(({ label, slug }) => {
        const isActive = slug === active
        return (
          <Link
            key={label}
            href={slug ? `/blog?category=${slug}` : '/blog'}
            scroll={false}
            aria-current={isActive ? 'page' : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
              isActive
                ? 'border-primary bg-primary text-white'
                : 'border-border bg-white text-text-primary hover:border-primary hover:text-primary'
            }`}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
