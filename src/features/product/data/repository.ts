import type { Page, Product, ProductCard } from '../domain/models';

export type ProductQuery = {
  signal?: AbortSignal;
};

export type ProductDataSource = {
  getFeatured(query?: ProductQuery): Promise<Product>;
  getProduct(id: string, query?: ProductQuery): Promise<Product>;
  getSimilar(id: string, cursor: string | null, query?: ProductQuery): Promise<Page<ProductCard>>;
};

export type ProductRepository = ProductDataSource;

export function createProductRepository(source: ProductDataSource): ProductRepository {
  return {
    getFeatured(query) {
      return source.getFeatured(query);
    },
    getProduct(id, query) {
      return source.getProduct(id, query);
    },
    async getSimilar(id, cursor, query) {
      const page = await source.getSimilar(id, cursor, query);

      return {
        ...page,
        items: page.items.filter((item) => item.id !== id),
      };
    },
  };
}
