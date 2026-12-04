# ARO

A mobile-first travel companion prototype for discovering Namangan and the Fergana Valley. ARO focuses on local guide notes, a map, a flexible city-day outline, and a clear travel wallet.

## Run locally

```sh
npm install
npm run dev
```

The app is built with Vite, React, TypeScript, Leaflet, and OpenStreetMap tiles. A fresh profile includes sample saved/visited places, an itinerary, a guide conversation, and an editable example budget. Use Profile → **Load demo data** to restore that sample. Preview state is stored in the browser.

## Standalone homepage

`ARO-home.html` is a self-contained export of the ARO homepage. Its images are embedded in the file, so it can be opened directly in a browser without installing dependencies or running a server.

## Design previews

- [Desktop homepage](previews/aro-home-desktop.png)
- [Destination cards](previews/aro-destination-cards.png)
- [Mobile homepage](previews/aro-home-mobile.png)
- [Standalone HTML capture](previews/aro-home-html-export.png)

## Product boundaries

This is a local demonstration, not a production travel service. Guide replies use a small curated dataset rather than a live AI. Map tiles require connectivity; route calculation and offline maps are not connected. There is no account, booking inventory, weather feed, payment provider, exchange-rate feed, or live opening information. Unknown facts are shown as unavailable.

## Sources and design notes

See `MASTER_PLAN.md`, `PRODUCT_ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `ASSET_MANIFEST.md`, `MOTION_SYSTEM.md`, `IMPLEMENTATION_STATUS.md`, `QA_REPORT.md`, and `ZIP_INTEGRATION.md`. The Axsikent photograph credit and Sayohat illustration provenance are documented in `public/assets/photography/ATTRIBUTIONS.md`.
