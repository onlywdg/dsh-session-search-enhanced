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

test('status pill lives in the native header flow and opts out of drag regions', () => {
  const css = cssText()
  for (const selector of ['.dsh-sse-chip', '.dsh-sse-button']) {
    const declarations = rule(css, selector)
    assert.match(declarations, /(?:^|\n)\s*-webkit-app-region:\s*no-drag;/)
    assert.match(declarations, /(?:^|\n)\s*app-region:\s*no-drag;/)
    assert.match(declarations, /(?:^|\n)\s*pointer-events:\s*auto;/)
  }
  assert.doesNotMatch(rule(css, '.dsh-sse-chip'), /(?:^|\n)\s*position:\s*(?:fixed|absolute);/)
  assert.match(source, /ctx\.slots\.inject\('conversation\.session\.header\.utilities'/)
  assert.match(source, /name: 'conversation\.session\.header\.utilities'/)
  assert.doesNotMatch(source, /shell\.overlay/)
})

test('header buttons remain real buttons wired to navigation and dismissal', () => {
  for (const label of ["'prev'", "'next'", "'retry'", "'dismiss'"]) {
    assert.match(source, new RegExp(`aria-label': t\\(${label}\\)`))
  }
  assert.match(source, /onClick: \(\) => \{ ui\.controller\.clear\(\) \}/)
  assert.match(source, /onClick: \(\) => \{ ui\.controller\.step\(-1\) \}/)
  assert.match(source, /onClick: \(\) => \{ ui\.controller\.step\(1\) \}/)
})

test('highlight refresh is scoped to the located message with bounded work', () => {
  assert.match(source, /const MAX_HIGHLIGHT_RANGES = 400/)
  assert.match(source, /this\.observer\.observe\(node, \{ childList: true, subtree: true, characterData: true \}\)/)
  assert.doesNotMatch(source, /ResizeObserver|geometryObserver|handleResize/)
  assert.doesNotMatch(source, /this\.observer\.observe\(root/)
  assert.doesNotMatch(source, /attributeFilter:/)
  assert.match(source, /if \(!active\.node\.isConnected\) \{\s+this\.observer\?\.disconnect\(\)/)
})
