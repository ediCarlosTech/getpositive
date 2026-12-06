# Get Positive 2.0

Get Positive 2.0 is a responsive web application that encourages users with inspirational quotes and scripture. It was developed as the WDD 330 final project.

## Features

- Displays inspirational quotes from ZenQuotes.
- Selects scripture references from a curated list of 100 references and retrieves the verse text in the KJV translation.
- Saves and removes favorite quotes and scripture using browser local storage.
- Shares quotes and scripture using the browser's native sharing feature when available, with a clipboard fallback.
- Provides light and dark themes and an option to show inspirational background images.
- Includes responsive mobile navigation with a slide-out menu.
- Uses subtle card and button animations while respecting the user's reduced-motion preference.
- Displays the current year and document modification date in the footer.
- Includes Home, Scripture, Favorites, and Settings pages.

## Technologies

- HTML
- CSS
- JavaScript ES modules
- Vite
- Node.js and Express
- Browser local storage

## APIs

- **ZenQuotes** — The Express server requests quotes through `/api/quotes` and caches the response for one hour.
- **Bible-API.com** — The server selects a reference from `src/json/scripture-references.json` and retrieves its verse through `/api/scripture/random`.

Scripture requests use the KJV translation.

## Data files

- `src/json/quotes.json` provides the initial quote while the quote API request loads.
- `src/json/scripture-references.json` contains the curated references used by the server.
- `src/json/scriptures.json` is retained as sample data; the Scripture page retrieves verses from Bible-API.com.
- `src/json/backgrounds.json` lists the inspirational background images.

## Run locally

Install Node.js 18 or later, then install the project dependencies:

```bash
npm install
```

Start the Express API server in one terminal:

```bash
npm run serve
```

Start the Vite development server in a second terminal:

```bash
npm run start
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` requests to the Express server on port 3000.

## Build and lint

Create a production build:

```bash
npm run build
```

The build is written to the `dist` directory. To serve that build locally, run `npm run build` first, then start the Express server with `npm run serve` and open [http://localhost:3000](http://localhost:3000).

Run ESLint:

```bash
npm run lint
```

## Deployment

The application is deployed as a Render Web Service. The Express server serves the production build and the API routes.

- **Build command:** `npm install && npm run build`
- **Start command:** `npm run serve`
