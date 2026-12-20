import { getJSON, setJSON } from '@/core/storage/kv';

export type ThemePreference = 'system' | 'light' | 'dark';
export type AppLanguage = 'en' | 'hi';

const THEME_KEY = 'theme-preference';
const LANGUAGE_KEY = 'app-language';

export function readThemePreference(): ThemePreference {
  const stored = getJSON<unknown>(THEME_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
}

export function writeThemePreference(preference: ThemePreference): void {
  setJSON(THEME_KEY, preference);
}

export function readAppLanguage(): AppLanguage | undefined {
  const stored = getJSON<unknown>(LANGUAGE_KEY);
  return stored === 'en' || stored === 'hi' ? stored : undefined;
}

export function writeAppLanguage(language: AppLanguage): void {
  setJSON(LANGUAGE_KEY, language);
}
