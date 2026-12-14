/* eslint-disable react-refresh/only-export-components --
   This is the shared i18n module: the provider component lives alongside its
   useI18n hook and the locales list by design (every consumer imports from
   here). Splitting them only to satisfy Fast Refresh would add churn for no
   runtime benefit. */
import { createContext, useContext, useLayoutEffect, useMemo, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { fi } from './fi';
import { en } from './en';
import { ru } from './ru';
import { et } from './et';
import { uk } from './uk';

import type { Locale } from './locale';
export type { Locale } from './locale';
export type Translations = typeof fi;

const translations: Record<Locale, Translations> = { fi, en, ru, et, uk };
const LANG_CODES = new Set<string>(['en', 'ru', 'et', 'uk']);

export const locales: { code: Locale; label: string; flag: string }[] = [
  { code: 'fi', label: 'Suomi', flag: '\ud83c\uddeb\ud83c\uddee' },
  { code: 'en', label: 'English', flag: '\ud83c\uddec\ud83c\udde7' },
  { code: 'ru', label: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', flag: '\ud83c\uddf7\ud83c\uddfa' },
  { code: 'et', label: 'Eesti', flag: '\ud83c\uddea\ud83c\uddea' },
  { code: 'uk', label: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', flag: '\ud83c\uddfa\ud83c\udde6' },
];

interface I18nContextType {
  locale: Locale;
  t: Translations;
  setLocale: (locale: Locale) => void;
  localePath: (path: string) => string;
}

const I18nContext = createContext<I18nContextType>(null!);

// A page can grow or shrink in translation. Locate the same section instead
// of reusing the URL fragment, which may be many screens away by now.
function translationPlace() {
  const top = window.scrollY;
  if (top < 1) return { top: 0 };
  const bar = document.querySelector('.masthead')?.getBoundingClientRect().bottom ?? 0;
  const probe = bar + Math.min(115, innerHeight * .17);
  let nearest: HTMLElement | undefined;
  for (const section of document.querySelectorAll<HTMLElement>('main :is(section,article,div,form)[id]')) {
    if (section.closest('dialog,[hidden]')) continue;
    const rect = section.getBoundingClientRect();
    if (rect.height > 64 && rect.top <= probe && rect.bottom > probe) nearest = section;
  }
  return nearest
    ? { top, section: nearest.id, offset: nearest.getBoundingClientRect().top }
    : { top };
}

function detectLocale(pathname: string): Locale {
  const seg = pathname.split('/')[1];
  return LANG_CODES.has(seg) ? (seg as Locale) : 'fi';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const locale: Locale = detectLocale(location.pathname);

  // Keep <html lang> in sync on client-side navigation / language change
  // (SSR/prerender sets it correctly on first load).
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = translations[locale];

  const localePath = useMemo(() => {
    return (path: string) => {
      if (locale === 'fi') return path;
      return `/${locale}${path}`;
    };
  }, [locale]);

  const setLocale = (newLocale: Locale) => {
    if (newLocale === locale) return;
    const currentPath = location.pathname;
    const stripped = currentPath.replace(/^\/(en|ru|et|uk)/, '') || '/';
    const pathname = newLocale === 'fi' ? stripped : `/${newLocale}${stripped}`;
    navigate({ pathname, search: location.search, hash: location.hash }, {
      state: { ...location.state, translationPlace: translationPlace() },
    });
  };

  return (
    <I18nContext.Provider value={{ locale, t, setLocale, localePath }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
