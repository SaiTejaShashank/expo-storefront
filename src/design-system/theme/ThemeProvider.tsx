import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import {
  readThemePreference,
  writeThemePreference,
  type ThemePreference,
} from '@/core/preferences/appearance';

import { themes, type Theme } from './themes';

type ThemeContextValue = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
  themeId?: Theme['id'] | 'default';
};

function resolveThemeId(
  preference: ThemePreference,
  scheme: string | null | undefined,
): 'light' | 'dark' {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }

  return scheme === 'dark' ? 'dark' : 'light';
}

export function ThemeProvider({ children, themeId }: ThemeProviderProps) {
  const scheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(() => readThemePreference());

  const setPreference = useCallback((next: ThemePreference) => {
    writeThemePreference(next);
    setPreferenceState(next);
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const resolved =
      themeId === 'dark' || themeId === 'light' ? themeId : resolveThemeId(preference, scheme);

    return {
      theme: themes[resolved],
      preference,
      setPreference,
    };
  }, [preference, scheme, setPreference, themeId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }

  return value.theme;
}

export function useThemePreference(): {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
} {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error('useThemePreference must be used within ThemeProvider.');
  }

  return { preference: value.preference, setPreference: value.setPreference };
}
