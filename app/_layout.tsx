import { Stack } from 'expo-router';
import { I18nextProvider } from 'react-i18next';

import i18n from '@/core/i18n';
import { ThemeProvider } from '@ds';

export default function RootLayout() {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <Stack />
      </ThemeProvider>
    </I18nextProvider>
  );
}
