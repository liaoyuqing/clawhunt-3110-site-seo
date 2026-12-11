import { describe, expect, it } from 'vitest';
import { buildSitemap } from '@/app/sitemap';
import { SEED_ANCHOR, getPublishedPages, getPublishedSpaces } from '@/lib/mocks/content';
import { shiftMonths, sitemapEventWindow } from '@/lib/seo/window';

type Entry = { url: string; lastModified?: string | Date; changeFrequency?: string; priority?: number };

const entries = buildSitemap(SEED_ANCHOR) as unknown as Entry[];
const urls = entries.map((entry) => entry.url);

describe('buildSitemap', () => {
  it('enumerates published pages, published spaces and in-window public events', () => {
    expect(getPublishedPages()).toHaveLength(6);
    expect(getPublishedSpaces()).toHaveLength(6);
    expect(entries).toHaveLength(6 + 6 + 3);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('contains every published space detail url', () => {
    for (const space of getPublishedSpaces()) {
      expect(urls).toContain('https://www.member-space.example/spaces/' + space.slug);
    }
  });

  it('excludes the unpublished space', () => {
    expect(urls).not.toContain('https://www.member-space.example/spaces/draft-atrium');
  });

  it('keeps events inside the six-month to twelve-month window', () => {
    expect(urls).toContain('https://www.member-space.example/events/annual-member-summit');
    expect(urls).toContain('https://www.member-space.example/events/supply-chain-match');
    expect(urls).toContain('https://www.member-space.example/events/city-chapter-mixer');
  });

  it('excludes events outside the window and non-public events', () => {
    expect(urls).not.toContain('https://www.member-space.example/events/legacy-founder-night');
    expect(urls).not.toContain('https://www.member-space.example/events/next-year-expo');
    expect(urls).not.toContain('https://www.member-space.example/events/internal-townhall');
  });

  it('writes lastmod from the updated_at of each record', () => {
    const space = getPublishedSpaces()[0];
    const entry = entries.find((item) => item.url.endsWith('/spaces/' + space.slug));
    expect(entry).toBeDefined();
    const lastModified = new Date(entry?.lastModified as string).toISOString();
    expect(lastModified).toBe(new Date(space.updated_at).toISOString());
  });

  it('only emits absolute urls on the configured origin', () => {
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\/www\.member-space\.example(\/|$)/);
      expect(url.slice(8)).not.toContain('//');
    }
  });
});

describe('sitemapEventWindow', () => {
  it('subtracts six months and adds twelve months', () => {
    const now = new Date('2026-12-11T00:00:00.000Z');
    const window = sitemapEventWindow(now);
    expect(window.from.toISOString()).toBe('2026-06-11T00:00:00.000Z');
    expect(window.to.toISOString()).toBe('2027-12-11T00:00:00.000Z');
  });

  it('clamps month-end shifts instead of overflowing', () => {
    expect(shiftMonths(new Date('2026-08-31T00:00:00.000Z'), 1).toISOString()).toBe(
      '2026-09-30T00:00:00.000Z',
    );
  });
});
