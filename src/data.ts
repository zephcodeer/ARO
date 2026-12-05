import baburParkArt from './assets/images/namangan_babur_park_art_1796405060935.jpg';
import heritageBrickArt from './assets/images/namangan_heritage_brick_art_1796405060329.jpg';
import chustCraftArt from './assets/images/chust_craft_atelier_art_1796405061543.jpg';
import chodakVillageArt from './assets/images/chodak_mountain_village_art_1796405062578.jpg';

export type Place = {
  id: string;
  name: string;
  kind: string;
  short: string;
  description: string;
  coordinates: [number, number] | null;
  sourceLabel: string;
  sourceUrl: string;
  image?: string;
  imageKind?: 'photograph' | 'illustration';
  imagePosition?: string;
  isCustom?: boolean;
};

// Local guide notes are intentionally narrow. Hours, admission, reviews and
// Precise directions stay unavailable until a verified provider is connected.
export const places: Place[] = [
  {
    id: "babur-park",
    name: "Babur Park",
    kind: "Park · Namangan",
    short: "A leafy place to slow down in the city.",
    description:
      "Uzbekistan Travel places Babur Amusement Park in central Namangan, with the Namangani Mausoleum, National Library and Museum of Local Lore across the road. Check local notices for current access and opening information.",
    coordinates: [40.9967872, 71.6717447],
    sourceLabel: "Uzbekistan Travel · 12 reasons to visit Uzbekistan",
    sourceUrl:
      "https://uzbekistan.travel/storage/app/media/Otabek/Jurnallar/12%20sabab/12_%D1%81%D0%B0%D0%B1%D0%B0%D0%B1.pdf",
    image: baburParkArt,
    imageKind: 'illustration',
  },
  {
    id: "namangani-mausoleum",
    name: "Namangani Mausoleum",
    kind: "Heritage · Namangan",
    short: "A heritage stop across from Babur Park.",
    description:
      "The national tourism overview identifies the Namangani Mausoleum as part of the central Namangan cluster opposite Babur Park. Opening hours and visitor access are not verified in this preview.",
    coordinates: [40.9969678, 71.6680819],
    sourceLabel: "Uzbekistan Travel · 12 reasons to visit Uzbekistan",
    sourceUrl:
      "https://uzbekistan.travel/storage/app/media/Otabek/Jurnallar/12%20sabab/12_%D1%81%D0%B0%D0%B1%D0%B0%D0%B1.pdf",
    image: heritageBrickArt,
    imageKind: 'illustration',
  },
  {
    id: "local-lore-museum",
    name: "Museum of Local Lore",
    kind: "Museum · Namangan",
    short: "A local history stop near Babur Park.",
    description:
      "Uzbekistan Travel lists the Museum of Local Lore across the road from Babur Park in central Namangan. Current hours, ticket prices and accessibility details are unavailable here.",
    coordinates: null,
    sourceLabel: "Uzbekistan Travel · 12 reasons to visit Uzbekistan",
    sourceUrl:
      "https://uzbekistan.travel/storage/app/media/Otabek/Jurnallar/12%20sabab/12_%D1%81%D0%B0%D0%B1%D0%B0%D0%B1.pdf",
    imagePosition: "20% 45%",
  },
  {
    id: "axsikent",
    name: "Axsikent",
    kind: "Archaeological site · Namangan Region",
    short: "A slower day trip beyond the city.",
    description:
      "Axsikent is an archaeological site in Namangan Region. This guide preview keeps the entry high level: confirm access, transport, opening details and local conditions before travelling.",
    coordinates: [40.8867156, 71.4523497],
    sourceLabel: "Wikimedia Commons · Ahsikent.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Ahsikent.jpg",
    image: "/assets/photography/axsikent-landscape.jpg",
    imageKind: 'photograph',
    imagePosition: "center 10%",
  },
  {
    id: "ibrat-memorial",
    name: "Ibrat Memorial Complex",
    kind: "Culture · Namangan Region",
    short: "A cultural place to add to a regional itinerary.",
    description:
      "The Uzbekistan tourism ministry lists the Ibrat memorial in To‘raqo‘rg‘on district. Details such as hours, admission and transport are not verified in this preview.",
    coordinates: null,
    sourceLabel: "Uzbekistan Travel · museum guide",
    sourceUrl:
      "https://uzbekistan.travel/storage/app/media/Otabek/Xotira%20muzeyi%20flayer%20broshura/Flayer/Flayer-Hotira%20Maydoni%20UZB.pdf",
    imagePosition: "82% 48%",
  },
  {
    id: "mulla-qirgiz-madrasah",
    name: "Mulla Qirgiz Madrasah",
    kind: "Heritage · Namangan",
    short: "A historic madrasah listed among Namangan’s notable sights.",
    description:
      "Uzbekistan Travel lists the Mulla Qirgiz Madrasah among Namangan’s top attractions. The image here is illustrative artwork, not a photograph of the building. Visitor access, current hours and admission are not verified in this preview.",
    // OpenStreetMap way pin for the madrasah; the heritage inventory's
    // nearby point overlaps a separate Khoja Amin entry.
    coordinates: [41.00258, 71.68113],
    sourceLabel: "Uzbekistan Travel · Namangan attractions",
    sourceUrl: "https://uzbekistan.travel/en/i/namangan-en/",
    image: "/assets/sayohat/namangan-architecture-illustration.jpg",
    imageKind: 'illustration',
  },
  {
    id: "afsonalar-vodiysi",
    name: "Afsonalar Vodiysi",
    kind: "Family attraction · Namangan",
    short: "A themed park and recreation complex in Namangan.",
    description:
      "Uzbekistan Travel describes Afsonalar Vodiysi as a large themed park with recreation, cultural and family attractions. Facilities and schedules can change; current opening, access and admission details are not verified here. The image is illustrative artwork, not a photograph of the park.",
    coordinates: null,
    sourceLabel: "Uzbekistan Travel · Afsonalar Vodiysi park",
    sourceUrl: "https://uzbekistan.travel/uz/o/afsonalar-vodiysi-bogi/",
    image: "/assets/sayohat/flower-park-illustration.jpg",
    imageKind: 'illustration',
  },
  {
    id: "khoja-amin-mausoleum",
    name: "Khoja Amin Mausoleum",
    kind: "Heritage · Namangan",
    short: "A historic mausoleum highlighted in Namangan’s tourism guide.",
    description:
      "Uzbekistan Travel features the Khoja Amin Mausoleum among Namangan’s historic attractions. Opening hours, visitor access and admission are not verified in this preview.",
    coordinates: [41.00470655, 71.67837984],
    sourceLabel: "Uzbekistan Travel · Khoja Amin Mausoleum",
    sourceUrl: "https://uzbekistan.travel/en/o/mausoleum-of-khoja-amin/",
    image: heritageBrickArt,
    imageKind: 'illustration',
    imagePosition: "center 22%",
  },
  {
    id: "mavlon-buva-mausoleum",
    name: "Mavlon-Buva Mausoleum",
    kind: "Heritage · Namangan",
    short: "An 1806 mausoleum associated with Namangan poet Mavlon-buva.",
    description:
      "Uzbekistan Travel dates the Mavlon-buva complex to 1806 and describes its painted interior and ganch carvings. Opening hours, visitor access and admission are not verified in this preview.",
    coordinates: null,
    sourceLabel: "Uzbekistan Travel · Mavlon-Buva mausoleum",
    sourceUrl: "https://uzbekistan.travel/en/o/mavlon-buva-mausoleum/",
    imagePosition: "50% 62%",
  },
  {
    id: "chust-craft-quarter",
    name: "Chust Craft Quarter",
    kind: "Crafts · Chust",
    short: "Explore the town known for hand-forged knives and embroidered doppi skullcaps.",
    description:
      "Uzbekistan Travel describes Chust as a center of traditional knife-making and skullcap craftsmanship. Workshops have their own schedules; confirm visitor access locally. No individual craft workshop is pinned in this preview.",
    coordinates: null,
    sourceLabel: "Uzbekistan Travel · Chust handicrafts",
    sourceUrl: "https://app.uzbekistan.travel/en/o/the-city-of-chust-a-center-of-handicrafts/",
    image: chustCraftArt,
    imageKind: 'illustration',
  },
  {
    id: "chodak-village",
    name: "Chodak Tourist Village",
    kind: "Nature · Namangan Region",
    short: "A mountain village in Pop District recognized for tourism.",
    description:
      "Uzbekistan Travel reported Chodak’s designation as a tourist village in 2024. The village and surrounding activities are spread out; this pin marks the mapped settlement, not a trailhead or visitor facility. Check local conditions before travelling.",
    coordinates: [40.93617, 70.77516],
    sourceLabel: "Uzbekistan Travel · Chodak tourist village",
    sourceUrl: "https://uzbekistan.travel/ru/o/derevne-chodak-prisvoen-status-turisticheskoj-derevni/",
    image: chodakVillageArt,
    imageKind: 'illustration',
  },
];

