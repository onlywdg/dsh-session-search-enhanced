import assert from 'node:assert/strict'
import test from 'node:test'
import { SessionSearchEnhancedService, restrictSessionSearch } from '../index.js'

const REMOTE_METHOD_DESCRIPTOR = '@deepseek-ai/dsh-typert-protocol/remote-methods'

function serviceWith(search) {
  return new SessionSearchEnhancedService({ get: name => name === 'sessionSearch' ? search : undefined })
}

test('advertises a source-mode Remote binding for locate', () => {
  const service = serviceWith(undefined)
  assert.deepEqual(Object.keys(service.typertRemote).sort(), ['namespace', 'service', 'serviceKey'])
  assert.equal(service.typertRemote.service, service)
  assert.equal(service.typertRemote.serviceKey, 'sessionSearchEnhanced')
  assert.equal(service.typertRemote.namespace, 'sessionSearchEnhanced')
  const descriptor = Object.getOwnPropertyDescriptor(SessionSearchEnhancedService.prototype, REMOTE_METHOD_DESCRIPTOR)
  assert.equal(descriptor.value.version, 1)
  assert.deepEqual(descriptor.value.methods, [{ method: 'locate', invocation: { kind: 'direct' } }])
  assert.equal(typeof service.locate, 'function')
})

test('restricts shared content search to prompts and responses and restores on unload', async () => {
  class FakeSearch {
    constructor() { this.calls = [] }
    stream(query, options) {
      this.calls.push({ method: 'stream', query, options })
      return 'stream-result'
    }
    async searchSession(query, options) {
      this.calls.push({ method: 'searchSession', query, options })
      return 'within-result'
    }
  }
  const search = new FakeSearch()
  const restore = restrictSessionSearch(search)
  const signal = new AbortController().signal
  assert.equal(search.stream({ query: 'alpha', fields: ['thinking', 'tool-result'], limit: 7 }, { signal }), 'stream-result')
  assert.equal(await search.searchSession({ sessionId: 's', query: 'alpha', fields: ['title'], limit: 9 }, { signal }), 'within-result')
  assert.deepEqual(search.calls, [
    { method: 'stream', query: { query: 'alpha', fields: ['prompt', 'response'], limit: 7 }, options: { signal } },
    { method: 'searchSession', query: { sessionId: 's', query: 'alpha', fields: ['prompt', 'response'], limit: 9 }, options: { signal } },
  ])
  restore()
  assert.equal(Object.prototype.hasOwnProperty.call(search, 'stream'), false)
  assert.equal(Object.prototype.hasOwnProperty.call(search, 'searchSession'), false)
  search.stream({ query: 'beta', fields: ['thinking'] }, {})
  assert.deepEqual(search.calls.at(-1).query.fields, ['thinking'])
  assert.equal(restrictSessionSearch(null)(), undefined)
})

test('resolves the clicked query to event-addressed matches through sessionSearch', async () => {
  const calls = []
  const controller = new AbortController()
  const service = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100, indexedFields: ['response'] }),
    searchSession: async (request, options) => {
      calls.push({ request, options })
      return {
        sessionId: 'session-a',
        items: [
          { seq: 17, time: 100, field: 'thinking', snippet: '…alpha beta…', highlights: [{ start: 1, end: 6 }], extra: 'drop' },
          { seq: 23, time: 200, field: 'response', snippet: 'alpha', highlights: [{ start: 0, end: 5 }] },
        ],
        hasMore: true,
        complete: false,
      }
    },
  })
  const result = await service.locate({ sessionId: 'session-a', query: '  alpha  ' }, controller.signal)
  assert.deepEqual(calls, [{
    request: { sessionId: 'session-a', query: 'alpha', limit: 100 },
    options: { signal: controller.signal },
  }])
  assert.deepEqual(result, {
    status: 'ok',
    representative: null,
    matches: [
      { seq: 17, field: 'thinking', time: 100, snippet: '…alpha beta…', highlights: [{ start: 1, end: 6 }] },
      { seq: 23, field: 'response', time: 200, snippet: 'alpha', highlights: [{ start: 0, end: 5 }] },
    ],
    hasMore: true,
    complete: false,
  })
})

