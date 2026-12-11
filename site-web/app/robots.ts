import type { MetadataRoute } from 'next';
import { absoluteUrl, siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

// 只把真正需要隐藏的内部页面放进 Disallow；接口前缀不列，避免 robots.txt 变成后端路径清单。
export const DISALLOWED_PATHS = ['/visit/manage', '/preview'] as const;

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
