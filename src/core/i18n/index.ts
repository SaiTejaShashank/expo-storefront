import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';

const deviceLanguage = getLocales()[0]?.languageCode ?? 'en';
const i18n = createInstance();

void i18n.use(initReactI18next).init({
  lng: deviceLanguage,
  fallbackLng: 'en',
  supportedLngs: ['en'],
  interpolation: { escapeValue: false },
  returnNull: false,
  resources: {
    en: {
      translation: en,
    },
  },
});

export default i18n;
