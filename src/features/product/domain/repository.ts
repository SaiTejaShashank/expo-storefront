import type { Page, Product, ProductCard } from './models';

export type ProductQuery = {
  signal?: AbortSignal;
};

export type ProductRepository = {
  getFeatured(query?: ProductQuery): Promise<Product>;
  getProduct(id: string, query?: ProductQuery): Promise<Product>;
  getSimilar(id: string, cursor: string | null, query?: ProductQuery): Promise<Page<ProductCard>>;
};
