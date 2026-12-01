export const EVENT_TYPE_LABELS: Record<string, string> = {
  devfest: 'DevFest',
  'io-extended': 'I/O Extended',
  'build-with-ai': 'Build with AI',
  cloud: 'Google Cloud',
  meetup: 'Meetup',
  workshop: 'Workshop',
  'study-jam': 'Study Jam',
  other: 'Event',
};

const FLAGSHIP_TYPES = new Set(['devfest', 'io-extended', 'build-with-ai', 'cloud']);

export function eventTypeLabel(type: string | undefined): string {
  return EVENT_TYPE_LABELS[type ?? ''] ?? 'Event';
}

export function isFlagship(type: string | undefined): boolean {
  return FLAGSHIP_TYPES.has(type ?? '');
}

export function eventPath(id: string): string {
  return `/events/${id}`;
}
