/**
 * Session Search Enhanced — Host half.
 *
 * The sidebar's content-search wire response is session-level: it keeps the
 * excerpt and highlight spans, but not the event sequence. The same Host search
 * index exposes ranked, event-addressed matches through `ctx.sessionSearch`.
 * This service resolves a clicked result into those concrete locations. It is
 * a plain source-mode Remote service so the plugin needs no generated codec or
 * build step on the installed DSH release.
 */

const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods'
const SERVICE_KEY = 'sessionSearchEnhanced'
const MAX_QUERY_CHARS = 500
const MAX_MATCHES = 100
/** Only the user's questions and the assistant's answers stay searchable. */
const SEARCHABLE_FIELDS = Object.freeze(['prompt', 'response'])

/**
 * Restrict DSH's shared full-text search to questions and answers. The
 * built-in sidebar and this plugin's locator both go through this service, so
 * thinking blocks, tool calls, tool results and title-index hits never reach
 * either surface. Restores the original methods when the plugin unloads.
 */
export function restrictSessionSearch(search) {
  if (search === null || typeof search !== 'object') return () => {}
  if (typeof search.stream !== 'function' || typeof search.searchSession !== 'function') return () => {}
  const hadOwnStream = Object.prototype.hasOwnProperty.call(search, 'stream')
  const hadOwnWithin = Object.prototype.hasOwnProperty.call(search, 'searchSession')
  const previousStream = search.stream
  const previousWithin = search.searchSession
  const fields = [...SEARCHABLE_FIELDS]
  const wrappedStream = function stream(query, options) {
    return previousStream.call(this, { ...query, fields: [...fields] }, options)
  }
  const wrappedWithin = function searchSession(query, options) {
    return previousWithin.call(this, { ...query, fields: [...fields] }, options)
  }
  search.stream = wrappedStream
  search.searchSession = wrappedWithin
  return () => {
    if (search.stream === wrappedStream) {
      if (hadOwnStream) search.stream = previousStream
      else delete search.stream
    }
    if (search.searchSession === wrappedWithin) {
      if (hadOwnWithin) search.searchSession = previousWithin
      else delete search.searchSession
    }
  }
}

/** Validate and normalize the unary locate request sent by the Client half. */
function readRequest(request) {
  if (request === null || typeof request !== 'object' || Array.isArray(request)) return null
  const { sessionId, query } = request
  if (typeof sessionId !== 'string' || sessionId.length === 0 || sessionId.length > 512) return null
  if (typeof query !== 'string') return null
  const normalized = query.replaceAll('\0', '').slice(0, MAX_QUERY_CHARS).trim()
  if (normalized === '') return null
  return { sessionId, query: normalized }
}

/** Project only JSON-safe, UI-relevant fields from an index match. */
function publicMatch(match) {
  return {
    seq: typeof match.seq === 'number' && Number.isSafeInteger(match.seq) ? match.seq : null,
    field: match.field,
    time: match.time,
    snippet: match.snippet,
    highlights: Array.isArray(match.highlights)
      ? match.highlights.map(({ start, end }) => ({ start, end }))
      : [],
  }
}

export class SessionSearchEnhancedService {
  constructor(ctx) {
    this.ctx = ctx
    // This is the exact object shape Gateway reads for source-mode services.
    this.typertRemote = Object.freeze({ service: this, serviceKey: SERVICE_KEY, namespace: SERVICE_KEY })
  }

  /**
   * Read the representative hit the sidebar would show for this session.
   * The controller's wire projection omits `seq`, so this Host-side stream is
   * the only way to preserve the exact excerpt-to-event choice made by DSH.
   */
  async representative(search, input, signal) {
    if (typeof search.stream !== 'function') return null
    const frames = search.stream({
      query: input.query,
      includeSessionIds: [input.sessionId],
      origins: [null, 'rewind'],
      limit: 1,
    }, { signal, preferContentExcerpt: true })
    for await (const frame of frames) {
      if (frame.type === 'done') return null
      const hit = frame.items.find(item => item.sessionId === input.sessionId)
      if (hit !== undefined) return publicMatch(hit.match)
    }
    return null
  }

  /**
   * Resolve ranked message locations inside one session for a search result.
   * @param request - `{ sessionId, query }` from the plugin's Client half.
   * @param signal - cancellation owned by the Remote carrier.
   * @returns event-addressed matches, or an explicit unavailable/not-found outcome.
   */
  async locate(request, signal) {
    const input = readRequest(request)
    if (input === null) return { status: 'invalid', matches: [], hasMore: false, complete: true }

    const search = this.ctx.get('sessionSearch')
    if (search === undefined) return { status: 'unavailable', matches: [], hasMore: false, complete: true }
    let capabilities
    try {
      capabilities = search.capabilities()
    } catch {
      return { status: 'unavailable', matches: [], hasMore: false, complete: true }
    }
    if (!capabilities.enabled) return { status: 'unavailable', matches: [], hasMore: false, complete: true }

    try {
      const limit = Math.max(1, Math.min(MAX_MATCHES, capabilities.maxLimit))
      const result = await search.searchSession(
        { sessionId: input.sessionId, query: input.query, limit },
        { signal },
      )
      let representative = null
      try {
        representative = await this.representative(search, input, signal)
      } catch (error) {
        if (signal?.aborted === true) throw error
        // The per-session list is still usable if only the representative lookup fails.
      }
      const matches = result.items.map(publicMatch)
      if (representative !== null && typeof representative.seq === 'number'
        && !matches.some(match => match.seq === representative.seq && match.field === representative.field)) {
        matches.unshift(representative)
        if (matches.length > limit) matches.length = limit
      }
      return {
        status: 'ok',
        representative,
        matches,
        hasMore: result.hasMore,
        complete: result.complete,
      }
    } catch (error) {
      if (signal?.aborted === true) throw error
      const code = typeof error?.code === 'string' ? error.code : ''
      if (code === 'SESSION_SEARCH_SESSION_NOT_FOUND') {
        return { status: 'notFound', matches: [], hasMore: false, complete: true }
      }
      return {
        status: code === 'SESSION_SEARCH_DISABLED' ? 'unavailable' : 'failed',
        matches: [],
        hasMore: false,
        complete: true,
      }
    }
  }
}

// Source-mode Gateway reflection. Keep this equivalent to @Remote on `locate`.
Object.defineProperty(SessionSearchEnhancedService.prototype, REMOTE_METHOD_DESCRIPTOR, {
  configurable: true,
  value: Object.freeze({
    version: 1,
    methods: Object.freeze([Object.freeze({
      method: 'locate',
      invocation: Object.freeze({ kind: 'direct' }),
    })]),
  }),
})

export const inject = ['sessionSearch']

export function apply(ctx) {
  const search = ctx.get('sessionSearch')
  if (search !== undefined) {
    ctx.effect(() => restrictSessionSearch(search), 'session-search-enhanced: limit search to questions and answers')
  }
  ctx.provide(SERVICE_KEY, new SessionSearchEnhancedService(ctx))
}
