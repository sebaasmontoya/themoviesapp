export type MediaType = 'movie' | 'tv' | 'person'

export interface Genre {
  id: number
  name: string
}

export interface Movie {
  id: number
  title: string
  name?: string
  overview: string
  poster_path: string | null
  backdrop_path: string | null
  release_date: string
  first_air_date?: string
  vote_average: number
  genre_ids?: number[]
  genres?: Genre[]
  runtime?: number | null
  media_type?: MediaType
}

export interface TvShow extends Omit<Movie, 'title' | 'release_date'> {
  name: string
  original_name?: string
  first_air_date: string
  number_of_seasons?: number
  number_of_episodes?: number
  episode_run_time?: number[]
  created_by?: Person[]
}

export interface Person {
  id: number
  name: string
  profile_path: string | null
  known_for_department?: string
  character?: string
  popularity?: number
  known_for?: Array<Movie | TvShow>
}

export interface CastMember extends Person {
  character: string
  order?: number
}

export interface Video {
  id: string
  key: string
  name: string
  site: string
  type: string
  official?: boolean
}

export interface MovieResponse {
  page: number
  results: Movie[]
  total_pages: number
  total_results: number
}

export interface TvResponse {
  page: number
  results: TvShow[]
  total_pages: number
  total_results: number
}

export interface PersonResponse {
  page: number
  results: Person[]
  total_pages: number
  total_results: number
}

export interface MultiSearchResponse {
  page: number
  results: Array<(Movie | TvShow | Person) & { media_type: MediaType }>
  total_pages: number
  total_results: number
}

export interface MovieDetails extends Movie {
  credits?: {
    cast: CastMember[]
  }
  videos?: {
    results: Video[]
  }
  similar?: MovieResponse
  recommendations?: MovieResponse
}

export interface TvDetails extends TvShow {
  credits?: {
    cast: CastMember[]
  }
  videos?: {
    results: Video[]
  }
  similar?: TvResponse
  recommendations?: TvResponse
}

export interface PersonDetails extends Person {
  biography: string
  birthday: string | null
  place_of_birth: string | null
  combined_credits?: {
    cast: Array<Movie | TvShow>
  }
}
