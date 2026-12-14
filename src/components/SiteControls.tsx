import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Moon, Sun, UserRound } from 'lucide-react';
import { useAuth } from '../lib/session';
import { usePrefs, type Theme } from '../lib/prefs';
import type { UiLang } from '../lib/i18n';

export function ThemeButton() {
  const { theme, toggleTheme, t } = usePrefs();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="grid h-9 w-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
      aria-label={dark ? t('themeToLight') : t('themeToDark')}
      title={dark ? t('themeToLight') : t('themeToDark')}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function LanguageSwitch() {
  const { lang, setLang, t } = usePrefs();
  return (
    <div className="flex rounded-full border border-slate-200 p-0.5 text-xs font-semibold dark:border-slate-700" role="group" aria-label={t('language')}>
      {(['en', 'hi'] as UiLang[]).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          className={`rounded-full px-2.5 py-1 ${lang === code ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
        >
          {code === 'en' ? 'EN' : 'हि'}
        </button>
      ))}
    </div>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
  return letters || '?';
}

const TONES: Record<Theme, string[]> = {
  light: ['bg-indigo-600', 'bg-sky-600', 'bg-emerald-600', 'bg-violet-600', 'bg-rose-600'],
  dark: ['bg-indigo-500', 'bg-sky-500', 'bg-emerald-500', 'bg-violet-500', 'bg-rose-500'],
};

function tone(name: string, theme: Theme) {
  const sum = [...name].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return TONES[theme][sum % TONES[theme].length];
}

export function ProfileMenu() {
  const { user, logout } = useAuth();
  const { t, theme } = usePrefs();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const name = user?.name ?? t('account');

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  const signOut = async () => {
    setOpen(false);
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="relative" ref={root}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-white ${tone(name, theme)}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title={name}
      >
        {initials(name)}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-3 px-2 py-2">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-base font-semibold text-white ${tone(name, theme)}`}>{initials(name)}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{name}</span>
              <span className="block truncate text-xs text-slate-500">{user?.email}</span>
            </span>
          </div>
          <Link to="/account" role="menuitem" onClick={() => setOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
            <UserRound size={16} /> {t('account')}
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
              {t('admin')}
            </Link>
          )}
          <button type="button" role="menuitem" onClick={signOut} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
            <LogOut size={16} /> {t('signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
