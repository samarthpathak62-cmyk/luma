import {
  type ProviderConfigEntry,
  AUTO_FALLBACK,
  DEFAULT_PROVIDER_ID,
  FALLBACK_CHAIN,
  PROVIDER_CONFIG,
  RETIRED_PROVIDER_ALIASES,
} from './providers.config';

export type TmdbPlayerMediaType = 'movie' | 'tv';
/** Ab registry-driven hai, isliye string (naye id ke liye type edit nahi karna padega) */
export type TmdbPlayerProviderId = string;

export interface TmdbPlayerProvider {
  id: TmdbPlayerProviderId;
  label: string;
  colorParam?: string;
  subtitleLangParam?: string;
  languages?: string[];
  defaultParams?: Record<string, string>;
  allowsAdvertisingNavigation?: boolean;
  badge?: string;
}

export interface TmdbProviderUrlInput {
  provider?: string | null;
  mediaType?: string | null;
  tmdbId: number | string;
  imdbId?: string | null;
  season?: number | string | null;
  episode?: number | string | null;
  accentColor?: string | null;
  subtitleLang?: string | null;
  audioLang?: string | null;
}

export interface TmdbPlayerPageUrlInput extends TmdbProviderUrlInput {
  title?: string | null;
  year?: string | null;
  poster?: string | null;
  score?: string | null;
}

const SAFE_SANDBOX = 'allow-scripts allow-same-origin allow-presentation';
const URL_BASE_FALLBACK = 'https://luma.invalid';

const ENABLED_ENTRIES: ProviderConfigEntry[] = PROVIDER_CONFIG.filter(
  (entry) => entry.enabled,
);

const ENTRY_BY_ID = new Map<string, ProviderConfigEntry>(
  ENABLED_ENTRIES.map((entry) => [entry.id, entry]),
);

function toProvider(entry: ProviderConfigEntry): TmdbPlayerProvider {
  return {
    id: entry.id,
    label: entry.label,
    colorParam: entry.colorParam,
    subtitleLangParam: entry.subtitleLangParam,
    languages: entry.languages,
    defaultParams: entry.params,
    allowsAdvertisingNavigation: entry.sandbox === 'open',
    badge: entry.badge,
  };
}

/** Menu isi array se banta hai — config me add karo, menu me apne aap aa jayega */
export const TMDB_PLAYER_PROVIDERS: TmdbPlayerProvider[] =
  ENABLED_ENTRIES.map(toProvider);

export const DEFAULT_TMDB_PLAYER_PROVIDER: TmdbPlayerProviderId =
  ENTRY_BY_ID.has(DEFAULT_PROVIDER_ID)
    ? DEFAULT_PROVIDER_ID
    : ENABLED_ENTRIES[0]?.id || 'cinesrc';

/* ───────────────────────── normalizers (unchanged behaviour) ───────────────── */

export function normalizeTmdbPlayerMediaType(
  value?: string | null,
): TmdbPlayerMediaType {
  return value === 'tv' || value === 'show' ? 'tv' : 'movie';
}

export function normalizeTmdbPlayerProvider(
  value?: string | null,
): TmdbPlayerProviderId {
  const normalized = (value || '').trim().toLowerCase();
  const mapped = RETIRED_PROVIDER_ALIASES[normalized] || normalized;
  return ENTRY_BY_ID.has(mapped) ? mapped : DEFAULT_TMDB_PLAYER_PROVIDER;
}

export function normalizePositiveInteger(
  value?: number | string | null,
  fallback = 1,
): number {
  const parsed =
    typeof value === 'number'
      ? value
      : /^\d+$/.test((value || '').toString().trim())
        ? Number(value)
        : NaN;
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return fallback;
  return parsed;
}

