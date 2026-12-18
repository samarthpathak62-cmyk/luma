'use client';

import { Check, Languages } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { persistLanguage } from '@/i18n/client';
import type { AppLanguage } from '@/i18n/resources';
import { supportedLanguages } from '@/i18n/resources';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'control' | 'menuItem' | 'dropdown';
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  zh: '中文',
  hi: 'हिन्दी',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  ja: '日本語',
  ko: '한국어',
  pt: 'Português',
  ru: 'Русский',
  ar: 'العربية',
};

export default function LanguageSwitcher({
  className = '',
  variant = 'dropdown',
}: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const currentLanguage: AppLanguage = (
    supportedLanguages.includes(i18n.language as AppLanguage)
      ? i18n.language
      : 'en'
  ) as AppLanguage;

  const changeLanguage = useCallback(
    (lang: AppLanguage) => {
      void i18n.changeLanguage(lang);
      persistLanguage(lang);
      setOpen(false);
    },
    [i18n],
  );

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (variant === 'menuItem') {
    return (
      <button
        type='button'
        onClick={() => setOpen(!open)}
        className={`ui-glass-row flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-[13px] text-zinc-200 hover:text-white ${className}`}
      >
        <span className='inline-flex min-w-0 items-center gap-2'>
          <Languages className='h-3.5 w-3.5 shrink-0 text-zinc-400' />
          <span className='font-medium'>{t('common.language')}</span>
        </span>
        <span className='text-xs text-zinc-400'>
          {LANGUAGE_NAMES[currentLanguage] || currentLanguage}
        </span>
      </button>
    );
  }

  return (
    <div className={`relative inline-block ${className}`} ref={menuRef}>
      <button
        ref={buttonRef}
        type='button'
        aria-label={t('language.switcherLabel')}
        title={t('language.switcherLabel')}
        onClick={() => setOpen(!open)}
        className='ui-glass-control inline-flex h-11 items-center justify-center gap-1.5 px-3 text-sm'
      >
        <Languages className='h-4 w-4' />
        <span className='hidden sm:inline'>
          {LANGUAGE_NAMES[currentLanguage] || currentLanguage}
        </span>
      </button>
      {open && (
        <div className='absolute right-0 z-50 mt-1 min-w-[160px] overflow-hidden rounded-lg border border-zinc-700/50 bg-zinc-900/95 py-1 shadow-xl backdrop-blur-md'>
          {supportedLanguages.map((lang) => (
            <button
              key={lang}
              type='button'
              onClick={() => changeLanguage(lang)}
              className='flex w-full items-center justify-between px-3 py-2 text-left text-sm text-zinc-200 hover:bg-zinc-800 hover:text-white'
            >
              <span>{LANGUAGE_NAMES[lang] || lang}</span>
              {currentLanguage === lang && (
                <Check className='h-4 w-4 text-emerald-400' />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
