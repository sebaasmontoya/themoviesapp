import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { getMovieDetails, getTvDetails } from '../services/movieService'
import { getMediaDate, getMediaTitle } from '../utils/media'
import { useResponsiveColumns } from '../hooks/useResponsiveColumns'
import type { Genre, Movie, TvShow } from '../types/movie'

interface MovieRailProps {
  title: string
  items: Array<Movie | TvShow>
  mediaType?: 'movie' | 'tv'
  action?: React.ReactNode
  preview?: boolean
  genres?: Genre[]
  layout?: 'landscape' | 'portrait'
  loadPage?: (page: number) => Promise<{ results: Array<Movie | TvShow> }>
}

interface RailCardProps {
  item: Movie | TvShow
  mediaType: 'movie' | 'tv'
  genres: Genre[]
  active: boolean
  edge: 'start' | 'middle' | 'end'
  firstRow?: boolean
  portrait?: boolean
  onEnter: () => void
  onLeave: () => void
}

export function RailCard({ item, mediaType, genres, active, edge, firstRow = false, portrait = false, onEnter, onLeave }: RailCardProps) {
  const [trailerKey, setTrailerKey] = useState<string | null>(null)
  const title = getMediaTitle(item)
  const date = getMediaDate(item)
  const backdrop = item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null
  const poster = item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : backdrop
  const route = `/${mediaType}/${item.id}`
  const genreNames = item.genre_ids?.slice(0, 2).map((id) => genres.find((genre) => genre.id === id)?.name).filter(Boolean).join(' · ')

  useEffect(() => {
    if (!active || trailerKey || portrait) return
    let current = true
    const request = mediaType === 'movie' ? getMovieDetails(String(item.id)) : getTvDetails(String(item.id))
    request.then((detail) => {
      const video = detail.videos?.results.find((entry) => entry.site === 'YouTube' && entry.type === 'Trailer')
      if (current && video) setTrailerKey(video.key)
    }).catch(() => undefined)
    return () => { current = false }
  }, [active, item.id, mediaType, portrait, trailerKey])

  if (portrait) return (
    <div className={`rail-card rail-card--portrait${active ? ' rail-card--active' : ''} rail-card--${edge}`} onMouseEnter={onEnter} onMouseLeave={onLeave} onFocus={onEnter} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onLeave() }}>
      <Link viewTransition to={route} className="rail-card__base" aria-label={`View ${title}`}>
        {poster ? <img src={poster} alt="" loading="lazy" /> : <span className="rail-card__missing">No image available</span>}
      </Link>
      {active && <div className="tv-card__expanded">
        {backdrop && <img className="tv-card__backdrop" src={backdrop} alt="" />}
        <div className="tv-card__content">
          <span className="tv-card__eyebrow">TV show</span>
          <h3><Link to={route}>{title}</Link></h3>
          <div className="tv-card__facts"><span>{date?.slice(0, 4) || 'Year unknown'}</span><span>★ {item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}</span>{genreNames && <span>{genreNames}</span>}</div>
          <Link className="tv-card__link" to={route}>View show</Link>
        </div>
      </div>}
    </div>
  )

  return (
    <div className={`rail-card${active ? ' rail-card--active' : ''}${firstRow ? ' rail-card--first-row' : ''} rail-card--${edge}`} onMouseEnter={onEnter} onMouseLeave={onLeave} onFocus={onEnter} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onLeave() }}>
      <Link viewTransition to={route} className="rail-card__base rail-card__base--titled" aria-label={`View ${title}`}>
        {backdrop ? <img src={backdrop} alt="" loading="lazy" /> : <span className="rail-card__missing">No image available</span>}
        <span className="rail-card__visible-title">{title}</span>
        <span className="rail-card__score">{item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}</span>
      </Link>
      {active && <div className="rail-card__expanded">
        <Link className="rail-card__expanded-image" to={route}>{backdrop && <img src={backdrop} alt="" />}</Link>
        <div className="rail-card__expanded-copy">
          <div className="rail-card__expanded-head"><h3><Link to={route}>{title}</Link></h3></div>
          <div className="rail-card__facts"><span>{date?.slice(0, 4) || 'Year unknown'}</span><span>★ {item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}</span>{genreNames && <span>{genreNames}</span>}<span>{mediaType === 'tv' ? 'TV show' : 'Movie'}</span></div>
          <span className="rail-card__label">Overview</span>
          <p>{item.overview || 'No overview is available yet.'}</p>
          <div className="rail-card__controls">
            {trailerKey ? <a className="rail-card__play" href={`https://www.youtube.com/watch?v=${trailerKey}`} target="_blank" rel="noreferrer">▶ Play Trailer</a> : <Link className="rail-card__play" to={route}>▶ Play Trailer</Link>}
          </div>
        </div>
      </div>}
    </div>
  )
}

