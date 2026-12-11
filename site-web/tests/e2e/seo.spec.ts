import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import {
  DRAFT_PREVIEW_TOKEN,
  DRAFT_SPACE_SLUG,
  PUBLIC_ROUTES,
  SITE_NAME,
  SITE_URL,
  absolute,
} from './constants';

type Seed = {
  pages: Array<{ path: string; label: string }>;
  spaces: Array<{ slug: string; name: string; published: boolean; og_image?: string }>;
  events: Array<{ slug: string; title: string; is_public: boolean; starts_in_days: number }>;
};

const seed: Seed = JSON.parse(
  readFileSync(path.join(__dirname, '../../data/seed.json'), 'utf8'),
) as Seed;

const DAY_MS = 86_400_000;

function shiftMonths(date: Date, months: number): Date {
  const shifted = new Date(date.getTime());
  const day = shifted.getUTCDate();
  shifted.setUTCDate(1);
  shifted.setUTCMonth(shifted.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 0),
  ).getUTCDate();
  shifted.setUTCDate(Math.min(day, lastDay));
  return shifted;
}

function seedStartMs(event: { starts_in_days: number }): number {
  const anchor = new Date();
  anchor.setUTCHours(0, 0, 0, 0);
  return anchor.getTime() + event.starts_in_days * DAY_MS;
}

const inWindowEvents = (() => {
  const now = new Date();
  const from = shiftMonths(now, -6).getTime();
  const to = shiftMonths(now, 12).getTime();
  return seed.events.filter(
    (event) => event.is_public && seedStartMs(event) >= from && seedStartMs(event) <= to,
  );
})();

const PAGE_TITLES: Record<string, string> = {
  '/': '首页',
  '/about': '关于我们',
  '/spaces': '空间一览',
  '/events': '活动日历',
  '/visit': '参观预约',
  '/apply': '入会申请',
  '/spaces/riverfront-hall': '滨江会客厅',
  '/spaces/garden-boardroom': '花园会议室',
  '/events/annual-member-summit': '年度会员大会',
  '/events/city-chapter-mixer': '城市分会联谊夜',
};

test.describe('AC1 canonical and description on every public route', () => {
  for (const route of PUBLIC_ROUTES) {
    test('route ' + route + ' has exactly one canonical and a description', async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toHaveCount(1);
      expect(await canonical.getAttribute('href')).toBe(absolute(route));

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect((description || '').trim().length).toBeGreaterThanOrEqual(30);
      expect(description).not.toBe(PAGE_TITLES[route]);

      await expect(page).toHaveTitle(PAGE_TITLES[route] + ' | ' + SITE_NAME);

      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      const expectedOg =
        route === '/spaces/riverfront-hall'
          ? absolute('/og/spaces/riverfront-hall.png')
          : absolute('/og-default.png');
      expect(ogImage).toBe(expectedOg);
    });
  }
});

test('AC1 the default og image is served as a png', async ({ request }) => {
  const response = await request.get('/og-default.png');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/png');
});

test.describe('AC2 sitemap.xml enumerates published entities only', () => {
  test('sitemap urls equal the published set', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('xml');

    const xml = await response.text();
    const locs = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map((match) => match[1]);

    const expected = [
      ...seed.pages.map((page) => absolute(page.path)),
      ...seed.spaces
        .filter((space) => space.published)
        .map((space) => absolute('/spaces/' + space.slug)),
      ...inWindowEvents.map((event) => absolute('/events/' + event.slug)),
    ];

    expect(new Set(locs)).toEqual(new Set(expected));
    expect(locs).toHaveLength(expected.length);
    expect(xml).toContain('<lastmod>');
  });

  test('sitemap excludes the draft space and out-of-window events', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    expect(xml).not.toContain('/spaces/' + DRAFT_SPACE_SLUG);
    expect(xml).not.toContain('/events/legacy-founder-night');
    expect(xml).not.toContain('/events/next-year-expo');
    expect(xml).not.toContain('/events/internal-townhall');
    expect(xml).not.toContain('/visit/manage');
    expect(xml).not.toContain('/preview');
  });
});

test.describe('AC3 unknown slugs return a real 404', () => {
  for (const target of ['/spaces/not-exist-01', '/events/not-exist-01', '/spaces/' + DRAFT_SPACE_SLUG]) {
    test('repeat visits to ' + target + ' keep status 404', async ({ page }) => {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const response = await page.goto(target);
        expect(response?.status()).toBe(404);
        expect(await page.title()).not.toContain('200');
      }
      const body = await page.content();
      expect(body).toContain('页面不存在');
    });
  }
});

test.describe('AC4 noindex and robots disallow agree', () => {
  test('the manage page is noindex and robots.txt disallows it', async ({ page, request }) => {
    const response = await page.goto('/visit/manage');
    expect(response?.status()).toBe(200);

    const robotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
    expect(String(robotsMeta).toLowerCase()).toContain('noindex');

    const robotsTxt = await (await request.get('/robots.txt')).text();
    expect(robotsTxt).toContain('Disallow: /visit/manage');
    expect(robotsTxt).toContain('Disallow: /preview');
    expect(robotsTxt).toContain('Sitemap: ' + SITE_URL + '/sitemap.xml');
    expect(robotsTxt).toContain('User-Agent: *');
  });

  test('the preview page and the token preview are noindex', async ({ page }) => {
    const preview = await page.goto(
      '/preview/' + DRAFT_SPACE_SLUG + '?preview_token=' + DRAFT_PREVIEW_TOKEN,
    );
    expect(preview?.status()).toBe(200);
    expect(
      String(await page.locator('meta[name="robots"]').getAttribute('content')).toLowerCase(),
    ).toContain('noindex');

    const draft = await page.goto(
      '/spaces/' + DRAFT_SPACE_SLUG + '?preview_token=' + DRAFT_PREVIEW_TOKEN,
    );
    expect(draft?.status()).toBe(200);
    expect(
      String(await page.locator('meta[name="robots"]').getAttribute('content')).toLowerCase(),
    ).toContain('noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  });
});

test.describe('structured data', () => {
  const EXPECTED: Array<{ route: string; type: string }> = [
    { route: '/', type: 'Organization' },
    { route: '/about', type: 'AboutPage' },
    { route: '/spaces/riverfront-hall', type: 'Place' },
    { route: '/events/annual-member-summit', type: 'Event' },
  ];

  for (const item of EXPECTED) {
    test(item.route + ' emits exactly one ' + item.type + ' node', async ({ page }) => {
      await page.goto(item.route);
      const blocks = page.locator('script[type="application/ld+json"]');
      await expect(blocks).toHaveCount(1);
      const raw = await blocks.first().textContent();
      const node = JSON.parse(String(raw)) as Record<string, unknown>;
      expect(node['@context']).toBe('https://schema.org');
      expect(node['@type']).toBe(item.type);

      if (item.type === 'Event') {
        expect(String(node.eventStatus)).toContain('https://schema.org/');
        expect(String(node.eventAttendanceMode)).toContain('https://schema.org/');
        expect(node.startDate).toBeTruthy();
        expect(node.endDate).toBeTruthy();
        expect(node.location).toBeTruthy();
      }
      if (item.type === 'Place') {
        expect(node.address).toBeTruthy();
        expect(node.url).toBe(absolute('/spaces/riverfront-hall'));
      }
    });
  }
});
