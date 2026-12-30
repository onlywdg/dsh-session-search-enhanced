window.__ModuleLoader__.load({
  id: '@wangdinguo/dsh-session-search-enhanced',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'sessionSearchEnhanced'
    const HIGHLIGHT_NAME = 'session-search-enhanced-match'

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
  /* The pill sits over DSH's draggable conversation header. Electron app
     regions are geometric, so overlay stacking alone does not make its
     controls clickable: every interactive part must explicitly opt out of the
     window drag region and inherit an active pointer target. */
  pointer-events: auto;
  -webkit-app-region: no-drag;
  app-region: no-drag;
  position: fixed;
  top: 54px;
  left: 50%;
  z-index: 40;
  transform: translateX(-50%);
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

    function StatusChip({ t }) {
      const state = React.useSyncExternalStore(ui.subscribe, ui.snapshot, ui.snapshot)
      const style = h('style', { key: 'style' }, CSS_TEXT)
      if (state.phase === 'idle') return style
      const chipStyle = Number.isFinite(state.anchorCenter) && Number.isFinite(state.anchorWidth)
        ? { left: `${state.anchorCenter}px`, maxWidth: `${Math.max(120, state.anchorWidth - 16)}px` }
        : undefined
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
        role: 'group', 'aria-label': t('statusTitle'), style: chipStyle,
      }, ...children.map(child => child.key === 'label'
        ? React.cloneElement(child, { role: 'status', 'aria-live': 'polite', 'aria-atomic': true })
        : child)))
    }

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
      thinking: ['assistant-step'],
      'tool-call': ['tool-call'],
      'tool-result': ['tool-call'],
    }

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
          if (node.nodeValue === '' || !isShown(parent)) return NodeFilter.FILTER_REJECT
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
        this.handleClick = this.handleClick.bind(this)
        this.handleKeyDown = this.handleKeyDown.bind(this)
        this.handleListChange = this.handleListChange.bind(this)
        this.handleResize = this.handleResize.bind(this)
      }

      install() {
        document.addEventListener('click', this.handleClick, true)
        window.addEventListener('keydown', this.handleKeyDown, true)
        window.addEventListener('resize', this.handleResize, { passive: true })
        this.unsubscribeList = this.ctx.sessions.list.subscribe(this.handleListChange)
      }

      dispose() {
        this.token += 1
        this.abort?.abort()
        this.abort = null
        this.pending = null
        this.disconnectDom()
        this.unsubscribeList?.()
        this.unsubscribeList = undefined
        document.removeEventListener('click', this.handleClick, true)
        window.removeEventListener('keydown', this.handleKeyDown, true)
        window.removeEventListener('resize', this.handleResize)
        for (const timer of this.revealTimers) clearTimeout(timer)
        this.revealTimers.clear()
        if (this.pendingClickTimer !== null) clearTimeout(this.pendingClickTimer)
        this.pendingClickTimer = null
        this.store.set({ phase: 'idle' })
      }

      disconnectDom() {
        this.observer?.disconnect()
        this.observer = null
        this.geometryObserver?.disconnect()
        this.geometryObserver = null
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
          const source = this.ctx.uiSession?.adapter?.current
          const id = source?.getSnapshot?.()?.value?.key
          if (typeof id === 'string' && id !== '') return id
        } catch { /* Fall back to the Session list below. */ }
        const snapshot = this.ctx.sessions.list.getSnapshot()
        const row = Object.values(snapshot.byId).find(candidate => (candidate.retainedBy?.mainView ?? 0) > 0)
        return row?.id
      }

      handleListChange() {
        const state = this.store.get()
        const ownerSessionId = state.phase === 'idle' ? undefined : (this.active?.sessionId ?? state.sessionId)
        if (ownerSessionId === undefined) return
        const current = this.currentSessionId()
        if (current !== undefined && current !== ownerSessionId) this.clear()
      }

      handleResize() {
        const state = this.store.get()
        if (state.phase !== 'located' || !this.active?.node?.isConnected) return
        const geometry = this.geometryFor(this.active.node)
        if (!Number.isFinite(geometry.anchorCenter)) return
        if (state.anchorCenter === geometry.anchorCenter && state.anchorWidth === geometry.anchorWidth) return
        this.store.set({ ...state, ...geometry })
      }

      handleKeyDown(event) {
        if (event.key !== 'Escape' || this.store.get().phase === 'idle') return
        const target = event.target
        if (target instanceof Element && target.closest('input, textarea, [contenteditable="true"], [contenteditable=""]')) return
        this.clear()
      }

      handleClick(event) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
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
        this.geometryObserver?.disconnect()
        this.geometryObserver = null
        if (this.refreshTimer !== null) clearTimeout(this.refreshTimer)
        this.refreshTimer = null
        if (this.active?.revealTimers) {
          for (const timer of this.active.revealTimers) clearTimeout(timer)
        }
        this.active?.cancelSettle?.()
        this.active = null
        this.clearHighlight()
      }

      clear() {
        this.token += 1
        this.abort?.abort()
        this.abort = null
        if (this.pendingClickTimer !== null) clearTimeout(this.pendingClickTimer)
        this.pendingClickTimer = null
        this.resetDom()
        this.store.set({ phase: 'idle' })
      }

      retry() {
        const state = this.store.get()
        if (!state.sessionId || !state.query) return
        void this.jump(state.sessionId, state.query)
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
          this.store.set({ phase: 'error', sessionId: active.sessionId, query: active.query })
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
        this.clear()
        const token = this.token
        const controller = new AbortController()
        this.abort = controller
        this.store.set(this.stateFor({ phase: 'locating', sessionId, query }))

        try {
          const response = await this.callLocate(sessionId, query, controller.signal)
          if (token !== this.token) return
          if (!response || typeof response !== 'object') throw new Error('invalid locate response')
          const matches = Array.isArray(response.matches) ? response.matches : []
          const navigable = matches.filter(match => match.field !== 'title' && typeof match.seq === 'number')
          if (navigable.length === 0) {
            if (matches.some(match => match.field === 'title')) {
              this.store.set(this.stateFor({ phase: 'titleOnly', sessionId, query }))
            } else if (response.status === 'unavailable') {
              this.store.set(this.stateFor({ phase: 'unavailable', sessionId, query }))
            } else if (response.status === 'failed' || response.status === 'invalid') {
              this.store.set(this.stateFor({ phase: 'error', sessionId, query }))
            } else {
              this.store.set(this.stateFor({ phase: 'notFound', sessionId, query }))
            }
            return
          }
          const active = { token, sessionId, query, terms: queryTerms(query), matches: navigable, revealTimers: new Set() }
          this.active = active
          await this.showMatch(token, active, 0, controller.signal)
        } catch (error) {
          if (token !== this.token || controller.signal.aborted) return
          this.resetDom()
          this.store.set(this.stateFor({ phase: 'error', sessionId, query }))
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

        const prefersReasoning = field === 'thinking'
        const prefersResponse = field === 'response'
        const score = (node) => {
          const part = node.getAttribute('data-chat-group-part')
          let value = 0
          if (isShown(node)) value += 100
          if (prefersReasoning && (part === 'reasoning' || node.querySelector('[data-variant="think"]'))) value += 40
          if (prefersResponse && part === 'response') value += 40
          if (prefersResponse && part === 'reasoning') value -= 30
          value += Math.min(50, Math.floor((node.getBoundingClientRect().width * node.getBoundingClientRect().height) / 2000))
          return value
        }
        return nodes.sort((a, b) => score(b) - score(a))
      }

      outermostColumn(node) {
        let column = node?.closest?.('[data-chat-flow]') ?? null
        if (!column) return null
        let outer = column.parentElement?.closest?.('[data-chat-flow]')
        while (outer) {
          column = outer
          outer = column.parentElement?.closest?.('[data-chat-flow]')
        }
        return column
      }

      /** Center the status pill on the main conversation column, not the whole window (which may also hold a docked right panel). */
      geometryFor(node) {
        let column = this.outermostColumn(node)
        if (!column) {
          const columns = [...document.querySelectorAll('[data-chat-flow]')]
            .filter(candidate => candidate.parentElement?.closest('[data-chat-flow]') === null
              && !candidate.closest('[inert], [aria-hidden="true"], [data-slot="sidebar.right"]'))
            .map(candidate => ({ candidate, rect: candidate.getBoundingClientRect() }))
            .filter(({ rect }) => rect.width >= 120 && rect.height > 0)
            .sort((a, b) => b.rect.width * b.rect.height - a.rect.width * a.rect.height)
          column = columns[0]?.candidate
        }
        const rect = column?.getBoundingClientRect()
        if (!rect || rect.width < 120) return {}
        return { anchorCenter: Math.round(rect.left + rect.width / 2), anchorWidth: Math.round(rect.width) }
      }

      stateFor(state, node) {
        return { ...state, ...this.geometryFor(node) }
      }

      observeGeometry(node) {
        this.geometryObserver?.disconnect()
        this.geometryObserver = null
        const column = this.outermostColumn(node)
        if (!column || typeof ResizeObserver !== 'function') return
        this.geometryObserver = new ResizeObserver(() => {
          const state = this.store.get()
          if (state.phase !== 'located' || !this.active?.node?.isConnected) return
          const geometry = this.geometryFor(this.active.node)
          if (!Number.isFinite(geometry.anchorCenter)) return
          if (state.anchorCenter === geometry.anchorCenter && state.anchorWidth === geometry.anchorWidth) return
          this.store.set({ ...state, ...geometry })
        })
        // With a fixed-width reading column only its position may change when
        // the window or a side panel resizes, so observe its container too.
        for (const target of [column, column.parentElement, column.parentElement?.parentElement]) {
          if (target) this.geometryObserver.observe(target)
        }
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

      closedDisclosureWithin(node, field) {
        let scopes = []
        if (field === 'thinking') scopes = [...node.querySelectorAll('[data-variant="think"]')]
        else if (field === 'tool-call' || field === 'tool-result') {
          scopes = [...node.querySelectorAll('[data-tool], [data-disclosure-row][aria-expanded="false"]')]
          // ToolRow's disclosure is normally the root row inside [data-tool]; include it.
          if (node.matches('[data-tool]')) scopes.unshift(node)
        } else return null
        for (const scope of scopes) {
          const row = scope.matches?.('[data-disclosure-row][aria-expanded="false"]')
            ? scope
            : scope.querySelector?.('[data-disclosure-row][aria-expanded="false"]')
          if (row && isShown(row)) return row
        }
        return null
      }

      async revealContent(node, field, terms, signal) {
        for (let attempt = 0; attempt < 12; attempt += 1) {
          if (signal.aborted) throw signal.reason ?? new Error('aborted')
          const visibleRanges = rangesIn(node, terms)
          const wanted = field === 'thinking' || field === 'tool-call' || field === 'tool-result'
          if (visibleRanges.length > 0) return visibleRanges
          const row = this.closedDisclosureWithin(node, field)
          if (!row) {
            if (wanted) {
              // The inner content can mount one asynchronous frame after the ancestor opened.
              await nextFrame()
              await nextFrame()
              if (rangesIn(node, terms).length > 0) return rangesIn(node, terms)
            }
            return visibleRanges
          }
          row.click()
          await nextFrame()
          await nextFrame()
          await sleep(60, signal)
        }
        return rangesIn(node, terms)
      }

      attachObserver(root) {
        this.observer?.disconnect()
        this.observer = new MutationObserver(() => {
          if (this.refreshTimer !== null) clearTimeout(this.refreshTimer)
          this.refreshTimer = setTimeout(() => {
            this.refreshTimer = null
            this.refreshHighlight()
          }, 90)
        })
        this.observer.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'data-group-expanded-mode', 'data-open', 'data-expanded'] })
      }

      refreshHighlight() {
        const active = this.active
        if (!active || !active.node || !active.node.isConnected) return
        if (this.currentSessionId() !== active.sessionId) return
        const ranges = active.node.isConnected ? rangesIn(active.node, active.terms) : []
        if (ranges.length > 0 && typeof Highlight !== 'undefined' && CSS?.highlights) {
          CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...ranges))
          active.ranges = ranges
        } else this.clearHighlight()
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
        this.store.set(this.stateFor({
          phase: 'locating', sessionId: active.sessionId, query: active.query,
          index: active.index ?? index, total: active.matches.length,
        }))

        const binding = await this.waitForBinding(active.sessionId, signal)
        if (token !== this.token) return
        const event = await this.loadMatch(binding, match, signal)
        if (token !== this.token) return

        const key = event ? contextKeyForEvent(event) : null
        let candidates = this.kindCandidates(key, match.field)
        if (candidates.length === 0 && key) candidates = this.kindCandidates(null, match.field)
        // Without a key, keep only nodes that contain the text, then make the closest match the target.
        if (!key) candidates = candidates.filter(node => active.terms.every(term => (node.textContent ?? '').toLocaleLowerCase().includes(term.toLocaleLowerCase())))

        let selectedNode = null
        let selectedRanges = []
        for (const candidate of candidates.slice(0, 6)) {
          await this.revealAncestors(candidate, signal)
          if (token !== this.token) return
          const ranges = await this.revealContent(candidate, match.field, active.terms, signal)
          if (token !== this.token) return
          if (ranges.length > selectedRanges.length && isShown(candidate)) {
            selectedNode = candidate
            selectedRanges = ranges
            // Prefer the first field-appropriate candidate that actually exposes search text.
            break
          }
          if (candidates.length === 1) {
            selectedNode = candidate
            selectedRanges = ranges
          }
        }

        if (token !== this.token) return
        if (!selectedNode) {
          this.store.set(this.stateFor({ phase: 'notFound', sessionId: active.sessionId, query: active.query }))
          return
        }

        // A few frames let the disclosure and scrolling layout settle before placing the highlight.
        await nextFrame()
        await nextFrame()
        if (token !== this.token) return
        const ranges = selectedRanges.length > 0 ? rangesIn(selectedNode, active.terms) : []
        if (ranges.length > 0 && typeof Highlight !== 'undefined' && CSS?.highlights) {
          CSS.highlights.set(HIGHLIGHT_NAME, new Highlight(...ranges))
        }
        active.node = selectedNode
        active.ranges = ranges
        active.index = index
        this.store.set(this.stateFor({
          phase: 'located', sessionId: active.sessionId, query: active.query,
          index, total: active.matches.length, occurrences: ranges.length,
        }, selectedNode))

        // Bring the first highlighted keyword itself into view. Fall back to the message root when the keyword is in an unusual container.
        const inline = ranges[0]?.startContainer
        const keywordElement = inline?.nodeType === Node.ELEMENT_NODE ? inline : inline?.parentElement
        const scrollTarget = keywordElement && isShown(keywordElement) ? keywordElement : selectedNode
        const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
        try {
          scrollTarget.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
        } catch {
          scrollTarget.scrollIntoView({ block: 'center' })
        }
        const root = selectedNode.closest('[data-chat-motion]') ?? selectedNode.closest('[data-conversation-scroll]') ?? selectedNode.parentElement ?? document.body
        this.attachObserver(root)
        this.observeGeometry(selectedNode)
        const settle = () => {
          active.revealTimers.delete(timer)
          active.cancelSettle = undefined
          cleanupSettle()
          if (token !== this.token || !selectedNode.isConnected) return
          const currentInline = active.ranges?.[0]?.startContainer
          const currentKeyword = currentInline?.nodeType === Node.ELEMENT_NODE ? currentInline : currentInline?.parentElement
          const currentTarget = currentKeyword && isShown(currentKeyword) ? currentKeyword : selectedNode
          try { currentTarget.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' }) } catch { /* remounting row */ }
        }
        const cancelSettle = () => {
          clearTimeout(timer)
          active.revealTimers.delete(timer)
          active.cancelSettle = undefined
          cleanupSettle()
        }
        const cleanupSettle = () => {
          window.removeEventListener('wheel', cancelSettle, true)
          window.removeEventListener('touchstart', cancelSettle, true)
          window.removeEventListener('pointerdown', cancelSettle, true)
          window.removeEventListener('keydown', cancelSettle, true)
        }
        active.cancelSettle = cancelSettle
        active.revealTimers.add(timer)
        window.addEventListener('wheel', cancelSettle, { capture: true, passive: true })
        window.addEventListener('touchstart', cancelSettle, { capture: true, passive: true })
        window.addEventListener('pointerdown', cancelSettle, true)
        window.addEventListener('keydown', cancelSettle, true)
        const timer = setTimeout(settle, reduceMotion ? 60 : 340)
      }
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'session-search-enhanced: dictionaries')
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
        ui.controller.install()
        return () => { ui.controller.dispose() }
      }, 'session-search-enhanced: click and selection listeners')
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'session-search-enhanced-status',
        order: 3,
        label: '搜索关键词定位',
        locale: NS,
      }, StatusChip))
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'uiSession', 'connection'],
      apply,
    }
  },
})
