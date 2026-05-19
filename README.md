# AniVote

**Theme:** A mobile-first “Would you watch this?” voting app for **real top-ranked anime** from public MyAnimeList data.

**Why binary voting fits:** Each card is a single yes/no decision—watch or skip—mirroring how people browse streaming catalogs. Aggregated results show community taste; the Matches view highlights anime you and the crowd both want to watch.

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite via `better-sqlite3` |
| Seed data | [Jikan API v4](https://api.jikan.moe/v4/top/anime) (MyAnimeList metadata) |

## Architecture

```
Browser (localhost:5173)
  └── Vite dev proxy /api → Express (localhost:3001)
        └── SQLite (server/database.sqlite)
              ├── items (100 anime, seeded)
              └── votes (per session_id + item_id, upserted)
```

- **Votes live only in SQLite.** `localStorage` stores an anonymous `session_id` UUID—not vote data.
- **Deduplication:** `UNIQUE(session_id, item_id)` on `votes` + `INSERT … ON CONFLICT DO UPDATE` so repeat votes update one row and never double-count.

## Database schema

**`items`**

| Column | Type | Notes |
|--------|------|--------|
| `id` | TEXT PK | e.g. `anime-5114` |
| `name` | TEXT | English title when available |
| `genre` | TEXT | First MAL genre |
| `description` | TEXT | Shortened synopsis |
| `image_url` | TEXT | MAL poster URL |
| `sort_order` | INTEGER | MAL rank (deck order) |

**`votes`**

| Column | Type | Notes |
|--------|------|--------|
| `id` | INTEGER PK | Auto-increment |
| `item_id` | TEXT FK → items | Must exist |
| `session_id` | TEXT | Client UUID (max 128 chars) |
| `choice` | TEXT | `yes` or `no` |
| `created_at` / `updated_at` | TEXT | ISO timestamps |

**Constraint:** `UNIQUE(session_id, item_id)`

## Fresh clone — run from scratch

**Recommended: Node.js 22 LTS** (matches project dev setup).

```bash
git clone <your-repo-url>
cd AniVote   # or 285_Project
npm install
npm run rebuild:native   # if seed fails with better-sqlite3 NODE_MODULE_VERSION error
npm run seed
npm run dev
```

Open **http://localhost:5173** (API at **http://localhost:3001**).

### Two-terminal alternative

```bash
# Terminal 1 — API
cd server
npm install
npm run rebuild:native   # only if needed
npm run seed
npm run dev

# Terminal 2 — UI
cd client
npm install
npm run dev
```

### Seed the database

```bash
npm run seed
```

- Fetches top anime from Jikan (or uses `server/src/data/anime-fallback.json` if the API is down).
- Writes `server/src/data/anime-items.json` (transparent snapshot).
- Populates `server/database.sqlite` (idempotent: clears votes + items, then inserts 100 rows).

### API smoke test

With the **server running**:

```bash
npm run check:api
```

Verifies items count, real titles/posters, vote, upsert dedup, results, my-votes, delete, analytics.

### Production build

```bash
npm run build
cd server && npm start
cd client && npm run preview
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | `{ ok, items }` |
| GET | `/api/items` | All anime (ordered by MAL rank) |
| POST | `/api/vote` | Body: `{ itemId, choice: "yes"\|"no", sessionId }` |
| DELETE | `/api/vote` | Body: `{ itemId, sessionId }` — undo |
| GET | `/api/my-votes/:sessionId` | Session’s votes with full anime details (see below) |
| GET | `/api/results` | Per-item yes/no aggregates + % |
| GET | `/api/analytics` | Global totals |

**Validation (400):** missing/invalid `itemId`, `choice`, or `sessionId`; unknown `itemId`.

### `GET /api/my-votes/:sessionId` response

```json
{
  "sessionId": "your-uuid",
  "votes": [
    {
      "itemId": "anime-5114",
      "name": "Fullmetal Alchemist: Brotherhood",
      "genre": "Action",
      "description": "…",
      "image_url": "https://…",
      "choice": "yes",
      "created_at": "2026-05-19 12:00:00",
      "updated_at": "2026-05-19 12:00:00"
    }
  ]
}
```

Votes are loaded from SQLite (not localStorage). The **My Votes** tab shows your liked (yes) and disliked (no) anime for this device’s anonymous session.

## Core requirements checklist

- [x] Mobile-first (390×844)
- [x] 100+ anime items (title, genre, description, poster URL)
- [x] Swipe right = yes, left = no; Yes/No buttons; tilt + green/red overlays
- [x] Smooth card transitions (drag + button exit animation)
- [x] Results view: aggregates, sort, genre filter, 10s polling
- [x] SQLite persistence; votes not in localStorage
- [x] Deduplication via unique constraint + upsert
- [x] End-of-deck → Results / Matches / Review

## Stretch goals checklist

- [x] Anonymous session UUID (`localStorage` only for session id)
- [x] Undo last vote (`DELETE /api/vote`)
- [x] Matches view (your yes + global yes ≥ 70%)
- [x] **My Votes** tab (personal liked / disliked history from API)
- [x] Results polling (10s)
- [x] `npm run seed`
- [x] `GET /api/analytics`

## Manual test checklist

1. `npm run seed` → “Seeded 100 anime items”.
2. `npm run dev` → open http://localhost:5173.
3. Swipe or tap Yes/No on 3 cards → progress increases.
4. Results tab → see counts and percentages.
5. `npm run check:api` → all checks pass.
6. DevTools → 390×844 → no horizontal scroll; posters use `object-contain`.
7. Undo → last vote removed.
8. **My Votes** tab → liked and disliked sections after voting yes/no.
9. Swipe and button votes feel smooth (card flies off, then next card appears).

## Troubleshooting

### `better-sqlite3` / Node version

If seed fails with `NODE_MODULE_VERSION` or `better_sqlite3.node`:

```bash
cd server
npm rebuild better-sqlite3
cd ..
npm run seed
```

Use **Node 22 LTS** consistently (same version for install and run). After switching Node versions, run `npm run rebuild:native` from the project root.

### Jikan rate limits

Seeding waits between API pages and retries on HTTP 429. If the live API fails, fallback JSON is used automatically.

### Posters not loading

Some networks block MyAnimeList CDN URLs. The UI shows **“Anime poster unavailable”** instead of a broken image.

## Image & data credits

- Metadata and poster URLs: [Jikan API](https://jikan.moe/) / [MyAnimeList](https://myanimelist.net/) public data.
- **Academic demonstration only** for a university course project.
- Titles, synopses, and images belong to their respective rights holders. **AniVote does not claim ownership** of external anime assets.

## Submission

- **[SUBMISSION_GUIDE.md](./SUBMISSION_GUIDE.md)** — **5-minute professor demo script**, rubric evidence, and packaging steps.
- **[AI_NOTES.md](./AI_NOTES.md)** — AI collaboration reflection (what the AI generated, what I changed, and how I verified the app).

## Project structure

```
├── README.md
├── SUBMISSION_GUIDE.md
├── AI_NOTES.md
├── package.json
├── server/
│   ├── src/
│   │   ├── index.ts
│   │   ├── db.ts
│   │   ├── seed.ts
│   │   ├── routes/
│   │   └── data/
│   │       ├── jikan.ts
│   │       ├── anime-fallback.json
│   │       └── anime-items.json   (generated by seed)
│   └── scripts/check-api.mjs
└── client/
    └── src/
        ├── App.tsx
        └── components/
```
