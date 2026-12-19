import { fontFamilies } from './tokens';

export const embeddedFonts = [
  {
    family: fontFamilies.light,
    fileName: 'Roboto-Light.ttf',
    path: './assets/fonts/Roboto-Light.ttf',
  },
  {
    family: fontFamilies.regular,
    fileName: 'Roboto-Regular.ttf',
    path: './assets/fonts/Roboto-Regular.ttf',
  },
  {
    family: fontFamilies.medium,
    fileName: 'Roboto-Medium.ttf',
    path: './assets/fonts/Roboto-Medium.ttf',
  },
] as const;
