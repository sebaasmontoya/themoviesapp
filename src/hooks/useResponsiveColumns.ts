import { useEffect, useRef, useState } from 'react'

export function useResponsiveColumns(minCardWidth = 230, maxColumns = 5) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [columns, setColumns] = useState(4)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      setWidth(width)
      setColumns(Math.max(1, Math.min(maxColumns, Math.floor((width + 14) / (minCardWidth + 14)))))
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [maxColumns, minCardWidth])

  return { containerRef, columns, width }
}