function RailPeek({ item, mediaType, side, portrait }: { item: Movie | TvShow; mediaType: 'movie' | 'tv'; side: 'previous' | 'next'; portrait: boolean }) {
  const image = portrait ? item.poster_path || item.backdrop_path : item.backdrop_path || item.poster_path
  return <Link className={`rail-peek rail-peek--${side}`} to={`/${mediaType}/${item.id}`} aria-label={`View ${getMediaTitle(item)}`}>
    {image && <img src={`https://image.tmdb.org/t/p/w500${image}`} alt="" loading="lazy" />}
  </Link>
}

export function MovieRail({ title, items, mediaType = 'movie', action, genres = [], layout = 'landscape', loadPage }: MovieRailProps) {
  const [page, setPage] = useState(0)
  const [activeId, setActiveId] = useState<number | null>(null)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [extraItems, setExtraItems] = useState<Array<Movie | TvShow>>([])
  const [moreLoaded, setMoreLoaded] = useState(false)
  const [moving, setMoving] = useState(false)
  const [direction, setDirection] = useState<'next' | 'previous'>('next')
  const sectionRef = useRef<HTMLElement | null>(null)
  const requestedRef = useRef(false)
  const mountedRef = useRef(true)
  const { containerRef, columns, width } = useResponsiveColumns()
  const allItems = [...items]
  const seen = new Set(items.map((item) => item.id))
  for (const item of extraItems) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    allItems.push(item)
  }
  const needsMore = Boolean(loadPage && items.length > 0 && items.length < columns * 11)

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section || !loadPage || !needsMore || requestedRef.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      requestedRef.current = true
      void Promise.allSettled([loadPage(2), loadPage(3)]).then((results) => {
        if (!mountedRef.current) return
        setExtraItems(results.flatMap((result) => result.status === 'fulfilled' ? result.value.results : []))
        setMoreLoaded(true)
      })
    }, { rootMargin: '0px 0px 300px 0px' })
    observer.observe(section)
    return () => observer.disconnect()
  }, [loadPage, needsMore])

  const totalPages = Math.ceil(allItems.length / columns)
  const currentPage = totalPages ? page % totalPages : 0
  const visible = Array.from({ length: Math.min(columns, allItems.length) }, (_, offset) => allItems[(currentPage * columns + offset) % allItems.length])
  const hasPeek = totalPages > 1
  const waitingForMore = needsMore && !moreLoaded && currentPage === totalPages - 1
  const gap = Math.max(8, Math.min(18, width * 0.014))
  const initialMargin = Math.max(24, Math.min(48, width * 0.03))
  const cardWidth = Math.max(0, (width - (currentPage === 0 ? initialMargin : 0) - (hasPeek ? (columns + 1) : (columns - 1)) * gap - (hasPeek ? 0 : initialMargin)) / (columns + (hasPeek ? currentPage === 0 ? 0.2 : 0.4 : 0)))
  const peekWidth = hasPeek ? cardWidth / 5 : initialMargin
  const leadingWidth = currentPage === 0 ? initialMargin : peekWidth
  const railStyle = { '--rail-gap': `${gap}px`, '--rail-leading': `${leadingWidth}px`, '--rail-peek': `${peekWidth}px`, '--rail-card-width': `${cardWidth}px` } as CSSProperties
  const previousItem = allItems[(currentPage * columns - 1 + allItems.length) % allItems.length]
  const nextItem = allItems[(currentPage * columns + visible.length) % allItems.length]
  const portraitWidths = Array.from({ length: columns }, () => cardWidth)
  const activeIndex = layout === 'portrait' ? visible.findIndex((item) => item.id === activeId) : -1
  const expansion = cardWidth * 0.8
  const activePortraitPreview = hasPeek && activeIndex >= 0 && visible.length > 1
  const lastIsActive = activeIndex === visible.length - 1
  if (activeIndex >= 0 && visible.length > 1) {
    portraitWidths[activeIndex] += expansion
    if (activePortraitPreview && !lastIsActive) portraitWidths[visible.length - 1] = peekWidth
    if (activePortraitPreview && lastIsActive) portraitWidths[0] = peekWidth
  }
  const portraitGap = activePortraitPreview
    ? gap + ((lastIsActive ? leadingWidth : peekWidth) + gap) / (visible.length - 1)
    : gap
  const gridTemplateColumns = layout === 'portrait'
    ? portraitWidths.map((columnWidth) => `${columnWidth}px`).join(' ')
    : `repeat(${columns}, minmax(0, 1fr))`
  const railOffset = lastIsActive && !activePortraitPreview && visible.length > 1 ? -expansion : 0

  function move(direction: number) {
    if (moving || totalPages < 2 || (direction > 0 && waitingForMore)) return
    setActiveId(null)
    setHasInteracted(true)
    setDirection(direction > 0 ? 'next' : 'previous')
    setMoving(true)
    window.setTimeout(() => {
      setPage((current) => (current + direction + totalPages) % totalPages)
      setMoving(false)
    }, 180)
  }

  return (
    <section ref={sectionRef} className={`content-section rail-section${layout === 'portrait' ? ' rail-section--portrait' : ''}`}>
      <div className="section-heading"><div><p className="eyebrow">Curated selection</p><h2>{title}</h2></div>{action}</div>
      <div ref={containerRef} className={`rail-frame${moving ? ` rail-frame--leaving-${direction}` : ''}${activePortraitPreview ? ' rail-frame--portrait-active' : ''}${activePortraitPreview && lastIsActive ? ' rail-frame--portrait-end' : ''}`} style={railStyle}>
        <div className="rail-frame__viewport">
          {hasPeek && currentPage > 0 && previousItem && <RailPeek item={previousItem} mediaType={mediaType} side="previous" portrait={layout === 'portrait'} />}
          {hasInteracted && <button className="rail-arrow rail-arrow--previous" type="button" aria-label={`Previous titles in ${title}`} onClick={() => move(-1)} disabled={totalPages < 2 || moving}>‹</button>}
          <div className="rail-frame__stage">
            <div className={`media-rail media-rail--horizontal media-rail--${direction}`} key={`${currentPage}-${columns}`} style={{ gridTemplateColumns, columnGap: layout === 'portrait' ? `${portraitGap}px` : undefined, translate: `${railOffset}px 0` }}>
              {visible.map((item, index) => <RailCard key={`${mediaType}-${item.id}`} item={item} mediaType={mediaType} genres={genres} portrait={layout === 'portrait'} active={activeId === item.id} edge={index === 0 ? 'start' : index === visible.length - 1 ? 'end' : 'middle'} onEnter={() => setActiveId(item.id)} onLeave={() => setActiveId((current) => current === item.id ? null : current)} />)}
            </div>
          </div>
          {hasPeek && nextItem && <RailPeek item={nextItem} mediaType={mediaType} side="next" portrait={layout === 'portrait'} />}
          <button className={`rail-arrow rail-arrow--next${waitingForMore ? ' rail-arrow--loading' : ''}`} type="button" aria-label={waitingForMore ? `Loading more titles in ${title}` : `Next titles in ${title}`} onClick={() => move(1)} disabled={totalPages < 2 || moving || waitingForMore}>{waitingForMore ? '…' : '›'}</button>
        </div>
      </div>
    </section>
  )
}
