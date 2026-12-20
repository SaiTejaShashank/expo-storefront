import { AppError } from '@/core/errors/appError';

import type { CatalogQuery, CatalogRepository } from '../../domain/repository';
import categoriesFixture from './fixtures/categories.json';

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new AppError('cancelled', 'Request cancelled');
  }
}

export function createMockCatalogDataSource(): CatalogRepository {
  return {
    async getCategories(query?: CatalogQuery) {
      throwIfAborted(query?.signal);
      return categoriesFixture.data.map((category) => ({
        id: category.id,
        label: category.label,
      }));
    },
  };
}
