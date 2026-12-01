// The only tags an event is allowed to have.
// The key (English) is stored in the database. The app shows its own Danish label.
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

export type EventTag = (typeof EVENT_TAGS)[number];