test('preserves the exact representative event chosen for the sidebar excerpt', async () => {
  const streamCalls = []
  const service = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100 }),
    searchSession: async () => ({
      sessionId: 'session-a',
      items: [
        { seq: 17, time: 100, field: 'thinking', snippet: '…alpha beta…', highlights: [{ start: 1, end: 6 }] },
        { seq: 23, time: 200, field: 'response', snippet: 'alpha', highlights: [{ start: 0, end: 5 }] },
      ],
      hasMore: false,
      complete: true,
    }),
    async *stream(request, options) {
      streamCalls.push({ request, options })
      yield {
        type: 'matches',
        items: [{
          sessionId: 'session-a',
          match: { seq: 23, time: 200, field: 'response', snippet: 'alpha', highlights: [{ start: 0, end: 5 }] },
        }],
      }
      yield { type: 'done', hasMore: false, complete: true }
    },
  })
  const controller = new AbortController()
  const result = await service.locate({ sessionId: 'session-a', query: 'alpha' }, controller.signal)
  assert.deepEqual(streamCalls, [{
    request: { query: 'alpha', includeSessionIds: ['session-a'], origins: [null, 'rewind'], limit: 1 },
    options: { signal: controller.signal, preferContentExcerpt: true },
  }])
  assert.deepEqual(result.representative, {
    seq: 23, field: 'response', time: 200, snippet: 'alpha', highlights: [{ start: 0, end: 5 }],
  })
  assert.deepEqual(result.matches.map(match => match.seq), [17, 23])
})

test('merges a representative hit that the bounded per-session list omitted', async () => {
  const service = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100 }),
    searchSession: async () => ({
      sessionId: 'session-a',
      items: [{ seq: 17, time: 100, field: 'thinking', snippet: 'alpha beta', highlights: [] }],
      hasMore: true,
      complete: true,
    }),
    async *stream() {
      yield { type: 'matches', items: [{ sessionId: 'session-a', match: { seq: 99, time: 300, field: 'response', snippet: 'alpha', highlights: [] } }] }
    },
  })
  const result = await service.locate({ sessionId: 'session-a', query: 'alpha' })
  assert.deepEqual(result.matches.map(match => match.seq), [99, 17])
  assert.equal(result.representative.seq, 99)
})

test('keeps per-session matches when only the representative stream fails', async () => {
  const service = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100 }),
    searchSession: async () => ({
      sessionId: 's', items: [{ seq: 7, time: 1, field: 'prompt', snippet: 'alpha', highlights: [] }], hasMore: false, complete: true,
    }),
    // eslint-disable-next-line require-yield
    async *stream() { throw new Error('representative unavailable') },
  })
  const result = await service.locate({ sessionId: 's', query: 'alpha' })
  assert.equal(result.status, 'ok')
  assert.equal(result.representative, null)
  assert.deepEqual(result.matches.map(match => match.seq), [7])
})

test('caps the result window at the provider limit and project limit', async () => {
  let requestedLimit
  const service = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 250 }),
    searchSession: async (request) => {
      requestedLimit = request.limit
      return { sessionId: 's', items: [], hasMore: false, complete: true }
    },
  })
  await service.locate({ sessionId: 's', query: 'x' })
  assert.equal(requestedLimit, 100)
})

test('rejects malformed requests locally without querying the index', async () => {
  let called = false
  const service = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100 }),
    searchSession: async () => { called = true },
  })
  for (const request of [null, [], {}, { sessionId: '', query: 'x' }, { sessionId: 's', query: '   ' }, { sessionId: 's' }]) {
    assert.equal((await service.locate(request)).status, 'invalid')
  }
  assert.equal(called, false)
})

test('reports unavailable, not-found, and failed outcomes explicitly', async () => {
  assert.equal((await serviceWith(undefined).locate({ sessionId: 's', query: 'x' })).status, 'unavailable')
  assert.equal((await serviceWith({
    capabilities: () => ({ enabled: false, maxLimit: 100 }),
  }).locate({ sessionId: 's', query: 'x' })).status, 'unavailable')

  const missing = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100 }),
    searchSession: async () => {
      const error = new Error('missing')
      error.code = 'SESSION_SEARCH_SESSION_NOT_FOUND'
      throw error
    },
  })
  assert.equal((await missing.locate({ sessionId: 'missing', query: 'x' })).status, 'notFound')

  const broken = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100 }),
    searchSession: async () => { throw new Error('index failed') },
  })
  assert.equal((await broken.locate({ sessionId: 's', query: 'x' })).status, 'failed')
})

test('propagates cancellation instead of disguising it as a business failure', async () => {
  const controller = new AbortController()
  controller.abort(new Error('cancelled'))
  const service = serviceWith({
    capabilities: () => ({ enabled: true, maxLimit: 100 }),
    searchSession: async (_request, { signal }) => {
      assert.equal(signal, controller.signal)
      throw controller.signal.reason
    },
  })
  await assert.rejects(service.locate({ sessionId: 's', query: 'x' }, controller.signal), /cancelled/)
})