export function normalizeTmdbId(value?: number | string | null): number | null {
  const parsed =
    typeof value === 'number'
      ? value
      : /^\d+$/.test((value || '').toString().trim())
        ? Number(value)
        : NaN;
  if (!Number.isSafeInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

/** IMDb id strictly validate — koi URL injection nahi */
export function normalizeImdbId(value?: string | null): string | null {
  const v = (value || '').trim().toLowerCase();
  return /^tt\d{1,10}$/.test(v) ? v : null;
}

/* ───────────────────────── template engine ───────────────── */

function renderTemplate(
  template: string,
  vars: { id: number; imdb: string; s: number; e: number },
): string {
  return template
    .replace(/\{id\}/g, String(vars.id))
    .replace(/\{imdb\}/g, vars.imdb)
    .replace(/\{s\}/g, String(vars.s))
    .replace(/\{e\}/g, String(vars.e));
}

export function getTmdbPlayerProvider(
  value?: string | null,
): TmdbPlayerProvider {
  const entry = ENTRY_BY_ID.get(normalizeTmdbPlayerProvider(value));
  if (!entry) throw new Error('TMDB player provider is not configured');
  return toProvider(entry);
}

export function getTmdbPlayerSandbox(
  value?: string | null,
): string | undefined {
  const entry = ENTRY_BY_ID.get(normalizeTmdbPlayerProvider(value));
  return entry?.sandbox === 'open' ? undefined : SAFE_SANDBOX;
}

export function buildTmdbProviderUrl(input: TmdbProviderUrlInput): string {
  const tmdbId = normalizeTmdbId(input.tmdbId);
  if (!tmdbId) throw new Error('missing tmdb id');

  const mediaType = normalizeTmdbPlayerMediaType(input.mediaType);
  const providerId = normalizeTmdbPlayerProvider(input.provider);
  const entry = ENTRY_BY_ID.get(providerId);
  if (!entry) throw new Error('TMDB player provider is not configured');

  const season = normalizePositiveInteger(input.season, 1);
  const episode = normalizePositiveInteger(input.episode, 1);
  const imdb = normalizeImdbId(input.imdbId) || String(tmdbId);

  const rendered = renderTemplate(mediaType === 'tv' ? entry.tv : entry.movie, {
    id: tmdbId,
    imdb,
    s: season,
    e: episode,
  });

  const url = new URL(rendered, URL_BASE_FALLBACK);

  Object.entries(entry.params || {}).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  // Color: sirf hex allow — query injection impossible
  const hex = (input.accentColor || '')
    .replace(/[^0-9a-fA-F]/g, '')
    .slice(0, 8);
  if (hex && entry.colorParam) {
    url.searchParams.set(entry.colorParam, `${entry.colorPrefix ?? '#'}${hex}`);
  }

  const subtitleLang = (input.subtitleLang || '').trim().toLowerCase();
  if (
    subtitleLang &&
    entry.subtitleLangParam &&
    /^[a-z]{2,3}(-[a-z]{2,4})?$/.test(subtitleLang)
  ) {
    url.searchParams.set(entry.subtitleLangParam, subtitleLang);
  }

  const audioLang = (input.audioLang || '').trim().toLowerCase();
  if (
    audioLang &&
    audioLang !== 'auto' &&
    entry.audioLangParam &&
    /^[a-z]{2,3}$/.test(audioLang)
  ) {
    url.searchParams.set(entry.audioLangParam, audioLang);
  }

  // Internal providers (bingr) relative path return karte hain
  return url.origin === URL_BASE_FALLBACK
    ? `${url.pathname}${url.search}`
    : url.toString();
}

export function buildTmdbPlayerPageUrl(input: TmdbPlayerPageUrlInput): string {
  const params = new URLSearchParams();
  const tmdbId = normalizeTmdbId(input.tmdbId);
  if (tmdbId) params.set('tmdbId', String(tmdbId));

  const mediaType = normalizeTmdbPlayerMediaType(input.mediaType);
  params.set('type', mediaType);
  params.set('provider', normalizeTmdbPlayerProvider(input.provider));

  const title = (input.title || '').trim();
  const year = (input.year || '').trim();
  const poster = (input.poster || '').trim();
  const score = (input.score || '').trim();
  if (title) params.set('title', title);
  if (year) params.set('year', year);
  if (poster) params.set('poster', poster);
  if (score) params.set('score', score);

  if (mediaType === 'tv') {
    params.set('season', String(normalizePositiveInteger(input.season, 1)));
    params.set('episode', String(normalizePositiveInteger(input.episode, 1)));
  }
  return `/play?${params.toString()}`;
}

export function buildTmdbProviderStorageId(input: {
  tmdbId: number | string;
  mediaType: TmdbPlayerMediaType;
  season?: number | string | null;
}): string {
  const tmdbId = normalizeTmdbId(input.tmdbId) || 0;
  const season = normalizePositiveInteger(input.season, 1);
  return input.mediaType === 'tv' ? `${tmdbId}:s${season}` : String(tmdbId);
}

/* ───────────────────────── fallback helpers (naye) ───────────────── */

export function getProviderFallbackChain(): TmdbPlayerProviderId[] {
  const chain = FALLBACK_CHAIN.filter((id) => ENTRY_BY_ID.has(id));
  const rest = ENABLED_ENTRIES.map((e) => e.id).filter(
    (id) => !chain.includes(id),
  );
  return [...chain, ...rest];
}

export function getNextFallbackProvider(
  current?: string | null,
  skip?: ReadonlySet<string> | readonly string[],
): TmdbPlayerProviderId | null {
  const chain = getProviderFallbackChain();
  const cur = normalizeTmdbPlayerProvider(current);
  const skipSet = new Set(skip || []);
  const idx = chain.indexOf(cur);
  return chain.slice(idx + 1).find((id) => !skipSet.has(id)) ?? null;
}

/* ───────────────────────── audio language helpers ───────────────── */

/** Config me declared audio languages ka union (menu ke chips isi se bante hain) */
export function getAvailableAudioLanguages(): string[] {
  const set = new Set<string>();
  ENABLED_ENTRIES.forEach((e) =>
    (e.languages || []).forEach((l) => set.add(l)),
  );
  return Array.from(set);
}

export function providerSupportsAudioLanguage(
  provider: Pick<TmdbPlayerProvider, 'languages'>,
  lang?: string | null,
): boolean {
  if (!lang || lang === 'auto') return true;
  return (provider.languages || []).includes(lang);
}

/**
 * Health-check ke liye sirf config se bane origins (user input kabhi nahi) —
 * isse /api/player/health arbitrary URL fetch nahi kar sakta.
 */
export function getProviderHealthTargets(): { id: string; url: string }[] {
  const targets: { id: string; url: string }[] = [];
  ENABLED_ENTRIES.forEach((entry) => {
    try {
      const url = new URL(entry.movie, URL_BASE_FALLBACK);
      if (url.origin === URL_BASE_FALLBACK) return; // internal (bingr)
      targets.push({ id: entry.id, url: url.origin });
    } catch {
      /* ignore bad template */
    }
  });
  return targets;
}

export function getAutoFallbackSettings() {
  return AUTO_FALLBACK;
}
