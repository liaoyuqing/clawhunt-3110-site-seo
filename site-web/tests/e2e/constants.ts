export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.member-space.example';
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || '云栖会员空间';

export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/spaces',
  '/events',
  '/visit',
  '/apply',
  '/spaces/riverfront-hall',
  '/spaces/garden-boardroom',
  '/events/annual-member-summit',
  '/events/city-chapter-mixer',
] as const;

export const DRAFT_SPACE_SLUG = 'draft-atrium';
export const DRAFT_PREVIEW_TOKEN = 'pv-atrium-2f7c';

export function absolute(pathname: string): string {
  if (pathname === '/' || pathname === '') return SITE_URL;
  return SITE_URL + (pathname.startsWith('/') ? pathname : '/' + pathname);
}
