import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getMovieDetails } from '../services/movieService'
import { getMediaDate, getMediaTitle } from '../utils/media'
import type { Genre, Movie, Person, TvShow } from '../types/movie'

interface MediaCardProps {
  item: Movie | TvShow
  mediaType?: 'movie' | 'tv'
  featured?: boolean
  preview?: boolean
  genres?: Genre[]
}

const imageBase = 'https://image.tmdb.org/t/p/w500'

export function MediaCard({ item, mediaType = 'movie', featured = false, preview = false, genres = [] }: MediaCardProps) {
  const [trailerKey, setTrailerKey] = useState<string | null>(null)
  const [hovered, setHovered] = useState(false)
  const title = getMediaTitle(item)
  const date = getMediaDate(item)
  const poster = item.poster_path ? `${imageBase}${item.poster_path}` : undefined

  function handleEnter() {
    setHovered(true)
    if (preview && mediaType === 'movie' && !trailerKey) {
      getMovieDetails(String(item.id)).then((detail) => {
        const trailer = detail.videos?.results.find((video) => video.site === 'YouTube' && video.type === 'Trailer')
        if (trailer) setTrailerKey(trailer.key)
      }).catch(() => undefined)
    }
  }

  return (
    <Link viewTransition className={`media-card${featured ? ' media-card--featured' : ''}`} to={`/${mediaType}/${item.id}`} onMouseEnter={handleEnter} onMouseLeave={() => setHovered(false)} onFocus={handleEnter} onBlur={() => setHovered(false)}>
      <div className="media-card__image-wrap">
        {poster ? <img src={poster} alt={title} className="media-card__image" /> : <div className="media-card__placeholder">No image</div>}
        {hovered && trailerKey && <iframe className="media-card__trailer" src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&playsinline=1`} title={`Trailer for ${title}`} allow="autoplay; encrypted-media" tabIndex={-1} />}
        <span className="media-card__rating">{item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}</span>
        <span className="media-card__play">View now</span>
        {preview && <div className="media-card__preview"><strong>{title}</strong><p>{item.overview || 'No synopsis available.'}</p><small>{item.genre_ids?.slice(0, 2).map((id) => genres.find((genre) => genre.id === id)?.name).filter(Boolean).join(' · ')}</small></div>}
      </div>
      <div className="media-card__body">
        <h3>{title}</h3>
        <p>{date ? date.slice(0, 4) : 'Year unknown'}</p>
      </div>
    </Link>
  )
}

interface PersonCardProps {
  person: { id: number; name: string; profile_path: string | null; known_for_department?: string }
}

export function PersonCard({ person }: PersonCardProps) {
  const profile = person.profile_path ? `${imageBase}${person.profile_path}` : undefined

  return (
    <Link viewTransition className="person-card" to={`/person/${person.id}`}>
      {profile ? <img src={profile} alt={person.name} /> : <div className="person-card__placeholder">No image</div>}
      <div>
        <h3>{person.name}</h3>
        <p>{person.known_for_department || 'Actor'}</p>
      </div>
    </Link>
  )
}

interface PersonLandscapeCardProps {
  person: Person
  active: boolean
  edge: 'left' | 'right'
  onEnter: () => void
  onLeave: () => void
}

export function PersonLandscapeCard({ person, active, edge, onEnter, onLeave }: PersonLandscapeCardProps) {
  const profile = person.profile_path ? `${imageBase}${person.profile_path}` : null
  return <div className={`rail-card person-landscape${active ? ' rail-card--active' : ''} rail-card--${edge}`} onMouseEnter={onEnter} onMouseLeave={onLeave} onFocus={onEnter} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onLeave() }}>
    <Link viewTransition className="rail-card__base" to={`/person/${person.id}`} aria-label={`View ${person.name}`}>
      {profile ? <img src={profile} alt="" loading="lazy" /> : <span className="rail-card__missing">No photo available</span>}
      <span className="person-landscape__name">{person.name}</span>
    </Link>
    {active && <div className="rail-card__expanded">
      <Link className="rail-card__expanded-image" to={`/person/${person.id}`}>{profile ? <img src={profile} alt="" /> : <span className="rail-card__missing">No photo available</span>}</Link>
      <div className="rail-card__expanded-copy"><span className="rail-card__label">Featured person</span><h3>{person.name}</h3><div className="rail-card__facts"><span>{person.known_for_department || 'Cast and crew'}</span>{person.popularity && <span>Popularity {person.popularity.toFixed(1)}</span>}</div><div className="rail-card__controls"><Link className="rail-card__play" to={`/person/${person.id}`}>View profile</Link></div></div>
    </div>}
  </div>
}
