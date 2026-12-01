import type { BundleEvent, BundleEvents, BundleSite } from '../generated/content';

export type SiteBundle = BundleSite;
export type EventBundle = BundleEvent;
export type EventsBundle = BundleEvents;
export type BlogDoc = SiteBundle['blogs'][number];

export type SiteInfo = SiteBundle['site'];
export type SiteLinks = SiteInfo['links'];
export type NavEntryDoc = SiteBundle['nav'][number];
export type FeaturedDoc = NonNullable<SiteBundle['featured']>;
export type EventDoc = EventBundle['event'];
export type EventType = EventDoc['type'];
export type EventCardDoc = EventsBundle['items'][number];
export type Media = NonNullable<EventDoc['banner']>;
export type TrackDoc = EventDoc['tracks'][number];
export type SessionDoc = EventBundle['sessions'][number];
export type SpeakerDoc = EventBundle['speakers'][number];
export type SponsorDoc = EventBundle['sponsors'][number];
export type PartnerDoc = EventBundle['partners'][number];
export type FaqDoc = EventBundle['faqs'][number];
export type TeamDoc = SiteBundle['team'][number];
export type TestimonialDoc = SiteBundle['testimonials'][number];
export type ModuleDoc = SiteBundle['modules'][number];
export type ModuleItemDoc = NonNullable<ModuleDoc['items']>[number];
export type ShowcaseDoc = EventBundle['showcase'][number];
