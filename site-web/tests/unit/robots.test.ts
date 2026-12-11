import { describe, expect, it, vi } from 'vitest';
import { DISALLOWED_PATHS, buildRobots } from '@/app/robots';

type Rule = { userAgent: string | string[]; allow?: string | string[]; disallow?: string | string[] };
type RobotsShape = { rules: Rule | Rule[]; sitemap: string; host: string };

function firstRule(): Rule {
  const robots = buildRobots() as unknown as RobotsShape;
  return Array.isArray(robots.rules) ? robots.rules[0] : robots.rules;
}

describe('buildRobots', () => {
  it('disallows the manage page and the preview routes', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const disallow = firstRule().disallow as string[];
    expect(disallow).toContain('/visit/manage');
    expect(disallow).toContain('/preview');
    for (const item of disallow) expect(item.startsWith('/')).toBe(true);
    expect(DISALLOWED_PATHS).toEqual(['/visit/manage', '/preview']);
    // 接口前缀不进 Disallow：robots.txt 不应成为后端路径清单
    expect(disallow).not.toContain('/api/');
  });

  it('declares an absolute sitemap url and the canonical host', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const robots = buildRobots() as unknown as RobotsShape;
    expect(robots.sitemap).toBe('https://www.member-space.example/sitemap.xml');
    expect(robots.host).toBe('https://www.member-space.example');
  });

  it('allows crawling of the public tree', () => {
    const rule = firstRule();
    expect(rule.userAgent).toBe('*');
    expect(rule.allow).toBe('/');
  });
});
