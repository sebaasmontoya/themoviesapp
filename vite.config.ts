import { defineConfig, loadEnv } from 'vite'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import { handleTmdb } from './api/tmdb'

function localTmdbApi(accessToken: string): Plugin {
  function attach(server: ViteDevServer | PreviewServer) {
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://localhost')
      if (url.pathname !== '/api/tmdb') return next()

      const response = await handleTmdb(new Request(url, { method: req.method }), accessToken)
      res.statusCode = response.status
      response.headers.forEach((value, key) => res.setHeader(key, value))
      res.end(await response.text())
    })
  }

  return { name: 'local-tmdb-api', configureServer: attach, configurePreviewServer: attach }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localTmdbApi(process.env.TMDB_ACCESS_TOKEN || loadEnv(mode, process.cwd(), 'TMDB_').TMDB_ACCESS_TOKEN || '')],
}))
