import { NavLink, Link } from 'react-router-dom'
import type { Genre } from '../types/movie'

interface SidebarProps {
  open: boolean
  genres: Genre[]
  tvGenres: Genre[]
  onClose: () => void
}

export function Sidebar({ open, genres, tvGenres, onClose }: SidebarProps) {
  return (
    <aside className={`sidebar${open ? ' sidebar--open' : ''}`}>
      <div className="sidebar__top"><Link className="sidebar__logo" to="/" onClick={onClose}>TM</Link></div>
      <nav className="side-nav" onClick={onClose}>
        <p className="side-nav__label">Discover</p>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/movies/now-playing">Latest movies</NavLink>
        <NavLink to="/movies/popular">Popular movies</NavLink>
        <NavLink to="/movies/recommended">Recommended</NavLink>
        <NavLink to="/movies/top-rated">Top rated</NavLink>
        <NavLink to="/tv">TV shows</NavLink>
        <p className="side-nav__label">Movie genres</p>
        <div className="genre-links">
          {genres.slice(0, 12).map((genre) => <NavLink key={genre.id} to={`/genre/${genre.id}`}>{genre.name}</NavLink>)}
        </div>
        <p className="side-nav__label">TV genres</p>
        <div className="genre-links">
          {tvGenres.slice(0, 12).map((genre) => <NavLink key={genre.id} to={`/tv/genre/${genre.id}`}>{genre.name}</NavLink>)}
        </div>
      </nav>
    </aside>
  )
}
