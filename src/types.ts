export type Tab = 'home' | 'map' | 'guide' | 'wallet' | 'profile';

export type Screen =
  | Tab
  | 'welcome'
  | 'detail'
  | 'search'
  | 'settings'
  | 'passport'
  | 'itinerary'
  | 'tickets'
  | 'notifications'
  | 'help'
  | 'language'
  | 'categories'
  | 'phrasebook';

export type ChatLine = {
  role: 'guide' | 'traveler';
  text: string;
  placeIds?: string[];
};

export const STORE = {
  // Keep the existing storage namespace so the ARO rebrand preserves local demo data.
  onboarding: 'qadam.onboarding.v1',
  tab: 'qadam.tab.v1',
  lang: 'qadam.language.v1',
  theme: 'qadam.theme.v1',
  saved: 'qadam.saved.v1',
  visited: 'qadam.visited.v1',
  itinerary: 'qadam.itinerary.v1',
  itineraryIds: 'qadam.itineraryIds.v1',
  privacy: 'qadam.privacy.v1',
  searches: 'qadam.searches.v1',
  chat: 'qadam.chat.v1',
  walletBudget: 'qadam.walletBudget.v1',
  walletDays: 'qadam.walletDays.v1',
  demoSeedLoaded: 'qadam.demoSeedLoaded.v1',
} as const;
