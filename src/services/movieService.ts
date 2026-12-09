import tmdbApi from './tmdb'
import type {
  Genre,
  MovieDetails,
  MovieResponse,
  MultiSearchResponse,
  PersonDetails,
  PersonResponse,
  TvDetails,
  TvResponse,
} from '../types/movie'

export async function getPopularMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/tmdb', {
    params: { resource: 'movie/popular', page },
  })
  return response.data
}

export async function getNowPlayingMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/tmdb', {
    params: { resource: 'movie/now-playing', page },
  })
  return response.data
}

export async function getTopRatedMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/tmdb', {
    params: { resource: 'movie/top-rated', page },
  })
  return response.data
}

export async function getRecommendedMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/tmdb', {
    params: { resource: 'movie/recommended', page },
  })
  return response.data
}

export async function getUpcomingMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/tmdb', {
    params: { resource: 'movie/upcoming', page },
  })
  return response.data
}

export async function getMoviesByGenre(genreId: number, page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/tmdb', {
    params: { resource: 'movie/by-genre', page, genre: genreId },
  })
  return response.data
}

export async function getPopularTvShows(page = 1): Promise<TvResponse> {
  const response = await tmdbApi.get<TvResponse>('/tmdb', {
    params: { resource: 'tv/popular', page },
  })
  return response.data
}

export async function getTopRatedTvShows(page = 1): Promise<TvResponse> {
  const response = await tmdbApi.get<TvResponse>('/tmdb', {
    params: { resource: 'tv/top-rated', page },
  })
  return response.data
}

export async function getTvShowsByGenre(genreId: number, page = 1): Promise<TvResponse> {
  const response = await tmdbApi.get<TvResponse>('/tmdb', {
    params: { resource: 'tv/by-genre', page, genre: genreId },
  })
  return response.data
}

export async function getPopularPeople(page = 1): Promise<PersonResponse> {
  const response = await tmdbApi.get<PersonResponse>('/tmdb', {
    params: { resource: 'person/popular', page },
  })
  return response.data
}

export async function searchMovies(query: string, page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/tmdb', {
    params: { resource: 'search/movie', query, page },
  })
  return response.data
}

export async function searchMulti(query: string): Promise<MultiSearchResponse> {
  const response = await tmdbApi.get<MultiSearchResponse>('/tmdb', {
    params: { resource: 'search/multi', query },
  })
  return response.data
}

export async function getMovieDetails(id: string): Promise<MovieDetails> {
  const response = await tmdbApi.get<MovieDetails>('/tmdb', {
    params: { resource: `movie/${id}` },
  })
  return response.data
}

export async function getTvDetails(id: string): Promise<TvDetails> {
  const response = await tmdbApi.get<TvDetails>('/tmdb', {
    params: { resource: `tv/${id}` },
  })
  return response.data
}

export async function getPersonDetails(id: string): Promise<PersonDetails> {
  const response = await tmdbApi.get<PersonDetails>('/tmdb', {
    params: { resource: `person/${id}` },
  })
  return response.data
}

export async function getMovieGenres(): Promise<Genre[]> {
  const response = await tmdbApi.get<{ genres: Genre[] }>('/tmdb', {
    params: { resource: 'genre/movie' },
  })
  return response.data.genres
}

export async function getTvGenres(): Promise<Genre[]> {
  const response = await tmdbApi.get<{ genres: Genre[] }>('/tmdb', {
    params: { resource: 'genre/tv' },
  })
  return response.data.genres
}
