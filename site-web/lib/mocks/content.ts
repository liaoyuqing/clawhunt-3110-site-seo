import seedData from '../../data/seed.json';
import type {
  AttendanceMode,
  ChangeFrequency,
  EventRecord,
  EventStatus,
  GeoPoint,
  PostalAddress,
  PublishedPage,
  SpaceRecord,
} from '../types';

interface SeedShape {
  pages: Array<{
    path: string;
    label: string;
    updated_at: string;
    change_frequency: string;
    priority: number;
  }>;
  spaces: SpaceRecord[];
  events: Array<{
    id: string;
    slug: string;
    title: string;
    summary: string;
    description: string;
    starts_in_days: number;
    starts_at_time: string;
    ends_in_days: number;
    ends_at_time: string;
    status: string;
    attendance: string;
    is_public: boolean;
    venue_name: string;
    address: PostalAddress;
    geo?: GeoPoint;
    updated_at: string;
  }>;
}

const seed = seedData as unknown as SeedShape;

const DAY_MS = 86_400_000;

const anchor = new Date();
anchor.setUTCHours(0, 0, 0, 0);
export const SEED_ANCHOR: Date = anchor;

function isoAt(dayOffset: number, time: string): string {
  const parts = time.split(':');
  const stamp = new Date(anchor.getTime() + dayOffset * DAY_MS);
  stamp.setUTCHours(Number(parts[0]), Number(parts[1]), 0, 0);
  return stamp.toISOString();
}

const pages: PublishedPage[] = seed.pages.map((page) => ({
  path: page.path,
  label: page.label,
  updated_at: page.updated_at,
  change_frequency: page.change_frequency as ChangeFrequency,
  priority: page.priority,
}));

const spaces: SpaceRecord[] = seed.spaces.map((space) => ({
  ...space,
  published: space.published === true,
}));

const events: EventRecord[] = seed.events.map((event) => ({
  id: event.id,
  slug: event.slug,
  title: event.title,
  summary: event.summary,
  description: event.description,
  starts_at: isoAt(event.starts_in_days, event.starts_at_time),
  ends_at: isoAt(event.ends_in_days, event.ends_at_time),
  status: event.status as EventStatus,
  attendance: event.attendance as AttendanceMode,
  is_public: event.is_public === true,
  venue_name: event.venue_name,
  address: event.address,
  geo: event.geo,
  updated_at: event.updated_at,
}));

export function getPublishedPages(): PublishedPage[] {
  return pages.slice();
}

export function getAllSpaces(): SpaceRecord[] {
  return spaces.slice();
}

export function getPublishedSpaces(): SpaceRecord[] {
  return spaces.filter((space) => space.published);
}

export function getSpaceBySlug(slug: string): SpaceRecord | null {
  const found = spaces.find((space) => space.slug === slug && space.published);
  return found ?? null;
}

export function resolveSpaceForView(
  slug: string,
  previewToken?: string | string[] | null,
): { space: SpaceRecord; preview: boolean } | null {
  const space = spaces.find((item) => item.slug === slug);
  if (!space) return null;
  if (space.published) return { space, preview: false };
  const token = Array.isArray(previewToken) ? previewToken[0] : previewToken;
  if (token && space.preview_token && token === space.preview_token) {
    return { space, preview: true };
  }
  return null;
}

export function getAllEvents(): EventRecord[] {
  return events.slice();
}

export function listPublicEvents(): EventRecord[] {
  return events
    .filter((event) => event.is_public)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
}

export function getPublicEvents(from: Date, to: Date): EventRecord[] {
  const fromMs = from.getTime();
  const toMs = to.getTime();
  return events
    .filter((event) => {
      if (!event.is_public) return false;
      const startMs = Date.parse(event.starts_at);
      return startMs >= fromMs && startMs <= toMs;
    })
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
}

export function getEventBySlug(slug: string): EventRecord | null {
  const found = events.find((event) => event.slug === slug && event.is_public);
  return found ?? null;
}
