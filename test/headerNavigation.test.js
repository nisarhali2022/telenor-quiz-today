import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const navigation = readFileSync(
  new URL('../components/layout/HeaderNavigation.jsx', import.meta.url),
  'utf8'
)

test('header navigation marks the current menu item for desktop and mobile', () => {
  assert.match(navigation, /usePathname/)
  assert.match(navigation, /pathname === href \|\| pathname\.startsWith\(`\$\{href\}\/`\)/)
  assert.match(navigation, /aria-current=\{isCurrent \? 'page' : undefined\}/)
  assert.match(navigation, /bg-primary text-white shadow-sm/)
  assert.match(navigation, /mobile = false/)
})

test('Telenor Packages and Telenor Codes are top menus with their own submenus', async () => {
  const { NAV_LINKS } = await import('../lib/constants.js')
  const [, packages, codes] = NAV_LINKS

  assert.deepEqual(
    NAV_LINKS.map((link) => link.label),
    ['Telenor Quiz Today', 'Telenor Packages', 'Telenor Codes', 'Telecom', 'Blog']
  )
  assert.equal(packages.label, 'Telenor Packages')
  assert.equal(packages.href, '/telenor-packages')
  assert.equal(packages.children.length, 3)
  assert.equal(codes.label, 'Telenor Codes')
  assert.equal(codes.href, '/telenor-codes')
  assert.equal(codes.children.length, 6)

  const hrefs = [...packages.children, ...codes.children].map((link) => link.href)
  assert.equal(new Set(hrefs).size, 9)
  for (const href of hrefs) assert.match(href, /^\/telenor\/telenor-[a-z-]+$/)
  for (const { href } of packages.children) assert.match(href, /-packages$/)
  for (const { href } of codes.children) assert.match(href, /-code$/)
})

test('submenus work by keyboard and touch, not only by hover', () => {
  const submenu = readFileSync(
    new URL('../components/layout/HeaderSubmenu.jsx', import.meta.url),
    'utf8'
  )

  assert.equal((submenu.match(/aria-expanded=\{open\}/g) || []).length, 2)
  assert.equal((submenu.match(/aria-controls=\{panelId\}/g) || []).length, 2)
  assert.match(submenu, /event\.key !== 'Escape'/)
})
