'use client'

import Link from 'next/link'
import { useId, useRef, useState } from 'react'

function Chevron({ className = '' }) {
  return (
    <svg className={`h-4 w-4 transition-transform ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  )
}

/**
 * Desktop: opens on mouse hover, click, touch or keyboard; Escape closes it.
 * Level 0 drops down from the menu bar, deeper levels fly out to the right.
 * Submenu links stay in the HTML while closed so crawlers can follow them.
 */
export function DesktopSubmenu({ link, pathname, level = 0, linkClassName = '', isCurrent = false, onSelect }) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef(null)
  const pointerType = useRef('')
  const panelId = useId()
  const isTopLevel = level === 0
  const close = () => {
    setOpen(false)
    onSelect?.()
  }

  // Hovering has already opened the menu, so a mouse click must not close it.
  const handleClick = () => {
    const usedMouse = pointerType.current === 'mouse'
    pointerType.current = ''
    setOpen((value) => (usedMouse ? true : !value))
  }

  const rowClassName = isTopLevel
    ? linkClassName
    : `flex w-full items-center justify-between rounded text-sm font-semibold transition-colors ${
        isCurrent ? 'bg-primary-light text-primary' : 'text-text-primary hover:bg-surface hover:text-primary'
      }`
  const chevronClassName = isTopLevel ? (open ? 'rotate-180' : '') : '-rotate-90'

  return (
    <div
      className="relative"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        event.stopPropagation()
        setOpen(false)
        buttonRef.current?.focus()
      }}
    >
      <div className={rowClassName}>
        {link.href ? (
          <Link
            href={link.href}
            className={`text-sm ${isTopLevel ? 'py-2 pl-3 pr-1' : 'flex-1 py-2.5 pl-3'}`}
            aria-current={pathname === link.href ? 'page' : undefined}
            onClick={close}
          >
            {link.label}
          </Link>
        ) : null}
        <button
          ref={buttonRef}
          type="button"
          className={
            link.href
              ? 'py-2 pl-1 pr-2'
              : `flex flex-1 items-center justify-between gap-1 pl-3 pr-2 text-left ${isTopLevel ? 'py-2' : 'py-2.5'}`
          }
          aria-label={link.href ? `${link.label} submenu` : undefined}
          aria-expanded={open}
          aria-controls={panelId}
          onPointerDown={(event) => {
            pointerType.current = event.pointerType
          }}
          onClick={handleClick}
        >
          {link.href ? null : link.label}
          <Chevron className={chevronClassName} />
        </button>
      </div>

      {/* The padding bridges the gap so the menu stays open as the mouse moves in. */}
      <div
        id={panelId}
        className={`absolute z-10 ${isTopLevel ? 'left-0 top-full pt-1' : 'left-full top-0 -mt-1.5 pl-1'} ${open ? 'block' : 'hidden'}`}
      >
        <div className="w-56 rounded-lg border border-border bg-white p-1.5 shadow-lg">
          {link.children.map((child) =>
            child.children ? (
              <DesktopSubmenu
                key={child.label}
                link={child}
                pathname={pathname}
                level={level + 1}
                isCurrent={hasCurrentPage(child, pathname)}
                onSelect={close}
              />
            ) : (
              <Link
                key={child.href}
                href={child.href}
                className={`block rounded px-3 py-2.5 text-sm font-semibold transition-colors ${
                  pathname === child.href
                    ? 'bg-primary-light text-primary'
                    : 'text-text-primary hover:bg-surface hover:text-primary'
                }`}
                aria-current={pathname === child.href ? 'page' : undefined}
                onClick={close}
              >
                {child.label}
              </Link>
            )
          )}
        </div>
      </div>
    </div>
  )
}

/** Phone and tablet: tap the arrow to expand, tap the name to open the page. */
export function MobileSubmenu({ link, pathname, linkClassName, isCurrent = false, onNavigate }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const rowClassName =
    linkClassName ||
    `rounded-lg text-sm font-semibold transition-colors ${
      isCurrent ? 'bg-primary-light text-primary' : 'text-text-primary hover:bg-surface'
    }`

  return (
    <div>
      <div className={`flex items-stretch ${rowClassName}`}>
        {link.href ? (
          <Link
            href={link.href}
            className="flex-1 py-3 pl-4 text-sm"
            aria-current={pathname === link.href ? 'page' : undefined}
            onClick={onNavigate}
          >
            {link.label}
          </Link>
        ) : null}
        <button
          type="button"
          className={link.href ? 'flex w-12 items-center justify-center' : 'flex flex-1 items-center justify-between py-3 pl-4 pr-4 text-left'}
          aria-label={link.href ? `${link.label} submenu` : undefined}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          {link.href ? null : link.label}
          <Chevron className={open ? 'rotate-180' : ''} />
        </button>
      </div>

      <div id={panelId} className={`ml-4 mt-1 border-l-2 border-border pl-2 ${open ? 'block' : 'hidden'}`}>
        {link.children.map((child) =>
          child.children ? (
            <MobileSubmenu
              key={child.label}
              link={child}
              pathname={pathname}
              isCurrent={hasCurrentPage(child, pathname)}
              onNavigate={onNavigate}
            />
          ) : (
            <Link
              key={child.href}
              href={child.href}
              className={`block rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                pathname === child.href ? 'bg-primary-light text-primary' : 'text-text-primary hover:bg-surface'
              }`}
              aria-current={pathname === child.href ? 'page' : undefined}
              onClick={onNavigate}
            >
              {child.label}
            </Link>
          )
        )}
      </div>
    </div>
  )
}

/** True on the link's own page, on posts inside its category, or on a page below it. */
export function hasCurrentPage(link, pathname) {
  return (
    pathname === link.href ||
    Boolean(link.href && pathname.startsWith(`${link.href}/`)) ||
    Boolean(link.children?.some((child) => hasCurrentPage(child, pathname)))
  )
}
