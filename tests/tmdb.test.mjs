import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createServer } from 'vite'
import { GET } from '../api/tmdb.ts'

const fakeToken = 'test-token-not-a-credential'

function withToken(t) {
  const previous = process.env.TMDB_ACCESS_TOKEN
  process.env.TMDB_ACCESS_TOKEN = fakeToken
  t.after(() => {
    if (previous === undefined) delete process.env.TMDB_ACCESS_TOKEN
    else process.env.TMDB_ACCESS_TOKEN = previous
  })
}

test('catalogue request uses the fixed TMDB origin and server token', async (t) => {
  withToken(t)
  let upstreamUrl
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    upstreamUrl = new URL(url)
    assert.equal(options.headers.Authorization, `Bearer ${fakeToken}`)
    return Response.json({ page: 2, results: [{ id: 17 }] })
  })

  const response = await GET(new Request('http://localhost/api/tmdb?resource=movie%2Fpopular&page=2'))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { page: 2, results: [{ id: 17 }] })
  assert.equal(upstreamUrl.origin, 'https://api.themoviedb.org')
  assert.equal(upstreamUrl.pathname, '/3/movie/popular')
  assert.equal(upstreamUrl.searchParams.get('page'), '2')
  assert.equal(upstreamUrl.searchParams.get('region'), 'ES')
})

test('search and details keep their required TMDB parameters', async (t) => {
  withToken(t)
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(new URL(url))
    return Response.json({ results: [] })
  })

  assert.equal((await GET(new Request('http://localhost/api/tmdb?resource=search%2Fmulti&query=Moon'))).status, 200)
  assert.equal((await GET(new Request('http://localhost/api/tmdb?resource=movie%2F42'))).status, 200)
  assert.equal(calls[0].pathname, '/3/search/multi')
  assert.equal(calls[0].searchParams.get('query'), 'Moon')
  assert.equal(calls[0].searchParams.get('include_adult'), 'false')
  assert.equal(calls[1].pathname, '/3/movie/42')
  assert.equal(calls[1].searchParams.get('append_to_response'), 'credits,videos,similar,recommendations')
})

test('every supported catalogue resource maps to its intended TMDB route', async (t) => {
  withToken(t)
  const paths = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    paths.push(new URL(url).pathname)
    return Response.json({ results: [] })
  })
  const resources = [
    ['movie/now-playing', '/3/movie/now_playing'],
    ['movie/top-rated', '/3/movie/top_rated'],
    ['movie/upcoming', '/3/movie/upcoming'],
    ['movie/recommended', '/3/discover/movie'],
    ['movie/by-genre', '/3/discover/movie', '&genre=28'],
    ['tv/popular', '/3/tv/popular'],
    ['tv/top-rated', '/3/tv/top_rated'],
    ['tv/by-genre', '/3/discover/tv', '&genre=18'],
    ['person/popular', '/3/person/popular'],
    ['search/movie', '/3/search/movie', '&query=Moon'],
    ['tv/42', '/3/tv/42'],
    ['person/42', '/3/person/42'],
    ['genre/movie', '/3/genre/movie/list'],
    ['genre/tv', '/3/genre/tv/list'],
  ]
  for (const [resource, path, extra = ''] of resources) {
    const response = await GET(new Request(`http://localhost/api/tmdb?resource=${encodeURIComponent(resource)}${extra}`))
    assert.equal(response.status, 200, resource)
    assert.equal(paths.at(-1), path, resource)
  }
})

test('unknown resources, extra parameters, and non-GET methods never reach TMDB', async (t) => {
  withToken(t)
  const upstream = t.mock.method(globalThis, 'fetch', async () => Response.json({}))
  const cases = [
    'resource=https%3A%2F%2Fevil.example',
    'resource=movie%2Fpopular&host=evil.example',
    'resource=movie%2Fpopular&page=0',
    'resource=movie%2Fabc',
    'resource=movie%2Fpopular&resource=tv%2Fpopular',
    'resource=toString',
  ]
  for (const query of cases) {
    const response = await GET(new Request(`http://localhost/api/tmdb?${query}`))
    assert.equal(response.status, 400)
  }
  const response = await GET(new Request('http://localhost/api/tmdb?resource=movie%2Fpopular', { method: 'POST' }))
  assert.equal(response.status, 405)
  assert.equal(upstream.mock.callCount(), 0)
})

test('upstream failures do not reflect authentication details', async (t) => {
  withToken(t)
  t.mock.method(globalThis, 'fetch', async () => Response.json({ token: fakeToken }, { status: 429 }))
  const response = await GET(new Request('http://localhost/api/tmdb?resource=movie%2Fpopular'))
  assert.equal(response.status, 429)
  assert.equal(JSON.stringify(await response.json()).includes(fakeToken), false)
})

test('Vite serves the real API route locally and SPA fallback excludes API', async (t) => {
  withToken(t)
  const originalFetch = globalThis.fetch
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (String(url).startsWith('https://api.themoviedb.org/3/')) {
      assert.equal(options.headers.Authorization, `Bearer ${fakeToken}`)
      return Response.json({ results: [{ id: 8 }] })
    }
    return originalFetch(url, options)
  })
  const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  await server.listen()
  const address = server.httpServer.address()
  assert.ok(address && typeof address !== 'string')
  const response = await originalFetch(`http://127.0.0.1:${address.port}/api/tmdb?resource=movie%2Fpopular`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { results: [{ id: 8 }] })

  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
  const fallback = new RegExp(`^${config.rewrites[0].source}$`)
  assert.equal(fallback.test('/movie/8'), true)
  assert.equal(fallback.test('/api/tmdb'), false)
})
