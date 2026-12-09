const tmdbOrigin = 'https://api.themoviedb.org/3'
const allowedParams = new Set(['resource', 'page', 'query', 'genre'])

function positiveInteger(value: string | null, fallback: number, max: number): number | null {
  if (value === null) return fallback
  if (!/^[1-9]\d*$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed <= max ? parsed : null
}

function tmdbTarget(searchParams: URLSearchParams): URL | null {
  const resource = searchParams.get('resource')
  if (!resource || [...searchParams.keys()].some((key) => !allowedParams.has(key) || searchParams.getAll(key).length !== 1)) return null

  const page = positiveInteger(searchParams.get('page'), 1, 500)
  if (page === null) return null

  const target = new URL(tmdbOrigin)
  target.searchParams.set('language', 'en-US')

  const movieLists: Record<string, string> = {
    'movie/popular': '/movie/popular',
    'movie/now-playing': '/movie/now_playing',
    'movie/top-rated': '/movie/top_rated',
    'movie/upcoming': '/movie/upcoming',
  }
  const tvLists: Record<string, string> = {
    'tv/popular': '/tv/popular',
    'tv/top-rated': '/tv/top_rated',
    'person/popular': '/person/popular',
  }

  if (Object.hasOwn(movieLists, resource) || Object.hasOwn(tvLists, resource)) {
    if (searchParams.has('query') || searchParams.has('genre')) return null
    target.pathname = `/3${movieLists[resource] ?? tvLists[resource]}`
    if (Object.hasOwn(movieLists, resource)) target.searchParams.set('region', 'ES')
    target.searchParams.set('page', String(page))
  } else if (resource === 'movie/recommended') {
    if (searchParams.has('query') || searchParams.has('genre')) return null
    target.pathname = '/3/discover/movie'
    target.searchParams.set('region', 'ES')
    target.searchParams.set('sort_by', 'vote_average.desc')
    target.searchParams.set('vote_count.gte', '500')
    target.searchParams.set('page', String(page))
  } else if (resource === 'movie/by-genre' || resource === 'tv/by-genre') {
    if (searchParams.has('query')) return null
    const genre = positiveInteger(searchParams.get('genre'), 0, 999999)
    if (!genre) return null
    target.pathname = resource === 'movie/by-genre' ? '/3/discover/movie' : '/3/discover/tv'
    if (resource === 'movie/by-genre') target.searchParams.set('region', 'ES')
    target.searchParams.set('with_genres', String(genre))
    target.searchParams.set('sort_by', 'popularity.desc')
    target.searchParams.set('page', String(page))
  } else if (resource === 'search/movie' || resource === 'search/multi') {
    if (searchParams.has('genre')) return null
    const query = searchParams.get('query')?.trim()
    if (!query || query.length > 200) return null
    target.pathname = `/3/${resource}`
    target.searchParams.set('query', query)
    target.searchParams.set('include_adult', 'false')
    target.searchParams.set('page', String(page))
  } else if (resource === 'genre/movie' || resource === 'genre/tv') {
    if (searchParams.has('page') || searchParams.has('query') || searchParams.has('genre')) return null
    target.pathname = resource === 'genre/movie' ? '/3/genre/movie/list' : '/3/genre/tv/list'
  } else {
    const match = /^(movie|tv|person)\/([1-9]\d{0,14})$/.exec(resource)
    if (!match || searchParams.has('page') || searchParams.has('query') || searchParams.has('genre')) return null
    target.pathname = `/3/${match[1]}/${match[2]}`
    target.searchParams.set('append_to_response', match[1] === 'person' ? 'combined_credits' : 'credits,videos,similar,recommendations')
  }

  return target
}

export async function handleTmdb(request: Request, accessToken = process.env.TMDB_ACCESS_TOKEN): Promise<Response> {
  if (request.method !== 'GET') return Response.json({ error: 'Method not allowed' }, { status: 405, headers: { Allow: 'GET' } })
  const target = tmdbTarget(new URL(request.url).searchParams)
  if (!target) return Response.json({ error: 'Invalid TMDB request' }, { status: 400 })
  if (!accessToken) return Response.json({ error: 'TMDB is not configured' }, { status: 503 })

  try {
    const upstream = await fetch(target, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` },
      signal: request.signal,
    })
    if (!upstream.ok) return Response.json({ error: 'TMDB request failed' }, { status: upstream.status >= 400 ? upstream.status : 502 })
    return Response.json(await upstream.json(), { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return Response.json({ error: 'TMDB is unavailable' }, { status: 502 })
  }
}

export function GET(request: Request): Promise<Response> {
  return handleTmdb(request)
}
