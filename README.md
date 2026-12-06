# Get Positive 2.0

Get Positive 2.0 is a responsive web application that encourages users with inspirational quotes and scripture. This project was developed for the WDD 330 final project.

## Features

- Displays inspirational quotes from ZenQuotes.
- Loads scripture from a curated list of 100 references and retrieves the verse text in the KJV translation.
- Saves and removes favorite quotes and scripture using browser local storage.
- Lets users share quotes and scripture.
- Provides light and dark themes and an option to show inspirational background images.
- Includes Home, Scripture, Favorites, and Settings pages.

## Technologies

- HTML
- CSS
- JavaScript ES modules
- Vite
- Node.js and Express
- Local storage

## APIs

- **ZenQuotes** — Quotes are requested by the Express server through `/api/quotes` and cached for one hour.
- **Bible-API.com** — Scripture references are selected from `src/json/scripture-references.json` and requested through `/api/scripture/random`.

The Bible API requests use the KJV translation.

## Data files

- `src/json/quotes.json` provides the initial quote displayed while the quote API request loads.
- `src/json/scripture-references.json` contains the curated scripture references used by the server.
- `src/json/scriptures.json` is retained as sample data for demonstration; the Scripture page uses the Bible API.

## Run locally

You need Node.js 18 or later.

Install the dependencies:

```bash
npm install