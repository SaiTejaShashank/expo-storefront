import type { ProductRepository } from '../domain/repository';

export type { ProductQuery, ProductRepository } from '../domain/repository';

export function createProductRepository(source: ProductRepository): ProductRepository {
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
