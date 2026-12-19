import { render, waitFor } from '@testing-library/react-native';
import * as SplashScreen from 'expo-splash-screen';

import RootLayout from '../app/_layout';

jest.mock('react-native-gesture-handler', () => {
  const { View } = jest.requireActual('react-native') as typeof import('react-native');

  return {
    GestureHandlerRootView: View,
  };
});

const mockUseFonts = jest.fn(() => [true, null] as [boolean, Error | null]);

jest.mock('expo-font', () => ({
  useFonts: () => mockUseFonts(),
}));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(() => Promise.resolve(true)),
  hideAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-router', () => {
  const React = jest.requireActual('react') as typeof import('react');
  const { Text } = jest.requireActual('react-native') as typeof import('react-native');

  function Stack({ children }: { children?: React.ReactNode }) {
    return React.createElement(React.Fragment, null, children);
  }

  Stack.Screen = function Screen() {
    return React.createElement(Text, null, 'stack-screen');
  };

  return { Stack };
});

describe('root splash gate', () => {
  beforeEach(() => {
    mockUseFonts.mockReturnValue([true, null]);
    jest.mocked(SplashScreen.hideAsync).mockClear();
  });

  it('hides the splash after fonts and storage are ready', async () => {
    await render(<RootLayout />);

    await waitFor(() => {
      expect(SplashScreen.hideAsync).toHaveBeenCalled();
    });
  });

  it('keeps the splash up while fonts are still loading', async () => {
    mockUseFonts.mockReturnValue([false, null]);

    const view = await render(<RootLayout />);

    expect(view.toJSON()).toBeNull();
    expect(SplashScreen.hideAsync).not.toHaveBeenCalled();
  });
});
