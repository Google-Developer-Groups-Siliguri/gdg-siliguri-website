import devfest2025Fixture from '../generated/fixtures/event-devfest-2025.json';
import devfest2026Fixture from '../generated/fixtures/event-devfest-2026.json';
import meetupFixture from '../generated/fixtures/event-flutter-meetup-2026-12.json';
import ioFixture from '../generated/fixtures/event-io-extended-2026.json';
import eventsFixture from '../generated/fixtures/events.json';
import siteFixture from '../generated/fixtures/site.json';
import type {
  EventBundle,
  EventCardDoc,
  EventsBundle,
  SessionDoc,
  SiteBundle,
  SpeakerDoc,
  TeamDoc,
  TrackDoc,
} from '../services/bundle-types';
import { exampleBundle } from '../services/firestore-rest.testing';
import {
  devfestYears,
  isRegistrationOpen,
  latestDevfest,
  safeMapsEmbedUrl,
  splitEventRows,
  toAppLinks,
  toEventPageView,
  toEventRows,
  toEventsView,
  toHomeView,
  toPastDevfests,
  toPersonLinks,
  toScheduleItems,
  toSiteView,
  toSocials,
  toSpeakerCards,
  toSponsorGroups,
  toTeam,
  toTeamMember,
  toTestimonials,
  trackChip,
} from './content';
import { toEventInfo } from './event-info';

const site = siteFixture as unknown as SiteBundle;
const events = eventsFixture as unknown as EventsBundle;
const devfest2025 = devfest2025Fixture as unknown as EventBundle;
const devfest2026 = devfest2026Fixture as unknown as EventBundle;
const io = ioFixture as unknown as EventBundle;
const meetup = meetupFixture as unknown as EventBundle;
const BEFORE_2026 = Date.parse('2026-10-26T06:00:00Z');
const AFTER_2025 = Date.parse('2025-12-01T00:00:00Z');
const BEFORE_IO = Date.parse('2026-07-01T00:00:00Z');

const TRACKS: TrackDoc[] = [
  { id: 'ai', label: 'AI', color: '#4285F4', order: 10 },
  { id: 'data', label: 'Data', color: '#7B1FA2', order: 50 },
  { id: 'bad', label: 'Bad', color: 'purple', order: 60 },
];

function session(overrides: Partial<SessionDoc>): SessionDoc {
  return {
    id: 's',
    title: 'Talk',
    type: 'talk',
    startAt: '2025-11-16T04:30:00.000Z',
    endAt: '2025-11-16T05:15:00.000Z',
    speakerIds: [],
    speakers: [],
    order: 10,
    ...overrides,
  };
}

function card(overrides: Partial<EventCardDoc>): EventCardDoc {
  return {
    id: 'e',
    type: 'meetup',
    title: 'Meetup',
    timeZone: 'Asia/Kolkata',
    startAt: '2026-11-01T04:30:00.000Z',
    endAt: '2026-11-01T07:30:00.000Z',
    registration: {},
    speakerCount: 0,
    ...overrides,
  };
}

