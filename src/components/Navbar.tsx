import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getPopularMovies, searchMulti } from '../services/movieService'
import type { MediaType, Movie, Person, TvShow } from '../types/movie'

interface NavbarProps {
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

type Suggestion = (Movie | TvShow | Person) & { media_type: MediaType }
const imageBase = 'https://image.tmdb.org/t/p/w185'

export function Navbar({ sidebarOpen, onToggleSidebar }: NavbarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [focused, setFocused] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const requestId = useRef(0)

  useEffect(() => {
    const cleanQuery = query.trim()
    const currentRequest = ++requestId.current
    const timeout = window.setTimeout(async () => {
      try {
        if (cleanQuery.length < 2) {
          const response = await getPopularMovies()
          if (currentRequest === requestId.current) setSuggestions(response.results.slice(0, 6).map((movie) => ({ ...movie, media_type: 'movie' as const })))
        } else {
          const response = await searchMulti(cleanQuery)
          const priority = { movie: 0, person: 1, tv: 2 }
          const sorted = response.results.sort((a, b) => priority[a.media_type] - priority[b.media_type] || (('popularity' in b ? Number(b.popularity) : 0) - ('popularity' in a ? Number(a.popularity) : 0)))
          if (currentRequest === requestId.current) setSuggestions(sorted.slice(0, 6))
        }
      } catch {
        if (currentRequest === requestId.current) setSuggestions([])
      }
    }, cleanQuery.length < 2 ? 0 : 300)
    return () => window.clearTimeout(timeout)
  }, [query])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanQuery = query.trim()
    if (cleanQuery) navigate(`/search?query=${encodeURIComponent(cleanQuery)}`)
    setFocused(false)
  }

  return (
    <header className="topbar">
      <button className="menu-button" type="button" onClick={onToggleSidebar} aria-label={sidebarOpen ? 'Hide menu' : 'Show menu'} aria-expanded={sidebarOpen}>
        <span /><span /><span />
      </button>
      <Link className="brand" to="/" onClick={(event) => { if (location.pathname === '/') { event.preventDefault(); window.scrollTo(0, 0); window.location.reload() } }}>The<span>Movies</span>App</Link>
      <form className={`search-box search-box--animated${searchOpen || focused || query ? ' search-box--open' : ''}`} onSubmit={handleSubmit} onMouseEnter={() => setSearchOpen(true)} onMouseLeave={() => { if (!focused && !query) setSearchOpen(false) }} onFocus={() => setSearchOpen(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) { setFocused(false); if (!query) setSearchOpen(false) } }}>
        <button type="submit" aria-label="Search" onClick={(event) => { if (!searchOpen && !query) { event.preventDefault(); setSearchOpen(true) } }}><span className="search-icon" aria-hidden="true" /></button>
        <input type="search" placeholder="Search movies, shows or people" value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => { setFocused(true); setSearchOpen(true) }} aria-label="Search movies, shows or people" tabIndex={searchOpen || focused || query ? 0 : -1} />
        {focused && suggestions.length > 0 && <div className="suggestions">
          <div className="suggestions__heading">{query.trim().length < 2 ? 'Popular movies' : 'Top matches'}</div>
          {suggestions.map((item) => {
            const title = 'title' in item ? item.title : item.name
            const image = 'profile_path' in item ? item.profile_path : item.poster_path
            return <Link key={`${item.media_type}-${item.id}`} to={`/${item.media_type}/${item.id}`} onClick={() => setFocused(false)}>
              {image ? <img src={`${imageBase}${image}`} alt="" /> : <span className="suggestion-placeholder" />}
              <span><strong>{title}</strong><small>{item.media_type === 'tv' ? 'TV show' : item.media_type}</small></span>
            </Link>
          })}
        </div>}
      </form>
    </header>
  )
}
