import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')

let moduleDefinition
globalThis.window = {
  __ModuleLoader__: { load(definition) { moduleDefinition = definition } },
}
await import(`../client.js?test=${Date.now()}`)
const client = moduleDefinition.factory(() => ({
  createElement() {},
	cloneElement() {},
  Fragment: Symbol('Fragment'),
  memo(component) { return component },
  useEffect() {},
  useRef(value) { return { current: value } },
  useSyncExternalStore() {},
}))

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
  assert.match(source, /const MAX_HIGHLIGHT_RANGES = 120/)
  assert.match(source, /this\.observer\.observe\(node, \{ childList: true, subtree: true, characterData: true \}\)/)
  assert.doesNotMatch(source, /ResizeObserver|geometryObserver|handleResize/)
  assert.doesNotMatch(source, /this\.observer\.observe\(root/)
  assert.doesNotMatch(source, /attributeFilter:/)
  assert.match(source, /if \(!active\.node\.isConnected\) \{\s+this\.observer\?\.disconnect\(\)/)
})

test('clear always returns to idle and disposes active work', () => {
  const controller = new client.__test.SessionSearchEnhancedController({})
  controller.store.set({ phase: 'located', sessionId: 's', query: 'q', index: 0, total: 2, occurrences: 1 })
  let aborted = false
  let cancelCalls = 0
  controller.abort = { abort() { aborted = true } }
  controller.token = 4
  controller.active = {
    sessionId: 's',
    revealTimers: new Set(),
    cancelSettle() { cancelCalls += 1; active.cancelSettle = undefined },
  }
  const active = controller.active
  controller.clear()
  assert.deepEqual(controller.store.get(), { phase: 'idle' })
  assert.equal(controller.token, 5)
  assert.equal(aborted, true)
  assert.equal(cancelCalls, 1)
  assert.equal(controller.active, null)
  assert.equal(controller.pendingClickTimer, null)
})

test('scroll settlement owns its timer before exposing cancellation', () => {
  const start = source.indexOf('let settleTimers = null')
  const block = source.slice(start, source.indexOf("window.addEventListener('keydown', cancelSettle, true)", start))
  assert.ok(block.length > 0)
  assert.match(block, /let settleTimers = null/)
  assert.ok(block.indexOf('let settleTimers = null') < block.indexOf('active.cancelSettle = cancelSettle'))
  assert.ok(block.indexOf('settleTimers = new Set()') < block.indexOf('active.revealTimers.add(timer)'))
  assert.match(block, /clearTimeout\(timer\)/)
  assert.doesNotMatch(block, /settleTimer =|let settleTimer =/)
})

test('positioning centers the keyword through nested scroll containers and retries layout growth', () => {
  assert.match(source, /scrollToKeyword\(active, node\)/)
  assert.match(source, /for \(const scroller of scrollers\)/)
  assert.match(source, /element\.scrollHeight > element\.clientHeight \+ 4/)
  assert.match(source, /scroller\.scrollTop \+ delta/)
  assert.match(source, /\[120, 320, 650, 1050, 1550, 2200\]/)
  assert.match(source, /const cancelSettle = \(\) => \{ cleanupSettle\(\) \}/)
  assert.match(source, /stableChecks >= 2/)
  assert.doesNotMatch(source, /behavior: 'smooth'/)
})

test('locator only addresses question and answer fields and builds ranges once per selection', () => {
  assert.match(source, /const SEARCHABLE_FIELDS = new Set\(\['prompt', 'response'\]\)/)
  assert.match(source, /SEARCHABLE_FIELDS\.has\(match\.field\)/)
  assert.match(source, /const ranges = selectedRanges/)
  assert.doesNotMatch(source, /revealContent|closedDisclosureWithin|data-variant="think"|data-disclosure-row/)
  assert.doesNotMatch(source, /revealTimers[^\n]*scrollIntoView|behavior: reduceMotion/)
})

