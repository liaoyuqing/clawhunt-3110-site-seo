const FALLBACK_SITE_NAME = '云栖会员空间';
const FALLBACK_SITE_URL = 'https://www.member-space.example';
const FALLBACK_OG_IMAGE = '/og-default.png';

function readEnv(key: string, fallback: string): string {
  const raw = process.env[key];
  if (typeof raw !== 'string') return fallback;
  const value = raw.trim();
  return value.length > 0 ? value : fallback;
}

export function siteName(): string {
  return readEnv('NEXT_PUBLIC_SITE_NAME', FALLBACK_SITE_NAME);
}

export function siteUrl(): string {
  return readEnv('NEXT_PUBLIC_SITE_URL', FALLBACK_SITE_URL).replace(/\/+$/, '');
}

export function defaultOgImagePath(): string {
  return readEnv('NEXT_PUBLIC_DEFAULT_OG_IMAGE', FALLBACK_OG_IMAGE);
}

export function absoluteUrl(pathname: string): string {
  if (/^https?:\/\//i.test(pathname)) return pathname;
  const base = siteUrl() + '/';
  const relative = pathname.startsWith('/') ? pathname.slice(1) : pathname;
  const resolved = new URL(relative, base).toString();
  // 站点根在 Next 的 metadata 里被规范成不带尾斜杠的 origin，这里保持同一形态。
  return resolved === base ? siteUrl() : resolved;
}
