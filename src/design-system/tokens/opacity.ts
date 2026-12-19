export const opacity = {
  pressed: 0.7,
  disabled: 0.5,
  full: 1,
} as const;

export type OpacityToken = keyof typeof opacity;
