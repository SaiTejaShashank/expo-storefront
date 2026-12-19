export const maxFontSizeMultiplier = 1.5;

export const fontFamilies = {
  light: 'Roboto-Light',
  regular: 'Roboto-Regular',
  medium: 'Roboto-Medium',
} as const;

export const typography = {
  title: {
    fontFamily: fontFamilies.medium,
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: 0,
  },
  price: {
    fontFamily: fontFamilies.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  body: {
    fontFamily: fontFamilies.light,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  label: {
    fontFamily: fontFamilies.regular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  caption: {
    fontFamily: fontFamilies.light,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  tab: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
  },
} as const;

export type TypographyRole = keyof typeof typography;
