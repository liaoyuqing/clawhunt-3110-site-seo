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
  if (!resolved || !resolved.preview) notFound();

  return {
    ...buildMetadata({
      title: '预览 · ' + resolved.space.name,
      description: '内容预览页，仅用于编辑校对与内部评审，不参与搜索引擎收录。',
      path: '/preview/' + params.slug,
      ogImage: resolved.space.og_image,
    }),
    robots: { index: false, follow: false },
  };
}

export default function PreviewPage({ params, searchParams }: PageProps) {
  const resolved = resolveSpaceForView(params.slug, searchParams.preview_token);
  if (!resolved || !resolved.preview) notFound();

  const { space } = resolved;

  return (
    <div className='page'>
      <JsonLd data={placeJsonLd(space)} />
      <p className='notice'>
        预览模式：凭预览令牌访问，页面已输出 noindex，robots.txt 亦声明 Disallow: /preview。
      </p>
      <h1>{space.name}</h1>
      <p className='lede'>{space.description}</p>
      <h2>预览信息</h2>
      <table>
        <tbody>
          <tr>
            <th>发布状态</th>
            <td>未发布</td>
          </tr>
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
        </tbody>
      </table>
      <p>
        <Link href='/spaces'>返回空间一览</Link>
      </p>
    </div>
  );
}
