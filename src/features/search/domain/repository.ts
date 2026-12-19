import type { Page, ProductCard, SearchRequest } from './models';

export type SearchRepository = {
  search(request: SearchRequest): Promise<Page<ProductCard>>;
};
