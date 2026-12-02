// The only tags an event is allowed to have.
// The key (English) is stored in the database. The app shows its own Danish label.
// "as const" gør listen readonly og lader TypeScript kende de præcise strenge.
export const EVENT_TAGS = [
  'sport',
  'nightlife',
  'music',
  'food',
  'culture',
  'games',
  'outdoor',
  'social',
] as const;

// Typen bliver unionen 'sport' | 'nightlife' | ... ud fra listen ovenfor
export type EventTag = (typeof EVENT_TAGS)[number];
