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
2. Copy `.env.example` to `.env` and replace the placeholder with your TMDB API Read Access Token.
3. Start the development server with `npm run dev`.

The token is sent from the browser to TMDB. A `VITE_*` environment variable is visible in the client bundle, so do not treat it as a server-side secret. Never commit `.env`.

## Checks

```bash
npm run lint
npm run build
```

## Stack

- React Router for navigation
- Axios through a shared TMDB client
- TypeScript and Vite

Movie and TV data and images are provided by [TMDB](https://www.themoviedb.org/). This project is not endorsed or certified by TMDB.
