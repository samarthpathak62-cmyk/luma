/** Public site URL (set NEXT_PUBLIC_SITE_URL in Cloudflare). No trailing slash. */
export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (!/^https?:\/\/[^\s/]+/i.test(raw)) return '';
  return raw;
}
