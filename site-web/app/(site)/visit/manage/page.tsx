import type { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  ...buildMetadata({
    title: '预约管理',
    description:
      '会员顾问使用的预约管理页，仅在内部工作台入口开放，不参与搜索引擎收录。',
    path: '/visit/manage',
  }),
  robots: { index: false, follow: false },
};

const ROWS = [
  { member: 'M-0417', space: '滨江会客厅', slot: '周三 14:00 - 16:00', status: '待确认' },
  { member: 'M-0523', space: '花园会议室', slot: '周四 10:00 - 12:00', status: '已确认' },
  { member: 'M-0688', space: '云端演播厅', slot: '周五 09:00 - 18:00', status: '待确认' },
];

export default function ManagePage() {
  return (
    <div className='page'>
      <h1>预约管理</h1>
      <p className='notice'>
        内部页面：已输出 noindex，robots.txt 中声明 Disallow: /visit/manage，且不进入站点地图。
      </p>
      <p className='lede'>下列排期为前端桩数据，用于验证页面结构与抓取规则，接入预约接口后替换为实时记录。</p>
      <table>
        <thead>
          <tr>
            <th>会员编号</th>
            <th>空间</th>
            <th>时段</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.member}>
              <td>{row.member}</td>
              <td>{row.space}</td>
              <td>{row.slot}</td>
              <td>{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
