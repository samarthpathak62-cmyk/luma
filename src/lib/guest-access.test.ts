import {
  isExternalEntry,
  isGuestApi,
  isGuestPage,
  isSameSiteRequest,
  isWatchPage,
} from './guest-access';

const h = (o: Record<string, string>) => ({
  get: (k: string) => o[k.toLowerCase()] ?? null,
});

describe('guest access', () => {
  it('lets guests browse but not watch or manage', () => {
    [
      '/',
      '/detail',
      '/search',
      '/discover',
      '/curated/hindi',
      '/person/12',
      '/leaderboard',
    ].forEach((p) => expect(isGuestPage(p)).toBe(true));
    [
      '/play',
      '/player/direct',
      '/my',
      '/admin',
      '/warning',
      '/detailx',
      '/profile',
      '/u/bob',
    ].forEach((p) => expect(isGuestPage(p)).toBe(false));
  });

  it('opens only read-only metadata APIs', () => {
    [
      '/api/tmdb/hero',
      '/api/tmdb/detail',
      '/api/trailers/imdb/media',
      '/api/ratings/summary',
    ].forEach((p) => expect(isGuestApi(p)).toBe(true));
    [
      '/api/tmdb/resolve',
      '/api/favorites',
      '/api/playrecords',
      '/api/player/resolve',
      '/api/admin/config',
      '/api/tmdb/heroic',
      '/api/ratings',
    ].forEach((p) => expect(isGuestApi(p)).toBe(false));
  });

  it('flags watch pages', () => {
    expect(isWatchPage('/play')).toBe(true);
    expect(isWatchPage('/player/direct')).toBe(true);
    expect(isWatchPage('/playlist')).toBe(false);
  });

  it('checks same-site requests', () => {
    expect(isSameSiteRequest(h({ 'sec-fetch-site': 'same-origin' }))).toBe(
      true,
    );
    expect(isSameSiteRequest(h({ 'sec-fetch-site': 'cross-site' }))).toBe(
      false,
    );
    expect(isSameSiteRequest(h({ 'sec-fetch-site': 'none' }))).toBe(false);
    expect(
      isSameSiteRequest(h({ host: 'a.com', referer: 'https://a.com/x' })),
    ).toBe(true);
    expect(
      isSameSiteRequest(h({ host: 'a.com', origin: 'https://evil.com' })),
    ).toBe(false);
    expect(isSameSiteRequest(h({ host: 'a.com' }))).toBe(false);
  });
});

describe('isExternalEntry', () => {
  const nav = { 'sec-fetch-dest': 'document', host: 'a.com' };
  it('treats typed/bookmarked/shared/cross-site opens as external', () => {
    expect(isExternalEntry(h({ ...nav, 'sec-fetch-site': 'none' }))).toBe(true);
    expect(
      isExternalEntry(
        h({
          ...nav,
          'sec-fetch-site': 'cross-site',
          referer: 'https://google.com/',
        }),
      ),
    ).toBe(true);
    expect(isExternalEntry(h({ host: 'a.com' }))).toBe(true); // crawler / old browser, no headers
  });
  it('does not redirect in-app navigation or reloads', () => {
    expect(
      isExternalEntry(h({ ...nav, 'sec-fetch-site': 'same-origin' })),
    ).toBe(false);
    expect(
      isExternalEntry(
        h({
          ...nav,
          'sec-fetch-site': 'none',
          referer: 'https://a.com/detail?id=1',
        }),
      ),
    ).toBe(false);
    expect(
      isExternalEntry(h({ host: 'a.com', referer: 'https://a.com/login' })),
    ).toBe(false);
  });
  it('ignores router/prefetch/data requests', () => {
    expect(
      isExternalEntry(h({ ...nav, rsc: '1', 'sec-fetch-site': 'none' })),
    ).toBe(false);
    expect(
      isExternalEntry(
        h({ 'sec-fetch-dest': 'empty', 'sec-fetch-site': 'none' }),
      ),
    ).toBe(false);
  });
});

describe('rewards routes', () => {
  it('opens only the leaderboard to guests', () => {
    expect(isGuestApi('/api/gamification/leaderboard')).toBe(true);
    ['me', 'ping', 'claim', 'profile', 'user'].forEach((x) =>
      expect(isGuestApi(`/api/gamification/${x}`)).toBe(false),
    );
  });
});
