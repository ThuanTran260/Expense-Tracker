import { type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { translations, type Language } from '../i18n/translations';
import { LanguageContext } from './languageContextObject';

function resolvePath(dict: unknown, keyPath: string): unknown {
  const keys = keyPath.split('.');
  let current: unknown = dict;
  for (const key of keys) {
    if (current && typeof current === 'object' && key in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return current;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const rawLang = user?.settings?.language;
  const language: Language = rawLang === 'en' || rawLang === 'vi' ? rawLang : 'vi';

  const t = (keyPath: string): string => {
    const val = resolvePath(translations[language], keyPath);
    if (typeof val === 'string') return val;
    const fallback = resolvePath(translations.vi, keyPath);
    return typeof fallback === 'string' ? fallback : keyPath;
  };

  const tList = (keyPath: string): string[] => {
    const val = resolvePath(translations[language], keyPath);
    if (Array.isArray(val)) return val as string[];
    const fallback = resolvePath(translations.vi, keyPath);
    return Array.isArray(fallback) ? (fallback as string[]) : [];
  };

  return (
    <LanguageContext.Provider value={{ language, t, tList }}>
      {children}
    </LanguageContext.Provider>
  );
}
