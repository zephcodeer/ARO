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

export type TravelPhrase = {
  id: string;
  category: string;
  english: string;
  uzbek: string;
  russian: string;
  isCustom?: boolean;
};

export type PhraseAction = {
  action: 'add' | 'update' | 'remove' | 'star' | 'unstar' | 'reset';
  matchText?: string;
  category?: string;
  english?: string;
  uzbek?: string;
  russian?: string;
  saved?: boolean;
};

export type PhraseChangeSummary = {
  action: PhraseAction['action'];
  uzbek: string;
  english?: string;
  category?: string;
};

export type ChatLine = {
  role: 'guide' | 'traveler';
  text: string;
  placeIds?: string[];
  phraseChanges?: PhraseChangeSummary[];
  isError?: boolean;
  retryPrompt?: string;
};

export type WalletCategory = 'Transport' | 'Dining' | 'Tickets' | 'Crafts' | 'Top-up';

export type WalletTransaction = {
  id: string;
  title: string;
  category: WalletCategory;
  dateLabel: string;
  amountUZS: number;
  type: 'expense' | 'fund';
};

export type WalletPass = {
  id: string;
  title: string;
  venue: string;
  dateLabel: string;
  code: string;
  kind: 'Attraction' | 'Transit' | 'Museum' | 'Stay';
};

export type TravelPace = 'calm' | 'crafts' | 'mountains' | 'balanced';

export const STORE = {
  // Keep the existing storage namespace so the ARO rebrand preserves local demo data.
  onboarding: 'qadam.onboarding.v1',
  onboardingSetup: 'qadam.onboarding.v2',
  travelPace: 'qadam.pace.v1',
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
  customPlaces: 'qadam.customPlaces.v1',
  phrases: 'qadam.phrases.v1',
  savedPhrases: 'qadam.savedPhrases.v1',
  profileName: 'qadam.profileName.v1',
  walletBudget: 'qadam.walletBudget.v1',
  walletDays: 'qadam.walletDays.v1',
  walletEntries: 'qadam.walletEntries.v1',
  walletTickets: 'qadam.walletTickets.v1',
  demoSeedLoaded: 'qadam.demoSeedLoaded.v1',
} as const;
