import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMediaDate, getMediaTitle } from '../utils/media'
import type { Genre, Movie, TvShow } from '../types/movie'

interface HeroCarouselProps {
  movies: Array<Movie | TvShow>
  genres: Genre[]
  mediaType?: 'movie' | 'tv'
  label?: string
}

export function HeroCarousel({ movies, genres, mediaType = 'movie', label = 'Popular now' }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const current = movies[activeIndex]

  useEffect(() => {
    if (movies.length < 2) return
    const interval = window.setInterval(() => setActiveIndex((index) => (index + 1) % movies.length), 6500)
    return () => window.clearInterval(interval)
  }, [movies.length])

  if (!current) return <div className="hero hero--empty"><p>Loading spotlight titles...</p></div>

  const backdrop = current.backdrop_path ? `https://image.tmdb.org/t/p/original${current.backdrop_path}` : undefined
  const poster = current.poster_path ? `https://image.tmdb.org/t/p/w500${current.poster_path}` : undefined

  return (
    <section className="hero" style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined}>
      <div className="hero__veil" />
      <div className="hero__content">
        <p className="eyebrow">Spotlight / {label}</p>
        <h1>{getMediaTitle(current)}</h1>
        <div className="hero__meta"><span>{getMediaDate(current)?.slice(0, 4) || 'Coming soon'}</span><span>TMDB {current.vote_average.toFixed(1)}</span><span>{current.genre_ids?.slice(0, 2).map((id) => genres.find((genre) => genre.id === id)?.name).filter(Boolean).join(' · ')}</span></div>
        <p className="hero__overview">{current.overview || 'Explore the latest stories, characters and worlds on screen.'}</p>
        <div className="hero__actions"><Link className="button button--primary" to={`/${mediaType}/${current.id}`}>View {mediaType === 'tv' ? 'this show' : 'this movie'}</Link></div>
      </div>
      {poster && <img className="hero__poster" src={poster} alt="" />}
      <div className="hero__arrows"><button type="button" aria-label="Previous featured movie" onClick={() => setActiveIndex((index) => (index - 1 + movies.length) % movies.length)}>‹</button><button type="button" aria-label="Next featured movie" onClick={() => setActiveIndex((index) => (index + 1) % movies.length)}>›</button></div>
      <div className="hero__dots">{movies.slice(0, 5).map((movie, index) => <button key={movie.id} type="button" className={index === activeIndex ? 'is-active' : ''} onClick={() => setActiveIndex(index)} aria-label={`Show ${getMediaTitle(movie)}`} />)}</div>
    </section>
  )
}
