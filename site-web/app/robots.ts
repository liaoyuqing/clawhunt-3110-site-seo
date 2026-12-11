import type { MetadataRoute } from 'next';
import { absoluteUrl, siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const DISALLOWED_PATHS = ['/visit/manage', '/preview', '/api/'] as const;

export function buildRobots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [...DISALLOWED_PATHS],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: siteUrl(),
  };
}

export default function robots(): MetadataRoute.Robots {
  return buildRobots();
}
