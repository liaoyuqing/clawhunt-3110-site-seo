import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: '参观预约',
  description:
    '预约到访参观会员空间，选择到访时间与意向空间，由会员顾问在预约管理页确认安排。',
  path: '/visit',
});

export default function VisitPage() {
  return (
    <div className='page'>
      <h1>参观预约</h1>
      <p className='lede'>
        每个工作日的 10:00 与 14:00 各安排两场到访，单场不超过八人。提交意向后，会员顾问会在一个工作日内确认档期。
      </p>

      <h2>到访流程</h2>
      <ul className='plain'>
        <li>提交意向：选择日期、时段与意向空间。</li>
        <li>顾问确认：核对档期与人数，确认后发送到访凭证。</li>
        <li>现场接待：前台凭凭证核验，由顾问带领参观并介绍设备。</li>
      </ul>

      <h2>预约管理</h2>
      <p className='lede'>
        预约记录由会员顾问在内部管理页维护。该页面不对外推广，已通过 robots.txt 与页面级 noindex 两层规则排除收录。
      </p>
      <p className='meta'>对应的内部入口路径为 /visit/manage，仅限运营团队使用。</p>
    </div>
  );
}
