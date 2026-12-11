import { describe, expect, it } from 'vitest';
import {
  SEED_ANCHOR,
  getAllEvents,
  getEventBySlug,
  getPublishedSpaces,
  getPublicEvents,
  getSpaceBySlug,
  resolveSpaceForView,
} from '@/lib/mocks/content';
import { sitemapEventWindow } from '@/lib/seo/window';

const window = sitemapEventWindow(SEED_ANCHOR);

describe('space lookups', () => {
  it('returns a published space by slug', () => {
    expect(getSpaceBySlug('riverfront-hall')?.name).toBe('滨江会客厅');
  });

  it('hides the unpublished space from public lookups', () => {
    expect(getSpaceBySlug('draft-atrium')).toBeNull();
    expect(getPublishedSpaces()).toHaveLength(6);
  });

  it('resolves a draft space only with the matching preview token', () => {
    expect(resolveSpaceForView('draft-atrium')).toBeNull();
    expect(resolveSpaceForView('draft-atrium', 'wrong-token')).toBeNull();
    const resolved = resolveSpaceForView('draft-atrium', 'pv-atrium-2f7c');
    expect(resolved?.preview).toBe(true);
    expect(resolved?.space.slug).toBe('draft-atrium');
  });

  it('marks a published space as a public view', () => {
    const resolved = resolveSpaceForView('riverfront-hall');
    expect(resolved?.preview).toBe(false);
  });
});

describe('event lookups', () => {
  it('excludes non-public events from detail lookups', () => {
    expect(getEventBySlug('internal-townhall')).toBeNull();
    expect(getEventBySlug('annual-member-summit')?.title).toBe('年度会员大会');
  });

  it('filters public events by the sitemap window', () => {
    const slugs = getPublicEvents(window.from, window.to).map((event) => event.slug);
    expect(slugs).toEqual([
      'city-chapter-mixer',
      'annual-member-summit',
      'supply-chain-match',
    ]);
  });

  it('keeps events outside the window out of the filtered list', () => {
    const slugs = getPublicEvents(window.from, window.to).map((event) => event.slug);
    expect(slugs).not.toContain('legacy-founder-night');
    expect(slugs).not.toContain('next-year-expo');
  });

  it('treats the window edges as inclusive', () => {
    const events = getAllEvents();
    const first = events[0];
    const exactStart = new Date(first.starts_at);
    const kept = getPublicEvents(exactStart, exactStart).map((event) => event.slug);
    expect(kept).toContain(first.slug);
  });
});
