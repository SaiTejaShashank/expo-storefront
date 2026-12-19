import type { Category } from './models';
import type { CatalogRepository } from './repository';

export type GetCategories = () => Promise<Category[]>;

export function createGetCategories(repository: CatalogRepository): GetCategories {
  return () => repository.getCategories();
}
