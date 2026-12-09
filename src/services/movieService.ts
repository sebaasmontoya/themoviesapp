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

const defaultParams = {
  language: 'en-US',
  region: 'ES',
}

export async function getPopularMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/movie/popular', {
    params: { ...defaultParams, page },
  })
  return response.data
}

export async function getNowPlayingMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/movie/now_playing', {
    params: { ...defaultParams, page },
  })
  return response.data
}

export async function getTopRatedMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/movie/top_rated', {
    params: { ...defaultParams, page },
  })
  return response.data
}

export async function getRecommendedMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/discover/movie', {
    params: { ...defaultParams, page, sort_by: 'vote_average.desc', 'vote_count.gte': 500 },
  })
  return response.data
}

export async function getUpcomingMovies(page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/movie/upcoming', {
    params: { ...defaultParams, page },
  })
  return response.data
}

export async function getMoviesByGenre(genreId: number, page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/discover/movie', {
    params: { ...defaultParams, page, with_genres: genreId, sort_by: 'popularity.desc' },
  })
  return response.data
}

export async function getPopularTvShows(page = 1): Promise<TvResponse> {
  const response = await tmdbApi.get<TvResponse>('/tv/popular', {
    params: { language: 'en-US', page },
  })
  return response.data
}

export async function getTopRatedTvShows(page = 1): Promise<TvResponse> {
  const response = await tmdbApi.get<TvResponse>('/tv/top_rated', {
    params: { language: 'en-US', page },
  })
  return response.data
}

export async function getTvShowsByGenre(genreId: number, page = 1): Promise<TvResponse> {
  const response = await tmdbApi.get<TvResponse>('/discover/tv', {
    params: { language: 'en-US', page, with_genres: genreId, sort_by: 'popularity.desc' },
  })
  return response.data
}

export async function getPopularPeople(page = 1): Promise<PersonResponse> {
  const response = await tmdbApi.get<PersonResponse>('/person/popular', {
    params: { language: 'en-US', page },
  })
  return response.data
}

export async function searchMovies(query: string, page = 1): Promise<MovieResponse> {
  const response = await tmdbApi.get<MovieResponse>('/search/movie', {
    params: { query, language: 'en-US', page, include_adult: false },
  })
  return response.data
}

export async function searchMulti(query: string): Promise<MultiSearchResponse> {
  const response = await tmdbApi.get<MultiSearchResponse>('/search/multi', {
    params: { query, language: 'en-US', include_adult: false, page: 1 },
  })
  return response.data
}

export async function getMovieDetails(id: string): Promise<MovieDetails> {
  const response = await tmdbApi.get<MovieDetails>(`/movie/${id}`, {
    params: { language: 'en-US', append_to_response: 'credits,videos,similar,recommendations' },
  })
  return response.data
}

export async function getTvDetails(id: string): Promise<TvDetails> {
  const response = await tmdbApi.get<TvDetails>(`/tv/${id}`, {
    params: { language: 'en-US', append_to_response: 'credits,videos,similar,recommendations' },
  })
  return response.data
}

export async function getPersonDetails(id: string): Promise<PersonDetails> {
  const response = await tmdbApi.get<PersonDetails>(`/person/${id}`, {
    params: { language: 'en-US', append_to_response: 'combined_credits' },
  })
  return response.data
}

export async function getMovieGenres(): Promise<Genre[]> {
  const response = await tmdbApi.get<{ genres: Genre[] }>('/genre/movie/list', {
    params: { language: 'en-US' },
  })
  return response.data.genres
}

export async function getTvGenres(): Promise<Genre[]> {
  const response = await tmdbApi.get<{ genres: Genre[] }>('/genre/tv/list', {
    params: { language: 'en-US' },
  })
  return response.data.genres
}
