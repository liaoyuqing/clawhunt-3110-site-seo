import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { formatEventRange } from '@/lib/format';
import { getEventBySlug } from '@/lib/mocks/content';
import { eventJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';
import type { AttendanceMode, EventStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: { slug: string };
};

const STATUS_LABEL: Record<EventStatus, string> = {
  scheduled: '按计划举行',
  cancelled: '已取消',
  postponed: '已延期',
};

const ATTENDANCE_LABEL: Record<AttendanceMode, string> = {
  offline: '线下',
  online: '线上',
  mixed: '线上线下同步',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const event = getEventBySlug(params.slug);
  if (!event) notFound();

  return buildMetadata({
    title: event.title,
    description: event.summary,
    path: '/events/' + params.slug,
    ogType: 'article',
  });
}

export default function EventDetailPage({ params }: PageProps) {
  const event = getEventBySlug(params.slug);
  if (!event) notFound();

  return (
    <div className='page'>
      <JsonLd data={eventJsonLd(event)} />
      <p className='meta'>
        <Link href='/events'>活动日历</Link> / {event.title}
      </p>
      <h1>{event.title}</h1>
      <p className='lede'>{event.description}</p>

      <h2>活动信息</h2>
      <table>
        <tbody>
          <tr>
            <th>时间</th>
            <td>{formatEventRange(event.starts_at, event.ends_at)}</td>
          </tr>
          <tr>
            <th>地点</th>
            <td>{event.venue_name}</td>
          </tr>
          <tr>
            <th>地址</th>
            <td>
              {event.address.locality} {event.address.region} {event.address.street}
            </td>
          </tr>
          <tr>
            <th>状态</th>
            <td>{STATUS_LABEL[event.status]}</td>
          </tr>
          <tr>
            <th>参与方式</th>
            <td>{ATTENDANCE_LABEL[event.attendance]}</td>
          </tr>
        </tbody>
      </table>
      <p className='lede'>凭会员编号报名，活动开始前一个工作日会收到排期与入场确认。</p>
    </div>
  );
}
