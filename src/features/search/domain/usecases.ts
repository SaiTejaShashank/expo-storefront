import { createGetCategories } from '@/features/catalog/domain/usecases';
import type { Page, ProductCard } from '@/features/product/domain/models';

import type { SearchRequest } from './models';
import type { SearchRepository } from './repository';

export { createGetCategories };
export type { GetCategories } from '@/features/catalog/domain/usecases';

export type SearchProducts = (request: SearchRequest) => Promise<Page<ProductCard>>;

export function normalizeSearchQuery(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function createSearchProducts(repository: SearchRepository): SearchProducts {
  return (request) => {
    const q = request.q === undefined ? undefined : normalizeSearchQuery(request.q);
    const category = request.category?.trim() || undefined;

    return repository.search({
      ...request,
      q: q || undefined,
      category,
    });
  };
}
