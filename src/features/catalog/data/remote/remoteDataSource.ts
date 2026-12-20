import { createTtlLruCache } from '@/core/cache/ttlLruCache';
import { AppError } from '@/core/errors/appError';
import type { ApiClient } from '@/core/network/apiClient';

import type { Category } from '../../domain/models';
import type { CatalogQuery, CatalogRepository } from '../../domain/repository';
import type { CategoriesDto } from '../dto';

const CATEGORIES_TTL_MS = 3_600_000;
const CATEGORIES_CACHE_KEY = 'categories';

function mapCategories(payload: CategoriesDto): Category[] {
  if (!Array.isArray(payload.data)) {
    throw new AppError('parse', 'Categories payload could not be mapped');
  }

  return payload.data
    .filter((category) => typeof category?.id === 'string' && typeof category?.label === 'string')
    .map((category) => ({ id: category.id, label: category.label }));
}

export function createRemoteCatalogDataSource(
  client: ApiClient,
  options: { now?: () => number } = {},
): CatalogRepository {
  const cache = createTtlLruCache<Category[]>({
    maxSize: 1,
    ttlMs: CATEGORIES_TTL_MS,
    now: options.now,
  });

  return {
    async getCategories(query?: CatalogQuery) {
      const cached = cache.get(CATEGORIES_CACHE_KEY);

      if (cached) {
        return cached;
      }

      const payload = await client.get<CategoriesDto>('/v1/categories.json', {
        signal: query?.signal,
      });
      const categories = mapCategories(payload);
      cache.set(CATEGORIES_CACHE_KEY, categories);
      return categories;
    },
  };
}
