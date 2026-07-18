import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const RUNTIME_PATHS = ['app', 'components', 'lib', 'scripts', 'package.json', 'next.config.js']
const legacyCmsName = ['word', 'press'].join('')
const legacyJsonEndpoint = ['wp', 'json'].join('-')
const legacyAdminEnvironment = ['wp', 'admin'].join('_')
const legacyAdminPath = ['wp', 'admin'].join('-')
const FORBIDDEN_RUNTIME_PATTERN = new RegExp(
  `\\b(?:${legacyCmsName}|${legacyJsonEndpoint}|${legacyAdminEnvironment}|${legacyAdminPath})\\b`,
  'i'
)

function listSourceFiles(path) {
  if (!existsSync(path)) return []

  if (!statSync(path).isDirectory()) return [path]

  return readdirSync(path, { withFileTypes: true }).flatMap((entry) =>
    listSourceFiles(join(path, entry.name))
  )
}

test('public frontend has no legacy CMS runtime dependency or endpoint reference', () => {
  const files = RUNTIME_PATHS.flatMap(listSourceFiles)

  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    assert.doesNotMatch(
      source,
      FORBIDDEN_RUNTIME_PATTERN,
      `${file} must not contain a legacy CMS runtime dependency or endpoint`
    )
  }
})
