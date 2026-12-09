# movies-app instructions

## Project

React, TypeScript, and Vite frontend that fetches movies and TV shows from TMDB through Axios.

## Commands

Run these from this directory:

```powershell
npm run dev
npm run lint
npm run build
npm run preview
```

Before delivering changes, run at least `npm run lint` and `npm run build`. Restart the Vite server after changing `.env`.

## Architecture

- `src/App.tsx`: main application composition and routes.
- `src/services/tmdb.ts`: configured Axios instance.
- `src/services/movieService.ts`: TMDB access functions.
- `src/types/movie.ts`: movie, TV, and API response types.
- `src/assets`: assets imported by the application.
- `public`: static files served by Vite.

## TMDB and Axios

- Reuse the `tmdbApi` instance in `src/services/tmdb.ts`; do not create HTTP clients inside components.
- Keep TMDB endpoints and parameters in `src/services/movieService.ts`.
- Use Axios `params` instead of assembling query strings manually.
- Type API responses with interfaces from `src/types/movie.ts`.
- Keep HTTP calls out of JSX.
- Handle `401`, `404`, `429`, `500`, and network errors distinctly.
- Cancel or ignore stale requests for type-ahead search.

## Environment variables

- Use `VITE_TMDB_ACCESS_TOKEN` for the TMDB read access token.
- Never put a real token in TypeScript files, documentation, or logs.
- Do not commit `.env`; it is excluded by `.gitignore`.
- Keep `.env.example` free of credentials.
- Remember that `VITE_*` values are exposed to browser clients; they are not backend secrets.

## React and TypeScript

- Prefer function components and hooks.
- Use `import type` for type-only imports.
- Avoid `any`; define explicit types for new data.
- Keep loading, error, and empty-result states consistent.
- Use `finally` to clear a loading state after a request.
- Never mutate React state directly.
- Use item IDs for list keys.
- Account for missing `poster_path`, `overview`, and release dates.
- Reuse existing components and routes before adding new abstractions.

## TMDB images

Build poster URLs with an appropriate TMDB CDN size, for example:

```ts
`https://image.tmdb.org/t/p/w500${movie.poster_path}`
```

Provide a fallback when the image path is `null`.

## Manual checks

When relevant, verify the initial catalogue, searches with and without results, empty queries, authentication and network errors, missing images, and page reloads.
