import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MediaCard, PersonCard } from '../components/MediaCard'
import { searchMulti } from '../services/movieService'
import type { MediaType, Movie, Person, TvShow } from '../types/movie'

type SearchResult = (Movie | TvShow | Person) & { media_type: MediaType }

export function SearchPage() {
  const [params] = useSearchParams()
  const query = params.get('query')?.trim() || ''
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    if (!query) { queueMicrotask(() => { setResults([]); setLoading(false) }); return }
    queueMicrotask(() => { if (active) setLoading(true) })
    searchMulti(query).then((response) => { if (active) setResults(response.results) }).catch(() => { if (active) setResults([]) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [query])

  return <div className="listing-page"><div className="page-heading"><div><p className="eyebrow">Search results</p><h1>{query ? `Results for “${query}”` : 'Search the catalogue'}</h1></div></div>{loading ? <div className="loading-state">Searching...</div> : results.length === 0 ? <div className="empty-state">No movies, shows or people matched that search.</div> : <><div className="search-results">{results.map((item) => item.media_type === 'person' ? <PersonCard key={`${item.media_type}-${item.id}`} person={item as Person} /> : <MediaCard key={`${item.media_type}-${item.id}`} item={item as Movie | TvShow} mediaType={item.media_type === 'tv' ? 'tv' : 'movie'} />)}</div></>}</div>
}
