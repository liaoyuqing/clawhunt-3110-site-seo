import { describe, expect, it, vi } from 'vitest';
import { buildMetadata, formatTitle } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/site';

type OpenGraphShape = { images: Array<{ url: string; width: number; height: number }> };

describe('formatTitle', () => {
  it('appends the site name from the environment', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_NAME', '测试站点');
    expect(formatTitle('关于我们')).toBe('关于我们 | 测试站点');
  });

  it('does not append the site name twice', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_NAME', '测试站点');
    expect(formatTitle('关于我们 | 测试站点')).toBe('关于我们 | 测试站点');
  });

  it('rejects an empty page title', () => {
    expect(() => formatTitle('   ')).toThrow(/title/);
  });
});

describe('buildMetadata', () => {
  it('builds absolute canonical, description and default og image', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    vi.stubEnv('NEXT_PUBLIC_SITE_NAME', '云栖会员空间');

    const meta = buildMetadata({
      title: '空间一览',
      description: '浏览全部已发布的会员空间，按容纳人数、设备配置与所在区域筛选，并查看可预约档期。',
      path: '/spaces',
    });

    expect(meta.title).toEqual({ absolute: '空间一览 | 云栖会员空间' });
    expect(meta.description).toBe(
      '浏览全部已发布的会员空间，按容纳人数、设备配置与所在区域筛选，并查看可预约档期。',
    );
    expect(meta.alternates?.canonical).toBe('https://www.member-space.example/spaces');

    const openGraph = meta.openGraph as unknown as OpenGraphShape;
    expect(openGraph.images).toHaveLength(1);
    expect(openGraph.images[0].url).toBe('https://www.member-space.example/og-default.png');
    expect(openGraph.images[0].width).toBe(1200);
    expect(openGraph.images[0].height).toBe(630);
  });

  it('uses the page og image when one is provided', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const meta = buildMetadata({
      title: '滨江会客厅',
      description: '临江多功能厅，课桌式可容纳八十人，适合产业对接会、会员大会与中型路演。',
      path: '/spaces/riverfront-hall',
      ogImage: '/og/spaces/riverfront-hall.png',
    });
    const openGraph = meta.openGraph as unknown as OpenGraphShape;
    expect(openGraph.images[0].url).toBe(
      'https://www.member-space.example/og/spaces/riverfront-hall.png',
    );
  });

  it('normalizes a site url with a trailing slash', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example/');
    expect(absoluteUrl('/about')).toBe('https://www.member-space.example/about');
  });

  it('keeps the canonical absolute for nested paths', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://www.member-space.example');
    const meta = buildMetadata({
      title: '年度会员大会',
      description: '全体会员企业年度闭门大会，发布年度资源对接报告与下一年度空间计划。',
      path: '/events/annual-member-summit',
      ogType: 'article',
    });
    expect(meta.alternates?.canonical).toBe(
      'https://www.member-space.example/events/annual-member-summit',
    );
  });

  it('throws when the description is empty', () => {
    expect(() =>
      buildMetadata({ title: '空白', description: '   ', path: '/blank' }),
    ).toThrow(/description/);
  });
});
