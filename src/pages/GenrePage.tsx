import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ListingPage } from './ListingPage'
import { getMovieGenres, getTvGenres } from '../services/movieService'

export function GenrePage({ mediaType = 'movie' }: { mediaType?: 'movie' | 'tv' }) {
  const { id: routeId } = useParams()
  const id = Number(routeId)
  const [name, setName] = useState('Genre collection')

  useEffect(() => { (mediaType === 'tv' ? getTvGenres() : getMovieGenres()).then((genres) => setName(genres.find((genre) => genre.id === id)?.name || 'Genre')).catch(() => undefined) }, [id, mediaType])
  return <ListingPage key={`${mediaType}-${id}`} kind={mediaType === 'tv' ? 'tv' : 'genre'} genreId={id} genreName={name} />
}