export const dayPlan = ["babur-park", "namangani-mausoleum", "local-lore-museum"];

export const seasonalFestival = {
  title: "Namangan International Flower Festival",
  label: "ANNUAL SPRING EVENT",
  status: "Next edition dates: check the official calendar",
  description:
    "Namangan’s annual flower festival pairs floral displays with cultural events. Dates and programmes vary by edition.",
  sourceLabel: "Namangan Tourism · Festival calendar",
  sourceUrl: "https://namangan-tourism.uz/uz/festivals",
};

export const travelPhrases = [
  { id: "phrase-greeting-hello", category: "Greetings", english: "Hello / Peace be upon you", uzbek: "Assalomu alaykum", russian: "Здравствуйте" },
  { id: "phrase-greeting-thanks", category: "Greetings", english: "Thank you very much", uzbek: "Katta rahmat", russian: "Большое спасибо" },
  { id: "phrase-dining-delicious", category: "Dining", english: "Very delicious!", uzbek: "Juda mazali!", russian: "Очень вкусно!" },
  { id: "phrase-dining-tea", category: "Dining", english: "Green tea, please", uzbek: "Ko‘k choy bering, iltimos", russian: "Зелёный чай, пожалуйста" },
  { id: "phrase-directions-station", category: "Directions", english: "Where is the nearest station?", uzbek: "Eng yaqin bekat qayerda?", russian: "Где ближайшая станция?" },
  { id: "phrase-shopping-cost", category: "Shopping", english: "How much does this cost?", uzbek: "Bu qancha turadi?", russian: "Сколько это стоит?" },
  { id: "phrase-help-please", category: "Help", english: "I need help, please", uzbek: "Menga yordam kerak, iltimos", russian: "Мне нужна помощь, пожалуйста" },
];

