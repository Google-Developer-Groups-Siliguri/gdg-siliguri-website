import type {
  EventBundle,
  EventCardDoc,
  EventDoc,
  EventsBundle,
  FaqDoc,
  ModuleDoc,
  NavEntryDoc,
  PartnerDoc,
  SessionDoc,
  SiteBundle,
  SiteInfo,
  SiteLinks,
  SpeakerDoc,
  SponsorDoc,
  TeamDoc,
  TestimonialDoc,
  TrackDoc,
} from '../services/bundle-types';
import { calendarLink, toEventInfo } from './event-info';
import { isEventMode } from './event-mode';
import { eventPath, eventTypeLabel, isFlagship } from './event-types';
import { toImage } from './image';
import {
  ModuleSources,
  showcasePath,
  toBlogPosts,
  toModuleViews,
  toPageLinks,
  toShowcaseCards,
} from './modules';
import {
  AppLinks,
  EventInfo,
  EventPageView,
  EventRow,
  EventSections,
  EventsView,
  FaqView,
  HomeView,
  PersonLink,
  PageLink,
  RecapStat,
  PartnerView,
  PastDevfestView,
  Recap,
  ScheduleItem,
  ShowcaseView,
  SiteSections,
  SiteView,
  SocialView,
  SpeakerCard,
  SponsorGroup,
  SponsorView,
  TeamMember,
  TeamRoleView,
  Testimonial,
  TrackChip,
  TrackColors,
} from './view-models';
import { DEFAULT_TIME_ZONE, titleMonth, zonedDay, zonedTime } from './zoned-date';

export const DEFAULT_JOIN_URL = 'https://gdg.community.dev/gdg-siliguri/';
export const DEFAULT_EMAIL = 'gdgsiliguri@gmail.com';

export const TRACK_COLORS: Record<string, TrackColors> = {
  AI: { bg: '#F8D8D8', fg: '#5C1A1A' },
  App: { bg: '#FFE7A5', fg: '#4A3500' },
  Cloud: { bg: '#C3ECF6', fg: '#063A46' },
  Web: { bg: '#CCF6C5', fg: '#123B0C' },
};

const NEUTRAL_TRACK: TrackColors = { bg: 'var(--srf-3)', fg: 'var(--on-srf)' };

export const SPEAKER_SHAPES: Record<string, string> = {
  AI: 'arch',
  App: 'cookie9',
  Cloud: 'clover4',
  Web: 'cookie6',
};
const DEFAULT_SPEAKER_SHAPE = 'cookie6';

export const SPONSOR_TIERS = [
  { tier: 'platinum', label: 'Platinum' },
  { tier: 'gold', label: 'Gold' },
  { tier: 'silver', label: 'Silver' },
  { tier: 'bronze', label: 'Bronze' },
  { tier: 'community', label: 'Community partners' },
  { tier: 'venue', label: 'Venue partner' },
  { tier: 'media', label: 'Media partners' },
];

const SOCIAL_NETWORKS: { key: keyof SiteLinks; name: string }[] = [
  { key: 'x', name: 'X' },
  { key: 'linkedin', name: 'LinkedIn' },
  { key: 'instagram', name: 'Instagram' },
  { key: 'facebook', name: 'Facebook' },
  { key: 'github', name: 'GitHub' },
  { key: 'youtube', name: 'YouTube' },
  { key: 'medium', name: 'Medium' },
  { key: 'website', name: 'Website' },
];

type PersonLinkKey = keyof NonNullable<TeamDoc['links']>;

const PERSON_LINKS: { key: PersonLinkKey; label: string }[] = [
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'x', label: 'X' },
  { key: 'github', label: 'GitHub' },
  { key: 'website', label: 'Website' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'medium', label: 'Medium' },
  { key: 'facebook', label: 'Facebook' },
];

const TALK_TYPES = new Set(['keynote', 'talk', 'workshop', 'panel', 'lightning']);
const MAPS_EMBED = /^https:\/\/www\.google\.com\/maps\/embed\?/;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const ALL_SITE_SECTIONS: SiteSections = {
  team: true,
  events: true,
  testimonials: true,
  faqs: true,
  blogs: true,
  showcase: false,
  pastEvents: true,
};

