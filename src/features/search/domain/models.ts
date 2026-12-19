import type { Page, ProductCard } from '@/features/product/domain/models';

export type { Page, ProductCard };

export const DEFAULT_SEARCH_PAGE_SIZE = 20;

export type SearchRequest = {
  q?: string;
  category?: string;
  cursor?: string | null;
  limit?: number;
  signal?: AbortSignal;
};
