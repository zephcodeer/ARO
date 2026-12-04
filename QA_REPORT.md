# QA Report

Status: partial browser verification completed on 2026-12-04.

## Planned browser checks

- Welcome → guest access → home → place detail → map.
- Home → Guide → generate a curated Namangan suggestion → save itinerary.
- Map → filter category → select marker → save → Profile.
- Wallet → empty bookings/tickets state → profile.
- Profile → appearance and language settings → return to primary navigation.
- Reload persistence for saved places, itinerary, language, and theme.
- 320px mobile and wide desktop responsive layout; keyboard focus and reduced motion.

## Results

- Final production bundle compiled successfully with `npm run build` after the Sayohat integration (`tsc -b` and Vite production bundle both passed).
- Browser: 390 × 844 mobile view loaded welcome, guest entry, and Home with local artwork and primary navigation.
- Browser: Map rendered with its filter group and three mapped places; Guide, Wallet, and Profile rendered through primary navigation.
- Browser: Profile’s “Load demo data” action populated two saved places, one visited place, the three-stop city outline, a curated guide conversation, and the wallet estimate.
- Browser: Guide showed the sample conversation with linked place cards. Wallet showed 1,200,000 UZS over 3 days (400,000 UZS/day) with an explicit example-only label.
- After a page reload, the browser still showed the three-message guide demo and the 1,200,000 UZS / three-day wallet estimate. Storage inspection confirmed the saved places, visit state, and itinerary were written locally as well.
- A one-time seed migration is implemented for older preview sessions with empty saved/visited/trip lists; subsequent edits are preserved.
- Browser: A Guide effect cleanup error found during navigation was corrected by making its effect return `undefined` explicitly; Guide then rendered normally.
- Earlier hot-reload errors in the same browser session were historical; a clean navigation and screen checks confirmed the corrected app renders.
- Browser: Desktop Home and Categories rendered; the Heritage filter showed only matching heritage places.
- Browser: Mulla Qirgiz Madrasah opened with the illustration warning, source link, unverified hours/admission, and an available map action. Console reported zero errors and zero warnings after the clean navigation.
- Browser: Profile opened the pocket phrasebook; all seven sample phrases rendered, and the copy button displayed “Uzbek phrase copied.”
- Browser: 390 × 844 mobile review showed the phrasebook card, horizontally scrollable category chips, and floating five-item navigation without page-width overflow. The mobile destination browser and festival feature also rendered with the illustration label.
- Browser: Visual review found an oversized mobile destination image; its responsive row was corrected. At 320 × 700, the document width stayed at 320px and the destination image row measured 150px; no horizontal page overflow was present.
- `http://127.0.0.1:5173/` was relaunched after the previous development server had stopped; it remains available for the handoff session.
- After the ARO rename, the browser title, mark, navigation, and 390 × 844 home screen rendered correctly. Existing demo state remained available under the retained legacy storage keys.
- The desktop left rail was replaced by a translucent top navigation; desktop home and the 390px mobile layout were reviewed after this change.
- Latest home pass: hero arrow changed the headline and loaded the matching architecture artwork (one active hero image); Home exposes its local place rows, guide/itinerary cards, and annual festival panel as the page is browsed. Festival and card images loaded successfully.
- At 320 × 780, the mobile header search/settings buttons no longer overlap; the document stayed at 320px wide. The hero image-origin label and location label have a measured 4px gap, and the category actions switch to a single column.
- Browser interaction: Explore places opened 11 destination cards and 10 category filters; mobile search for “Chust” returned Chust Craft Quarter. Clean reload showed zero browser console errors.
- Latest visual review: Home no longer contains the redundant `START WHERE YOU ARE` shortcut section and presents four full-image destination cards with readable overlays and clear actions. The 320 × 780 Categories view has no page-level horizontal overflow; its filters remain inside a horizontally scrollable row. Destination artwork loaded, and a clean Home reload reported zero console errors.
- Latest desktop Home capture includes the revealed editorial cards, city context, local guide, gentle-day plan, Axsikent feature, and seasonal event. The trip overview is an explicitly schematic, not-to-scale line joining the three selected stops.
- After rebalancing the lower Home grid, the city list plus full-width Axsikent card and the local guide/day-plan stack each measured 586px at 1440px. At 320px and 390px, document width matched the available layout width and all four Home card images loaded.
- The featured-story next/previous controls changed both the heading and image, then restored the first story. Hovering a destination card applied its 1.025 scale / 12px lift transition. Reduced-motion emulation clamped transitions to 0.01ms and changed scroll behavior to `auto`; normal motion was restored afterward.
- Follow-up visual pass increased destination-card descriptions to 12px and labels/actions for readability, elevated the featured card, and varied the two editorial valley crops. On a fresh Home load, all three lower sections measured opacity 1 rather than leaving transparent blank regions; desktop hero/section spacing was reduced.
- Latest screenshots: `.playwright-mcp/aro-cards-refresh-final.png`, `.playwright-mcp/aro-home-refresh-final.png`, and `.playwright-mcp/aro-home-mobile-320-refresh.png`.
- The final post-polish production build passed; a clean Home load reported zero console errors. The Vite development server is running at `http://127.0.0.1:5173/`.
- `npm run lint` completes without errors; one pre-existing React hook warning remains in `src/App.tsx` for omitted `matches` dependencies.
- Not fully exercised: detail/share/save persistence, guide prompt submission, event/crafts/nature filter edge cases, complete journeys across viewport sizes, and keyboard-only navigation. Keyboard Tab focus and its visible outline were checked on the category page.

## Known integration limits

The prototype has no backend, account service, real AI, live weather, booking inventory, payment provider, route engine, or emergency call integration. These remain explicit in user-facing surfaces.
