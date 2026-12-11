import { describe, expect, it, vi } from 'vitest';
import {
  ATTENDANCE_MODE_URL,
  EVENT_STATUS_URL,
  aboutPageJsonLd,
  eventJsonLd,
  organizationJsonLd,
  placeJsonLd,
} from '@/lib/seo/jsonld';
import { getAllEvents, getAllSpaces, getSpaceBySlug } from '@/lib/mocks/content';

const space = getSpaceBySlug('riverfront-hall');
const events = getAllEvents();
const summit = events.find((event) => event.slug === 'annual-member-summit');

if (!space || !summit) throw new Error('seed data is missing required records');

type Node = Record<string, unknown>;

describe('organizationJsonLd', () => {
  it('emits an Organization with an absolute url and a postal address', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_NAME', '云栖会员空间');
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');

    const node = organizationJsonLd() as Node;
    expect(node['@context']).toBe('https://schema.org');
    expect(node['@type']).toBe('Organization');
    expect(node.name).toBe('云栖会员空间');
    expect(node.url).toBe('https://www.member-space.example');
    expect(node['@id']).toBe('https://www.member-space.example/#organization');

    const logo = String(node.logo);
    expect(logo.startsWith('https://www.member-space.example/')).toBe(true);

    const address = node.address as Node;
    expect(address['@type']).toBe('PostalAddress');
    expect(address.addressCountry).toBe('CN');
    expect(typeof address.streetAddress).toBe('string');
  });
});

describe('aboutPageJsonLd', () => {
  it('emits an AboutPage that references the organization', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const node = aboutPageJsonLd() as Node;
    expect(node['@type']).toBe('AboutPage');
    expect(node.url).toBe('https://www.member-space.example/about');
    expect(node.inLanguage).toBe('zh-CN');
    expect((node.mainEntity as Node)['@id']).toBe(
      'https://www.member-space.example/#organization',
    );
  });
});

describe('placeJsonLd', () => {
  it('emits a Place with address, geo and capacity', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const node = placeJsonLd(space) as Node;
    expect(node['@type']).toBe('Place');
    expect(node.name).toBe('滨江会客厅');
    expect(node.url).toBe('https://www.member-space.example/spaces/riverfront-hall');
    expect(node.maximumAttendeeCapacity).toBe(space.capacity);

    const address = node.address as Node;
    expect(address['@type']).toBe('PostalAddress');
    expect(address.addressLocality).toBe('上海');
    expect(address.addressCountry).toBe('CN');

    const geo = node.geo as Node;
    expect(geo['@type']).toBe('GeoCoordinates');
    expect(geo.latitude).toBe(space.geo?.latitude);
  });

  it('uses the space og image when it is set', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const node = placeJsonLd(space) as Node;
    expect(node.image).toBe('https://www.member-space.example/og/spaces/riverfront-hall.png');
  });
});

describe('eventJsonLd', () => {
  it('emits an Event with start, end, status, attendance mode and location', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const node = eventJsonLd(summit) as Node;
    expect(node['@context']).toBe('https://schema.org');
    expect(node['@type']).toBe('Event');
    expect(node.startDate).toBe(summit.starts_at);
    expect(node.endDate).toBe(summit.ends_at);
    expect(node.eventStatus).toBe('https://schema.org/EventScheduled');
    expect(node.eventAttendanceMode).toBe('https://schema.org/OfflineEventAttendanceMode');
    expect(node.url).toBe('https://www.member-space.example/events/annual-member-summit');

    const location = node.location as Node;
    expect(location['@type']).toBe('Place');
    expect(location.name).toBe(summit.venue_name);
    expect((location.address as Node).addressCountry).toBe('CN');
  });

  it('maps cancelled and online events to full schema.org urls', () => {
    const cancelled = { ...summit, status: 'cancelled' as const, attendance: 'online' as const };
    const node = eventJsonLd(cancelled) as Node;
    expect(node.eventStatus).toBe('https://schema.org/EventCancelled');
    expect(node.eventAttendanceMode).toBe('https://schema.org/OnlineEventAttendanceMode');
    expect(EVENT_STATUS_URL.postponed).toBe('https://schema.org/EventPostponed');
    expect(ATTENDANCE_MODE_URL.mixed).toBe('https://schema.org/MixedEventAttendanceMode');
  });
});
