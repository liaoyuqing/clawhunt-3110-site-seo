import type { Metadata } from 'next';
import { absoluteUrl, defaultOgImagePath, siteName } from '../site';

export interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
}

export function formatTitle(title: string): string {
  const clean = title.trim();
  if (!clean) throw new Error('page title must not be empty');
  const name = siteName();
  if (clean === name || clean.endsWith(' | ' + name)) return clean;
  return clean + ' | ' + name;
}

export function buildMetadata(input: PageMetaInput): Metadata {
  const description = input.description.trim();
  if (!description) throw new Error('page description must not be empty: ' + input.path);
  const title = formatTitle(input.title);
  const canonical = absoluteUrl(input.path);
  const image = absoluteUrl(input.ogImage ?? defaultOgImagePath());
  const ogType = input.ogType ?? 'website';

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      type: ogType,
      title,
      description,
      url: canonical,
      siteName: siteName(),
      locale: 'zh_CN',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}
