# Product Architecture

## Runtime

- React + TypeScript + Vite single-page application.
- Primary views: Home/Explore, Smart Map, curated local Guide, Wallet, Profile.
- Shared detail, search, settings, itinerary, passport, tickets, categories, and phrasebook views open from their relevant parent destination.
- React state coordinates navigation and view transitions; persistent user choices use versioned localStorage keys.
- A small typed Namangan guide catalog is the only source for local recommendations. Source links and explicit unknown-data labels travel with each place.
- Leaflet renders OpenStreetMap tiles and markers. OSM attribution remains visible.

## Boundaries

- `src/data.ts`: curated place facts, source references, demo seed, festival note, and phrasebook.
- `src/App.tsx`: navigation, persistent preferences, and view composition.
- `src/index.css`: tokens, responsive layout, motion, contrast variants, destination cards, and phrasebook surfaces.
- `public/assets/`: local original/generated or licensed visuals.

## Demonstration integrations

The guide uses deterministic responses grounded in local data; it is not an AI service. Map tiles require connectivity; route calculation and GPS are not connected. Wallet screens explain that payment providers and ticket inventory are unavailable. No credentials, balances, verified ratings, schedules, or transaction outcomes are fabricated. Sayohat archive integration decisions and source provenance are recorded in `ZIP_INTEGRATION.md`.

## Persistence

Persist language, theme, onboarding completion, selected tab, saved place IDs, visited place IDs, itinerary IDs, privacy preferences, and recent searches. Avoid storing sensitive payment or identity details.

## Accessibility

Use semantic buttons and landmarks, explicit labels for icon controls, visible focus states, 44px minimum primary controls, reduced-motion handling, and reduced-transparency fallbacks.
