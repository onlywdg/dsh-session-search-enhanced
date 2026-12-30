import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')

function cssText() {
  const match = source.match(/const CSS_TEXT = `([\s\S]*?)`\n\n    const ui =/)
  assert.ok(match, 'client stylesheet template is present')
  return match[1]
}

function rule(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`${escaped} \\{([^}]*)\\}`))
  assert.ok(match, `${selector} rule is present`)
  return match[1]
}

test('status pill opts out of Electron drag regions so real clicks reach its controls', () => {
  const css = cssText()
  for (const selector of ['.dsh-sse-chip', '.dsh-sse-button']) {
    const declarations = rule(css, selector)
    assert.match(declarations, /(?:^|\n)\s*-webkit-app-region:\s*no-drag;/)
    assert.match(declarations, /(?:^|\n)\s*app-region:\s*no-drag;/)
    assert.match(declarations, /(?:^|\n)\s*pointer-events:\s*auto;/)
  }
})

test('overlay buttons remain real buttons wired to navigation and dismissal', () => {
  for (const label of ["'prev'", "'next'", "'retry'", "'dismiss'"]) {
    assert.match(source, new RegExp(`aria-label': t\\(${label}\\)`))
  }
  assert.match(source, /onClick: \(\) => \{ ui\.controller\.clear\(\) \}/)
  assert.match(source, /onClick: \(\) => \{ ui\.controller\.step\(-1\) \}/)
  assert.match(source, /onClick: \(\) => \{ ui\.controller\.step\(1\) \}/)
})
