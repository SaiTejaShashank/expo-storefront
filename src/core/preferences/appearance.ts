import { getJSON, setJSON } from '@/core/storage/kv';

export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_KEY = 'theme-preference';

export function readThemePreference(): ThemePreference {
  const stored = getJSON<unknown>(THEME_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

export function writeThemePreference(preference: ThemePreference): void {
  setJSON(THEME_KEY, preference);
}
