import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HeroCarousel } from '../components/HeroCarousel'
import { MediaCard } from '../components/MediaCard'
import { MovieRail } from '../components/MovieRail'
import { getMovieGenres, getMoviesByGenre, getNowPlayingMovies, getPopularMovies, getPopularTvShows, getTopRatedMovies, getTvGenres, getUpcomingMovies } from '../services/movieService'
import type { Genre, Movie, TvShow } from '../types/movie'

const featuredGenreIds = [28, 35, 27, 878, 53, 16, 14, 10749, 80, 99]
const genrePageLoaders = new Map(featuredGenreIds.map((id) => [id, (page: number) => getMoviesByGenre(id, page)]))

export function HomePage() {
  const [popular, setPopular] = useState<Movie[]>([])
  const [nowPlaying, setNowPlaying] = useState<Movie[]>([])
  const [topRated, setTopRated] = useState<Movie[]>([])
  const [upcoming, setUpcoming] = useState<Movie[]>([])
  const [tvShows, setTvShows] = useState<TvShow[]>([])
  const [tvGenres, setTvGenres] = useState<Genre[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [genreRails, setGenreRails] = useState<Array<{ genre: Genre; movies: Movie[] }>>([])
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([getPopularMovies(), getNowPlayingMovies(), getTopRatedMovies(), getUpcomingMovies(), getMovieGenres()])
      .then(([popularData, nowData, topData, upcomingData, genreData]) => {
        if (!active) return
        setPopular(popularData.results)
        setNowPlaying(nowData.results)
        setTopRated(topData.results)
        setUpcoming(upcomingData.results)
        setGenres(genreData)

        const featuredGenres = featuredGenreIds.flatMap((id) => {
          const genre = genreData.find((entry) => entry.id === id)
          return genre ? [genre] : []
        })
        void Promise.allSettled(featuredGenres.map(async (genre) => ({
          genre,
          movies: (await getMoviesByGenre(genre.id)).results,
        }))).then((results) => {
          if (active) setGenreRails(results.flatMap((result) => result.status === 'fulfilled' && result.value.movies.length ? [result.value] : []))
        })
      })
      .catch(() => { if (active) setError(true) })
    Promise.all([getPopularTvShows(), getTvGenres()])
      .then(([shows, showGenres]) => {
        if (!active) return
        setTvShows(shows.results)
        setTvGenres(showGenres)
      })
      .catch(() => undefined)
    return () => { active = false }
  }, [])

  return (
    <div className="home-page">
      <HeroCarousel movies={popular.slice(0, 5)} genres={genres} />
      {error && <div className="error-state">We could not load the catalogue. Check your connection and try again.</div>}
      <MovieRail title="Now playing" items={nowPlaying} loadPage={getNowPlayingMovies} action={<Link className="text-link" to="/movies/now-playing">View all</Link>} />
      <MovieRail title="Popular movies" items={popular} loadPage={getPopularMovies} preview genres={genres} action={<Link className="text-link" to="/movies/popular">View all</Link>} />
      <section className="editorial-band">
        <div><p className="eyebrow">A little deeper</p><h2>Stories worth staying for</h2><p>Jump between cinema, television and the people who bring every world to life.</p></div>
        <div className="editorial-band__actions"><Link className="button button--primary" to="/tv">Explore TV shows</Link><Link className="button button--ghost" to="/movies/recommended">Recommended movies</Link></div>
      </section>
      <MovieRail title="Popular TV shows" items={tvShows} loadPage={getPopularTvShows} mediaType="tv" layout="portrait" genres={tvGenres} action={<Link className="text-link" to="/tv">View all</Link>} />
      <MovieRail title="Top rated" items={topRated} loadPage={getTopRatedMovies} action={<Link className="text-link" to="/movies/top-rated">View all</Link>} />
      <MovieRail title="Coming soon" items={upcoming} loadPage={getUpcomingMovies} action={<Link className="text-link" to="/movies/upcoming">View all</Link>} />
      {genreRails.map(({ genre, movies }) => <MovieRail key={genre.id} title={genre.name} items={movies} loadPage={genrePageLoaders.get(genre.id)} genres={genres} action={<Link className="text-link" to={`/genre/${genre.id}`}>View all</Link>} />)}
      <section className="home-grid">
        <div><p className="eyebrow">Discover by feeling</p><h2>Find your next favorite</h2><p>Use the menu to filter the catalogue by genre, or search across movies, shows and people.</p></div>
        <Link className="home-grid__card" to="/genre/28"><span>Action</span><strong>Big worlds, bold choices</strong></Link>
        <Link className="home-grid__card home-grid__card--warm" to="/genre/35"><span>Comedy</span><strong>Make room for a laugh</strong></Link>
      </section>
      <div className="home-mobile-rail">{popular.slice(0, 4).map((movie) => <MediaCard key={movie.id} item={movie} />)}</div>
    </div>
  )
}
