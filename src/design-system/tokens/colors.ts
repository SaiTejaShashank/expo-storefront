export const colors = {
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
  overlay: '#000000',
} as const;

export type ColorToken = keyof typeof colors;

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
] as const satisfies readonly {
  foreground: ColorToken;
  background: ColorToken;
}[];
