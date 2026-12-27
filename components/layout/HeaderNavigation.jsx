'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_LINKS } from '@/lib/constants'
import { DesktopSubmenu, hasCurrentPage, MobileSubmenu } from './HeaderSubmenu'

function isCurrentNavigationPath(pathname, href) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function HeaderNavigation({ mobile = false, onNavigate }) {
  const pathname = usePathname() || '/'

  return NAV_LINKS.map((link) => {
    const hasSubmenu = Boolean(link.children?.length)
    const isCurrent =
      Boolean(link.href && isCurrentNavigationPath(pathname, link.href)) ||
      (hasSubmenu && hasCurrentPage(link, pathname))
    // Items with a submenu carry their padding on the link and arrow inside.
    const className = mobile
      ? `rounded-lg text-sm font-semibold transition-colors ${hasSubmenu ? '' : 'block px-4 py-3'} ${
          isCurrent
            ? 'bg-primary text-white shadow-sm'
            : 'text-text-primary hover:bg-surface hover:text-primary'
        }`
      : `inline-flex items-center whitespace-nowrap rounded text-sm font-semibold transition-colors duration-150 ${hasSubmenu ? '' : 'px-3 py-2'} ${
          isCurrent
            ? 'bg-primary text-white shadow-sm'
            : 'text-text-primary hover:bg-primary-light hover:text-primary'
        }`

    if (hasSubmenu) {
      return mobile ? (
        <MobileSubmenu
          key={link.label}
          link={link}
          pathname={pathname}
          linkClassName={className}
          onNavigate={onNavigate}
        />
      ) : (
        <DesktopSubmenu
          key={link.label}
          link={link}
          pathname={pathname}
          linkClassName={className}
        />
      )
    }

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
