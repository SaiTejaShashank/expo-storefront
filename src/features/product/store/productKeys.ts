export const FEATURED_DETAIL_KEY = 'featured';

export function detailKeyFor(productId?: string): string {
  return productId ?? FEATURED_DETAIL_KEY;
}
