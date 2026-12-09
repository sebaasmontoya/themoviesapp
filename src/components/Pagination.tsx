interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const safeTotal = Math.min(totalPages, 500)
  if (safeTotal <= 1) return null

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1}>Previous</button>
      <span>Page {page} of {safeTotal}</span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= safeTotal}>Next</button>
    </nav>
  )
}
