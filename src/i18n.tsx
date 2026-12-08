// Bangla + English for Laundry Love.
//
// Every visible string is written as t('English', 'বাংলা') right where it is used,
// so the two languages always sit side by side and neither can go missing.
// The language is remembered per device (each person picks their own) and is
// not part of the shared laundry data.

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export type Lang = 'bn' | 'en';

const LANG_KEY = 'laundry-love:lang';

function readStored(): Lang | null {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === 'bn' || v === 'en' ? v : null;
  } catch {
    return null;
  }
}

let current: Lang = readStored() ?? 'bn';

/** Switches the language without React (used by tests and the provider). */
export function setCurrentLang(l: Lang): void {
  current = l;
}

/** The language in use right now. */
export function getLang(): Lang {
  return current;
}

/** Pick the English or the Bangla text for the current language. */
export function t(en: string, bn: string): string {
  return current === 'bn' ? bn : en;
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/** Converts 0-9 to Bangla digits when Bangla is on (leaves everything else alone). */
export function num(v: string | number): string {
  const s = String(v);
  return current === 'bn' ? s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]) : s;
}

/** Locale for dates: Bangla dates use Bangla month names and digits. */
export function dateLocale(): string {
  return current === 'bn' ? 'bn-BD' : 'en-GB';
}

/** A label table whose values follow the current language: STATUS_LABEL[s] keeps working. */
export function bi<K extends string>(table: Record<K, [en: string, bn: string]>): Record<K, string> {
  const out = {} as Record<K, string>;
  for (const k of Object.keys(table) as K[]) {
    Object.defineProperty(out, k, { get: () => t(table[k][0], table[k][1]), enumerable: true });
  }
  return out;
}

interface LangValue {
  lang: Lang;
  /** True until the person has chosen a language on this device. */
  firstVisit: boolean;
  setLang: (l: Lang) => void;
}

const LangContext = createContext<LangValue | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState<Lang>(current);
  const [firstVisit, setFirstVisit] = useState(() => readStored() === null);

  const setLang = useCallback((l: Lang) => {
    setCurrentLang(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      // Private mode: the choice simply is not remembered.
    }
    document.documentElement.lang = l;
    setFirstVisit(false);
    setState(l);
  }, []);

  if (typeof document !== 'undefined') document.documentElement.lang = lang;

  return <LangContext.Provider value={{ lang, firstVisit, setLang }}>{children}</LangContext.Provider>;
}

export function useLang(): LangValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside <LangProvider>');
  return ctx;
}
