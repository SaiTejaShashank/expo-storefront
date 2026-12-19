import type { Page, Product, ProductCard } from './models';
import type { ProductQuery, ProductRepository } from './repository';

export type GetFeaturedProduct = (query?: ProductQuery) => Promise<Product>;
export type GetProductDetail = (id: string, query?: ProductQuery) => Promise<Product>;
export type GetSimilarProducts = (
  id: string,
  cursor: string | null,
  query?: ProductQuery,
) => Promise<Page<ProductCard>>;

export function createGetFeaturedProduct(repository: ProductRepository): GetFeaturedProduct {
  return (query) => repository.getFeatured(query);
}

export function createGetProductDetail(repository: ProductRepository): GetProductDetail {
  return (id, query) => repository.getProduct(id, query);
}

export function createGetSimilarProducts(repository: ProductRepository): GetSimilarProducts {
  return async (id, cursor, query) => {
    const page = await repository.getSimilar(id, cursor, query);

    return {
      ...page,
      items: page.items.filter((item) => item.id !== id),
    };
  };
}
