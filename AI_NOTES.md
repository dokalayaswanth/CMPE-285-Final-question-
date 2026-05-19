# AI Collaboration Notes

*Course project reflection — written by me after working with Cursor/AI on AniVote.*

## What the AI helped generate

The AI scaffolded most of the monorepo early on: Express routes, SQLite schema, React swipe UI with Framer Motion, bottom navigation, results/matches screens, and the first README draft. For the final version, it also helped wire the **Jikan API seed pipeline**, the `PosterImage` component, `npm run check:api`, and the submission docs.

I did **not** submit without reading the code. I stepped through `server/src/routes/votes.ts`, `seed.ts`, and `App.tsx` to confirm behavior matched the assignment.

## What I directed or changed myself

### 1. Real anime instead of placeholder posters

The first version used **fictional anime concepts** and generated SVG “posters.” They worked technically but looked like placeholders—not like a real discovery app. I told the AI to stop avoiding real titles and to seed from the **Jikan `/v4/top/anime` endpoint** with real MAL poster URLs, genre, and synopsis. I specified the field mapping (`anime-${mal_id}`, English title fallback, `object-contain` for posters, 140–180 char descriptions). That decision was for grading clarity and demo quality, with README credits for MAL/Jikan.

### 2. Persistence: SQLite vs localStorage

I verified the design I wanted: **`localStorage` only stores the anonymous `session_id`**, while every vote goes to the API and SQLite. I rejected any approach that cached votes client-side as source of truth. I tested duplicate `POST /api/vote` with the same `sessionId` + `itemId` and confirmed counts do not double (upsert + `UNIQUE(session_id, item_id)`).

### 3. Node 22 LTS and `better-sqlite3`

On my machine, `npm run seed` failed with `NODE_MODULE_VERSION` errors after switching Node versions. I used `npm rebuild better-sqlite3` in `server/` and added `npm run rebuild:native` at the root. I documented this in README troubleshooting so the grader is not stuck. The AI did not catch this until the terminal showed the native module error.

### 4. Build and JSX fixes

The AI once mixed invalid closing tags (`</motion.div>` vs `<motion.div>`) in a few components, which broke `npm run build`. I found those with search, fixed them, and re-ran `npm run build` until it passed.

## What the AI did better than I expected

- Mapping Jikan JSON to our item shape in one module (`jikan.ts`) with rate-limit delays and fallback JSON.
- Generating a consistent REST surface (items, vote, results, analytics) that matched the rubric on the first try.
- Producing 100 fictional pitches quickly in the *first* iteration (useful before we switched to real data).

## What the AI did worse than I expected

- Assuming `better-sqlite3` would “just work” across Node upgrades without a rebuild step.
- Sometimes claiming tests passed without running them—I made sure to run `npm run seed`, `npm run build`, and `npm run check:api` myself before trusting it.
- Early UI used `object-cover`, which cropped poster art; I had to request `object-contain` and an explicit “Anime poster unavailable” fallback.

## How I verified the app

1. `npm install` → `npm run seed` → `npm run dev`
2. `npm run build` (client + server TypeScript)
3. `npm run check:api` with server running (items ≥ 100, vote, upsert, results, my-votes, delete, analytics)
4. Manual pass in Chrome at **390×844**: swipe yes/no, buttons, undo, Results sort/filter, Matches tab, end-of-deck
5. Read `votes.ts` and `db.ts` to confirm dedup logic and schema

## Review statement

I reviewed the generated code, fixed issues the AI introduced (native module, JSX, poster layout), directed the switch to real Jikan data, and ran the checks above. I understand how votes are stored, how deduplication works, and how the frontend talks to the API. This reflection is accurate to what I did for submission.
