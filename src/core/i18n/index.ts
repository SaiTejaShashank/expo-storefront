import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { readAppLanguage, writeAppLanguage, type AppLanguage } from '@/core/preferences/appearance';

import en from './locales/en.json';
import hi from './locales/hi.json';

export const SUPPORTED_LANGUAGES: AppLanguage[] = ['en', 'hi'];

function isAppLanguage(value: string | null | undefined): value is AppLanguage {
  return value === 'en' || value === 'hi';
}

export function resolveAppLanguage(): AppLanguage {
  const stored = readAppLanguage();

  if (stored) {
    return stored;
  }

  const deviceLanguage = getLocales()[0]?.languageCode;
  return isAppLanguage(deviceLanguage) ? deviceLanguage : 'en';
}

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  lng: resolveAppLanguage(),
  fallbackLng: 'en',
  supportedLngs: SUPPORTED_LANGUAGES,
  interpolation: { escapeValue: false },
  returnNull: false,
  resources: {
    en: {
      translation: en,
    },
    hi: {
      translation: hi,
    },
  },
});

export async function setAppLanguage(language: AppLanguage): Promise<void> {
  writeAppLanguage(language);
  await i18n.changeLanguage(language);
}

export default i18n;
