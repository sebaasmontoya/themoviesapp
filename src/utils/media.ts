import type { Movie, TvShow } from '../types/movie'

export function getMediaTitle(item: Movie | TvShow) {
  return 'title' in item ? item.title : item.name
}

export function getMediaDate(item: Movie | TvShow) {
  return 'release_date' in item ? item.release_date : item.first_air_date
}
