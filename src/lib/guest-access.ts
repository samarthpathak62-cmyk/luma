/**
 * Guest (not signed in) access rules. Visitors may browse; watching, favorites,
 * history and admin still need an account. Pure functions so middleware and tests share them.
 */

const GUEST_PAGE_PREFIXES = [
  '/detail',
  '/search',
  '/discover',
  '/curated',
  '/person',
];

/** Read-only metadata endpoints the browse pages need. */
const GUEST_API_PREFIXES = [
  '/api/tmdb/hero',
  '/api/tmdb/discover',
  '/api/tmdb/search',
  '/api/tmdb/detail',
  '/api/tmdb/person',
  '/api/tmdb/recommendations',
  '/api/trailers/',
];

/** Pages that need an account and should say why when a guest is sent to sign in. */
const WATCH_PREFIXES = ['/play', '/player'];

const under = (pathname: string, prefix: string) =>
  pathname === prefix ||
  pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`);

export function isGuestPage(pathname: string): boolean {
  return (
    pathname === '/' || GUEST_PAGE_PREFIXES.some((p) => under(pathname, p))
  );
}

export function isGuestApi(pathname: string): boolean {
  return GUEST_API_PREFIXES.some((p) =>
    p.endsWith('/') ? pathname.startsWith(p) : under(pathname, p),
  );
}

export function isWatchPage(pathname: string): boolean {
  return WATCH_PREFIXES.some((p) => under(pathname, p));
}

interface HeaderReader {
  get(name: string): string | null;
}

/**
 * Light same-site check so the open metadata endpoints are used by our own pages,
 * not as a free public TMDB proxy. It is a speed bump, not a security boundary.
 */
export function isSameSiteRequest(headers: HeaderReader): boolean {
  const fetchSite = headers.get('sec-fetch-site');
  if (fetchSite) return fetchSite === 'same-origin';

  const host = headers.get('host');
  const source = headers.get('origin') || headers.get('referer');
  if (!host || !source) return false;
  try {
    return new URL(source).host === host;
  } catch {
    return false;
  }
}
