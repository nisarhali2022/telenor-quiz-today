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
