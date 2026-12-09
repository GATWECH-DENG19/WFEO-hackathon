# Inclusive Mobility

An accessible journey-planning prototype for the WFEO 2027 Inclusive Mobility challenge. The planner uses OpenRouteService for global geocoding and walking or wheelchair-profile directions; community reports are reviewed before becoming public.

## Run locally

Use Node.js 22.x for the API (it has a native SQLite dependency). The client also runs on Node.js 24.

1. In `server/`, copy `.env.example` to `.env`, then set `ORS_API_KEY` from your OpenRouteService account and replace `VOTER_SALT` and `MODERATOR_TOKEN` with long random values.
2. In a terminal:

       cd server
       npm install
       npm run dev

3. In a second terminal:

       cd client
       npm install
       npm run dev

Open the URL Vite prints (usually `http://localhost:5173`). The client proxies `/api` requests to the local server. Never put the ORS key in the client or commit `.env` files.

## Features

- Accessibility profiles, text scaling, high contrast, readable font, reduced motion, simple mode, voice and visual alerts.
- Global place search and route geometry through OpenRouteService, using its wheelchair profile when step-free routing is selected.
- OpenStreetMap maps and community obstacle reports.
- Report moderation: new reports stay private until approved by an administrator.
- Installable PWA and offline caching for the app shell; route search and map tiles need a connection.

## Tests and checks

    cd server
    npm test

    cd ../client
    npm run lint
    npm run build

For the axe accessibility scan, build the client, start `npm run preview`, then run `npm run a11y` in another terminal. The scan covers common WCAG 2.1 A/AA issues; it does not replace keyboard, screen-reader, or participant testing.

## Moderating reports

Set `MODERATOR_TOKEN` privately. List reports awaiting review:

    curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:4000/api/admin/reports

Approve or reject one:

    curl -X POST -H "Authorization: Bearer YOUR_TOKEN" -H "Content-Type: application/json" -d "{\"status\":\"approved\"}" http://localhost:4000/api/admin/reports/REPORT_ID

Only approved reports appear in the public list and can be confirmed. Back up the SQLite database directory.

## Deploy to Render

The root `render.yaml` and `Dockerfile` describe a single service that builds and serves the client and API, with a persistent SQLite disk. Create the Render service from the Blueprint and set the private `ORS_API_KEY` in Render's environment settings before enabling public route searches. The Blueprint generates the voter salt and moderator token. A paid Render plan is needed for the persistent disk; the database must not be stored on an ephemeral filesystem.

The hosting configuration is prepared but has not been deployed. Deployment requires access to the Render account and a published repository.

## Limitations and participant validation

- OpenRouteService and OpenStreetMap coverage varies by location. A wheelchair profile is a routing preference, not a guarantee that every sidewalk, crossing, or destination is accessible or safe.
- Place names entered in the planner are sent to OpenRouteService for geocoding.
- Routes do not yet incorporate community reports as route hazards; reports are location text, not verified coordinates.
- Public reports are anonymous and moderated, but there is no user account or appeal workflow.
- Map tiles and fresh routes require internet access; the app shell can open offline.
- Before launch, conduct consent-based usability sessions with wheelchair users, blind/low-vision users, Deaf/hard-of-hearing users, and people with cognitive access needs. Ask participants to complete onboarding, plan a step-free trip, follow directions, adjust accessibility settings, submit a report, and use the app with keyboard and assistive technology. Record barriers and prioritize fixes with participants. This repository's automated checks are not a substitute for those sessions.