describe('content mappers (v3)', () => {
  it('reads bundles decoded from Firestore the same way', () => {
    const decoded = exampleBundle<SiteBundle>('bundles/site', siteFixture);
    expect(toHomeView(decoded, BEFORE_2026).event?.name).toBe('DevFest Siliguri 2026');
  });

  describe('event info', () => {
    it('formats labels in the event time zone', () => {
      const ed = toEventInfo(devfest2026.event, BEFORE_2026);
      expect(ed).toEqual(
        jasmine.objectContaining({
          id: 'devfest-2026',
          type: 'devfest',
          typeLabel: 'DevFest',
          path: '/events/devfest-2026',
          name: 'DevFest Siliguri 2026',
          year: '2026',
          day: '14',
          month: 'Nov',
          weekday: 'Saturday',
          dateLabel: '14 Nov',
          startLabel: '8 AM',
          hoursLabel: '8:00 AM to 5:30 PM IST',
          zoneLabel: 'IST',
          isUpcoming: true,
          venue: 'ITC Fortune Select Siliguri',
          online: false,
        })
      );
      expect(ed?.startsAt).toBe(Date.parse('2026-11-14T08:00:00+05:30'));
      expect(ed?.calendarUrl).toContain('dates=20261114T023000Z%2F20261114T120000Z');
    });

    it('renders the same labels whatever the runtime time zone is', () => {
      const runtimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const ed = toEventInfo(devfest2025.event, AFTER_2025);
      expect(`${ed?.weekday} ${ed?.dateLabel} ${ed?.startLabel} ${ed?.zoneLabel}`)
        .withContext(`runtime zone ${runtimeZone}`)
        .toBe('Sunday 16 Nov 8 AM IST');
      const schedule = toScheduleItems(devfest2025.sessions, devfest2025.event.tracks, 'Asia/Kolkata');
      expect(schedule[0].start).withContext(`runtime zone ${runtimeZone}`).toBe('08:00 AM');
      expect(schedule[1].start).toBe('10:00 AM');
    });

    it('follows the event time zone rather than a fixed offset', () => {
      const ed = toEventInfo({ ...devfest2026.event, timeZone: 'America/New_York' }, BEFORE_2026);
      expect(ed?.dateLabel).toBe('13 Nov');
      expect(ed?.weekday).toBe('Friday');
      expect(ed?.startLabel).toBe('9:30 PM');
    });

    it('falls back to the default zone for an invalid time zone', () => {
      const ed = toEventInfo({ ...devfest2026.event, timeZone: 'Mars/Olympus' }, BEFORE_2026);
      expect(ed?.startLabel).toBe('8 AM');
    });

    it('opens registration only when the section is on, a url exists and the window is open', () => {
      const base = devfest2026.event;
      const open = {
        ...base,
        sections: { ...base.sections, registration: true },
        registration: { url: 'https://example.com/t', closesAt: '2026-11-12T14:30:00.000Z' },
      };
      expect(toEventInfo(base, BEFORE_2026)?.registrationOpen).toBeFalse();
      expect(toEventInfo(open, BEFORE_2026)?.registrationOpen).toBeTrue();
      expect(toEventInfo(open, Date.parse('2026-11-13T00:00:00Z'))?.registrationOpen).toBeFalse();
      expect(
        toEventInfo(
          { ...open, registration: { ...open.registration, opensAt: '2026-11-01T00:00:00Z' } },
          BEFORE_2026
        )?.registrationOpen
      ).toBeFalse();
    });

    it('lists the calls that have a form link, with tickets first, until the event starts', () => {
      const base = devfest2026.event;
      const withCalls = {
        ...base,
        sections: { ...base.sections, registration: true },
        registration: { url: 'https://example.com/t' },
        calls: {
          speakers: { url: 'https://forms.gle/speak', open: true },
          sponsors: { url: 'https://forms.gle/sponsor', open: false },
          partners: { open: true },
        },
      };
      const calls = toEventInfo(withCalls, BEFORE_2026)?.calls ?? [];
      expect(calls.map((call) => [call.key, call.open])).toEqual([
        ['tickets', true],
        ['speakers', true],
        ['sponsors', false],
      ]);
      expect(toEventInfo(base, BEFORE_2026)?.calls).toEqual([]);
      expect(toEventInfo(withCalls, Date.parse('2026-11-15T00:00:00Z'))?.calls).toEqual([]);
    });

    it('shows an online event as online', () => {
      const ed = toEventInfo(meetup.event, BEFORE_2026);
      expect(ed).toEqual(
        jasmine.objectContaining({ online: true, venue: 'Online', typeLabel: 'Meetup', tagline: 'Dart, widgets and pizza' })
      );
    });
  });

  describe('DevFest 2026 (real data, lineup off)', () => {
    const view = toEventPageView(site, devfest2026, BEFORE_2026);

    it('hides schedule, speakers and sponsors', () => {
      expect(view.sections.schedule).toBeFalse();
      expect(view.schedule).toEqual([]);
      expect(view.speakers).toEqual([]);
      expect(view.sponsors).toEqual([]);
      expect(view.pending).toEqual({ schedule: false, speakers: false });
      expect(view.isFeatured).toBeTrue();
    });

    it('shows partners, FAQs, perks, notes and the venue map', () => {
      expect(view.partners.length).toBe(11);
      expect(view.faqs.length).toBeGreaterThan(0);
      expect(view.perks.length).toBeGreaterThan(0);
      expect(view.notes.length).toBeGreaterThan(0);
      expect(view.venueEmbedUrl).toMatch(/^https:\/\/www\.google\.com\/maps\/embed\?pb=/);
      expect(view.event?.registrationOpen).toBeFalse();
    });
  });

  describe('DevFest 2025 (real data, full lineup)', () => {
    const view = toEventPageView(site, devfest2025, AFTER_2025);

    it('maps the schedule with tracks and speakers', () => {
      expect(view.schedule.length).toBe(12);
      const [registration, firstTalk] = view.schedule;
      expect(registration).toEqual(
        jasmine.objectContaining({
          time: '08:00',
          meridiem: 'AM',
          mins: '120 min',
          title: 'Registration',
          isTalk: false,
          track: null,
        })
      );
      expect(firstTalk.speaker).toBe('Satish VJ');
      expect(firstTalk.speakers[0].photo?.url).toContain('Satish%20VJ');
      expect(firstTalk.track).toEqual({ label: 'Cloud', bg: '#C3ECF6', fg: '#063A46' });
      expect(view.recap.firstStart).toBe('8 AM');
      expect(view.recap.venue).toBe('Royal Sarovar Portico');
      expect(view.recap.year).toBe('2025');
    });

    it('maps speakers with their session', () => {
      expect(view.speakers.length).toBe(7);
      const ekta = view.speakers.find((s) => s.name === 'Ekta Shah');
      expect(ekta).toEqual(
        jasmine.objectContaining({
          first: 'Ekta',
          last: 'Shah',
          track: 'AI',
          shape: 'arch',
          talk: 'Agentic AI in Finance: Automating Workflows from Code to Compliance',
          time: '10:50 AM',
        })
      );
    });

    it('groups sponsors by tier in schema order', () => {
      expect(view.sponsors.map((g) => g.tier)).toEqual(['platinum', 'gold']);
      expect(view.sponsors[0].sponsors[0].name).toBe('Google for Developers');
      expect(view.sponsors[1].sponsors.map((s) => s.name)).toEqual([
        'Rise in',
        'Stellar',
        'Cyber Help India',
      ]);
    });

    it('is a past event with per-session calendar links', () => {
      expect(view.isFeatured).toBeFalse();
      expect(view.event?.isPast).toBeTrue();
      expect(view.schedule[1].startsAt).toBe(Date.parse('2025-11-16T04:30:00Z'));
      expect(view.schedule[1].calendarUrl).toContain('dates=20251116T043000Z%2F20251116T051500Z');
      expect(view.schedule[1].calendarUrl).toContain('Royal+Sarovar+Portico');
    });

    it('maps recap stats and links when present', () => {
      const withRecap = {
        ...devfest2025,
        event: {
          ...devfest2025.event,
          highlight: '12 sessions on AI, Cloud and Android',
          recap: { attendees: 1200, sessions: 12, photosUrl: 'https://photos.example.com/a', videoUrl: 'http://insecure' },
        },
      };
      const recap = toEventPageView(site, withRecap, AFTER_2025);
      expect(recap.highlight).toBe('12 sessions on AI, Cloud and Android');
      expect(recap.recapStats).toEqual([
        { value: '1,200', label: 'attendees' },
        { value: '12', label: 'sessions' },
      ]);
      expect(recap.recapLinks).toEqual([{ path: 'https://photos.example.com/a', label: 'Photos' }]);
    });
  });

  describe('events without the DevFest parts', () => {
    it('gives I/O Extended a speakers and agenda page with nothing else', () => {
      const view = toEventPageView(site, io, BEFORE_IO);
      expect(view.event).toEqual(jasmine.objectContaining({ typeLabel: 'I/O Extended', isUpcoming: true }));
      expect(view.schedule.map((s) => [s.title, s.isTalk])).toEqual([
        ["What's new in Gemini", true],
        ['Lunch', false],
        ['Android XR for app developers', true],
      ]);
      expect(view.speakers.map((s) => s.name)).toEqual(['Debajit Mallick', 'Riya Sen']);
      expect([view.sponsors, view.partners, view.faqs, view.perks, view.notes]).toEqual([[], [], [], [], []]);
      expect(view.event?.registrationOpen).toBeTrue();
    });

    it('gives speakers without a photo their initials', () => {
      const view = toEventPageView(site, io, BEFORE_IO);
      expect(view.speakers.map((s) => [s.initials, !!s.photo.url])).toEqual([
        ['DM', true],
        ['RS', false],
      ]);
    });

    it('gives a meetup with no parts switched on a plain page', () => {
      const view = toEventPageView(site, meetup, BEFORE_2026);
      expect(view.event?.name).toBe('Flutter Meetup');
      expect([view.schedule, view.speakers, view.sponsors, view.partners, view.faqs]).toEqual([[], [], [], [], []]);
      expect(view.venueEmbedUrl).toBeNull();
      expect(view.pending).toEqual({ schedule: false, speakers: false });
    });
  });

  describe('schedule and speakers edge cases', () => {
    it('joins multiple speakers and tolerates unknown types and tracks', () => {
      const items = toScheduleItems(
        [
          session({
            type: 'fireside' as SessionDoc['type'],
            trackId: 'nope',
            speakers: [
              { id: 'a', name: 'Ada Lovelace' },
              { id: 'b', name: 'Alan Turing', photo: { url: 'https://ik.imagekit.io/x/a.png', alt: '' } },
            ],
          }),
          session({ type: 'mystery' as SessionDoc['type'], title: 'Something' }),
        ],
        TRACKS,
        'Asia/Kolkata'
      );
      expect(items[0].speaker).toBe('Ada Lovelace, Alan Turing');
      expect(items[0].speakers[0].photo).toBeNull();
      expect(items[0].speakers[1].photo?.alt).toBe('Alan Turing');
      expect(items[0].isTalk).toBeTrue();
      expect(items[0].track).toBeNull();
      expect(items[1].isTalk).toBeFalse();
    });

    it('derives colours for tracks outside the pastel palette', () => {
      expect(trackChip(TRACKS, 'ai')).toEqual({ label: 'AI', bg: '#F8D8D8', fg: '#5C1A1A' });
      expect(trackChip(TRACKS, 'data')?.bg).toContain('#7B1FA2');
      expect(trackChip(TRACKS, 'bad')).toEqual({
        label: 'Bad',
        bg: 'var(--srf-3)',
        fg: 'var(--on-srf)',
      });
      expect(trackChip(TRACKS, undefined)).toBeNull();
    });

    it('gives speakers without a known track a default look', () => {
      const speaker: SpeakerDoc = {
        id: 'x',
        name: 'Grace Hopper',
        headline: 'Rear Admiral',
        photo: { url: 'https://ik.imagekit.io/x/g.png', alt: '' },
        trackId: 'unknown',
        order: 10,
        sessionIds: ['missing'],
      };
      const [card] = toSpeakerCards([speaker], [], TRACKS, 'Asia/Kolkata');
      expect(card.track).toBe('');
      expect(card.shape).toBe('cookie6');
      expect(card.talk).toBe('');
      expect(card.photo.alt).toBe('Grace Hopper');
    });
  });

  describe('site bundle (real data)', () => {
    const view = toHomeView(site, BEFORE_2026);

    it('features the event chosen in the admin', () => {
      expect(view.event?.id).toBe('devfest-2026');
      expect(view.eventMode).toBeTrue();
      expect(view.partners.map((p) => p.name)).toContain('Flutterflow Students Community India');
      expect(view.sponsors).toEqual([]);
    });

    it('builds the menu from the events marked for it', () => {
      expect(view.site.eventLinks).toEqual([
        { path: '/events/devfest-2026', label: 'DevFest 2026' },
        { path: '/events/io-extended-2026', label: 'I/O Extended' },
      ]);
    });

    it('maps the site and switches', () => {
      expect(view.site.sections.events).toBeFalse();
      expect(view.site.joinUrl).toBe('https://gdg.community.dev/gdg-siliguri/');
      expect(view.events).toEqual([]);
      expect(view.pastDevfests).toEqual([]);
    });

    it('maps socials to local icons in a stable order', () => {
      expect(view.site.socials.map((s) => s.name)).toEqual([
        'X',
        'LinkedIn',
        'Instagram',
        'Facebook',
        'GitHub',
      ]);
      expect(view.site.socials[0].icon).toBe('assets/icons/social/x.svg');
    });

    it('maps testimonials and FAQs', () => {
      expect(view.testimonials[0]).toEqual(
        jasmine.objectContaining({ name: 'Aditya Gurung', event: "@Devfest'22" })
      );
      expect(view.faqs[0].question).toBe('What is GDG Siliguri?');
    });

    it('maps the team by role', () => {
      const team = toTeam(site);
      expect(team.length).toBe(19);
      expect(team.find((m) => m.name === 'Debajit Mallick')?.role).toBe('organizer');
      expect(team.some((m) => m.role === 'volunteer')).toBeTrue();
    });

    it('has no featured event when none is set', () => {
      const plain = toHomeView({ ...site, featured: null }, BEFORE_2026);
      expect(plain.event).toBeNull();
      expect(plain.partners).toEqual([]);
    });

    it('keeps only https app links', () => {
      expect(toAppLinks({ android: 'https://play.google.com/x', ios: 'http://apps.apple.com/x' })).toEqual({
        android: 'https://play.google.com/x',
      });
      expect(toAppLinks(undefined)).toEqual({});
      expect(view.site.appLinks).toEqual({});
    });
  });

  describe('events list (real data)', () => {
    it('lists every event type with a link to its page', () => {
      const shown = { ...site, site: { ...site.site, sections: { ...site.site.sections, pastEvents: true } } };
      const view = toEventsView(shown, events, BEFORE_2026);
      expect(view.events.map((e) => [e.id, e.tag, e.path, e.flagship])).toEqual([
        ['flutter-meetup-2026-12', 'Meetup', '/events/flutter-meetup-2026-12', false],
        ['devfest-2026', 'DevFest', '/events/devfest-2026', true],
        ['io-extended-2026', 'I/O Extended', '/events/io-extended-2026', true],
        ['devfest-2025', 'DevFest', '/events/devfest-2025', true],
      ]);
      expect(view.events[0].where).toBe('Online');
    });

    it('leaves past events out when they are switched off', () => {
      const view = toEventsView(site, events, BEFORE_2026);
      expect(view.showPast).toBeFalse();
      expect(view.events.map((e) => e.id)).toEqual(['flutter-meetup-2026-12', 'devfest-2026']);
    });

    it('finds the latest DevFest and the DevFest years', () => {
      expect(latestDevfest(events.items)?.id).toBe('devfest-2026');
      expect(devfestYears(events.items)).toEqual([2026, 2025]);
    });

    it('lists past DevFests with links to their pages', () => {
      expect(toPastDevfests(events.items, BEFORE_2026, true)).toEqual([
        { year: '2025', highlight: 'Royal Sarovar Portico', link: '/events/devfest-2025' },
      ]);
      expect(toPastDevfests(events.items, BEFORE_2026, false)).toEqual([]);
    });

    it('keeps registration CTAs only while open', () => {
      const [row] = toEventRows([
        card({ registration: { url: 'https://example.com/r', closesAt: '2026-10-30T00:00:00.000Z' } }),
      ]);
      expect(isRegistrationOpen(row, BEFORE_2026)).toBeTrue();
      expect(isRegistrationOpen(row, Date.parse('2026-10-31T00:00:00Z'))).toBeFalse();
      expect(isRegistrationOpen({ ...row, url: '' }, BEFORE_2026)).toBeFalse();
    });

    it('only puts event pages in the menu', () => {
      expect(
        toSiteView(site.site, [
          { eventId: 'a', label: 'A', path: '/events/a' },
          { eventId: 'b', label: 'B', path: 'https://evil.example.com' },
        ]).eventLinks
      ).toEqual([{ path: '/events/a', label: 'A' }]);
    });
  });

  describe('small mappers', () => {
    it('maps every person link in a fixed order and drops blank or non-https ones', () => {
      const links = toPersonLinks({
        medium: 'https://medium.com/@d',
        website: 'https://debajit.dev',
        github: 'https://github.com/d',
        x: 'http://x.com/d',
        linkedin: '  ',
        instagram: 'https://instagram.com/d',
        youtube: 'https://youtube.com/@d',
        facebook: 'https://facebook.com/d',
      });
      expect(links.map((l) => l.key)).toEqual(['github', 'website', 'instagram', 'youtube', 'medium', 'facebook']);
      expect(links.map((l) => l.icon)).toContain('assets/icons/social/youtube.svg');
      expect(toPersonLinks(undefined)).toEqual([]);
    });

    it('gives speaker cards their links', () => {
      const speaker: SpeakerDoc = {
        id: 'ada',
        name: 'Ada Lovelace',
        photo: { url: 'https://ik.imagekit.io/x/a.png', alt: '' },
        links: { linkedin: 'https://linkedin.com/in/ada', x: 'https://x.com/ada' },
        order: 10,
        sessionIds: [],
      };
      const [card] = toSpeakerCards([speaker], [], [], 'Asia/Kolkata');
      expect(card.links.map((l) => l.label)).toEqual(['LinkedIn', 'X']);
      const [bare] = toSpeakerCards([{ ...speaker, links: undefined }], [], [], 'Asia/Kolkata');
      expect(bare.links).toEqual([]);
    });

    it('maps team roles, treating unknown roles as other', () => {
      const member: TeamDoc = {
        id: 'a',
        name: 'Debajit Mallick',
        role: 'organizer',
        headline: 'Software Engineer',
        photo: { url: 'https://ik.imagekit.io/x/d.webp', alt: 'Debajit Mallick', width: 400, height: 500 },
        links: { linkedin: 'https://linkedin.com/in/d', github: 'https://github.com/d' },
        active: true,
        order: 10,
      };
      const mapped = toTeamMember(member);
      expect(mapped.role).toBe('organizer');
      expect(mapped.links.map((l) => l.key)).toEqual(['linkedin', 'github']);
      expect(mapped.links[0]).toEqual({
        key: 'linkedin',
        label: 'LinkedIn',
        url: 'https://linkedin.com/in/d',
        icon: 'assets/icons/social/linkedin.svg',
      });
      expect(mapped.photo).toEqual({
        url: 'https://ik.imagekit.io/x/d.webp',
        alt: 'Debajit Mallick',
        width: 400,
        height: 500,
      });
      expect(toTeamMember({ ...member, role: 'mentor' as TeamDoc['role'] }).role).toBe('other');
      expect(toTeamMember({ ...member, role: 'alumni' }).role).toBe('other');
    });

    it('maps testimonials', () => {
      expect(
        toTestimonials([
          { id: 't', name: 'A', title: 'Great', body: 'Loved it', featured: true, order: 1 },
        ])
      ).toEqual([{ name: 'A', event: '', title: 'Great', text: 'Loved it' }]);
    });

    it('hides sponsors with unknown tiers', () => {
      const logo = { url: 'https://ik.imagekit.io/x/l.png', alt: '' };
      const groups = toSponsorGroups([
        { id: 'm', name: 'Media Co', tier: 'media', logo, order: 10 },
        { id: 'p', name: 'Plat', tier: 'platinum', logo, url: 'https://www.plat.dev/', order: 10 },
        { id: 'u', name: 'Unknown', tier: 'diamond' as 'gold', logo, order: 10 },
      ]);
      expect(groups.map((g) => g.label)).toEqual(['Platinum', 'Media partners']);
      expect(groups[0].sponsors[0].host).toBe('plat.dev');
    });

    it('drops non-https social links', () => {
      expect(toSocials({ x: 'http://twitter.com/a', github: 'https://github.com/a' })).toEqual([
        { name: 'GitHub', url: 'https://github.com/a', icon: 'assets/icons/social/github.svg' },
      ]);
    });

    it('accepts only Google Maps embed URLs', () => {
      expect(safeMapsEmbedUrl('https://www.google.com/maps/embed?pb=!1m18')).toBe(
        'https://www.google.com/maps/embed?pb=!1m18'
      );
      expect(safeMapsEmbedUrl('https://evil.example.com/maps/embed?pb=1')).toBeNull();
      expect(safeMapsEmbedUrl('javascript:alert(1)')).toBeNull();
      expect(safeMapsEmbedUrl('https://www.google.com/maps/embed?pb=1" onload="x')).toBeNull();
      expect(safeMapsEmbedUrl(undefined)).toBeNull();
    });

    it('splits events by end time', () => {
      const rows = toEventRows([
        card({ id: 'past', title: 'Past meetup', startAt: '2026-01-10T04:30:00.000Z', endAt: '2026-01-10T07:30:00.000Z' }),
        card({
          id: 'next',
          type: 'workshop',
          title: 'Next workshop',
          startAt: '2026-10-25T04:30:00.000Z',
          endAt: '2026-10-27T12:00:00.000Z',
          registration: { url: 'https://example.com/r' },
        }),
      ]);
      const { upcoming, earlier } = splitEventRows(rows, BEFORE_2026);
      expect(upcoming.map((e) => [e.title, e.day, e.mon, e.tag, e.path])).toEqual([
        ['Next workshop', '25', 'OCT', 'Workshop', '/events/next'],
      ]);
      expect(earlier.map((e) => e.title)).toEqual(['Past meetup']);
    });
  });
});
