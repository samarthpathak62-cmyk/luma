import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/site-url';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  if (!base) return [];
  const now = new Date();
  return [
    {
      url: `${base}/welcome`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...['about', 'faq', 'report', 'contact', 'privacy', 'terms', 'dmca'].map(
      (p) => ({
        url: `${base}/${p}`,
        lastModified: now,
        changeFrequency: 'monthly' as const,
        priority: 0.3,
      }),
    ),
    {
      url: `${base}/login`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}
