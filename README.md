# Inclusive Mobility

An accessible journey-planning prototype for the WFEO 2027 Inclusive Mobility
challenge. One app that adapts to wheelchair, blind, deaf, cognitive and older-adult needs.

## Features
- **Accessibility engine:** six profiles plus text size, high contrast, readable
  font, reduced motion, simple mode, large touch targets, voice and visual alerts.
- **Journey planner:** routes ranked by the user's accessibility settings, with
  filters, sorting and text directions.
- **Map:** route lines and hazard markers (Leaflet + OpenStreetMap).
- **Safety and community:** obstacle reports, confirmations and guardian assistance.
- **Offline:** installable PWA that works without a connection.

## Tech (all free and open source)
React, Vite, Tailwind CSS v4, React Router, Lucide icons, Leaflet, Web Speech API.

## Run it
    npm install
    npm run dev

Production build with offline support:

    npm run build
    npm run preview

## Test accessibility
With the preview server running:

    npm run a11y

Scans every page with axe-core (WCAG 2.1 A and AA), in standard and
high-contrast modes.

## Architecture
    src/
      components/   reusable UI (common, layout, accessibility, planner, map, safety)
      context/      accessibility preferences shared across the app
      pages/        Landing, Onboarding, Dashboard, Planner, Safety
      services/     routeService, reportService, api (the only code that knows data sources)
      hooks/        useLocalStorage, useOnlineStatus
      data/         clearly labelled demonstration data
      utils/        speech, user storage, service worker registration

## Honest limitations
- Routes, hazards, and community reports are **demonstration data**, not live transport data.
- Reports are stored on the device. A shared backend is the next step; the API
  layer (`VITE_API_URL`) is ready for it.
- Map tiles need a connection the first time an area is viewed.
- Automated checks cover common WCAG problems. They do not replace testing with
  real screen-reader users.

## Roadmap
Real routing from OpenStreetMap, a shared backend, user testing with disabled
travellers, and multi-language support.