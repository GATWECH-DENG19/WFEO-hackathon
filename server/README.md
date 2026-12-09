# Inclusive Mobility API

Node.js 22.x, Express and SQLite API for routing and community reports.

## Local setup

    copy .env.example .env

Set `ORS_API_KEY`, `VOTER_SALT` and `MODERATOR_TOKEN` in `.env`. Keep this file private.

    npm install
    npm run dev
    npm test

The database is created in `server/data/`. The Vite client proxies `/api` to port 4000 during development.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/places` | Return up to five place matches for each entered location |
| POST | `/api/routes` | Calculate a walking or wheelchair-profile route from selected place matches; legacy text inputs remain supported |
| GET | `/api/reports` | Public, approved reports |
| POST | `/api/reports` | Submit a report for review |
| POST | `/api/reports/:id/confirm` | Confirm an approved report (one per client IP hash) |
| GET | `/api/admin/reports?status=pending` | List reports for moderation |
| POST | `/api/admin/reports/:id` | Approve or reject a pending report |

Moderation endpoints require `Authorization: Bearer <MODERATOR_TOKEN>`. New reports are private until approved. Keep the token secret and use it only from a trusted administrator environment.

## OpenRouteService

The server calls the HeiGIT API host (`api.heigit.org`) for Pelias place search and OpenRouteService directions. Existing ORS keys work with the migrated host. The API key is only read by the server; it is never sent to the browser. The wheelchair profile is used when the client requests step-free routing. Geocoding is global, but quality and wheelchair data vary by area. Place names are transmitted to HeiGIT for geocoding. Never present the result as a safety guarantee.

## Free Render demo

The repository root contains a Render Blueprint and Dockerfile. It builds the frontend and API together on a Render Free web service. Free services can sleep when idle and have an ephemeral filesystem, so SQLite reports may be lost after sleep, restart, or redeploy. This is suitable only for a demo, not durable public reporting.

The Blueprint generates `VOTER_SALT` and `MODERATOR_TOKEN`. Add your own `ORS_API_KEY` as a private service environment variable to enable route searches. The API starts without it, but route requests return a clear configuration error.

The API is public and anonymous for route searches and report submissions. Request limits and pending-review moderation are enabled; add account-based abuse controls before a larger public launch.
