import { createTtlLruCache } from '@/core/cache/ttlLruCache';
import { env, type DataSource } from '@/core/config/env';

import type { Page, Product, ProductCard } from '../domain/models';
import type { ProductQuery, ProductRepository } from '../domain/repository';
import { createFeaturedSnapshotStore, type FeaturedSnapshotStore } from './featuredSnapshot';

export type { ProductQuery, ProductRepository } from '../domain/repository';

const DETAIL_CACHE_SIZE = 40;
const DETAIL_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const SIMILAR_CACHE_SIZE = 20;
const SIMILAR_START_TTL_MS = 300_000;

export type CachedProductRepository = ProductRepository & {
  peekDetail(id: string): Product | undefined;
  peekFeatured(): Product | undefined;
};

export type ProductRepositoryCacheOptions = {
  dataSource?: DataSource;
  now?: () => number;
  snapshot?: FeaturedSnapshotStore;
};

function detailKey(dataSource: DataSource, id: string): string {
  return `product:detail:${dataSource}:${id}`;
}

function featuredKey(dataSource: DataSource): string {
  return `product:featured:${dataSource}`;
}

function similarStartKey(dataSource: DataSource, id: string): string {
  return `product:similar:${dataSource}:${id}:start`;
}

function isStartCursor(cursor: string | null): boolean {
  return cursor === null || cursor === 'start';
}

function withoutCurrentProduct(page: Page<ProductCard>, id: string): Page<ProductCard> {
  return {
    ...page,
    items: page.items.filter((item) => item.id !== id),
  };
}

const liveCaches: (() => void)[] = [];

export function clearProductCaches(): void {
  for (const clear of liveCaches) {
    clear();
  }
}

export function createProductRepository(
  source: ProductRepository,
  options: ProductRepositoryCacheOptions = {},
): CachedProductRepository {
  const dataSource = options.dataSource ?? env.dataSource;
  const snapshot = options.snapshot ?? createFeaturedSnapshotStore(dataSource);
  const details = createTtlLruCache<Product>({
    maxSize: DETAIL_CACHE_SIZE,
    ttlMs: DETAIL_CACHE_TTL_MS,
    now: options.now,
  });
  const similarStarts = createTtlLruCache<Page<ProductCard>>({
    maxSize: SIMILAR_CACHE_SIZE,
    ttlMs: SIMILAR_START_TTL_MS,
    now: options.now,
  });

  liveCaches.push(() => {
    details.clear();
    similarStarts.clear();
  });

  function rememberDetail(product: Product): void {
    details.set(detailKey(dataSource, product.id), product);
  }

  return {
    peekDetail(id) {
      return details.get(detailKey(dataSource, id));
    },
    peekFeatured() {
      return details.get(featuredKey(dataSource)) ?? snapshot.read();
    },
    async getFeatured(query?: ProductQuery) {
      const product = await source.getFeatured(query);
      rememberDetail(product);
      details.set(featuredKey(dataSource), product);
      snapshot.write(product);
      return product;
    },
    async getProduct(id, query?: ProductQuery) {
      const product = await source.getProduct(id, query);
      rememberDetail(product);
      return product;
    },
    async getSimilar(id, cursor, query?: ProductQuery) {
      if (isStartCursor(cursor)) {
        const cached = similarStarts.get(similarStartKey(dataSource, id));

        if (cached) {
          return withoutCurrentProduct(cached, id);
        }
      }

      const page = withoutCurrentProduct(await source.getSimilar(id, cursor, query), id);

      if (isStartCursor(cursor)) {
        similarStarts.set(similarStartKey(dataSource, id), page);
      }

      return page;
    },
  };
}
