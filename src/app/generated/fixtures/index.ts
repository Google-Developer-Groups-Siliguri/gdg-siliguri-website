export const FIXTURES: Record<string, () => Promise<unknown>> = {
  'bundles/site': () => import('./site.json').then((m) => m.default),
  'bundles/events': () => import('./events.json').then((m) => m.default),
  'bundles/event-flutter-meetup-2026-12': () => import('./event-flutter-meetup-2026-12.json').then((m) => m.default),
  'bundles/event-devfest-2026': () => import('./event-devfest-2026.json').then((m) => m.default),
  'bundles/event-io-extended-2026': () => import('./event-io-extended-2026.json').then((m) => m.default),
  'bundles/event-devfest-2025': () => import('./event-devfest-2025.json').then((m) => m.default),
};
