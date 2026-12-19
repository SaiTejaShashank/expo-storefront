export const aspectRatios = {
  product: 4 / 5,
} as const;

export const sizes = {
  hitTarget: 44,
  railItem: 120,
  listDrawDistance: 250,
  gridColumns: 2,
  endReachedThreshold: 0.5,
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  swatch: 28,
  searchBar: 40,
  button: 48,
  divider: 1,
  hairline: 1,
  logo: 32,
  avatar: 96,
} as const;

export type SizeToken = keyof typeof sizes;
