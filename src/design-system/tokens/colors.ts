export const lightColors = {
  background: '#FFFFFF',
  surface: '#F4F5F7',
  surfaceMuted: '#E5E5E5',
  border: '#E5E5E5',
  textPrimary: '#1A1A1A',
  textSecondary: '#666666',
  textInverse: '#FFFFFF',
  tabActive: '#1A1A1A',
  tabInactive: '#666666',
  icon: '#1A1A1A',
  iconMuted: '#666666',
  skeleton: '#E5E5E5',
  placeholder: '#F4F5F7',
  swatchBorder: '#D0D0D0',
  selected: '#1A1A1A',
  disabled: '#BDBDBD',
  buttonPrimary: '#1A1A1A',
  buttonPrimaryText: '#FFFFFF',
  buttonDisabled: '#E5E5E5',
  buttonDisabledText: '#666666',
  danger: '#B3261E',
  success: '#0B7A3B',
  overlay: '#000000',
  onOverlay: '#FFFFFF',
} as const;

export const darkColors = {
  background: '#1A1A1A',
  surface: '#2A2A2A',
  surfaceMuted: '#3A3A3A',
  border: '#3A3A3A',
  textPrimary: '#FFFFFF',
  textSecondary: '#B3B3B3',
  textInverse: '#1A1A1A',
  tabActive: '#FFFFFF',
  tabInactive: '#B3B3B3',
  icon: '#FFFFFF',
  iconMuted: '#B3B3B3',
  skeleton: '#3A3A3A',
  placeholder: '#2A2A2A',
  swatchBorder: '#666666',
  selected: '#FFFFFF',
  disabled: '#666666',
  buttonPrimary: '#FFFFFF',
  buttonPrimaryText: '#1A1A1A',
  buttonDisabled: '#3A3A3A',
  buttonDisabledText: '#B3B3B3',
  danger: '#FF8A80',
  success: '#5DDB8C',
  overlay: '#000000',
  onOverlay: '#FFFFFF',
} as const;

export const colors = lightColors;

export type ColorToken = keyof typeof lightColors;

export const contrastPairs = [
  { foreground: 'textPrimary', background: 'background' },
  { foreground: 'textSecondary', background: 'background' },
  { foreground: 'textPrimary', background: 'surface' },
  { foreground: 'textSecondary', background: 'surface' },
  { foreground: 'tabActive', background: 'background' },
  { foreground: 'tabInactive', background: 'background' },
  { foreground: 'buttonPrimaryText', background: 'buttonPrimary' },
  { foreground: 'buttonDisabledText', background: 'buttonDisabled' },
  { foreground: 'danger', background: 'background' },
  { foreground: 'success', background: 'background' },
  { foreground: 'onOverlay', background: 'overlay' },
] as const satisfies readonly {
  foreground: ColorToken;
  background: ColorToken;
}[];
