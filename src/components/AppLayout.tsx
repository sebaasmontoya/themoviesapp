import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { getMovieGenres, getTvGenres } from '../services/movieService'
import type { Genre } from '../types/movie'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [genres, setGenres] = useState<Genre[]>([])
  const [tvGenres, setTvGenres] = useState<Genre[]>([])

  useEffect(() => {
    getMovieGenres().then(setGenres).catch(() => setGenres([]))
    getTvGenres().then(setTvGenres).catch(() => setTvGenres([]))
  }, [])

  return (
    <div className={`app-shell${sidebarOpen ? ' app-shell--menu-open' : ''}`}>
      <Sidebar open={sidebarOpen} genres={genres} tvGenres={tvGenres} onClose={() => setSidebarOpen(false)} />
      <div className="app-frame">
        <Navbar sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((value) => !value)} />
        <main className="page-content"><Outlet /></main>
        <Footer />
      </div>
    </div>
  )
}
