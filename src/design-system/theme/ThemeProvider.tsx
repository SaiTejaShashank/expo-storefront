import { createContext, useContext, type ReactNode } from 'react';

import { themes, type Theme, type ThemeId } from './themes';

const ThemeContext = createContext<Theme | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
  themeId?: ThemeId;
};

export function ThemeProvider({ children, themeId = 'default' }: ThemeProviderProps) {
  return <ThemeContext.Provider value={themes[themeId]}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);

  if (!theme) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }

  return theme;
}
