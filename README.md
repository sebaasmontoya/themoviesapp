# TheMoviesApp

A responsive movie and TV discovery app built with React, TypeScript, Vite, Axios, and the TMDB API.

## Features

- Browse popular, now-playing, upcoming, and top-rated movies, TV shows, and genre collections.
- Explore featured titles in a rotating hero and responsive carousels.
- Search movies, shows, and people with suggestions while typing.
- Open movie, TV show, and person detail pages with related content.
- Load more catalogue results as you scroll.

## Getting started

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `TMDB_ACCESS_TOKEN` to your TMDB API Read Access Token.
3. Start the development server with `npm run dev`.

The browser calls the same-origin `/api/tmdb` route; the server function authenticates with TMDB. The Vite development server runs the same handler locally. Never commit `.env` or place a credential in a `VITE_*` variable, which would be exposed to browser clients.

## Checks

```bash
npm run lint
npm run test:api
npm run build
```

The API test uses Node.js 24's built-in TypeScript support and a mocked TMDB response; it never uses your real token.

## Deploying to Vercel

Import the [GitHub repository](https://github.com/sebaasmontoya/themoviesapp) as a Vite project. Set the server-only `TMDB_ACCESS_TOKEN` environment variable for Production and Preview before deploying those environments. Do not set a `VITE_` token. Vercel uses `npm run build`, serves `dist`, and runs `api/tmdb.ts` as a Function. The SPA rewrite in `vercel.json` excludes `/api` and keeps direct links to movie, TV, and person pages working after a reload.

For an existing deployment, add `TMDB_ACCESS_TOKEN` to Preview, deploy this branch, and verify the catalogue, search, and details. Set the same variable for Production before merging, then verify the production deployment. Only after that should you remove the legacy `VITE_` variable. If its token was publicly exposed, configure a replacement token in `TMDB_ACCESS_TOKEN`, redeploy and verify, and only then revoke the old token.

## Stack

- React Router for navigation
- Axios through a shared TMDB client
- TypeScript and Vite

Movie and TV data and images are provided by [TMDB](https://www.themoviedb.org/). This project is not endorsed or certified by TMDB.
