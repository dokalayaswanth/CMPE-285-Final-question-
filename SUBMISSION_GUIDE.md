# AniVote — Submission Guide

Use this document for your final demo, packaging, and rubric self-check before upload.

## Final next steps

1. Run the **safety check** commands below and fix anything that fails.
2. Record a **5-minute demo** for your professor (see [5-minute demo script](#5-minute-demo-script-for-professor-submission) below). A shorter [2–3 minute](#2–3-minute-demo-script-short-version) version is also available.
3. Zip or push the repo per course instructions (exclude `node_modules`, include `README.md`, `AI_NOTES.md`, source).
4. Submit the demo link/video + repo.

## Exact commands (safety check)

From project root:

```bash
npm install
npm run rebuild:native    # only if better-sqlite3 errors
npm run seed
npm run build
npm run dev
```

In a **second terminal** (while dev is running):

```bash
npm run check:api
```

Expected: `All API checks passed.`

## Demo recording instructions

- **Tool:** OBS, Zoom screen share, Windows Game Bar, or phone camera on monitor.
- **Resolution:** Show browser at **390×844** (Chrome DevTools device toolbar → iPhone 12/13 Pro or custom 390×844).
- **Length:** **5 minutes** for professor submission (script below). Optional: 2–3 minute cut.
- **Audio:** Narration is recommended so the grader understands your choices without reading code.

## 5-minute demo script (for professor submission)

**Before you record:** Run `npm run dev`, open http://localhost:5173, set DevTools to **390×844**, and vote on at least 4–5 anime (mix of yes and no) so Results, Matches, and My Votes have data.

### Section 1 — Introduction (0:00–0:45)

| Time | On screen | What to say |
|------|-----------|-------------|
| 0:00 | Title slide or README open | “Hi, this is AniVote — a mobile-first web app where users vote yes or no on whether they would watch real top-ranked anime.” |
| 0:15 | README tech stack / architecture | “The frontend is React with Vite and Framer Motion. The backend is Express with TypeScript. All votes are stored in SQLite — not in the browser.” |
| 0:30 | Mention Jikan / MAL | “Anime data and posters come from the public Jikan API, which exposes MyAnimeList metadata. This is for academic demonstration only.” |

### Section 2 — Setup and data (0:45–1:15)

| Time | On screen | What to say |
|------|-----------|-------------|
| 0:45 | Terminal: `npm run seed` output | “Running the seed script loads one hundred real anime into the database from the Jikan top-anime endpoint, with a local fallback if the API is unavailable.” |
| 1:00 | Optional: `server/src/data/anime-items.json` | “The seed also writes a JSON snapshot for transparency so graders can see exactly what was loaded.” |
| 1:10 | Browser at localhost:5173, mobile viewport | “The UI is designed for a three-ninety by eight-forty-four mobile viewport — swipe-first, like a discovery app.” |

### Section 3 — Swipe voting (1:15–2:30)

| Time | On screen | What to say |
|------|-----------|-------------|
| 1:15 | Swipe tab, first card (e.g. Frieren or FMA) | “Each card shows a real poster, title, genre, and a short synopsis. Swipe right if you would watch it — you’ll see a green WATCH hint.” |
| 1:30 | Swipe **right** on one anime | “That records a yes vote on the server.” |
| 1:45 | Swipe **left** on the next card | “Swipe left is no — red SKIP overlay. The card animates off smoothly before the next one appears.” |
| 2:00 | Tap **Yes** on one card | “The Yes and No buttons use the same animation and hit the same API as swiping.” |
| 2:10 | Tap **No** on another | “Votes persist in SQLite with the anonymous session ID stored in localStorage only for identity — not for vote data.” |
| 2:20 | Tap **Undo** | “Undo deletes the last vote from the database so I can change my mind.” |

### Section 4 — My Votes, Results, Matches (2:30–3:45)

| Time | On screen | What to say |
|------|-----------|-------------|
| 2:30 | **My Votes** tab | “My Votes is my personal history: anime I liked versus disliked, loaded from GET my-votes with my session ID.” |
| 2:45 | Show Liked / Disliked counts and filter | “I can filter to All, Liked, or Disliked. Empty states appear if I haven’t voted yet.” |
| 3:00 | **Results** tab | “Results shows community aggregates — how many people said yes or no per anime, with yes percentage and sorting.” |
| 3:15 | Change sort (e.g. Most Wanted) and genre filter | “I can sort by most wanted, most skipped, most divisive, or most votes, and filter by genre. This view polls every ten seconds.” |
| 3:30 | **Matches** tab | “Matches highlights anime where I voted yes and the global yes-rate is at least seventy percent — overlap between my taste and the crowd.” |

### Section 5 — Backend and deduplication (3:45–4:30)

| Time | On screen | What to say |
|------|-----------|-------------|
| 3:45 | End-of-deck screen OR brief code: `votes.ts` / schema | “When I finish the deck, I get an end state with links to Results, Matches, or Review deck.” |
| 4:00 | Terminal: `npm run check:api` (all pass) | “I added an automated API check that verifies items, voting, duplicate upsert, results, my-votes, undo, and analytics.” |
| 4:15 | Optional: show `UNIQUE(session_id, item_id)` in README or db | “Duplicate votes on the same anime update the existing row — they never double-count, thanks to a unique constraint and upsert.” |

### Section 6 — AI collaboration and close (4:30–5:00)

| Time | On screen | What to say |
|------|-----------|-------------|
| 4:30 | Open `AI_NOTES.md` | “I used AI to scaffold the project, but I directed it — for example switching from placeholder art to real Jikan data, fixing swipe smoothness, and documenting the better-sqlite3 Node version issue.” |
| 4:45 | README submission links | “Setup, API docs, credits, and troubleshooting are in the README. Thank you — I’m happy to answer questions.” |
| 5:00 | End | — |

### 5-minute recording checklist

- [ ] Mobile viewport 390×844 visible
- [ ] At least 2 yes and 2 no votes before showing My Votes / Matches
- [ ] All four tabs shown: Swipe, My Votes, Results, Matches
- [ ] Undo demonstrated once
- [ ] `npm run check:api` passes (optional but strong)
- [ ] No console errors on happy path
- [ ] Video length about **4:45–5:15** is fine

---

## 2–3 minute demo script (short version)

| Time | Action | Say (optional) |
|------|--------|----------------|
| 0:00 | Show README / project folder | “AniVote votes on real top anime from MyAnimeList via Jikan.” |
| 0:15 | Terminal: `npm run seed` (or show already seeded) | “Seed loads 100 anime into SQLite.” |
| 0:30 | Open http://localhost:5173 | “Mobile-first swipe UI.” |
| 0:45 | Swipe **right** on one card | “Yes — I would watch this.” |
| 0:55 | Swipe **left** on another | “No — skip.” |
| 1:05 | Tap **Yes** / **No** buttons | “Buttons work too, with the same backend votes.” |
| 1:15 | Tap **Undo** | “Undo removes the last vote from SQLite.” |
| 1:25 | Open **My Votes** tab | “My Votes shows my own liked and disliked anime using the anonymous session ID, while Results shows everyone’s aggregates.” |
| 1:35 | Open **Results** tab | “Community aggregates, sorted and filterable.” |
| 1:45 | Open **Matches** tab | “Shows overlap between my yes votes and high global yes-rate.” |
| 1:55 | Finish deck → **End of deck** screen | “End state links to results and review.” |
| 2:10 | Terminal: `npm run check:api` | “Automated API verification.” |
| 2:25 | Mention `AI_NOTES.md` | “I documented how I directed AI and verified the code.” |

## Demo click path (minimum)

1. Swipe tab → vote 3 times (mix yes/no); note smooth card exit animation.
2. **My Votes** tab → confirm liked and disliked sections with posters.
3. Results tab → change sort → filter genre.
4. Matches tab (may be empty if few global votes — vote yes on popular titles first).
5. Return to Swipe → complete deck or use Review.

## Rubric evidence checklist

| Criterion | Points | Evidence in this project |
|-----------|--------|---------------------------|
| Core functionality | 35 | 100 seeded items, swipe + buttons, results, SQLite votes, end-of-deck, `npm run check:api` |
| Backend & data design | 15 | REST routes, validation, `UNIQUE` + upsert, README schema, idempotent seed |
| UX & visual polish | 15 | 390×844 layout, smooth Framer Motion swipes, My Votes tab, `object-contain` posters |
| Code quality | 10 | Typed TS, clean folders, builds pass, dead placeholder code removed |
| AI collaboration | 15 | `AI_NOTES.md` with specific examples and verification steps |
| Stretch goals | 10 | Session id, undo, matches, polling, seed, analytics — all implemented |

## Submission packaging checklist

- [ ] `README.md` — setup, API, credits, troubleshooting
- [ ] `AI_NOTES.md` — honest reflection
- [ ] `SUBMISSION_GUIDE.md` — this file
- [ ] Source code (`server/`, `client/`)
- [ ] `server/src/data/anime-fallback.json` (offline seed)
- [ ] Do **not** upload `node_modules/` or `server/database.sqlite` unless required (grader runs `npm run seed`)
- [ ] Demo video/link attached per syllabus

## Known issues (disclose if asked)

- `better-sqlite3` must match Node version → `npm run rebuild:native`
- Jikan may rate-limit during seed → fallback JSON used
- MAL poster URLs may be blocked on some networks → in-app fallback message

## Final safety check (5 minutes)

```bash
npm run build          # must exit 0
npm run seed           # must show 100 items seeded
npm run dev            # keep running
npm run check:api      # second terminal — all pass
```

Open app → one swipe → Results tab loads → no red errors in browser console on happy path.
