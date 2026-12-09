import { useEffect, useState } from 'react'

interface PaginatedData<T> {
  page: number
  results: T[]
  total_pages: number
  total_results: number
}

export function usePaginated<T>(loader: (page: number) => Promise<PaginatedData<T>>, page: number) {
  const [data, setData] = useState<PaginatedData<T> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    queueMicrotask(() => { if (active) { setLoading(true); setError('') } })
    loader(page)
      .then((response) => { if (active) setData(response) })
      .catch(() => { if (active) setError('We could not load this section right now.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loader, page])

  return { data, loading, error }
}