export function splitName(name: string): { first: string; last: string } {
  const [first = '', ...rest] = name.trim().split(/\s+/);
  return { first, last: rest.join(' ') };
}

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word[0].toUpperCase()).join('');
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function compactTime(time: string): string {
  return time.replace(/^0/, '').replace(':00', '');
}

export function safeMapsEmbedUrl(url: string | undefined): string | null {
  const trimmed = url?.trim() ?? '';
  return MAPS_EMBED.test(trimmed) && !/["'<>\s]/.test(trimmed) ? trimmed : null;
}


export function splitEventRows(
  rows: EventRow[],
  now: number
): { upcoming: EventRow[]; earlier: EventRow[] } {
  return {
    upcoming: rows.filter((e) => e.at >= now).sort((a, b) => a.startsAt - b.startsAt),
    earlier: rows.filter((e) => e.at < now).sort((a, b) => b.startsAt - a.startsAt),
  };
}

export function toSiteSections(sections: Partial<SiteSections> | undefined): SiteSections {
  return { ...ALL_SITE_SECTIONS, ...sections };
}

export function toSocials(links: SiteLinks | undefined): SocialView[] {
  return SOCIAL_NETWORKS.flatMap(({ key, name }) => {
    const url = links?.[key]?.trim();
    return url && /^https:\/\//.test(url)
      ? [{ name, url, icon: `assets/icons/social/${key}.svg` }]
      : [];
  });
}

export function toEventLinks(nav: NavEntryDoc[] = []): PageLink[] {
  return nav
    .filter((entry) => /^\/events\/[a-z0-9-]+$/.test(entry.path))
    .map((entry) => ({ path: entry.path, label: entry.label }));
}

export function toSiteView(
  site: SiteInfo | undefined,
  nav: NavEntryDoc[] = [],
  modules: ModuleDoc[] = []
): SiteView {
  return {
    name: site?.name || 'GDG Siliguri',
    tagline: site?.tagline ?? '',
    description: site?.description ?? '',
    joinUrl: site?.joinUrl || DEFAULT_JOIN_URL,
    email: site?.email || DEFAULT_EMAIL,
    socials: toSocials(site?.links),
    sections: toSiteSections(site?.sections),
    eventLinks: toEventLinks(nav),
    pages: toPageLinks(site, modules),
    appLinks: toAppLinks(site?.appLinks),
  };
}

function httpsOnly(url: string | undefined): string | undefined {
  const trimmed = url?.trim();
  return trimmed && /^https:\/\//.test(trimmed) ? trimmed : undefined;
}

export function toAppLinks(links: SiteInfo['appLinks']): AppLinks {
  const android = httpsOnly(links?.android);
  const ios = httpsOnly(links?.ios);
  return { ...(android ? { android } : {}), ...(ios ? { ios } : {}) };
}

export function trackChip(tracks: TrackDoc[] | undefined, trackId: string | undefined): TrackChip | null {
  const track = trackId ? tracks?.find((t) => t.id === trackId) : undefined;
  if (!track) {
    return null;
  }
  const label = track.label || track.id;
  return { label, ...trackColors(label, track.color) };
}

function trackColors(label: string, color: string | undefined): TrackColors {
  const known = TRACK_COLORS[label];
  if (known) {
    return known;
  }
  if (color && HEX_COLOR.test(color)) {
    return {
      bg: `color-mix(in srgb, ${color} 22%, #fff)`,
      fg: `color-mix(in srgb, ${color} 45%, #000)`,
    };
  }
  return NEUTRAL_TRACK;
}

function sessionClock(session: SessionDoc, timeZone: string): ReturnType<typeof zonedTime> | null {
  const at = Date.parse(session.startAt);
  return Number.isNaN(at) ? null : zonedTime(at, timeZone);
}

function minutesBetween(startAt: string, endAt: string): number {
  const mins = Math.round((Date.parse(endAt) - Date.parse(startAt)) / 60000);
  return Number.isFinite(mins) && mins > 0 ? mins : 0;
}

export interface SessionContext {
  eventName: string;
  venue: string;
}

export function toScheduleItems(
  sessions: SessionDoc[],
  tracks: TrackDoc[],
  timeZone: string,
  context: SessionContext = { eventName: '', venue: '' }
): ScheduleItem[] {
  return sessions.map((s) => {
    const startsAt = Date.parse(s.startAt);
    const endsAt = Date.parse(s.endAt);
    const timed = !Number.isNaN(startsAt) && !Number.isNaN(endsAt) && endsAt > startsAt;
    const clock = sessionClock(s, timeZone);
    const speakers = (s.speakers ?? []).map((p) => ({
      name: p.name,
      photo: p.photo?.url ? toImage(p.photo, p.name) : null,
    }));
    const mins = minutesBetween(s.startAt, s.endAt);
    return {
      time: clock?.clock ?? '',
      meridiem: clock?.meridiem ?? '',
      start: clock ? `${clock.clock} ${clock.meridiem}` : '',
      mins: mins ? `${mins} min` : '',
      title: s.title,
      speaker: speakers.map((p) => p.name).join(', '),
      speakers,
      track: trackChip(tracks, s.trackId),
      isTalk: speakers.length > 0 || TALK_TYPES.has(s.type),
      startsAt: timed ? startsAt : 0,
      endsAt: timed ? endsAt : 0,
      calendarUrl: timed
        ? calendarLink(
            s.title,
            startsAt,
            endsAt,
            [s.room, context.venue].filter(Boolean).join(', '),
            [context.eventName, speakers.map((p) => p.name).join(', ')].filter(Boolean).join(' · ')
          )
        : '',
    };
  });
}

export function toSpeakerCards(
  speakers: SpeakerDoc[],
  sessions: SessionDoc[],
  tracks: TrackDoc[],
  timeZone: string
): SpeakerCard[] {
  const sessionsById = new Map(sessions.map((s) => [s.id, s]));
  return speakers.map((p) => {
    const chip = trackChip(tracks, p.trackId);
    const talk = (p.sessionIds ?? []).map((id) => sessionsById.get(id)).find(Boolean);
    const clock = talk ? sessionClock(talk, timeZone) : null;
    return {
      name: p.name,
      ...splitName(p.name),
      initials: initialsOf(p.name),
      desc: p.headline ?? '',
      photo: toImage(p.photo, p.name),
      track: chip?.label ?? '',
      colors: chip ? { bg: chip.bg, fg: chip.fg } : TRACK_COLORS['Web'],
      shape: (chip && SPEAKER_SHAPES[chip.label]) || DEFAULT_SPEAKER_SHAPE,
      talk: talk?.title ?? '',
      time: clock ? `${clock.clock} ${clock.meridiem}` : '',
      links: toPersonLinks(p.links),
    };
  });
}

function toTeamRole(role: string): TeamRoleView {
  return role === 'organizer' || role === 'volunteer' ? role : 'other';
}

export function toPersonLinks(links: TeamDoc['links'] | SpeakerDoc['links']): PersonLink[] {
  return PERSON_LINKS.flatMap(({ key, label }) => {
    const url = links?.[key]?.trim();
    return url && /^https:\/\//.test(url)
      ? [{ key, label, url, icon: `assets/icons/social/${key}.svg` }]
      : [];
  });
}

export function toTeamMember(m: TeamDoc): TeamMember {
  return {
    name: m.name,
    ...splitName(m.name),
    desc: m.headline ?? '',
    photo: toImage(m.photo, m.name),
    links: toPersonLinks(m.links),
    role: toTeamRole(m.role),
  };
}

export function toTeam(site: SiteBundle): TeamMember[] {
  return site.site.sections.team ? site.team.filter((m) => m.active !== false).map(toTeamMember) : [];
}

export function toTestimonials(testimonials: TestimonialDoc[]): Testimonial[] {
  return testimonials.map((t) => ({
    name: t.name,
    event: t.eventLabel ?? '',
    title: t.title,
    text: t.body,
  }));
}

export function toFaqs(faqs: FaqDoc[]): FaqView[] {
  return faqs.map(({ question, answer }) => ({ question, answer }));
}

export function toSponsor(s: SponsorDoc, tierLabel: string): SponsorView {
  const url = s.url ?? '';
  return {
    name: s.name,
    logo: toImage(s.logo, s.name),
    url,
    host: url ? hostOf(url) : '',
    tier: s.tier,
    tierLabel,
  };
}

export function toSponsorGroups(sponsors: SponsorDoc[]): SponsorGroup[] {
  return SPONSOR_TIERS.map(({ tier, label }) => ({
    tier,
    label,
    sponsors: sponsors.filter((s) => s.tier === tier).map((s) => toSponsor(s, label)),
  })).filter((group) => group.sponsors.length);
}

export function toPartners(partners: PartnerDoc[]): PartnerView[] {
  return partners.map((p) => ({ name: p.name, logo: toImage(p.logo, p.name), url: p.url ?? '' }));
}

export function toEventRow(e: EventCardDoc): EventRow | null {
  const start = Date.parse(e.startAt);
  const at = Date.parse(e.endAt ?? e.startAt);
  if (Number.isNaN(start) || Number.isNaN(at)) {
    return null;
  }
  return {
    id: e.id,
    type: e.type,
    typeLabel: eventTypeLabel(e.type),
    path: eventPath(e.id),
    ...zonedDay(start, e.timeZone),
    title: e.title,
    where: e.online ? 'Online' : (e.venue?.name ?? e.tagline ?? ''),
    tag: eventTypeLabel(e.type),
    url: e.registration?.url ?? '',
    startsAt: start,
    at,
    closesAt: Date.parse(e.registration?.closesAt ?? ''),
    cover: e.thumbnail?.url ?? e.banner?.url ?? '',
    flagship: isFlagship(e.type),
  };
}

export function toEventRows(events: EventCardDoc[]): EventRow[] {
  return events.map(toEventRow).filter((row): row is EventRow => row !== null);
}

export function isRegistrationOpen(row: EventRow, now: number): boolean {
  return !!row.url && row.at >= now && (Number.isNaN(row.closesAt) || now < row.closesAt);
}

export function toPastDevfests(events: EventCardDoc[], now: number, shown: boolean): PastDevfestView[] {
  if (!shown) {
    return [];
  }
  return toEventRows(events.filter((e) => e.type === 'devfest'))
    .filter((row) => row.at < now)
    .sort((a, b) => b.startsAt - a.startsAt)
    .map((row) => {
      const card = events.find((e) => e.id === row.id);
      return { year: row.year, highlight: card?.highlight ?? card?.venue?.name ?? '', link: row.path };
    });
}

export function toRecap(event: EventDoc, sessions: SessionDoc[]): Recap {
  const zone = event.timeZone || DEFAULT_TIME_ZONE;
  const startsAt = Date.parse(event.startAt);
  const { day, mon, year } = Number.isNaN(startsAt)
    ? { day: '', mon: '', year: '' }
    : zonedDay(startsAt, zone);
  const first = sessions[0];
  const last = sessions[sessions.length - 1];
  const startOf = (s: SessionDoc | undefined) => {
    const clock = s ? sessionClock(s, zone) : null;
    return clock ? compactTime(`${clock.clock} ${clock.meridiem}`) : '';
  };
  return {
    year,
    dateLabel: day ? `${Number(day)} ${titleMonth(mon)}` : '',
    venue: event.venue?.name?.trim() ?? '',
    firstStart: startOf(first),
    firstTitle: first?.title.toLowerCase() ?? '',
    lastStart: startOf(last),
    lastTitle: last?.title.toLowerCase() ?? '',
  };
}

function moduleSources(site: SiteBundle, showcase = site.showcaseFeatured): ModuleSources {
  return { showcase, blogs: site.blogs };
}

export function siteViewOf(site: SiteBundle): SiteView {
  return toSiteView(site.site, site.nav, site.modules);
}

export function toHomeView(site: SiteBundle, now: number): HomeView {
  const config = site.site;
  const featured = site.featured;
  const sections = toEventSections(featured?.event.sections);
  return {
    site: siteViewOf(site),
    event: toEventInfo(featured?.event, now),
    eventMode: isEventMode(config, featured?.event, now),
    faqs: config.sections.faqs ? toFaqs(site.faqs) : [],
    testimonials: config.sections.testimonials ? toTestimonials(site.testimonials) : [],
    sponsors: sections.sponsors ? toSponsorGroups(featured?.sponsors ?? []) : [],
    partners: sections.partners ? toPartners(featured?.partners ?? []) : [],
    events: config.sections.events
      ? toEventRows(site.events.filter((event) => event.id !== featured?.event.id))
      : [],
    modules: toModuleViews(site.modules, moduleSources(site), 'homeSection'),
    showcase: toShowcaseCards(site.showcaseFeatured),
    showcasePath: showcasePath(config, site.modules),
    blogs: config.sections.blogs ? toBlogPosts(site.blogs.slice(0, 3)) : [],
    pastDevfests: toPastDevfests(site.events, now, config.sections.pastEvents),
  };
}

export function toEventsView(site: SiteBundle, events: EventsBundle, now: number): EventsView {
  const shown = site.site.sections;
  const rows = toEventRows(events.items);
  return {
    site: siteViewOf(site),
    events: shown.pastEvents ? rows : rows.filter((row) => row.at >= now),
    showPast: shown.pastEvents,
  };
}

export function toEventSections(sections: Partial<EventSections> | undefined): EventSections {
  return {
    schedule: false,
    speakers: false,
    sponsors: false,
    partners: false,
    faqs: false,
    perks: false,
    notes: false,
    registration: false,
    ...sections,
  };
}

function toRecapStats(recap: EventDoc['recap']): RecapStat[] {
  return [
    { value: recap?.attendees, label: 'attendees' },
    { value: recap?.sessions, label: 'sessions' },
  ]
    .filter((stat) => typeof stat.value === 'number' && stat.value > 0)
    .map((stat) => ({ value: (stat.value as number).toLocaleString('en-IN'), label: stat.label }));
}

function toRecapLinks(recap: EventDoc['recap']): PageLink[] {
  return [
    { path: recap?.photosUrl ?? '', label: 'Photos' },
    { path: recap?.videoUrl ?? '', label: 'Videos' },
  ].filter((link) => /^https:\/\//.test(link.path));
}

export function toEventPageView(site: SiteBundle, bundle: EventBundle, now: number): EventPageView {
  const event = bundle.event;
  const sections = toEventSections(event.sections);
  const zone = event.timeZone || DEFAULT_TIME_ZONE;
  const sessions = sections.schedule ? bundle.sessions : [];
  const speakers = sections.speakers ? bundle.speakers : [];
  const venue = event.venue?.name?.trim() ?? '';
  return {
    site: siteViewOf(site),
    event: toEventInfo(event, now),
    sections,
    schedule: toScheduleItems(sessions, event.tracks, zone, { eventName: event.title, venue }),
    speakers: toSpeakerCards(speakers, bundle.sessions, event.tracks, zone),
    sponsors: sections.sponsors ? toSponsorGroups(bundle.sponsors) : [],
    partners: sections.partners ? toPartners(bundle.partners) : [],
    faqs: sections.faqs ? toFaqs(bundle.faqs) : [],
    perks: sections.perks ? (event.perks ?? []) : [],
    notes: sections.notes ? (event.notes ?? []) : [],
    recap: toRecap(event, sessions),
    venueEmbedUrl: safeMapsEmbedUrl(event.venue?.embedUrl),
    pending: {
      schedule: sections.schedule && !sessions.length,
      speakers: sections.speakers && !speakers.length,
    },
    isFeatured: event.id === site.site.featuredEventId,
    highlight: event.highlight ?? '',
    recapStats: toRecapStats(event.recap),
    recapLinks: toRecapLinks(event.recap),
    modules: toModuleViews(
      bundle.modules,
      { showcase: bundle.showcase, blogs: site.blogs },
      'eventSection',
      event.id
    ),
  };
}

export function toShowcaseItems(bundle: EventBundle): ShowcaseView['items'] {
  return toShowcaseCards(bundle.showcase);
}

export function latestDevfest(events: EventCardDoc[]): EventCardDoc | undefined {
  return [...events]
    .filter((event) => event.type === 'devfest')
    .sort((a, b) => Date.parse(b.startAt) - Date.parse(a.startAt))[0];
}

export function devfestYears(events: EventCardDoc[]): number[] {
  return events
    .filter((event) => event.type === 'devfest')
    .map((event) => Number(zonedDay(Date.parse(event.startAt), event.timeZone).year))
    .sort((a, b) => b - a);
}
