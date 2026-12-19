export const zIndex = {
  base: 0,
  raised: 1,
  sticky: 10,
  overlay: 20,
  modal: 30,
} as const;

export type ZIndexToken = keyof typeof zIndex;
