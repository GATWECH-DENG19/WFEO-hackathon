# Inclusive Mobility server

Express + SQLite API for the frontend. **No frontend file needs to change.** It implements
exactly the calls `reportService.js` already makes.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/reports` | All reports, newest first |
| POST | `/api/reports` | Create a report (validated; id/date/confirmations set by the server) |
| POST | `/api/reports/:id/confirm` | "I saw this too" (one per person, idempotent) |
| GET | `/api/health` | Liveness check |

## Run it

    cd server
    cp .env.example .env      # then edit VOTER_SALT
    npm install
    npm start                 # http://localhost:4000/api
    npm test

Node 20 or newer. The database file is created automatically in `server/data/`.
Load the variables with `node --env-file=.env src/index.js` (or set them in your host's dashboard).

## Connect the frontend (a .env file, not a code change)

**Development**, in the frontend project root (Vite runs on 5173):

    VITE_API_URL=http://localhost:4000/api

Use the full URL here. `/api` alone would hit the Vite dev server, fail, and silently fall back to local mode.

**Production, one process serves everything:**

    VITE_API_URL=/api npm run build      # in the frontend
    STATIC_DIR=../dist npm start         # in server/

`VITE_API_URL` is baked in at build time, so rebuild after changing it.
The service worker never caches same-origin `/api/` calls, which is why `/api` is the right prefix.

## Where to put this folder
Place it **next to** the frontend project (not inside it), or add `'server'` to `globalIgnores`
in `eslint.config.js`. Otherwise `npm run lint` checks it with browser globals and reports `process` as undefined.

## Security notes
- Public, anonymous writes: protected by validation, a 10 KB body limit and rate limits (30 reports / 120 confirmations per 15 min per IP).
- One confirmation per person uses a salted hash of the IP; the IP itself is never stored. Set `TRUST_PROXY` correctly behind a proxy or every user looks like one IP.
- Add moderation (delete/hide reports) before any real launch. Reports are public and unauthenticated.
- Back up `data/*.db` (SQLite WAL mode: copy with `sqlite3 data/x.db ".backup out.db"`).
- To add a field later, append a new entry to `migrations` in `src/db.js`. Never edit an old one.
