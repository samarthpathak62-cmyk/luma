'use client';

import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import { type TmdbLanguage, normalizeTmdbLanguage } from '@/lib/tmdb-language';

import {
  type AppLanguage,
  fallbackLanguage,
  resources,
  supportedLanguages,
} from './resources';

export const LANGUAGE_STORAGE_KEY = 'luma-language';

function normalizeLanguage(value?: string | null): AppLanguage {
  const normalized = (value || '').toLowerCase();
  if (normalized.startsWith('zh')) return 'zh';
  if (normalized.startsWith('hi')) return 'hi';
  if (normalized.startsWith('es')) return 'es';
  if (normalized.startsWith('fr')) return 'fr';
  if (normalized.startsWith('de')) return 'de';
  if (normalized.startsWith('ja')) return 'ja';
  if (normalized.startsWith('ko')) return 'ko';
  if (normalized.startsWith('pt')) return 'pt';
  if (normalized.startsWith('ru')) return 'ru';
  if (normalized.startsWith('ar')) return 'ar';
  if (normalized.startsWith('en')) return 'en';
  // Check if it's a supported language
  if (supportedLanguages.includes(normalized as AppLanguage)) {
    return normalized as AppLanguage;
  }
  return fallbackLanguage;
}

export function getInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') {
    return fallbackLanguage;
  }

  const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (storedLanguage) {
    return normalizeLanguage(storedLanguage);
  }

  return normalizeLanguage(window.navigator.language);
}

export function persistLanguage(language: AppLanguage) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  const htmlLang =
    language === 'zh'
      ? 'zh-CN'
      : language === 'hi'
        ? 'hi-IN'
        : language === 'es'
          ? 'es-ES'
          : language === 'fr'
            ? 'fr-FR'
            : language === 'de'
              ? 'de-DE'
              : language === 'ja'
                ? 'ja-JP'
                : language === 'ko'
                  ? 'ko-KR'
                  : language === 'pt'
                    ? 'pt-BR'
                    : language === 'ru'
                      ? 'ru-RU'
                      : language === 'ar'
                        ? 'ar-SA'
                        : 'en';
  document.documentElement.lang = htmlLang;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
}

export function getCurrentTmdbLanguage(language?: string): TmdbLanguage {
  return normalizeTmdbLanguage(
    language || i18next.language || getInitialLanguage(),
  );
}

if (!i18next.isInitialized) {
  void i18next.use(initReactI18next).init({
    resources,
    lng: fallbackLanguage,
    fallbackLng: fallbackLanguage,
    returnNull: false,
    supportedLngs: supportedLanguages,
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });
}

export default i18next;
