import { useCallback, useEffect, useRef, useState } from 'react'
import { RailCard } from '../components/MovieRail'
import { useResponsiveColumns } from '../hooks/useResponsiveColumns'
import { HeroCarousel } from '../components/HeroCarousel'
import { getMovieGenres, getMoviesByGenre, getNowPlayingMovies, getPopularMovies, getPopularTvShows, getRecommendedMovies, getTopRatedMovies, getTvGenres, getTvShowsByGenre, getUpcomingMovies } from '../services/movieService'
import type { Genre, Movie, TvShow } from '../types/movie'

interface ListingPageProps {
  kind: 'movies' | 'tv' | 'genre'
  variant?: 'popular' | 'now-playing' | 'top-rated' | 'upcoming' | 'recommended'
  genreId?: number
  genreName?: string
}

type ListingItem = Movie | TvShow

export function ListingPage({ kind, variant = 'popular', genreId, genreName }: ListingPageProps) {
  const [items, setItems] = useState<ListingItem[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalResults, setTotalResults] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)
  const [activeId, setActiveId] = useState<number | null>(null)
  const sentinel = useRef<HTMLDivElement | null>(null)
  const { containerRef, columns } = useResponsiveColumns()

  const loader = useCallback((currentPage: number) => {
    if (kind === 'tv') return genreId ? getTvShowsByGenre(genreId, currentPage) : getPopularTvShows(currentPage)
    if (genreId) return getMoviesByGenre(genreId, currentPage)
    if (variant === 'now-playing') return getNowPlayingMovies(currentPage)
    if (variant === 'upcoming') return getUpcomingMovies(currentPage)
    if (variant === 'recommended') return getRecommendedMovies(currentPage)
    return variant === 'top-rated' ? getTopRatedMovies(currentPage) : getPopularMovies(currentPage)
  }, [genreId, kind, variant])

  useEffect(() => {
    let active = true
    const request = kind === 'tv' ? getTvGenres() : getMovieGenres()
    request.then((result) => { if (active) setGenres(result) }).catch(() => undefined)
    return () => { active = false }
  }, [kind])

  useEffect(() => {
    let active = true
    loader(page).then((result) => {
      if (!active) return
      setItems((current) => {
        const previous = page === 1 ? [] : current
        const seen = new Set(previous.map((item) => item.id))
        return [...previous, ...result.results.filter((item) => !seen.has(item.id))]
      })
      setTotalPages(Math.min(result.total_pages, 500))
      setTotalResults(result.total_results)
      setError(false)
    }).catch(() => { if (active) setError(true) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loader, page, retry])

  useEffect(() => {
    if (loading || error || page >= totalPages || !sentinel.current) return
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setLoading(true)
        setPage((current) => current + 1)
      }
    }, { rootMargin: '0px 0px 320px 0px', threshold: 0 })
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  }, [loading, error, page, totalPages])

  const title = genreName || (kind === 'tv' ? 'TV shows' : variant === 'now-playing' ? 'Latest movies' : variant === 'top-rated' ? 'Top rated' : variant === 'upcoming' ? 'Coming soon' : variant === 'recommended' ? 'Recommended' : 'Popular movies')
  const mediaType = kind === 'tv' ? 'tv' : 'movie'
  const featuredMedia = items.slice(0, 5)
  const activeIndex = items.findIndex((item) => item.id === activeId)
  const lastRowStart = Math.floor((items.length - 1) / columns) * columns
  const needsFooterClearance = !loading && page >= totalPages && activeIndex >= 0 && activeIndex >= lastRowStart

  return <div className="listing-page listing-page--infinite">
    {featuredMedia.length > 0 && <HeroCarousel movies={featuredMedia} genres={genres} mediaType={mediaType} label={title} />}
    <div className="page-heading"><div><p className="eyebrow">Browse the catalogue</p><h1>{title}</h1></div><span>{totalResults ? `${totalResults.toLocaleString()} results` : 'Fresh every day'}</span></div>
    <div ref={containerRef} className={`listing-landscape-grid${needsFooterClearance ? ' listing-landscape-grid--footer-clearance' : ''}`} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {items.map((item, index) => <RailCard key={item.id} item={item} mediaType={mediaType} genres={genres} active={activeId === item.id} edge={index % columns === 0 ? 'start' : index % columns === columns - 1 ? 'end' : 'middle'} firstRow={index < columns} onEnter={() => setActiveId(item.id)} onLeave={() => setActiveId((current) => current === item.id ? null : current)} />)}
    </div>
    {!loading && !error && items.length === 0 && <div className="empty-state">No results found in this collection.</div>}
    {loading && <div className="bottom-loader" role="status" aria-live="polite"><span className="bottom-loader__dots"><i /><i /><i /></span><span>Loading more titles...</span></div>}
    {error && <div className="bottom-loader bottom-loader--error"><span>We could not load more results.</span><button type="button" onClick={() => { setError(false); setLoading(true); setRetry((value) => value + 1) }}>Try again</button></div>}
    <div ref={sentinel} className="listing-sentinel" aria-hidden="true" />
  </div>
}
