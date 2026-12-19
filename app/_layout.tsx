import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { I18nextProvider } from 'react-i18next';

import { ContainerProvider } from '@/app-di/ContainerProvider';
import { container } from '@/app-di/container';
import i18n from '@/core/i18n';
import { ThemeProvider, makeStyles } from '@ds';

const useStyles = makeStyles((theme) => ({
  root: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
}));

function RootStack() {
  const styles = useStyles();

  return (
    <GestureHandlerRootView style={styles.root}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="product/[id]/gallery" options={{ presentation: 'modal' }} />
        <Stack.Screen name="search" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <ContainerProvider container={container}>
          <RootStack />
        </ContainerProvider>
      </ThemeProvider>
    </I18nextProvider>
  );
}
