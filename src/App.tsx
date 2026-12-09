import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AppLayout } from './components/AppLayout'
import { DetailPage } from './pages/DetailPage'
import { GenrePage } from './pages/GenrePage'
import { HomePage } from './pages/HomePage'
import { ListingPage } from './pages/ListingPage'
import { SearchPage } from './pages/SearchPage'
import './App.css'

function App() {
  const location = useLocation()

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [location.pathname, location.search])

  return (
    <div key={location.pathname} className="route-view">
      <Routes location={location}>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="movies/now-playing" element={<ListingPage kind="movies" variant="now-playing" />} />
          <Route path="movies/popular" element={<ListingPage kind="movies" />} />
          <Route path="movies/top-rated" element={<ListingPage kind="movies" variant="top-rated" />} />
          <Route path="movies/recommended" element={<ListingPage kind="movies" variant="recommended" />} />
          <Route path="movies/upcoming" element={<ListingPage kind="movies" variant="upcoming" />} />
          <Route path="tv" element={<ListingPage kind="tv" />} />
          <Route path="genre/:id" element={<GenrePage />} />
          <Route path="tv/genre/:id" element={<GenrePage mediaType="tv" />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="movie/:id" element={<DetailPage mediaType="movie" />} />
          <Route path="tv/:id" element={<DetailPage mediaType="tv" />} />
          <Route path="person/:id" element={<DetailPage mediaType="person" />} />
          <Route path="*" element={<div className="empty-state">Page not found.</div>} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
