import type { Category } from './models';

export type CatalogRepository = {
  getCategories(): Promise<Category[]>;
};
