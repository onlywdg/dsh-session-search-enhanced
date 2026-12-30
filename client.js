window.__ModuleLoader__.load({
  id: '@wangdinguo/dsh-session-search-enhanced',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'sessionSearchEnhanced'
    const HIGHLIGHT_NAME = 'session-search-enhanced-match'
    const MAX_HIGHLIGHT_RANGES = 120
    const MAX_RANGE_CACHE = 24
    const INSTANCE_CLEANUP = Symbol.for('dsh.session-search-enhanced.cleanup')

    const zh = {
      'locating': '正在定位…',
      'located.single': '已定位 · 关键词已高亮',
      'located.plain': '已定位到消息',
      'located.multi': '已定位 {index} / {total}',
      'titleOnly': '标题命中，仅打开会话',
      'noContent': '未找到可定位的消息',
      'unavailable': '搜索索引暂不可用',
      'error': '定位失败',
      'retry': '重试',
      'prev': '上一处',
      'next': '下一处',
      'dismiss': '清除定位并关闭高亮',
      'statusTitle': '搜索关键词定位',
      'findLabel': '在会话中搜索',
      'findPlaceholder': '搜索本会话的提问和回答',
      'findShortcut': '在会话中搜索（Ctrl+Shift+F）',
      'findNoMatch': '无匹配',
      'findError': '搜索失败',
      'findUnavailable': '不可用',
    }

    const en = {
      'locating': 'Locating…',
      'located.single': 'Located · keywords highlighted',
      'located.plain': 'Located the message',
      'located.multi': 'Located {index} of {total}',
      'titleOnly': 'Title match — opened the session',
      'noContent': 'No jump target for this result',
      'unavailable': 'Search index unavailable',
      'error': 'Could not locate the match',
      'retry': 'Retry',
      'prev': 'Previous match',
      'next': 'Next match',
      'dismiss': 'Clear highlight and close',
      'statusTitle': 'Search keyword location',
      'findLabel': 'Search this chat',
      'findPlaceholder': 'Search questions and answers',
      'findShortcut': 'Search this chat (Ctrl+Shift+F)',
      'findNoMatch': 'No matches',
      'findError': 'Search failed',
      'findUnavailable': 'Unavailable',
    }

    const CSS_TEXT = `
::highlight(${HIGHLIGHT_NAME}) {
  background-color: #facc15;
  color: #1f2937;
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.14em;
}
.dsh-sse-chip {
  /* Render in the native session header utilities row: normal flow keeps the
     controls above the transcript and out of fragile floating overlays. */
  flex: 0 1 auto;
  min-width: 0;
  max-width: min(280px, 42vw);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  app-region: no-drag;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  box-sizing: border-box;
  height: 28px;
  max-width: 100%;
  padding: 0 5px 0 9px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 1px 3px color-mix(in srgb, var(--dsw-alias-bg-base) 28%, transparent);
}
.dsh-sse-chip[data-phase="located"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 46%, var(--dsw-alias-border-l2));
}
.dsh-sse-chip.dsh-sse-finder {
  max-width: min(360px, 48vw);
  gap: 3px;
  padding: 0 5px 0 8px;
}
.dsh-sse-finder:focus-within {
  border-color: var(--dsw-alias-brand-primary);
}
.dsh-sse-input {
  flex: 1 1 auto;
  width: clamp(92px, 15vw, 190px);
  min-width: 72px;
  height: 24px;
  box-sizing: border-box;
  padding: 0 2px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 22px;
  pointer-events: auto;
  user-select: text;
  -webkit-app-region: no-drag;
  app-region: no-drag;
}
.dsh-sse-input::placeholder {
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
  opacity: 1;
}
.dsh-sse-find-count {
  flex: none;
  min-width: 24px;
  padding-inline: 2px;
  text-align: center;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
}
.dsh-sse-mark {
  flex: none;
  width: 15px;
  height: 15px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-sse-chip[data-phase="located"] .dsh-sse-mark {
  color: var(--dsw-alias-state-warn-primary);
}
.dsh-sse-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-block: 2px;
}
.dsh-sse-chip[data-phase="titleOnly"] .dsh-sse-text,
.dsh-sse-chip[data-phase="noContent"] .dsh-sse-text,
.dsh-sse-chip[data-phase="unavailable"] .dsh-sse-text,
.dsh-sse-chip[data-phase="error"] .dsh-sse-text {
  color: var(--dsw-alias-label-secondary);
}
.dsh-sse-count {
  flex: none;
  padding-inline: 2px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
}
.dsh-sse-divider {
  flex: none;
  width: 1px;
  height: 14px;
  background: var(--dsw-alias-border-l1);
}
.dsh-sse-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex: none;
}
.dsh-sse-button {
  pointer-events: auto;
  -webkit-app-region: no-drag;
  app-region: no-drag;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.dsh-sse-button:is(span) {
  cursor: default;
}
.dsh-sse-button[data-text] {
  padding-inline: 6px;
  color: var(--dsw-alias-label-primary);
}
@media (hover: hover) {
  .dsh-sse-button:not(:disabled):not([aria-disabled="true"]):not(span):hover {
    background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
    color: var(--dsw-alias-label-primary);
  }
}
.dsh-sse-button:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-brand-primary));
  outline-offset: -1px;
}
.dsh-sse-button:disabled,
.dsh-sse-button[aria-disabled="true"] {
  opacity: 0.42;
  cursor: default;
}
.dsh-sse-spinner {
  flex: none;
  width: 12px;
  height: 12px;
  box-sizing: border-box;
  border: 1.5px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: dsh-sse-spin 800ms linear infinite;
}
@keyframes dsh-sse-spin {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-sse-spinner { animation: none; }
}
`

    const ui = {
      store: null,
      controller: null,
      subscribe(listener) { return ui.store.subscribe(listener) },
      snapshot() { return ui.store.get() },
    }

    function createStore(initial) {
      let state = initial
      const listeners = new Set()
      return {
        get() { return state },
        set(next) {
          state = next
          for (const listener of [...listeners]) listener()
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      }
    }

    function svg(name, size, children) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
        'aria-hidden': true, focusable: false, className: name,
      }, ...children)
    }

    function SearchMark() {
      return svg('dsh-sse-mark', 15, [
        h('circle', { key: 'c', cx: 7, cy: 7, r: 4.25, stroke: 'currentColor', strokeWidth: 1.5 }),
        h('path', { key: 'h', d: 'M10.2 10.2L13.5 13.5', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
        h('path', { key: 'm', d: 'M4.6 7H9.4', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
      ])
    }

    function ArrowIcon({ direction }) {
      const d = direction === 'prev' ? 'M4 9.5L8 5.5L12 9.5' : 'M4 6.5L8 10.5L12 6.5'
      return svg(undefined, 14, [
        h('path', { key: 'p', d, stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      ])
    }

    function CloseIcon() {
      return svg(undefined, 13, [
        h('path', { key: 'p', d: 'M4 4L12 12M12 4L4 12', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
      ])
    }

    const StatusChip = React.memo(function StatusChip({ t }) {
      const state = React.useSyncExternalStore(ui.subscribe, ui.snapshot, ui.snapshot)
      const inputRef = React.useRef(null)
      React.useEffect(() => {
        if (!state.findOpen) return
        const input = inputRef.current
        if (input) {
          input.focus({ preventScroll: true })
          if (typeof input.select === 'function') input.select()
        }
      }, [state.findOpen, state.findTick])
      const style = h('style', { key: 'style' }, CSS_TEXT)
      if (state.findOpen) {
        const count = (() => {
          if (!state.findQuery?.trim()) return ''
          switch (state.phase) {
            case 'locating': return '…'
            case 'located': return `${state.index + 1}/${state.total}`
            case 'notFound': return t('findNoMatch')
            case 'error': return t('findError')
            case 'unavailable': return t('findUnavailable')
            default: return ''
          }
        })()
        const noNav = state.phase !== 'located' || !(state.total > 1)
        return h(React.Fragment, null, style, h('div', {
          className: 'dsh-sse-chip dsh-sse-finder', 'data-phase': state.phase,
          'data-session-search-enhanced-finder': '', role: 'search', 'aria-label': t('findLabel'),
        },
        h(SearchMark, { key: 'mark' }),
        h('input', {
          key: 'input', ref: inputRef, type: 'text', className: 'dsh-sse-input',
          'data-dsh-sse-find-input': '', value: state.findQuery ?? '',
          placeholder: t('findPlaceholder'), 'aria-label': t('findLabel'), title: t('findShortcut'),
          spellCheck: false, autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'off',
          onChange: (event) => { ui.controller.setFindQuery(event.target.value) },
          onKeyDown: (event) => {
            if (event.nativeEvent?.isComposing) return
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              ui.controller.closeFinder()
              return
            }
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault()
              const current = ui.snapshot()
              if (current.phase === 'located' && current.total > 1) {
                ui.controller.step(event.key === 'ArrowDown' ? 1 : -1)
              }
              return
            }
            if (event.key !== 'Enter') return
            event.preventDefault()
            const current = ui.snapshot()
            if (event.shiftKey) {
              if (current.phase === 'located' && current.total > 1) ui.controller.step(-1)
            } else if (current.phase === 'located' && current.total > 1) ui.controller.step(1)
            else if (current.phase === 'error') ui.controller.retry()
          },
        }),
        h('span', {
          key: 'count', className: 'dsh-sse-find-count', role: 'status',
          'aria-live': 'polite', 'aria-atomic': true, 'data-dsh-sse-find-count': '',
        }, count),
        h('span', { key: 'actions', className: 'dsh-sse-actions' },
          h('button', {
            type: 'button', className: 'dsh-sse-button', 'data-dsh-sse-action': 'prev',
            'aria-label': t('prev'), title: t('prev'), 'aria-disabled': noNav || undefined,
            onClick: () => { ui.controller.step(-1) },
          }, h(ArrowIcon, { direction: 'prev' })),
          h('button', {
            type: 'button', className: 'dsh-sse-button', 'data-dsh-sse-action': 'next',
            'aria-label': t('next'), title: t('next'), 'aria-disabled': noNav || undefined,
            onClick: () => { ui.controller.step(1) },
          }, h(ArrowIcon, { direction: 'next' })),
        ),
        h('button', {
          key: 'close', type: 'button', className: 'dsh-sse-button', 'data-dsh-sse-action': 'close',
          'aria-label': t('dismiss'), title: t('dismiss'), onClick: () => { ui.controller.closeFinder() },
        }, h(CloseIcon))))
      }
      if (state.phase === 'idle') return style
      const label = (() => {
        switch (state.phase) {
          case 'locating': return t('locating')
          case 'located': return state.total > 1
            ? t('located.multi', { index: state.index + 1, total: state.total })
            : state.occurrences > 0 ? t('located.single') : t('located.plain')
          case 'titleOnly': return t('titleOnly')
          case 'notFound': return t('noContent')
          case 'unavailable': return t('unavailable')
          case 'error': return t('error')
          default: return ''
        }
      })()
      const children = []
      if (state.phase === 'locating') children.push(h('span', { key: 'spin', className: 'dsh-sse-spinner', 'aria-hidden': true }))
      else children.push(h(SearchMark, { key: 'mark' }))
      children.push(h('span', { key: 'label', className: 'dsh-sse-text', title: t('statusTitle') }, label))
      const actions = []
      if ((state.phase === 'located' || state.phase === 'locating') && state.total > 1) {
        const busy = state.phase === 'locating'
        actions.push(
          h('button', {
            key: 'prev', type: 'button', className: 'dsh-sse-button', 'aria-label': t('prev'), title: t('prev'),
            'aria-disabled': busy || undefined,
            onClick: () => { ui.controller.step(-1) },
          }, h(ArrowIcon, { direction: 'prev' })),
          h('button', {
            key: 'next', type: 'button', className: 'dsh-sse-button', 'aria-label': t('next'), title: t('next'),
            'aria-disabled': busy || undefined,
            onClick: () => { ui.controller.step(1) },
          }, h(ArrowIcon, { direction: 'next' })),
        )
      }
      if (state.phase === 'error') {
        actions.push(h('button', {
          key: 'retry', type: 'button', className: 'dsh-sse-button', 'data-text': '', title: t('retry'),
          'aria-label': t('retry'),
          onClick: () => { ui.controller.retry() },
        }, t('retry')))
      }
      if (actions.length > 0) {
        children.push(h('span', { key: 'divider', className: 'dsh-sse-divider', 'aria-hidden': true }))
        children.push(h('span', { key: 'actions', className: 'dsh-sse-actions' }, ...actions))
      }
      children.push(h('button', {
        key: 'close', type: 'button', className: 'dsh-sse-button', 'aria-label': t('dismiss'), title: t('dismiss'),
        onClick: () => { ui.controller.clear() },
      }, h(CloseIcon)))
      return h(React.Fragment, null, style, h('div', {
        className: 'dsh-sse-chip', 'data-phase': state.phase, 'data-session-search-enhanced-status': '',
        role: 'group', 'aria-label': t('statusTitle'),
      }, ...children.map(child => child.key === 'label'
        ? React.cloneElement(child, { role: 'status', 'aria-live': 'polite', 'aria-atomic': true })
        : child)))
    })

    const sleep = (ms, signal) => new Promise((resolve, reject) => {
      if (signal?.aborted) { reject(signal.reason ?? new Error('aborted')); return }
      const timer = setTimeout(() => {
        signal?.removeEventListener('abort', onAbort)
        resolve()
      }, ms)
      const onAbort = () => {
        clearTimeout(timer)
        reject(signal.reason ?? new Error('aborted'))
      }
      signal?.addEventListener('abort', onAbort, { once: true })
    })

    const nextFrame = () => new Promise((resolve) => {
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve())
      else setTimeout(resolve, 16)
    })

    function escapeRegExp(value) {
      return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    function queryTerms(query) {
      const terms = []
      for (const raw of query.replaceAll('"', ' ').split(/\s+/u)) {
        const term = raw.trim()
        if (term !== '' && !terms.includes(term)) terms.push(term)
      }
      return terms.sort((a, b) => b.length - a.length)
    }

    function isShown(element) {
      if (!element?.isConnected) return false
      const style = getComputedStyle(element)
      return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0
    }

    function closestHiddenUntilFound(element) {
      let current = element
      while (current && current !== document.documentElement) {
        if (current.hasAttribute('hidden')) return current
        current = current.parentElement
      }
      return null
    }

    function contextKeyForEvent(event) {
      if (!event || typeof event !== 'object') return null
      const data = event.data ?? {}
      switch (event.type) {
        case 'user/message':
          return data.id === undefined ? null : `${'input-message'.length}:input-message${String(data.id)}`
        case 'assistant/message':
          return data.turn === undefined || data.step === undefined
            ? null
            : `${'assistant-step'.length}:assistant-step${String(data.turn)}:${String(data.step)}`
        case 'tool/call': {
          const id = typeof data.rootCallId === 'string' && data.rootCallId !== '' ? data.rootCallId : data.callId
          return id === undefined ? null : `${'tool-call'.length}:tool-call${String(id)}`
        }
        case 'tool/result': {
          const id = data.message?.source?.callId ?? data.callId
          return id === undefined ? null : `${'tool-call'.length}:tool-call${String(id)}`
        }
        default:
          return null
      }
    }

    const FIELD_NODE_KINDS = {
      prompt: ['user', 'steering', 'question-reply'],
      response: ['assistant-step'],
    }
    const SEARCHABLE_FIELDS = new Set(['prompt', 'response'])

    /** Create DOM Ranges for every keyword occurrence in visible text under one container. */
    function rangesIn(root, terms) {
      if (!root || terms.length === 0) return []
      const pattern = new RegExp(terms.map(escapeRegExp).join('|'), 'giu')
      const ranges = []
      const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement
          if (!parent) return NodeFilter.FILTER_REJECT
          if (parent.closest('script, style, noscript, textarea, svg, [aria-hidden="true"]')) return NodeFilter.FILTER_REJECT
          if (node.nodeValue === '') return NodeFilter.FILTER_REJECT
          return NodeFilter.FILTER_ACCEPT
        },
      })
      let node
      while ((node = walker.nextNode()) !== null) {
        const text = node.nodeValue ?? ''
        pattern.lastIndex = 0
        let match
        while ((match = pattern.exec(text)) !== null) {
          if (match[0].length === 0) { pattern.lastIndex += 1; continue }
          const range = root.ownerDocument.createRange()
          range.setStart(node, match.index)
          range.setEnd(node, match.index + match[0].length)
          ranges.push(range)
          // Bound work and style recalc for pathological matches in a huge message.
          if (ranges.length >= MAX_HIGHLIGHT_RANGES) return ranges
        }
      }
      return ranges
    }

    class SessionSearchEnhancedController {
      constructor(ctx) {
        this.ctx = ctx
        this.store = createStore({ phase: 'idle' })
        this.token = 0
        this.abort = null
        this.active = null
        this.pending = null
        this.observer = null
        this.refreshTimer = null
        this.revealTimers = new Set()
        this.pendingClickTimer = null
        this.findTimer = null
        this.rangeCache = new Map()
        this.disposed = false
        this.sessionsList = null
        this.sessionCurrent = null
        this.handleClick = this.handleClick.bind(this)
        this.handleKeyDown = this.handleKeyDown.bind(this)
        this.handleListChange = this.handleListChange.bind(this)
      }

      install() {
        this.disposed = false
        // Cache stable snapshot sources while the Cordis context is active.
        // A hot-replaced generation must not touch its retired context from
        // late subscription callbacks.
        this.sessionsList = this.ctx.sessions?.list ?? null
        try { this.sessionCurrent = this.ctx.uiSession?.adapter?.current ?? null } catch { /* optional */ }
        document.addEventListener('click', this.handleClick, true)
        window.addEventListener('keydown', this.handleKeyDown, true)
        this.unsubscribeList = this.ctx.sessions.list.subscribe(this.handleListChange)
      }

      dispose() {
        if (this.disposed) return
        this.disposed = true
        this.cancelFindTimer()
        this.token += 1
        this.abort?.abort()
        this.abort = null
        this.pending = null
        this.disconnectDom()
        this.unsubscribeList?.()
        this.unsubscribeList = undefined
        document.removeEventListener('click', this.handleClick, true)
        window.removeEventListener('keydown', this.handleKeyDown, true)
        for (const timer of this.revealTimers) clearTimeout(timer)
        this.revealTimers.clear()
        if (this.pendingClickTimer !== null) clearTimeout(this.pendingClickTimer)
        this.pendingClickTimer = null
        this.rangeCache.clear()
        this.store.set({ phase: 'idle' })
      }

      disconnectDom() {
        this.observer?.disconnect()
        this.observer = null
        if (this.refreshTimer !== null) clearTimeout(this.refreshTimer)
        this.refreshTimer = null
        if (this.active) {
          this.active.cancelSettle?.()
          this.active.revealTimers?.forEach(timer => clearTimeout(timer))
          this.active = null
        }
        this.clearHighlight()
      }

      clearHighlight() {
        try {
          if (typeof CSS !== 'undefined' && CSS.highlights) CSS.highlights.delete(HIGHLIGHT_NAME)
        } catch { /* Highlight API unavailable. */ }
      }

      currentSessionId() {
        try {
          const id = this.sessionCurrent?.getSnapshot?.()?.value?.key
          if (typeof id === 'string' && id !== '') return id
        } catch { /* Fall back to the Session list below. */ }
        try {
          const snapshot = this.sessionsList?.getSnapshot?.()
          const row = snapshot ? Object.values(snapshot.byId).find(candidate => (candidate.retainedBy?.mainView ?? 0) > 0) : undefined
          return row?.id
        } catch { return undefined }
      }

      handleListChange() {
        if (this.disposed) return
        const state = this.store.get()
        const ownerSessionId = this.active?.sessionId ?? state.sessionId ?? (state.findOpen ? state.findSessionId : undefined)
        if (ownerSessionId === undefined) return
        const current = this.currentSessionId()
        if (current !== undefined && current !== ownerSessionId) this.clear()
      }

      handleKeyDown(event) {
        if (this.disposed) return
        const key = typeof event.key === 'string' ? event.key.toLowerCase() : ''
        if (key === 'f' && event.shiftKey && (event.ctrlKey || event.metaKey) && !event.altKey) {
          if (this.currentSessionId() === undefined) return
          event.preventDefault()
          if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation()
          else event.stopPropagation()
          this.openFinder()
          return
        }
        const state = this.store.get()
        if (event.key !== 'Escape' || (state.phase === 'idle' && !state.findOpen)) return
        const target = event.target
        const editing = target instanceof Element && target.closest('input, textarea, [contenteditable="true"], [contenteditable=""]')
        if (state.findOpen) this.closeFinder()
        else if (!editing) this.clear()
      }

      handleClick(event) {
        if (this.disposed || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
        const target = event.target instanceof Element ? event.target : null
        if (!target) return
        if (target.closest('button, a, [role="button"]')) return
        const row = target.closest('[role="treeitem"]')
        if (!row || row.hasAttribute('data-row-key') || row.getAttribute('aria-description')) return
        const list = row.closest('[data-sidebar-list-area]')
        if (!list) return
        const scope = row.closest('[data-slot="sidebar.workspaces"]') ?? document
        const input = scope.querySelector('[data-sidebar-workspace-header] input[type="text"], [data-sidebar-workspace-header] input:not([type])')
        const query = input?.value?.replaceAll('\0', '').trim()
        if (!query) return

        // Reads happen before the built-in handler clears the query and closes the search.
        // React handles the click in its own listener and commits the selected
        // Session before this task runs. A microtask here would run too early
        // (after this capture listener) and could still read the old Session.
        if (this.pendingClickTimer !== null) clearTimeout(this.pendingClickTimer)
        this.pendingClickTimer = setTimeout(() => {
          this.pendingClickTimer = null
          const sessionId = this.currentSessionId()
          if (sessionId === undefined) return
          void this.jump(sessionId, query)
        }, 0)
      }

      resetDom() {
        this.observer?.disconnect()
        this.observer = null
        if (this.refreshTimer !== null) clearTimeout(this.refreshTimer)
        this.refreshTimer = null
        if (this.active?.revealTimers) {
          for (const timer of this.active.revealTimers) clearTimeout(timer)
        }
        this.active?.cancelSettle?.()
        this.active = null
        this.rangeCache.clear()
        this.clearHighlight()
      }

      cancelFindTimer() {
        if (this.findTimer !== null) clearTimeout(this.findTimer)
        this.findTimer = null
      }

      cancelActiveSearch() {
        this.token += 1
        this.abort?.abort()
        this.abort = null
        if (this.pendingClickTimer !== null) clearTimeout(this.pendingClickTimer)
        this.pendingClickTimer = null
        this.resetDom()
      }

      clear() {
        this.cancelFindTimer()
        this.cancelActiveSearch()
        this.store.set({ phase: 'idle' })
      }

      openFinder() {
        if (this.disposed) return false
        const sessionId = this.currentSessionId()
        if (typeof sessionId !== 'string' || sessionId === '') return false
        this.cancelFindTimer()
        this.cancelActiveSearch()
        const previous = this.store.get()
        this.store.set({
          phase: 'idle', findOpen: true, findQuery: '', findSessionId: sessionId,
          findTick: (previous.findTick ?? 0) + 1,
        })
        return true
      }

      closeFinder() {
        this.cancelFindTimer()
        this.clear()
      }

      setFindQuery(raw) {
        if (this.disposed) return
        const state = this.store.get()
        if (!state.findOpen || typeof state.findSessionId !== 'string') return
        const query = String(raw ?? '').replaceAll('\0', '').slice(0, 500)
        this.cancelFindTimer()
        this.cancelActiveSearch()
        const trimmed = query.trim()
        this.store.set({
          phase: trimmed === '' ? 'idle' : 'locating',
          findOpen: true, findQuery: query, findSessionId: state.findSessionId, findTick: state.findTick,
          sessionId: state.findSessionId, query: trimmed, index: 0, total: 0, occurrences: 0,
        })
        if (trimmed === '') return
        const token = this.token
        this.findTimer = setTimeout(() => {
          this.findTimer = null
          if (token !== this.token || this.disposed) return
          void this.locateQuery(state.findSessionId, trimmed, true)
        }, 160)
      }

      retry() {
        const state = this.store.get()
        if (!state.sessionId || !state.query) return
        if (state.findOpen) {
          this.cancelActiveSearch()
          void this.locateQuery(state.sessionId, state.query, true)
        } else void this.jump(state.sessionId, state.query)
      }

      async step(direction) {
        const state = this.store.get()
        const active = this.active
        if (state.phase !== 'located' || !active || !active.matches || active.matches.length < 2) return
        const index = (state.index + direction + state.total) % state.total
        const token = this.token
        try {
          await this.showMatch(token, active, index, this.abort?.signal)
        } catch {
          if (token !== this.token) return
          this.resetDom()
          this.store.set({ ...this.store.get(), phase: 'error', sessionId: active.sessionId, query: active.query })
        }
      }

      async callLocate(sessionId, query, signal) {
        const connection = this.ctx.get('connection')
        if (!connection?.rpc?.call) throw new Error('connection unavailable')
        const result = await connection.rpc.call('/api', 'sessionSearchEnhanced/locate', {
          args: { request: { sessionId, query } },
        }, signal)
        if (!result?.ok) {
          const error = new Error(result?.error?.message ?? 'locate failed')
          error.code = result?.error?.code
          throw error
        }
        return result.value
      }

      async jump(sessionId, query) {
        this.cancelFindTimer()
        this.cancelActiveSearch()
        await this.locateQuery(sessionId, query, false)
      }

      async locateQuery(sessionId, query, finder) {
        const token = this.token
        const controller = new AbortController()
        this.abort = controller
        const current = this.store.get()
        const base = {
          ...current, phase: 'locating', sessionId, query, index: 0, total: 0, occurrences: 0,
          ...(finder ? {} : { findOpen: false, findQuery: '', findSessionId: undefined }),
        }
        this.store.set(base)

        try {
          const response = await this.callLocate(sessionId, query, controller.signal)
          if (token !== this.token) return
          if (!response || typeof response !== 'object') throw new Error('invalid locate response')
          const matches = Array.isArray(response.matches) ? response.matches : []
          const navigable = matches.filter(match => SEARCHABLE_FIELDS.has(match.field) && typeof match.seq === 'number')
          if (navigable.length === 0) {
            const keep = this.store.get()
            if (response.status === 'unavailable') {
              this.store.set({ ...keep, phase: 'unavailable', sessionId, query })
            } else if (response.status === 'failed' || response.status === 'invalid') {
              this.store.set({ ...keep, phase: 'error', sessionId, query })
            } else {
              this.store.set({ ...keep, phase: 'notFound', sessionId, query })
            }
            return
          }
          // Newest match first: "next" walks backwards through history, so
          // consecutive clicks extend the loaded window incrementally instead
          // of jumping randomly between far-apart ranked hits.
          navigable.sort((left, right) => right.seq - left.seq || left.field.localeCompare(right.field))
          const active = { token, sessionId, query, terms: queryTerms(query), matches: navigable, revealTimers: new Set() }
          this.active = active
          // Start from the exact message behind the sidebar excerpt. Ranking
          // inside one session can differ from the cross-session "best hit"
          // chosen by DSH, especially when a title also matches.
          const representative = response.representative
          let initialIndex = 0
          if (!finder && representative && typeof representative.seq === 'number') {
            const matchedIndex = navigable.findIndex(match =>
              match.seq === representative.seq && match.field === representative.field)
            if (matchedIndex >= 0) initialIndex = matchedIndex
          }
          await this.showMatch(token, active, initialIndex, controller.signal)
        } catch (error) {
          if (token !== this.token || controller.signal.aborted) return
          this.resetDom()
          this.store.set({ ...this.store.get(), phase: 'error', sessionId, query })
        }
      }

      async waitForBinding(sessionId, signal) {
        const started = Date.now()
        while (Date.now() - started < 15000) {
          if (signal.aborted) throw signal.reason ?? new Error('aborted')
          const binding = this.ctx.sessions.binding(sessionId)
          const snapshot = binding?.session?.getSnapshot?.()
          if (binding && snapshot?.openState === 'open' && this.currentSessionId() === sessionId) return binding
          await sleep(40, signal)
          if (snapshot?.openState === 'error') throw new Error(snapshot.openError?.message ?? 'session open failed')
        }
        throw new Error('session open timeout')
      }

      async loadMatch(binding, match, signal) {
        const seq = match.seq
        const hasEntry = () => binding.eventSource.getSnapshot().entries.some(entry => entry.type === 'event' && entry.event.seq === seq)
        if (hasEntry()) return binding.eventSource.getSnapshot().entries.find(entry => entry.type === 'event' && entry.event.seq === seq)?.event
        if (binding.session.getSnapshot().hasMore) {
          await binding.session.loadThrough(seq)
        }
        const started = Date.now()
        while (Date.now() - started < 5000) {
          if (signal.aborted) throw signal.reason ?? new Error('aborted')
          const entry = binding.eventSource.getSnapshot().entries.find(candidate => candidate.type === 'event' && candidate.event.seq === seq)
          if (entry) return entry.event
          await nextFrame()
        }
        return undefined
      }

      kindCandidates(key, field) {
        const selector = key ? `[data-chat-node-key="${CSS.escape(key)}"]` : `[data-chat-flow-kind]`
        let nodes = [...document.querySelectorAll(selector)]
        if (!key) {
          const kinds = FIELD_NODE_KINDS[field] ?? []
          nodes = nodes.filter(node => kinds.includes(node.getAttribute('data-chat-flow-kind')))
        }
        // Exclude embedded side previews, tooltips and inert copies.
        nodes = nodes.filter(node => !node.closest('[data-slot="sidebar.right"], [role="tooltip"], [inert], [aria-hidden="true"]'))
        if (nodes.length === 0) return []

        const prefersResponse = field === 'response'
        const score = (node) => {
          const part = node.getAttribute('data-chat-group-part')
          let value = 0
          if (isShown(node)) value += 100
          if (prefersResponse && part === 'response') value += 40
          if (prefersResponse && part === 'reasoning') value -= 40
          const rect = node.getBoundingClientRect()
          value += Math.min(50, Math.floor((rect.width * rect.height) / 2000))
          return value
        }
        return nodes.sort((a, b) => score(b) - score(a))
      }

      async revealAncestors(node, signal) {
        for (let attempt = 0; attempt < 10; attempt += 1) {
          if (signal.aborted) throw signal.reason ?? new Error('aborted')
          const hidden = closestHiddenUntilFound(node)
          if (hidden) {
            // Chat marks folded Turn/process rows as hidden="until-found" and listens for the browser's beforematch reveal.
            hidden.dispatchEvent(new Event('beforematch'))
            await nextFrame()
            await nextFrame()
            continue
          }
          const group = node.closest('[data-chat-group-key]')
          if (group) {
            const body = group.querySelector(':scope > [data-step-process-body]')
            const bodyClosed = body && (body.getAttribute('data-step-process-body') !== null) && !isShown(node) && group.querySelector(':scope button[aria-expanded="false"]')
            if (bodyClosed) {
              bodyClosed.click()
              await nextFrame()
              await nextFrame()
              await sleep(80, signal)
              continue
            }
          }
          // Some hosts render the older Turn-process disclosure button outside a process group.
          const turn = node.getAttribute('data-chat-turn')
          if (turn !== null) {
            const turnButtons = [...document.querySelectorAll(`button[data-turn-process="${CSS.escape(turn)}"][aria-expanded="false"]`)].filter(isShown)
            if (turnButtons.length > 0 && !isShown(node)) {
              turnButtons[0].click()
              await nextFrame()
              await nextFrame()
              await sleep(80, signal)
              continue
            }
          }
          break
        }
      }

      attachObserver(node) {
        this.observer?.disconnect()
        this.observer = null
        if (typeof MutationObserver !== 'function' || !node?.isConnected) return
        // Observe only the located message, never the whole transcript. The
        // previous subtree-wide observer fired for every streamed token and
        // expiry update in the active conversation.
        this.observer = new MutationObserver(() => {
          if (this.refreshTimer !== null) return
          this.refreshTimer = setTimeout(() => {
            this.refreshTimer = null
            this.refreshHighlight()
          }, 250)
        })
        this.observer.observe(node, { childList: true, subtree: true, characterData: true })
      }

      refreshHighlight() {
        const active = this.active
        if (!active || !active.node) return
        if (!active.node.isConnected) {
          this.observer?.disconnect()
          this.observer = null
          this.rangeCache.delete(active.cacheKey)
          this.clearHighlight()
          return
        }
        if (this.currentSessionId() !== active.sessionId) return
        const ranges = rangesIn(active.node, active.terms)
        if (ranges.length > 0 && typeof Highlight !== 'undefined' && CSS?.highlights) {
          CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...ranges))
          active.ranges = ranges
          this.rangeCache.set(active.cacheKey, { node: active.node, ranges })
        } else this.clearHighlight()
      }

      /**
       * Center the matched keyword inside every scrollable ancestor, including
       * capped process bodies nested inside the transcript scrollport.
       * `scrollIntoView` alone can target the nearest nested scroller and miss
       * the outer transcript after late layout growth, which produced jumps
       * that left the highlight below the fold.
       */
      scrollToKeyword(active, node) {
        const range = (active.ranges ?? []).find(candidate => candidate.startContainer.isConnected
          && candidate.getBoundingClientRect().height > 0)
        const inline = range?.startContainer
        const keywordElement = inline?.nodeType === Node.ELEMENT_NODE ? inline : inline?.parentElement
        if (!range || !keywordElement) {
          node.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' })
          return false
        }
        const scrollers = []
        for (let element = keywordElement; element; element = element.parentElement) {
          const style = getComputedStyle(element)
          if (element.clientHeight > 0 && element.scrollHeight > element.clientHeight + 4
            && /(auto|scroll|overlay)/.test(style.overflowY)) scrollers.push(element)
        }
        if (scrollers.length === 0) {
          keywordElement.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' })
          return false
        }
        // Innermost first: moving a capped process body changes the range's
        // viewport position before the outer transcript position is computed.
        let adjusted = false
        for (const scroller of scrollers) {
          const rect = range.getBoundingClientRect()
          if (!(rect.height > 0)) continue
          const box = scroller.getBoundingClientRect()
          const delta = (rect.top + rect.bottom) / 2 - (box.top + box.bottom) / 2
          if (Math.abs(delta) <= 4) continue
          const next = Math.max(0, Math.min(scroller.scrollHeight - scroller.clientHeight, scroller.scrollTop + delta))
          if (Math.abs(next - scroller.scrollTop) <= 1) continue
          // Instant writes avoid layering a smooth animation under DSH's own
          // follow state; short centered checks below handle late layout growth.
          scroller.scrollTop = next
          adjusted = true
        }
        return adjusted
      }

      async showMatch(token, active, index, signal) {
        this.observer?.disconnect()
        this.observer = null
        active.cancelSettle?.()
        active.cancelSettle = undefined
        if (this.refreshTimer !== null) clearTimeout(this.refreshTimer)
        this.refreshTimer = null
        this.clearHighlight()
        if (token !== this.token) return
        const match = active.matches[index]
        this.store.set({
          ...this.store.get(), phase: 'locating', sessionId: active.sessionId, query: active.query,
          index: active.index ?? index, total: active.matches.length,
        })

        const binding = await this.waitForBinding(active.sessionId, signal)
        if (token !== this.token) return
        const event = await this.loadMatch(binding, match, signal)
        if (token !== this.token) return

        const key = event ? contextKeyForEvent(event) : null
        let candidates = this.kindCandidates(key, match.field)
        if (candidates.length === 0 && key) candidates = this.kindCandidates(null, match.field)
        // Without a key, keep only nodes that contain the text, then make the closest match the target.
        if (!key) candidates = candidates.filter(node => active.terms.every(term => (node.textContent ?? '').toLocaleLowerCase().includes(term.toLocaleLowerCase())))

        const cacheKey = `${match.seq}:${match.field}`
        const cached = this.rangeCache.get(cacheKey)
        let selectedNode = null
        let selectedRanges = []
        if (cached?.node?.isConnected
          && (cached.ranges.length === 0 || cached.ranges[0].startContainer.isConnected)) {
          await this.revealAncestors(cached.node, signal)
          if (token !== this.token) return
          if (isShown(cached.node)) {
            selectedNode = cached.node
            selectedRanges = cached.ranges
          }
        }
        if (selectedNode === null) {
          for (const candidate of candidates.slice(0, 6)) {
            await this.revealAncestors(candidate, signal)
            if (token !== this.token) return
            const ranges = rangesIn(candidate, active.terms)
            if (ranges.length > selectedRanges.length && isShown(candidate)) {
              selectedNode = candidate
              selectedRanges = ranges
              break
            }
            if (candidates.length === 1) {
              selectedNode = candidate
              selectedRanges = ranges
            }
          }
          if (selectedNode !== null) {
            this.rangeCache.delete(cacheKey)
            this.rangeCache.set(cacheKey, { node: selectedNode, ranges: selectedRanges })
            if (this.rangeCache.size > MAX_RANGE_CACHE) {
              const oldest = this.rangeCache.keys().next().value
              if (oldest !== undefined) this.rangeCache.delete(oldest)
            }
          }
        }

        if (token !== this.token) return
        if (!selectedNode) {
          this.store.set({ ...this.store.get(), phase: 'notFound', sessionId: active.sessionId, query: active.query })
          return
        }

        // Reuse the ranges already built for the selected message. Recomputing
        // after two frames tripled the DOM walk on every next/previous click.
        const ranges = selectedRanges
        if (ranges.length > 0 && typeof Highlight !== 'undefined' && CSS?.highlights) {
          CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...ranges))
        }
        active.node = selectedNode
        active.ranges = ranges
        active.index = index
        active.cacheKey = cacheKey
        this.store.set({
          ...this.store.get(), phase: 'located', sessionId: active.sessionId, query: active.query,
          index, total: active.matches.length, occurrences: ranges.length,
        })

        try { this.scrollToKeyword(active, selectedNode) } catch { /* The bounded checks below settle the position. */ }
        this.attachObserver(selectedNode)
        // Layout can keep growing for a couple of seconds when a large process
        // group or markdown table expands. Retry a bounded number of times;
        // any reader gesture (wheel, touch, pointer, key) interrupts at once.
        // The timer collection is allocated before callbacks can run.
        let settleTimers = null
        const cleanupSettle = () => {
          if (settleTimers !== null) {
            for (const timer of settleTimers) {
              clearTimeout(timer)
              active.revealTimers.delete(timer)
            }
            settleTimers.clear()
            settleTimers = null
          }
          active.cancelSettle = undefined
          window.removeEventListener('wheel', cancelSettle, true)
          window.removeEventListener('touchstart', cancelSettle, true)
          window.removeEventListener('pointerdown', cancelSettle, true)
          window.removeEventListener('keydown', cancelSettle, true)
        }
        const cancelSettle = () => { cleanupSettle() }
        active.cancelSettle = cancelSettle
        settleTimers = new Set()
        let stableChecks = 0
        for (const delay of [120, 320, 650, 1050, 1550, 2200]) {
          const timer = setTimeout(() => {
            settleTimers?.delete(timer)
            active.revealTimers.delete(timer)
            if (token !== this.token || !selectedNode.isConnected) {
              cleanupSettle()
              return
            }
            try {
              // A centered keyword needs only two consecutive confirmations.
              // This stops the common static case after ~320ms instead of
              // reading layout and writing scrollTop six times.
              stableChecks = this.scrollToKeyword(active, selectedNode) ? 0 : stableChecks + 1
            } catch { stableChecks = 0 }
            if (stableChecks >= 2 || (settleTimers !== null && settleTimers.size === 0)) cleanupSettle()
          }, delay)
          settleTimers.add(timer)
          active.revealTimers.add(timer)
        }
        window.addEventListener('wheel', cancelSettle, { capture: true, passive: true })
        window.addEventListener('touchstart', cancelSettle, { capture: true, passive: true })
        window.addEventListener('pointerdown', cancelSettle, true)
        window.addEventListener('keydown', cancelSettle, true)
      }
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'session-search-enhanced: dictionaries')
      // DSH hot replacement can mount the next generation before a previous
      // observer/listener bundle is fully retired. Idempotent disposal here
      // guarantees at most one live controller and prevents stale contexts
      // from spamming subscriber errors or retaining highlight work.
      try { window[INSTANCE_CLEANUP]?.() } catch { /* old generation already gone */ }
      // A hot replacement can leave the document-global highlight registry
      // populated if the previous generation was evicted without running its
      // cleanup. Start every generation from a clean registry.
      try {
        if (typeof CSS !== 'undefined' && CSS.highlights) CSS.highlights.delete(HIGHLIGHT_NAME)
      } catch { /* Highlight API unavailable. */ }
      ui.store = createStore({ phase: 'idle' })
      ui.controller = new SessionSearchEnhancedController(ctx)
      ui.controller.store = ui.store
      ctx.effect(() => {
        let disposed = false
        const dispose = () => {
          if (disposed) return
          disposed = true
          ui.controller?.dispose()
          try {
            if (window[INSTANCE_CLEANUP] === dispose) delete window[INSTANCE_CLEANUP]
          } catch { /* window retired */ }
        }
        window[INSTANCE_CLEANUP] = dispose
        ui.controller.install()
        return dispose
      }, 'session-search-enhanced: click and selection listeners')
      // The session header already provides a native, non-overlapping control
      // row. Living in its flex flow keeps the actions hit-testable regardless
      // of desktop window drag regions or frame overlay stacking.
      ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
        name: 'conversation.session.header.utilities',
        id: 'session-search-enhanced-status',
        order: 3,
        label: '搜索关键词定位',
        locale: NS,
      }, StatusChip))
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'uiSession', 'connection'],
      apply,
      __test: { SessionSearchEnhancedController, createStore },
    }
  },
})
