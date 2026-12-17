export type TmdbLanguage =
  | 'en-US'
  | 'zh-CN'
  | 'hi-IN'
  | 'es-ES'
  | 'fr-FR'
  | 'de-DE'
  | 'ja-JP'
  | 'ko-KR'
  | 'pt-BR'
  | 'ru-RU'
  | 'ar-SA';

export const DEFAULT_TMDB_LANGUAGE: TmdbLanguage = 'en-US';

const LANGUAGE_MAP: Record<string, TmdbLanguage> = {
  en: 'en-US',
  'en-us': 'en-US',
  zh: 'zh-CN',
  'zh-cn': 'zh-CN',
  hi: 'hi-IN',
  'hi-in': 'hi-IN',
  es: 'es-ES',
  'es-es': 'es-ES',
  fr: 'fr-FR',
  'fr-fr': 'fr-FR',
  de: 'de-DE',
  'de-de': 'de-DE',
  ja: 'ja-JP',
  'ja-jp': 'ja-JP',
  ko: 'ko-KR',
  'ko-kr': 'ko-KR',
  pt: 'pt-BR',
  'pt-br': 'pt-BR',
  ru: 'ru-RU',
  'ru-ru': 'ru-RU',
  ar: 'ar-SA',
  'ar-sa': 'ar-SA',
};

export function normalizeTmdbLanguage(value?: string | null): TmdbLanguage {
  const normalized = (value || '').trim().toLowerCase();
  if (LANGUAGE_MAP[normalized]) return LANGUAGE_MAP[normalized];
  if (normalized.startsWith('zh')) return 'zh-CN';
  if (normalized.startsWith('hi')) return 'hi-IN';
  if (normalized.startsWith('es')) return 'es-ES';
  if (normalized.startsWith('fr')) return 'fr-FR';
  if (normalized.startsWith('de')) return 'de-DE';
  if (normalized.startsWith('ja')) return 'ja-JP';
  if (normalized.startsWith('ko')) return 'ko-KR';
  if (normalized.startsWith('pt')) return 'pt-BR';
  if (normalized.startsWith('ru')) return 'ru-RU';
  if (normalized.startsWith('ar')) return 'ar-SA';
  return DEFAULT_TMDB_LANGUAGE;
}

export function getTmdbImageLanguage(language?: string | null): string {
  const lang = normalizeTmdbLanguage(language);
  if (lang === 'zh-CN') return 'zh,en,null';
  if (lang === 'hi-IN') return 'hi,en,null';
  if (lang === 'es-ES') return 'es,en,null';
  if (lang === 'fr-FR') return 'fr,en,null';
  if (lang === 'de-DE') return 'de,en,null';
  if (lang === 'ja-JP') return 'ja,en,null';
  if (lang === 'ko-KR') return 'ko,en,null';
  if (lang === 'pt-BR') return 'pt,en,null';
  if (lang === 'ru-RU') return 'ru,en,null';
  if (lang === 'ar-SA') return 'ar,en,null';
  return 'en,null';
}

export function getStableTmdbImageLanguage(): string {
  return 'en,zh,hi,null';
}

export function getTmdbVideoLanguage(language?: string | null): string {
  return getTmdbImageLanguage(language);
}

export function appendTmdbLanguageParam(
  params: URLSearchParams,
  language?: string | null
): URLSearchParams {
  params.set('tmdbLanguage', normalizeTmdbLanguage(language));
  return params;
}

/** Map app/TMDB language to a short code suitable for player subtitle params (VidFast etc.) */
export function getSubtitleLanguageCode(language?: string | null): string {
  const tmdb = normalizeTmdbLanguage(language);
  const map: Record<string, string> = {
    'en-US': 'en',
    'zh-CN': 'zh',
    'hi-IN': 'hi',
    'es-ES': 'es',
    'fr-FR': 'fr',
    'de-DE': 'de',
    'ja-JP': 'ja',
    'ko-KR': 'ko',
    'pt-BR': 'pt',
    'ru-RU': 'ru',
    'ar-SA': 'ar',
  };
  return map[tmdb] || 'en';
}
