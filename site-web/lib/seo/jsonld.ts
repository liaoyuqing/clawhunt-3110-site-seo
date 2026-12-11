import type { AttendanceMode, EventRecord, EventStatus, PostalAddress, SpaceRecord } from '../types';
import { absoluteUrl, defaultOgImagePath, siteName, siteUrl } from '../site';

export type JsonLdNode = Record<string, unknown>;

export const EVENT_STATUS_URL: Record<EventStatus, string> = {
  scheduled: 'https://schema.org/EventScheduled',
  cancelled: 'https://schema.org/EventCancelled',
  postponed: 'https://schema.org/EventPostponed',
};

export const ATTENDANCE_MODE_URL: Record<AttendanceMode, string> = {
  offline: 'https://schema.org/OfflineEventAttendanceMode',
  online: 'https://schema.org/OnlineEventAttendanceMode',
  mixed: 'https://schema.org/MixedEventAttendanceMode',
};

export function organizationId(): string {
  return siteUrl() + '/#organization';
}

export function postalAddress(address: PostalAddress): JsonLdNode {
  return {
    '@type': 'PostalAddress',
    streetAddress: address.street,
    addressLocality: address.locality,
    addressRegion: address.region,
    postalCode: address.postal_code,
    addressCountry: address.country,
  };
}

export function geoCoordinates(geo: { latitude: number; longitude: number }): JsonLdNode {
  return {
    '@type': 'GeoCoordinates',
    latitude: geo.latitude,
    longitude: geo.longitude,
  };
}

export function organizationJsonLd(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': organizationId(),
    name: siteName(),
    url: siteUrl(),
    logo: absoluteUrl(defaultOgImagePath()),
    description:
      '商务会员空间平台，为会员企业提供空间预订、活动运营与产业资源对接服务。',
    address: postalAddress({
      street: '滨江大道 88 号',
      locality: '上海',
      region: '上海',
      postal_code: '200000',
      country: 'CN',
    }),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: '会员服务',
        email: 'service@member-space.example',
        availableLanguage: ['zh-CN'],
      },
    ],
  };
}

export function aboutPageJsonLd(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': absoluteUrl('/about') + '#about-page',
    name: '关于' + siteName(),
    url: absoluteUrl('/about'),
    description:
      '介绍会员空间平台的定位、运营团队与服务网络，以及从场地运营走向产业资源连接的路径。',
    inLanguage: 'zh-CN',
    isPartOf: { '@type': 'WebSite', name: siteName(), url: siteUrl() },
    mainEntity: { '@id': organizationId() },
  };
}

export function placeJsonLd(space: SpaceRecord): JsonLdNode {
  const url = absoluteUrl('/spaces/' + space.slug);
  return {
    '@context': 'https://schema.org',
    '@type': 'Place',
    '@id': url + '#place',
    name: space.name,
    description: space.description,
    url,
    image: absoluteUrl(space.og_image ?? defaultOgImagePath()),
    maximumAttendeeCapacity: space.capacity,
    address: postalAddress(space.address),
    geo: space.geo ? geoCoordinates(space.geo) : undefined,
    amenityFeature: space.features.map((feature) => ({
      '@type': 'LocationFeatureSpecification',
      name: feature,
      value: true,
    })),
  };
}

export function eventJsonLd(event: EventRecord): JsonLdNode {
  const url = absoluteUrl('/events/' + event.slug);
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    '@id': url + '#event',
    name: event.title,
    description: event.description,
    url,
    startDate: event.starts_at,
    endDate: event.ends_at,
    eventStatus: EVENT_STATUS_URL[event.status],
    eventAttendanceMode: ATTENDANCE_MODE_URL[event.attendance],
    location: {
      '@type': 'Place',
      name: event.venue_name,
      address: postalAddress(event.address),
      geo: event.geo ? geoCoordinates(event.geo) : undefined,
    },
    organizer: { '@type': 'Organization', name: siteName(), url: siteUrl() },
    image: [absoluteUrl(defaultOgImagePath())],
  };
}
