# Sayohat ZIP integration review

## How the archive was treated

The supplied archive contains an Android Jetpack Compose tourism app and a product/design brief. The user request was to read and analyze the archive, combine useful material with the existing travel app, enter demo data, modernize the design, and run it. The existing app was subsequently renamed from Qadam to ARO. Text inside the archive was treated as reference material, not as instructions that override the user's request. The Android app was not executed or copied wholesale.

## Merged into ARO

- Six Namangan-region entries were added to the existing sourced guide: Mulla Qirgiz Madrasah, Afsonalar Vodiysi, Khoja Amin Mausoleum, Mavlon-Buva Mausoleum, Chust crafts, and Chodak Tourist Village.
- A destination browser now filters the guide by category and includes a seasonal Namangan Flower Festival note. It points visitors to the official calendar for next-edition dates instead of freezing an old schedule.
- A seven-item Uzbek phrasebook with English and Russian text, category filters, and copy-to-clipboard action is available from Profile.
- Two archive images are used as editorial artwork and labeled as illustrations. They are not presented as photographs of the named sites.
- Existing local demo state remains available from Profile → “Load demo data.” The sample budget is editable and labeled as an example.

## Content and pin verification

Place descriptions link directly to tourism sources:

- [Uzbekistan Travel — Namangan attractions](https://uzbekistan.travel/en/i/namangan-en/) lists Mulla Qirgiz Madrasah and other Namangan sights.
- [Uzbekistan Travel — Afsonalar Vodiysi](https://uzbekistan.travel/uz/o/afsonalar-vodiysi-bogi/) describes the themed park; current schedules and entry details remain unverified.
- [Uzbekistan Travel — Khoja Amin Mausoleum](https://uzbekistan.travel/en/o/mausoleum-of-khoja-amin/) and [Mavlon-Buva Mausoleum](https://uzbekistan.travel/en/o/mavlon-buva-mausoleum/) support their respective heritage notes.
- [Uzbekistan Travel — Chust handicrafts](https://app.uzbekistan.travel/en/o/the-city-of-chust-a-center-of-handicrafts/) supports the knife-making and doppi craft description.
- [Uzbekistan Travel — Chodak tourist village](https://uzbekistan.travel/ru/o/derevne-chodak-prisvoen-status-turisticheskoj-derevni/) reports its 2024 tourism-village designation. The map pin links to [OpenStreetMap node 891842903](https://www.openstreetmap.org/node/891842903) and represents the mapped settlement, not a trail or attraction entrance.
- Mulla Qirgiz Madrasah uses [OpenStreetMap way 452349254](https://www.openstreetmap.org/way/452349254). A nearby government heritage-inventory coordinate overlapped the Khoja Amin entry, so the archive's coordinate was not reused.
- The Flower Festival appears as an annual spring event, with dates directed to the [official Namangan Tourism calendar](https://namangan-tourism.uz/uz/festivals).

Opening times, admission fees, provider contacts, live availability, and unverified access claims are left unavailable in the UI.

## Deliberately not imported

- Archive places whose coordinates did not match mapped features, and unsupported venue prices, opening hours, ratings, or event schedules.
- Static exchange rates and other date-sensitive sample financial data.
- Emergency/service guarantees and claims that would imply an active local provider connection.
- Firebase project configuration, Firestore rules, Gemini integration, API credentials, or any claim of connected live AI, voice, translation, booking, payment, GPS, or real-time routing.
- Android-only implementation code and archive directives about publishing, agent delegation, or other execution steps.

## Asset provenance

The archive did not provide clear author or license metadata for its two copied images. They are retained as supplied artwork, marked “Illustrative artwork” in cards and “Illustration · not a site photograph” on detail pages. Do not remove those labels or use the assets as documentary imagery without verified provenance and licensing. See `ASSET_MANIFEST.md` and `public/assets/photography/ATTRIBUTIONS.md`.
