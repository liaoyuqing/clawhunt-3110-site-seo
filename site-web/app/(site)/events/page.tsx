import type { Metadata } from 'next';
import Link from 'next/link';
import { formatEventRange } from '@/lib/format';
import { listPublicEvents } from '@/lib/mocks/content';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: '活动日历',
  description:
    '查看近期公开活动，包括会员大会、产业对接会与城市分会联谊，支持按时间与形式筛选。',
  path: '/events',
});

const STATUS_LABEL: Record<string, string> = {
  scheduled: '按计划',
  cancelled: '已取消',
  postponed: '已延期',
};

export default function EventsPage() {
  const events = listPublicEvents();

  return (
    <div className='page'>
      <h1>活动日历</h1>
      <p className='lede'>仅列出公开活动，内部沟通会与非公开活动不会出现在此页，也不会进入站点地图。</p>
      <table>
        <thead>
          <tr>
            <th>时间</th>
            <th>活动</th>
            <th>地点</th>
            <th>状态</th>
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
              <td>{STATUS_LABEL[event.status]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
