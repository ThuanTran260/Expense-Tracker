import { createContext } from 'react';
import type { Language } from '../i18n/translations';

export interface LanguageContextType {
  language: Language;
  t: (keyPath: string) => string;
  tList: (keyPath: string) => string[];
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
