'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_LINKS } from '@/lib/constants'

function isCurrentNavigationPath(pathname, href) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function HeaderNavigation({ mobile = false, onNavigate }) {
  const pathname = usePathname() || '/'

  return NAV_LINKS.map((link) => {
    const isCurrent = isCurrentNavigationPath(pathname, link.href)
    const className = mobile
      ? `block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
          isCurrent
            ? 'bg-primary text-white shadow-sm'
            : 'text-text-primary hover:bg-surface hover:text-primary'
        }`
      : `inline-flex whitespace-nowrap rounded px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
          isCurrent
            ? 'bg-primary text-white shadow-sm'
            : 'text-text-primary hover:bg-primary-light hover:text-primary'
        }`

    return (
      <Link
        key={link.href}
        href={link.href}
        className={className}
        aria-current={isCurrent ? 'page' : undefined}
        onClick={onNavigate}
      >
        {link.label}
      </Link>
    )
  })
}
