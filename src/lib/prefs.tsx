import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { translate, type CopyKey, type UiLang } from './i18n';

export type Theme = 'light' | 'dark';

interface Prefs {
  theme: Theme;
  lang: UiLang;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setLang: (lang: UiLang) => void;
  t: (key: CopyKey) => string;
}

const KEY = 'cbt-prefs';
const PrefsContext = createContext<Prefs | null>(null);

function readPrefs(): { theme: Theme; lang: UiLang } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { theme: 'light', lang: 'en' };
    const parsed = JSON.parse(raw) as { theme?: Theme; lang?: UiLang };
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      lang: parsed.lang === 'hi' ? 'hi' : 'en',
    };
  } catch {
    return { theme: 'light', lang: 'en' };
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => readPrefs().theme);
  const [lang, setLangState] = useState<UiLang>(() => readPrefs().lang);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem(KEY, JSON.stringify({ theme, lang }));
  }, [theme, lang]);

  const value = useMemo<Prefs>(
    () => ({
      theme,
      lang,
      setTheme: setThemeState,
      toggleTheme: () => setThemeState((current) => (current === 'dark' ? 'light' : 'dark')),
      setLang: setLangState,
      t: (key) => translate(lang, key),
    }),
    [theme, lang],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
