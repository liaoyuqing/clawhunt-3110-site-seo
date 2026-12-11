import type { Metadata } from 'next';
import JsonLd from '@/components/JsonLd';
import { aboutPageJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: '关于我们',
  description:
    '了解会员空间平台的定位、运营团队与服务网络，以及从场地运营走向产业资源连接的路径。',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className='page'>
      <JsonLd data={aboutPageJsonLd()} />
      <h1>关于会员空间平台</h1>
      <p className='lede'>
        平台由园区运营团队发起，把分散的会议室、展厅与洽谈区统一编排，再把会员企业的需求沉淀为可检索的资源目录。
      </p>

      <h2>我们在做什么</h2>
      <ul className='plain'>
        <li>空间运营：把场地的档期、设备与容量整理成可预约的标准化资源。</li>
        <li>活动运营：把会员大会、产业对接会与城市分会活动做成可检索的日历。</li>
        <li>资源对接：按行业与需求标签，把采购方与供应方匹配到同一张桌子上。</li>
      </ul>

      <h2>服务网络</h2>
      <p className='lede'>
        目前覆盖一个园区内的七个空间，服务约一百家会员企业。所有对外页面均使用虚构的演示数据，不包含任何真实企业名称与个人信息。
      </p>
    </div>
  );
}
