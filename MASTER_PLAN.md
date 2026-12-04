# ARO — Master Plan

## Product goal

Build a mobile-first Namangan travel companion that makes discovering places, planning a day, and getting local context feel calm and trustworthy. ARO is the product name; the mark remains replaceable.

## First-release experience

1. Welcome, choose a language, and continue as a guest.
2. Browse an editorial Namangan home feed and search local guide content.
3. Explore place pins on an OpenStreetMap view and open accessible place sheets.
4. Ask the local guide for curated, data-grounded suggestions and save an itinerary.
5. Review bookings, saved places, preferences, privacy, and travel passport from the wallet/profile areas.

## Scope decision

The workspace was empty. Deliver a complete, interactive web prototype in the available session using React, TypeScript, Vite, local curated data, browser storage, and an online OSM map. Keep the five primary destinations functional. Do not imply that authentication, bookings, payments, live schedules, weather, routing, or generative AI are connected.

## Work stages

- [x] Read the supplied product brief and inspect the workspace.
- [x] Research Apple material guidance and Namangan content sources.
- [x] Choose the product architecture and state boundaries.
- [x] Build onboarding and shared navigation.
- [x] Build home, search, place detail, and saved states.
- [x] Build interactive map, local guide, wallet, and profile flows.
- [x] Add responsive styling, motion, reduced-motion and theme support.
- [x] Run the application in a browser, exercise core journeys, and review desktop plus 390px/320px layouts.
- [x] Record verification evidence and remaining limitations in `QA_REPORT.md`.

## Acceptance evidence

- No dead primary tabs or placeholder buttons.
- Saved places, language, appearance, and itinerary survive reload.
- Local facts are sourced; unknown opening hours, prices, ratings and live data are shown as unavailable.
- Mobile layout preserves readable content and five primary destinations; desktop uses a responsive rail/content layout rather than a fixed phone frame.
- The QA report records browser checks actually performed.

## Research references

- Apple HIG, Materials: https://developer.apple.com/design/human-interface-guidelines/materials
- Apple HIG, Color: https://developer.apple.com/design/human-interface-guidelines/color
- Apple HIG, Tab bars: https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Uzbekistan Travel, “12 reasons to visit Uzbekistan” (Namangan overview): https://uzbekistan.travel/storage/app/media/Otabek/Jurnallar/12%20sabab/12_%D1%81%D0%B0%D0%B1%D0%B0%D0%B1.pdf
- Wikimedia Commons, Axsikent photograph source page: https://commons.wikimedia.org/wiki/File:Ahsikent.jpg
