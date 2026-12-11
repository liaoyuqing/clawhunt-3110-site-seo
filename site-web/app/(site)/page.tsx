import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { formatEventRange } from '@/lib/format';
import { getPublishedSpaces, getPublicEvents } from '@/lib/mocks/content';
import { organizationJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';
import { sitemapEventWindow } from '@/lib/seo/window';

export const metadata: Metadata = buildMetadata({
  title: '首页',
  description:
    '面向商务会员企业的空间预订、活动日历与资源对接入口，提供场地、活动与入会申请的一站式服务。',
  path: '/',
});

export default function HomePage() {
  const spaces = getPublishedSpaces();
  const window = sitemapEventWindow(new Date());
  const events = getPublicEvents(window.from, window.to);

  return (
    <div className='page'>
      <JsonLd data={organizationJsonLd()} />
      <h1>把场地、活动与产业资源放在同一个入口</h1>
      <p className='lede'>
        会员空间平台面向商务会员企业，提供可预约的空间、公开活动日历与入会申请通道。本页数据来自前端桩，
        与后端内容中台的对接点写在 README 中。
      </p>

      <h2>会员空间</h2>
      <div className='grid'>
        {spaces.map((space) => (
          <article className='card' key={space.slug}>
            <h3>
              <Link href={'/spaces/' + space.slug}>{space.name}</Link>
            </h3>
            <p>{space.summary}</p>
            <p className='meta'>
              <span className='badge'>容纳 {space.capacity} 人</span>
              {space.address.locality} · {space.address.street}
            </p>
          </article>
        ))}
      </div>

      <h2>近期公开活动</h2>
      <table>
        <thead>
          <tr>
            <th>时间</th>
            <th>活动</th>
            <th>地点</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.slug}>
              <td>{formatEventRange(event.starts_at, event.ends_at)}</td>
              <td>
                <Link href={'/events/' + event.slug}>{event.title}</Link>
              </td>
              <td>{event.venue_name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
