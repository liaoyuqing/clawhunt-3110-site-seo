import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { resolveSpaceForView } from '@/lib/mocks/content';
import { placeJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

type PageProps = {
  params: { slug: string };
  searchParams: { preview_token?: string | string[] };
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const resolved = resolveSpaceForView(params.slug, searchParams.preview_token);
  if (!resolved) notFound();

  const meta = buildMetadata({
    title: resolved.space.name,
    description: resolved.space.summary,
    path: '/spaces/' + params.slug,
    ogImage: resolved.space.og_image,
  });

  if (!resolved.preview) return meta;
  return { ...meta, robots: { index: false, follow: false } };
}

export default function SpaceDetailPage({ params, searchParams }: PageProps) {
  const resolved = resolveSpaceForView(params.slug, searchParams.preview_token);
  if (!resolved) notFound();

  const { space, preview } = resolved;

  return (
    <div className='page'>
      <JsonLd data={placeJsonLd(space)} />
      <p className='meta'>
        <Link href='/spaces'>空间一览</Link> / {space.name}
      </p>
      <h1>{space.name}</h1>
      <p className='lede'>{space.description}</p>
      {preview ? (
        <p className='notice'>
          当前为预览模式：该空间尚未发布，页面已输出 noindex，且不会出现在站点地图中。
        </p>
      ) : null}

      <h2>基本信息</h2>
      <table>
        <tbody>
          <tr>
            <th>容纳人数</th>
            <td>{space.capacity} 人</td>
          </tr>
          <tr>
            <th>地址</th>
            <td>
              {space.address.locality} {space.address.region} {space.address.street}
            </td>
          </tr>
          <tr>
            <th>设备与特色</th>
            <td>{space.features.join('、')}</td>
          </tr>
          <tr>
            <th>更新时间</th>
            <td>{space.updated_at.slice(0, 10)}</td>
          </tr>
        </tbody>
      </table>

      <h2>预约方式</h2>
      <p className='lede'>
        通过参观预约页面提交意向时间，会员顾问会确认档期与设备需求。预约管理页仅对内部开放，不参与搜索收录。
      </p>
      <p>
        <Link href='/visit'>前往参观预约</Link>
      </p>
    </div>
  );
}
