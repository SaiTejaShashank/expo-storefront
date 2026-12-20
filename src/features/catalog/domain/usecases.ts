import type { Category } from './models';
import type { CatalogQuery, CatalogRepository } from './repository';

export type GetCategories = (query?: CatalogQuery) => Promise<Category[]>;

export function createGetCategories(repository: CatalogRepository): GetCategories {
  return (query) => repository.getCategories(query);
}
