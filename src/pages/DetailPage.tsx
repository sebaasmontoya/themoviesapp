import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PersonCard } from '../components/MediaCard'
import { MovieRail } from '../components/MovieRail'
import { getMediaDate, getMediaTitle } from '../utils/media'
import { getMovieDetails, getPersonDetails, getTvDetails } from '../services/movieService'
import type { Movie, MovieDetails, PersonDetails, TvDetails, TvShow } from '../types/movie'

type DetailItem = MovieDetails | TvDetails | PersonDetails

export function DetailPage({ mediaType }: { mediaType: 'movie' | 'tv' | 'person' }) {
  const { id } = useParams()
  const [item, setItem] = useState<DetailItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    queueMicrotask(() => { setLoading(true); setError('') })
    const request = mediaType === 'movie' ? getMovieDetails(id) : mediaType === 'tv' ? getTvDetails(id) : getPersonDetails(id)
    request.then(setItem).catch(() => setError('We could not load this detail page.')).finally(() => setLoading(false))
  }, [id, mediaType])

  if (loading) return <div className="loading-state">Loading detail...</div>
  if (error || !item) return <div className="error-state">{error || 'This title could not be found.'}</div>

  if (mediaType === 'person') return <PersonDetail person={item as PersonDetails} />
  return <MediaDetail item={item as MovieDetails | TvDetails} mediaType={mediaType} />
}

function MediaDetail({ item, mediaType }: { item: MovieDetails | TvDetails; mediaType: 'movie' | 'tv' }) {
  const navigate = useNavigate()
  const title = getMediaTitle(item)
  const backdrop = item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : undefined
  const cast = item.credits?.cast?.slice(0, 8) || []
  const related = item.recommendations?.results?.length ? item.recommendations.results : item.similar?.results || []
  const trailer = item.videos?.results.find((video) => video.site === 'YouTube' && video.type === 'Trailer')
  const date = getMediaDate(item)

  return <article className="detail-page">
    <section className="detail-hero" style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined}><div className="detail-hero__veil" /><div className="detail-hero__content"><button className="back-link" type="button" onClick={() => navigate(-1)}>Back</button><p className="eyebrow">{mediaType === 'tv' ? 'TV show' : 'Movie'} / details</p><h1>{title}</h1><div className="detail-meta"><span>{date?.slice(0, 4) || 'Year unknown'}</span><span>TMDB {item.vote_average.toFixed(1)}</span>{'runtime' in item && item.runtime ? <span>{item.runtime} min</span> : null}{'number_of_seasons' in item && item.number_of_seasons ? <span>{item.number_of_seasons} seasons</span> : null}</div><div className="detail-genres">{item.genres?.map((genre) => <Link key={genre.id} to={mediaType === 'tv' ? `/tv/genre/${genre.id}` : `/genre/${genre.id}`}>{genre.name}</Link>)}</div></div></section>
    <section className="detail-layout"><div className="detail-copy"><p className="eyebrow">Overview</p><p className="detail-overview">{item.overview || 'No overview is available yet.'}</p>{trailer && <a className="button button--primary" href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer">Watch trailer</a>}</div><aside className="detail-facts"><span>Original title</span><strong>{'original_name' in item ? item.original_name : title}</strong><span>Rating</span><strong>{item.vote_average.toFixed(1)} / 10</strong></aside></section>
    <section className="content-section detail-section"><div className="section-heading"><div><p className="eyebrow">The people behind it</p><h2>Cast</h2></div></div><div className="cast-grid">{cast.map((member) => <PersonCard key={member.id} person={member} />)}</div></section>
    {related.length > 0 && <MovieRail title="Related content" items={related.slice(0, 12)} mediaType={mediaType} genres={item.genres || []} />}
  </article>
}

function PersonDetail({ person }: { person: PersonDetails }) {
  const profile = person.profile_path ? `https://image.tmdb.org/t/p/w500${person.profile_path}` : undefined
  const credits = person.combined_credits?.cast?.filter((credit) => 'title' in credit || 'name' in credit).slice(0, 12) || []
  const movies = credits.filter((credit): credit is Movie => 'title' in credit)
  const shows = credits.filter((credit): credit is TvShow => 'name' in credit && !('title' in credit))
  return <article className="detail-page person-detail"><section className="person-intro"><div className="person-intro__image">{profile ? <img src={profile} alt={person.name} /> : <span>No image</span>}</div><div><p className="eyebrow">People / profile</p><h1>{person.name}</h1><p className="person-role">{person.known_for_department || 'Cast and crew'}</p><p className="detail-overview">{person.biography || 'No biography is available for this person yet.'}</p><div className="detail-facts detail-facts--inline">{person.birthday && <span>Born {person.birthday}</span>}{person.place_of_birth && <span>{person.place_of_birth}</span>}</div></div></section>{movies.length > 0 && <MovieRail title="Movies featuring this actor" items={movies} />}{shows.length > 0 && <MovieRail title="TV shows featuring this actor" items={shows} mediaType="tv" />}</article>
}
