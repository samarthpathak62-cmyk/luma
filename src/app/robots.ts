import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/site-url';

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/welcome',
          '/login',
          '/about',
          '/faq',
          '/report',
          '/contact',
          '/privacy',
          '/terms',
          '/dmca',
        ],
        // Private / account / API areas stay out of search results.
        disallow: [
          '/api/',
          '/admin',
          '/play',
          '/player/',
          '/my',
          '/warning',
          '/detail',
          '/search',
          '/discover',
          '/curated',
          '/person',
          '/profile',
          '/u/',
          '/leaderboard',
        ],
      },
    ],
    ...(base ? { sitemap: `${base}/sitemap.xml`, host: base } : {}),
  };
}
