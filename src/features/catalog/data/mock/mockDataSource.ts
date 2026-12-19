import type { CatalogRepository } from '../../domain/repository';
import categoriesFixture from './fixtures/categories.json';

export function createMockCatalogDataSource(): CatalogRepository {
  return {
    async getCategories() {
      return categoriesFixture.data.map((category) => ({
        id: category.id,
        label: category.label,
      }));
    },
  };
}
