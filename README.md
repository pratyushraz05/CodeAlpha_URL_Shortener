# CodeAlpha — Task 1: Simple URL Shortener

Backend internship project: a URL shortening service built with **Express.js (Node.js)** and **SQLite** (via Node's built-in `node:sqlite` module — no native DB dependencies).

## Features
- `POST /api/shorten` — accepts a long URL, generates a unique short code, stores the mapping in SQLite
- `GET /:code` — redirect route that sends visitors to the original URL and tracks click count
- `GET /api/urls` — list all shortened URLs
- `GET /api/stats/:code` — view stats (clicks, creation time) for a short code
- Basic frontend (`public/`) to input long URLs and see shortened versions + history

## Tech
- Node.js + Express
- SQLite (`node:sqlite`, zero-config)

## Run
```bash
npm install
npm start
```
Open http://localhost:3000

## API
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/shorten` | Body: `{ "url": "https://..." }` → `{ code, original, shortUrl }` |
| GET | `/:code` | 302 redirect to the original URL |
| GET | `/api/urls` | List all URLs |
| GET | `/api/stats/:code` | Stats for one short URL |
