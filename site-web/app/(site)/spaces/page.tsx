import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedSpaces } from '@/lib/mocks/content';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: '空间一览',
  description:
    '浏览全部已发布的会员空间，按容纳人数、设备配置与所在区域筛选，并查看可预约档期。',
  path: '/spaces',
});

export default function SpacesPage() {
  const spaces = getPublishedSpaces();

  return (
    <div className='page'>
      <h1>空间一览</h1>
      <p className='lede'>共 {spaces.length} 个已发布空间，容量从 12 人到 120 人，覆盖会议、路演、展陈与洽谈场景。</p>
      <div className='grid'>
        {spaces.map((space) => (
          <article className='card' key={space.slug}>
            <h3>
              <Link href={'/spaces/' + space.slug}>{space.name}</Link>
            </h3>
            <p>{space.summary}</p>
            <p className='meta'>
              <span className='badge'>容纳 {space.capacity} 人</span>
              {space.address.street}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
