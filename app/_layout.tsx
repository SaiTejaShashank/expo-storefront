import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { container } from '@/app-di/container';
import { installCrashHandler } from '@/core/crash/installCrashHandler';
import i18n from '@/core/i18n';
import { hydrateRemoteConfig } from '@/core/remote-config/slice';
import { store } from '@/core/store/store';
import { ensureStorageReady } from '@/core/storage/kv';
import { ThemeProvider, fontFamilies, makeStyles, useTheme } from '@ds';

void SplashScreen.preventAutoHideAsync();

const useStyles = makeStyles((theme) => ({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
}));

function RootStack() {
  const styles = useStyles();
  const theme = useTheme();

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style={theme.id === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]/gallery" options={{ presentation: 'modal' }} />
        <Stack.Screen name="search" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fontFamilies.light]: require('../assets/fonts/Roboto-Light.ttf'),
    [fontFamilies.regular]: require('../assets/fonts/Roboto-Regular.ttf'),
    [fontFamilies.medium]: require('../assets/fonts/Roboto-Medium.ttf'),
  });
  const [storageReady, setStorageReady] = useState(false);
  const ready = (fontsLoaded || Boolean(fontError)) && storageReady;

  useEffect(() => {
    ensureStorageReady();
    installCrashHandler(container.crashReporter);
    setStorageReady(true);
  }, []);

  useEffect(() => {
    const hydrate = container.remoteConfig.hydrate;

    if (!hydrate) {
      return;
    }

    void hydrate()
      .then((config) => {
        store.dispatch(hydrateRemoteConfig(config));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <Provider store={store}>
          <ContainerProvider container={container}>
            <RootStack />
          </ContainerProvider>
        </Provider>
      </ThemeProvider>
    </I18nextProvider>
  );
}
