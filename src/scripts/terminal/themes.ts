/**
 * Terminal and global site theme presets (`red`, `gold`, `ado`, `zzz`, `prx`),
 * `localStorage` persistence, and tried-theme tracking for `Rainbow Chaser`.
 */
import type { ThemeName } from './types';

export const STORAGE_KEY = 'zjl-site-theme';
export const THEMES_TRIED_KEY = 'zjl-terminal-themes-tried';

export const THEMES: Record<ThemeName, string> = {
  red: 'Crimson & Black (default)',
  gold: 'Gold & Obsidian Black',
  ado: 'Ado Colour Palette',
  zzz: 'Orange & Black',
  prx: 'Paper Rex Magenta',
};

export const THEME_NAMES = Object.keys(THEMES) as ThemeName[];

export function isThemeName(value: string): value is ThemeName {
  return Object.prototype.hasOwnProperty.call(THEMES, value);
}

export function loadSavedTheme(): ThemeName {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && isThemeName(saved)) return saved;
  } catch {}
  return 'red';
}

export function loadTriedThemes(): Set<ThemeName> {
  const set = new Set<ThemeName>(['red']);
  try {
    const raw = JSON.parse(localStorage.getItem(THEMES_TRIED_KEY) || '["red"]');
    if (Array.isArray(raw)) {
      for (const item of raw) {
        if (typeof item === 'string' && isThemeName(item)) set.add(item);
      }
    }
  } catch {}
  return set;
}

export function persistTriedThemes(themesTried: Set<ThemeName>): void {
  try {
    localStorage.setItem(THEMES_TRIED_KEY, JSON.stringify(Array.from(themesTried)));
  } catch {}
}

export function clearTriedThemes(currentTheme: ThemeName): Set<ThemeName> {
  try {
    localStorage.removeItem(THEMES_TRIED_KEY);
  } catch {}
  return new Set<ThemeName>([currentTheme]);
}

export function applySiteTheme(themeName: ThemeName, syncBtn: HTMLElement | null): void {
  if (themeName === 'red') {
    document.documentElement.removeAttribute('data-site-theme');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  } else {
    document.documentElement.setAttribute('data-site-theme', themeName);
    try {
      localStorage.setItem(STORAGE_KEY, themeName);
    } catch {}
  }
  const syncChrome = (window as unknown as { __zjlSyncBrowserChrome?: (name: string) => void }).__zjlSyncBrowserChrome;
  if (typeof syncChrome === 'function') syncChrome(themeName);
  if (syncBtn) {
    syncBtn.textContent = themeName === 'red' ? 'Sync Site' : `Site: ${themeName}`;
  }
  window.dispatchEvent(new CustomEvent('zjl:site-theme-synced', { detail: themeName }));
}
