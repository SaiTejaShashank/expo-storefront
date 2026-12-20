import type { Category } from './models';

export type CatalogQuery = {
  signal?: AbortSignal;
};

export type CatalogRepository = {
  getCategories(query?: CatalogQuery): Promise<Category[]>;
};
