export type ChangeFrequency =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never';

export interface PostalAddress {
  street: string;
  locality: string;
  region: string;
  postal_code: string;
  country: string;
}

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface SpaceRecord {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  address: PostalAddress;
  geo?: GeoPoint;
  capacity: number;
  features: string[];
  published: boolean;
  og_image?: string;
  preview_token?: string;
  updated_at: string;
}

export type EventStatus = 'scheduled' | 'cancelled' | 'postponed';

export type AttendanceMode = 'offline' | 'online' | 'mixed';

export interface EventRecord {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  starts_at: string;
  ends_at: string;
  status: EventStatus;
  attendance: AttendanceMode;
  is_public: boolean;
  venue_name: string;
  address: PostalAddress;
  geo?: GeoPoint;
  updated_at: string;
}

export interface PublishedPage {
  path: string;
  label: string;
  updated_at: string;
  change_frequency: ChangeFrequency;
  priority: number;
}
