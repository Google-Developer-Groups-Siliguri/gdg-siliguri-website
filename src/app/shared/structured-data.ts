import { EventInfo, SiteView } from './view-models';

const SCHEMA = 'https://schema.org';
const LOCALITY = 'Siliguri';
const REGION = 'West Bengal';
const COUNTRY = 'IN';

export function organizationJsonLd(site: SiteView, siteUrl: string, logoUrl: string): object {
  return {
    '@context': SCHEMA,
    '@type': 'Organization',
    name: site.name,
    url: siteUrl,
    logo: logoUrl,
    email: site.email,
    ...(site.description ? { description: site.description } : {}),
    sameAs: site.socials.map((s) => s.url),
  };
}

function eventLocation(event: EventInfo, pageUrl: string): object {
  if (event.online) {
    return { '@type': 'VirtualLocation', url: pageUrl };
  }
  return {
    '@type': 'Place',
    name: event.venue || LOCALITY,
    address: {
      '@type': 'PostalAddress',
      ...(event.address ? { streetAddress: event.address } : {}),
      addressLocality: LOCALITY,
      addressRegion: REGION,
      addressCountry: COUNTRY,
    },
  };
}

export function eventJsonLd(
  edition: EventInfo,
  pageUrl: string,
  siteUrl: string,
  imageUrl: string
): object {
  return {
    '@context': SCHEMA,
    '@type': 'Event',
    name: edition.name,
    startDate: edition.startIso,
    endDate: edition.endIso,
    eventAttendanceMode: `${SCHEMA}/${edition.online ? 'Online' : 'Offline'}EventAttendanceMode`,
    eventStatus: `${SCHEMA}/EventScheduled`,
    url: pageUrl,
    ...(edition.summary ? { description: edition.summary } : {}),
    ...(imageUrl ? { image: [imageUrl] } : {}),
    location: eventLocation(edition, pageUrl),
    organizer: { '@type': 'Organization', name: 'GDG Siliguri', url: siteUrl },
    ...(edition.ticketUrl
      ? { offers: { '@type': 'Offer', url: edition.ticketUrl, availability: `${SCHEMA}/InStock` } }
      : {}),
  };
}
