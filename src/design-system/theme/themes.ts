import {
  aspectRatios,
  darkColors,
  elevation,
  lightColors,
  motion,
  opacity,
  radii,
  sizes,
  spacing,
  typography,
  zIndex,
} from '../tokens';

const shared = {
  spacing,
  radii,
  elevation,
  opacity,
  motion,
  typography,
  zIndex,
  sizes,
  aspectRatios,
} as const;

export const lightTheme = {
  id: 'light',
  colors: lightColors,
  ...shared,
} as const;

export const darkTheme = {
  id: 'dark',
  colors: darkColors,
  ...shared,
} as const;

export const defaultTheme = lightTheme;

export const themes = {
  default: lightTheme,
  light: lightTheme,
  dark: darkTheme,
} as const;

export type ThemeId = keyof typeof themes;
export type Theme = (typeof themes)[ThemeId];
