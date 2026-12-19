import {
  colors,
  elevation,
  motion,
  opacity,
  radii,
  sizes,
  spacing,
  typography,
  zIndex,
} from '../tokens';

export const defaultTheme = {
  id: 'default',
  colors,
  spacing,
  radii,
  elevation,
  opacity,
  motion,
  typography,
  zIndex,
  sizes,
} as const;

export const themes = {
  default: defaultTheme,
} as const;

export type ThemeId = keyof typeof themes;
export type Theme = (typeof themes)[ThemeId];