// Clearly labeled local sample profile for first-run demos. The budget is an
// editable example amount, not a claim about actual Namangan travel costs.
export const demoSeed = {
  savedPlaceIds: ["namangani-mausoleum", "axsikent"],
  visitedPlaceIds: ["babur-park"],
  itineraryPlaceIds: dayPlan,
  budgetUZS: "1200000",
  tripDays: "3",
  walletEntries: [
    {
      id: "tx-lunch",
      title: "Chorsu Choyxona Lunch",
      category: "Dining" as const,
      dateLabel: "Today",
      amountUZS: 68000,
      type: "expense" as const,
    },
    {
      id: "tx-taxi",
      title: "Central Taxi to Babur Park",
      category: "Transport" as const,
      dateLabel: "Today",
      amountUZS: 24000,
      type: "expense" as const,
    },
    {
      id: "tx-museum",
      title: "Museum of Local Lore Pass",
      category: "Tickets" as const,
      dateLabel: "Yesterday",
      amountUZS: 30000,
      type: "expense" as const,
    },
    {
      id: "tx-chust",
      title: "Chust Craft Souvenir",
      category: "Crafts" as const,
      dateLabel: "May 28",
      amountUZS: 95000,
      type: "expense" as const,
    },
  ],
  chat: [
    {
      role: "guide" as const,
      text: "Assalomu alaykum! I’m Yo‘lboshchi, your Namangan & Fergana Valley AI guide. Ask me for places to visit, new destinations to add to your guide, or phrases to add and manage in your Pocket Phrasebook.",
    },
    { role: "traveler" as const, text: "Show me a calm day in the city." },
    {
      role: "guide" as const,
      text: "Start with Babur Park, then visit the nearby Namangani Mausoleum and Museum of Local Lore across the road in central Namangan. Check local notices for current hours and set your own pace.",
      placeIds: dayPlan,
    },
  ],
};

export const languages = [
  { id: "en", label: "English", native: "English" },
  { id: "uz", label: "Uzbek", native: "O‘zbekcha" },
  { id: "ru", label: "Russian", native: "Русский" },
  { id: "tr", label: "Turkish", native: "Türkçe" },
  { id: "ar", label: "Arabic", native: "العربية" },
  { id: "zh", label: "Chinese", native: "中文" },
  { id: "ko", label: "Korean", native: "한국어" },
];

export type SupportedCopy = "en" | "uz" | "ru";
export type CopyEntry = {
  explore: string; map: string; guide: string; wallet: string; profile: string;
  local: string; homeTitle: string; homeText: string; places: string; nearby: string;
  plan: string; saved: string;
};

export const copy: Record<SupportedCopy, CopyEntry> = {
  en: {
    explore: "Explore", map: "Map", guide: "Guide", wallet: "Wallet", profile: "Profile",
    local: "A local guide to Namangan", homeTitle: "Find your own pace in the valley.",
    homeText: "Start with a place, a story, or a slow afternoon.", places: "Places worth a pause",
    nearby: "Around the city centre", plan: "A gentle city day", saved: "Saved places",
  },
  uz: {
    explore: "Kashf etish", map: "Xarita", guide: "Yo‘lboshchi", wallet: "Hamyon", profile: "Profil",
    local: "Namangan bo‘yicha mahalliy yo‘lboshchi", homeTitle: "Vodiyda o‘z sur’atingizni toping.",
    homeText: "Bir maskan, bir hikoya yoki sokin kunni tanlang.", places: "Tashrifga arziydigan joylar",
    nearby: "Shahar markazida", plan: "Shahardagi sokin kun", saved: "Saqlangan joylar",
  },
  ru: {
    explore: "Обзор", map: "Карта", guide: "Гид", wallet: "Кошелёк", profile: "Профиль",
    local: "Путеводитель по Намангану", homeTitle: "Найдите свой ритм в долине.",
    homeText: "Выберите место, историю или спокойный день.", places: "Места для неспешной прогулки",
    nearby: "В центре города", plan: "Спокойный день в городе", saved: "Сохранённые места",
  },
};
