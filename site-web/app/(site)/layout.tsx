import Link from 'next/link';
import type { ReactNode } from 'react';
import { siteName } from '@/lib/site';

const NAV = [
  { href: '/spaces', label: '空间' },
  { href: '/events', label: '活动' },
  { href: '/visit', label: '参观预约' },
  { href: '/about', label: '关于' },
  { href: '/apply', label: '入会申请' },
];

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className='site-header'>
        <div className='inner'>
          <Link className='brand' href='/'>
            {siteName()}
          </Link>
          <nav className='site-nav' aria-label='主导航'>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className='site-footer'>
        <div className='inner'>
          <p>{siteName()} · 演示数据，仅用于技术验证，不含任何真实企业与个人信息。</p>
        </div>
      </footer>
    </>
  );
}
