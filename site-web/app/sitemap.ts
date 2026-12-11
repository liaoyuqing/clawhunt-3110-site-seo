import type { MetadataRoute } from 'next';
import { getPublishedPages, getPublishedSpaces, getPublicEvents } from '@/lib/mocks/content';
import { absoluteUrl } from '@/lib/site';
import { sitemapEventWindow } from '@/lib/seo/window';

export const dynamic = 'force-dynamic';

export function buildSitemap(now: Date = new Date()): MetadataRoute.Sitemap {
  const window = sitemapEventWindow(now);

  const pageEntries: MetadataRoute.Sitemap = getPublishedPages().map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: new Date(page.updated_at),
    changeFrequency: page.change_frequency,
    priority: page.priority,
  }));

  const spaceEntries: MetadataRoute.Sitemap = getPublishedSpaces().map((space) => ({
    url: absoluteUrl('/spaces/' + space.slug),
    lastModified: new Date(space.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const eventEntries: MetadataRoute.Sitemap = getPublicEvents(window.from, window.to).map(
    (event) => ({
      url: absoluteUrl('/events/' + event.slug),
      lastModified: new Date(event.updated_at),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }),
  );

  return [...pageEntries, ...spaceEntries, ...eventEntries];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap();
}