test('hot replacement retires a previous generation and snapshot reads do not touch retired contexts', () => {
  assert.match(source, /Symbol\.for\('dsh\.session-search-enhanced\.cleanup'\)/)
  assert.match(source, /window\[INSTANCE_CLEANUP\]\?\.\(\)/)
  assert.match(source, /this\.sessionsList = this\.ctx\.sessions\?\.list \?\? null/)
  assert.match(source, /const id = this\.sessionCurrent\?\.getSnapshot\?\.\(\)\?\.value\?\.key/)
  assert.ok(source.indexOf('if (this.disposed) return') > 0)
})

test('Ctrl+Shift+F opens a focused in-session search for Q&A with Enter/Esc keyboard handling', () => {
  assert.match(source, /key === 'f' && event\.shiftKey && \(event\.ctrlKey \|\| event\.metaKey\) && !event\.altKey/)
  assert.match(source, /this\.openFinder\(\)/)
  assert.match(source, /'data-session-search-enhanced-finder': '', role: 'search'/)
  assert.match(source, /'data-dsh-sse-find-input': ''/)
  assert.match(source, /placeholder: t\('findPlaceholder'\)/)
  assert.match(source, /input\.focus\(\{ preventScroll: true \}\)/)
  assert.match(source, /if \(event\.shiftKey\) \{\s+if \(current\.phase === 'located' && current\.total > 1\) ui\.controller\.step\(-1\)/)
  assert.match(source, /else if \(current\.phase === 'error'\) ui\.controller\.retry\(\)/)
  assert.match(source, /if \(event\.key === 'ArrowDown' \|\| event\.key === 'ArrowUp'\)/)
  assert.match(source, /ui\.controller\.closeFinder\(\)/)
  assert.match(source, /'findPlaceholder': '搜索本会话的提问和回答'/)
  assert.match(source, /'findShortcut': '在会话中搜索（Ctrl\+Shift\+F）'/)
})

test('in-session search opens on the current session, debounces input, and closes cleanly', async () => {
  const controller = new client.__test.SessionSearchEnhancedController({})
  controller.sessionCurrent = { getSnapshot: () => ({ value: { key: 'session-current' } }) }
  const event = {
    key: 'F', ctrlKey: true, shiftKey: true, metaKey: false, altKey: false,
    prevented: false, stopped: false,
    preventDefault() { this.prevented = true },
    stopImmediatePropagation() { this.stopped = true },
  }
  controller.handleKeyDown(event)
  assert.equal(event.prevented, true)
  assert.equal(event.stopped, true)
  assert.deepEqual(controller.store.get(), {
    phase: 'idle', findOpen: true, findQuery: '', findSessionId: 'session-current', findTick: 1,
  })

  const calls = []
  controller.locateQuery = async (sessionId, query, finder) => { calls.push({ sessionId, query, finder }) }
  controller.setFindQuery('  定位条  ')
  assert.equal(controller.store.get().findOpen, true)
  assert.equal(controller.store.get().findQuery, '  定位条  ')
  assert.equal(controller.store.get().phase, 'locating')
  assert.equal(calls.length, 0, 'typing is debounced')
  await new Promise(resolve => setTimeout(resolve, 210))
  assert.deepEqual(calls, [{ sessionId: 'session-current', query: '定位条', finder: true }])

  controller.setFindQuery('   ')
  assert.equal(controller.store.get().phase, 'idle')
  assert.equal(controller.store.get().findOpen, true)
  controller.closeFinder()
  assert.deepEqual(controller.store.get(), { phase: 'idle' })
})

test('visited matches reuse cached DOM ranges and cache size stays bounded', () => {
  assert.match(source, /const MAX_RANGE_CACHE = 24/)
  assert.match(source, /const cacheKey = `\$\{match\.seq\}:\$\{match\.field\}`/)
  assert.match(source, /const cached = this\.rangeCache\.get\(cacheKey\)/)
  assert.match(source, /cached\.ranges\[0\]\.startContainer\.isConnected/)
  assert.match(source, /active\.cacheKey = cacheKey/)
  assert.match(source, /this\.rangeCache\.size > MAX_RANGE_CACHE/)
  assert.match(source, /this\.rangeCache\.clear\(\)/)
})
